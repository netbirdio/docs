import template from './templates/ApiTemplate'
import { slugify, toArrayWithKey, toTitle, writeToDisk } from './helpers'
import {OpenAPIV3, OpenAPIV3_1} from 'openapi-types'
import * as fs from 'fs'
import * as ejs from 'ejs'
import * as yaml from 'js-yaml';
import { merge } from 'allof-merge'
import RequestBodyObject = OpenAPIV3_1.RequestBodyObject;

function escapeMdx(text: string): string {
  if (!text) return text;
  return text
    .replace(/<=/g, "{'<='}")
    .replace(/>=/g, "{'>='}")
    .replace(/^- /gm, '\\- ')
    .replace(/\n- /g, '\n\\- ');
}

// Pre-processes the spec to fix allOf with conflicting enums by merging them
function fixConflictingEnumAllOf(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => fixConflictingEnumAllOf(item));
  }

  // Check if this object has an allOf with conflicting enums
  if (obj.allOf && Array.isArray(obj.allOf)) {
    const enumSchemas = obj.allOf.filter((s: any) => s.enum);
    if (enumSchemas.length > 1) {
      // Merge all enums into one combined enum
      const combinedEnum = Array.from(new Set(enumSchemas.flatMap((s: any) => s.enum)));
      const nonEnumSchemas = obj.allOf.filter((s: any) => !s.enum);

      // Merge all properties from enum schemas (type, description, example, etc.)
      const mergedEnumSchema: any = { enum: combinedEnum };
      for (const s of enumSchemas) {
        for (const key of Object.keys(s)) {
          if (key !== 'enum' && !mergedEnumSchema[key]) {
            mergedEnumSchema[key] = s[key];
          }
        }
      }

      if (nonEnumSchemas.length === 0) {
        // All schemas had enums, replace allOf with the merged schema
        const { allOf, ...rest } = obj;
        return { ...rest, ...fixConflictingEnumAllOf(mergedEnumSchema) };
      } else {
        // Keep non-enum schemas in allOf and add merged enum schema
        return {
          ...obj,
          allOf: [...nonEnumSchemas.map((s: any) => fixConflictingEnumAllOf(s)), mergedEnumSchema]
        };
      }
    }
  }

  // Recursively process all properties
  const result: any = {};
  for (const key of Object.keys(obj)) {
    result[key] = fixConflictingEnumAllOf(obj[key]);
  }
  return result;
}

export default async function gen(inputFileName: string, outputDir: string) {
  const specRaw = fs.readFileSync(inputFileName, 'utf8')
  const specYaml = yaml.load(specRaw);
  const fixedSpec = fixConflictingEnumAllOf(specYaml);
  const onMergeError = (msg) => {
    throw new Error(msg)
  }
  const merged = merge(fixedSpec, { onMergeError })

  const spec = merged as OpenAPIV3.Document

  await fs.promises.mkdir(outputDir, { recursive: true });

  switch (spec.openapi) {
    case '3.0.0':
    case '3.0.1':
    case '3.0.3':
    case '3.1.0':
      await gen_v3(spec, outputDir)
      break

    default:
      console.log('Unrecognized specification version:', spec.openapi)
      break
  }
}

type v3OperationWithPath = OpenAPIV3.OperationObject & {
  path: string

}

export type objectRepresentation = {
    example: Object
    schema: Object
}

export type enrichedOperation = OpenAPIV3.OperationObject & {
  path: string
  fullPath: string
  operationId: string
  request: objectRepresentation
  response: objectRepresentation
}

export type schemaParameter = {
  name: string
  type: string
  description: string
  required: boolean
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  enum?: string[]
  sub?: Map<string,schemaParameter>
}

async function gen_v3(spec: OpenAPIV3.Document, dest: string) {
  const specLayout = spec.tags || []
  // const operations: enrichedOperation[] = []
  const tagGroups = new Map<string, enrichedOperation[]>()
  const server = spec.servers.pop().url
  Object.entries(spec.paths).forEach(([key, val]) => {
    const fullPath = `${server}${key}`

    const httpMethods = ['get', 'post', 'put', 'delete', 'patch', 'options', 'head', 'trace']
    toArrayWithKey(val!, 'operation')
      .filter((o) => httpMethods.includes(o.operation))
      .forEach((o) => {
      const operation = o as v3OperationWithPath

      var request = null
      if (operation.requestBody && 'content' in operation.requestBody && operation.requestBody.content['application/json']) {
        request = {
            example: extractInfo((operation.requestBody as RequestBodyObject).content['application/json'].schema, 'example'),
            schema: extractInfo((operation.requestBody as RequestBodyObject).content['application/json'].schema, 'type')
        }
      }

      var response = null
      if(operation.responses && operation.responses["200"] != undefined && operation.responses["200"]["content"] != undefined && operation.responses["200"]["content"]["application/json"] != undefined) {
        response = {
            example: extractInfo(operation.responses["200"]["content"]["application/json"].schema, 'example'),
            schema: extractInfo(operation.responses["200"]["content"]["application/json"].schema, 'type')
        }
      }

      const enriched = {
        ...operation,
        path: key,
        fullPath,
        operationId: slugify(operation.summary!),
        responseList: toArrayWithKey(operation.responses!, 'responseCode') || [],
        request: request,
        response: response,
      }

      let tag = operation.tags.pop()
      let tagOperations = tagGroups.get(tag) ?? []
      tagGroups.set(tag, tagOperations.concat(enriched))
    })
  })

  const excludedTags = ['Checkout', 'AWS Marketplace', 'Plans', 'Subscription', 'Portal']

  tagGroups.forEach((value: enrichedOperation[], key: string) => {
    if (excludedTags.includes(key)) return

    const operations = value

    const sections = specLayout.map((section) => {
      return {
        ...section,
        title: toTitle(section.name),
        id: slugify(section.name),
        operations: operations,
      }
    })

    const content = ejs.render(template, {
      info: spec.info,
      tag: key,
      sections,
      operations,
      escapeMdx,
      // components,
    })

    // Write to disk
    let outputFile = dest + "/" + key.toLowerCase().replace(/ /g, "-") + ".mdx"
    writeToDisk(outputFile, content)
    // console.log('Saved: ', outputFile)

  })
}

// A property marked with `x-omit-from-example: true` in the spec is left out
// of the composed request/response examples (e.g. one side of a mutually
// exclusive pair, where including both would show an invalid payload). It
// remains fully documented in the parameter list, which renders from the
// schema directly.
function isOmittedFromExample(schema): boolean {
  return typeof schema === 'object' && schema !== null && schema['x-omit-from-example'] === true;
}

const SCALAR_TYPES = ['string', 'number', 'boolean', 'integer'];

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function fallbackNumericExample(schema: Record<string, any>, isInteger: boolean): number {
  let lower = -Infinity;
  let lowerExclusive = false;
  if (Number.isFinite(schema.minimum)) {
    lower = schema.minimum;
    lowerExclusive = schema.exclusiveMinimum === true;
  }
  if (Number.isFinite(schema.exclusiveMinimum)) {
    if (schema.exclusiveMinimum > lower || (schema.exclusiveMinimum === lower && !lowerExclusive)) {
      lower = schema.exclusiveMinimum;
      lowerExclusive = true;
    }
  }

  let upper = Infinity;
  let upperExclusive = false;
  if (Number.isFinite(schema.maximum)) {
    upper = schema.maximum;
    upperExclusive = schema.exclusiveMaximum === true;
  }
  if (Number.isFinite(schema.exclusiveMaximum)) {
    if (schema.exclusiveMaximum < upper || (schema.exclusiveMaximum === upper && !upperExclusive)) {
      upper = schema.exclusiveMaximum;
      upperExclusive = true;
    }
  }

  if (isInteger) {
    const minInt = lower === -Infinity
      ? -Infinity
      : (lowerExclusive ? Math.floor(lower) + 1 : Math.ceil(lower));
    const maxInt = upper === Infinity
      ? Infinity
      : (upperExclusive ? Math.ceil(upper) - 1 : Math.floor(upper));

    if (minInt > -Infinity) {
      return normalizeZero(minInt);
    }
    if (maxInt < 0) {
      return normalizeZero(maxInt);
    }
    return 0;
  }

  const satisfiesUpper = (value: number) => (upperExclusive ? value < upper : value <= upper);

  if (lower > -Infinity) {
    if (!lowerExclusive) {
      return normalizeZero(lower);
    }
    const candidate = lower + 1;
    if (satisfiesUpper(candidate)) {
      return normalizeZero(candidate);
    }
    if (lower < upper) {
      return normalizeZero((lower + upper) / 2);
    }
    return normalizeZero(candidate);
  }

  if (satisfiesUpper(0)) {
    return 0;
  }
  return normalizeZero(upperExclusive ? upper - 1 : upper);
}

function fallbackScalarExample(schema: Record<string, any>) {
  if (Object.prototype.hasOwnProperty.call(schema, 'default') && schema.default !== undefined) {
    return schema.default;
  }
  if (Array.isArray(schema.enum) && schema.enum.length > 0) {
    return schema.enum[0];
  }
  switch (schema.type) {
    case 'string':
      return 'string';
    case 'integer':
      return fallbackNumericExample(schema, true);
    case 'number':
      return fallbackNumericExample(schema, false);
    case 'boolean':
      return false;
  }
}

function extractInfo(obj, mode = 'example') {
  if (obj === null || obj === undefined || typeof obj !== 'object') {
    return obj;
  }

  // Handle the root level object that represents an array
  if (obj.type === 'array' && obj.hasOwnProperty('items')) {
    if (mode === 'example') {
      if (obj.hasOwnProperty('example') && obj.example !== undefined) {
        return obj.example;
      }
      return [extractInfo(obj.items, mode)];
    }
    if (obj.items && obj.items.hasOwnProperty('properties')) {
      return [extractInfo(obj.items.properties, mode)];
    } else {
      return [extractInfo(obj.items, mode)];
    }
  }

  // If mode is 'example' and the object has an 'example', return it immediately
  if (mode === 'example' && obj.hasOwnProperty('example') && obj.example !== undefined) {
    return obj.example;
  }

  // For an object with 'properties', check if there's an example at this level first
  if (
    (obj.type === 'object' || (mode === 'example' && obj.type === undefined)) &&
    obj.hasOwnProperty('properties') &&
    obj.properties &&
    typeof obj.properties === 'object'
  ) {
    // If an example is provided at the current level, return it, avoiding deeper analysis
    if (obj.hasOwnProperty('example') && obj.example !== undefined) {
      return obj.example;
    } else {
      // If no example is provided, then proceed to extract info from its properties
      const result = {};
      for (const key in obj.properties) {
        if (obj.properties.hasOwnProperty(key)) {
          if (mode === 'example' && isOmittedFromExample(obj.properties[key])) {
            continue;
          }
          result[key] = extractInfo(obj.properties[key], mode);
        }
      }
      return result;
    }
  }

  // Return the type name in 'type' mode or a scalar fallback value in 'example' mode
  if (SCALAR_TYPES.includes(obj.type)) {
    if (mode === 'type') {
      return obj.type;
    }
    if (mode === 'example') {
      return fallbackScalarExample(obj);
    }
  }

  // Avoid emitting raw schema metadata for object/array schemas without properties/items
  if (mode === 'example' && obj.type === 'object') {
    return obj.hasOwnProperty('default') && obj.default !== undefined ? obj.default : {};
  }
  if (mode === 'example' && obj.type === 'array') {
    return obj.hasOwnProperty('default') && obj.default !== undefined ? obj.default : [];
  }

  // Handle arrays, assuming each item might be an object with its own structure
  if (Array.isArray(obj)) {
    return obj.map(item => extractInfo(item, mode));
  }

  // Special handling for objects that represent schemas (e.g., with 'type' and 'properties')
  // Also reached with a bare `properties` map (see the array-items branch above),
  // so the example omission applies here as well.
  if (typeof obj === 'object' && obj !== null) {
    const result = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (mode === 'example' && isOmittedFromExample(obj[key])) {
          continue;
        }
        result[key] = extractInfo(obj[key], mode);
      }
    }
    return result;
  }

  // Return the object if it doesn't match any of the above conditions
  return obj;
}
