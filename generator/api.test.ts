// Run with npx ts-node -P generator/tsconfig.json generator/api.test.ts
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'
import gen from './api'

async function generatePage(specYaml: string, fileName: string): Promise<string> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'netbird-docs-api-test-'))
  try {
    const specPath = path.join(tmpDir, 'spec.yml')
    const outDir = path.join(tmpDir, 'out')
    fs.writeFileSync(specPath, specYaml, 'utf8')
    await gen(specPath, outDir)

    const outPath = path.join(outDir, fileName)
    // writeToDisk uses async fs.writeFile without being awaited by gen_v3
    for (let i = 0; i < 50; i++) {
      if (fs.existsSync(outPath)) {
        const content = fs.readFileSync(outPath, 'utf8')
        if (content.length > 0) return content
      }
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    return fs.readFileSync(outPath, 'utf8')
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function extractCurlPayload(mdx: string): any {
  const match = mdx.match(/--data-raw '([\s\S]*?)'\n```/)
  assert.ok(match, 'expected cURL --data-raw payload in generated MDX')
  return JSON.parse(match[1])
}

function extractResponseBlock(mdx: string, title: 'Example' | 'Schema'): any {
  const re = new RegExp(`\`\`\`json \\{\\{ title: '${title}' \\}\\}\\n([\\s\\S]*?)\\n\`\`\``)
  const match = mdx.match(re)
  assert.ok(match, `expected Response ${title} JSON block in generated MDX`)
  return JSON.parse(match[1])
}

test('request and response examples emit scalar fallback values instead of schema objects', async () => {
  const spec = `
openapi: 3.0.3
info:
  title: Test API
  version: 1.0.0
servers:
  - url: https://api.example.com
tags:
  - name: Integrations
paths:
  /api/integrations:
    post:
      tags:
        - Integrations
      summary: Create Integration
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                client_id:
                  type: string
                  description: Azure client id
                groups:
                  type: array
                  description: Target groups
                  items:
                    type: string
                last_synced_interval:
                  type: integer
                  description: Interval in hours
                  minimum: 24
                stale_grace_minutes:
                  type: integer
                  minimum: 0
                  maximum: 240
                  default: 0
                stale_grace_new_peers:
                  type: boolean
                  default: false
                enabled:
                  type: boolean
                  default: true
                strict_mode:
                  type: boolean
                mode:
                  type: string
                  enum:
                    - sync
                    - async
                ratio:
                  type: number
                metadata:
                  type: object
                  description: Extra metadata
                omitted_field:
                  type: string
                  x-omit-from-example: true
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: string
                    description: Integration ID
                  enabled:
                    type: boolean
                    default: true
                  retries:
                    type: integer
                    minimum: 3
                  tags:
                    type: array
                    items:
                      type: string
                  omitted_resp:
                    type: string
                    x-omit-from-example: true
`
  const mdx = await generatePage(spec, 'integrations.mdx')

  const reqPayload = extractCurlPayload(mdx)
  assert.deepEqual(reqPayload, {
    client_id: 'string',
    groups: ['string'],
    last_synced_interval: 24,
    stale_grace_minutes: 0,
    stale_grace_new_peers: false,
    enabled: true,
    strict_mode: false,
    mode: 'sync',
    ratio: 0,
    metadata: {},
  })
  assert.equal('omitted_field' in reqPayload, false)

  const respExample = extractResponseBlock(mdx, 'Example')
  assert.deepEqual(respExample, {
    id: 'string',
    enabled: true,
    retries: 3,
    tags: ['string'],
  })
  assert.equal('omitted_resp' in respExample, false)

  const respSchema = extractResponseBlock(mdx, 'Schema')
  assert.deepEqual(respSchema, {
    id: 'string',
    enabled: 'boolean',
    retries: 'integer',
    tags: ['string'],
    omitted_resp: 'string',
  })
})

test('explicit examples are preserved including falsy values and arrays', async () => {
  const spec = `
openapi: 3.0.3
info:
  title: Test API
  version: 1.0.0
servers:
  - url: https://api.example.com
tags:
  - name: Items
paths:
  /api/items:
    post:
      tags:
        - Items
      summary: Create Item
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                name:
                  type: string
                  example: ""
                count:
                  type: integer
                  minimum: 10
                  example: 0
                active:
                  type: boolean
                  default: true
                  example: false
                labels:
                  type: array
                  items:
                    type: string
                  example:
                    - prod
                    - eu
                entries:
                  type: array
                  items:
                    type: object
                    properties:
                      key:
                        type: string
                  example:
                    - key: custom
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    code:
                      type: integer
                      minimum: 1
                    flag:
                      type: boolean
                      example: false
`
  const mdx = await generatePage(spec, 'items.mdx')

  const reqPayload = extractCurlPayload(mdx)
  assert.deepEqual(reqPayload, {
    name: '',
    count: 0,
    active: false,
    labels: ['prod', 'eu'],
    entries: [{ key: 'custom' }],
  })

  const respExample = extractResponseBlock(mdx, 'Example')
  assert.deepEqual(respExample, [
    {
      code: 1,
      flag: false,
    },
  ])
})

test('numeric fallback respects integer rounding and combined min/max bounds', async () => {
  const spec = `
openapi: 3.0.3
info:
  title: Test API
  version: 1.0.0
servers:
  - url: https://api.example.com
tags:
  - name: Bounds
paths:
  /api/bounds:
    post:
      tags:
        - Bounds
      summary: Test Numeric Bounds
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                int_frac_min:
                  type: integer
                  minimum: 1.5
                int_excl_min:
                  type: integer
                  minimum: 1.5
                  exclusiveMinimum: true
                int_neg_max:
                  type: integer
                  maximum: -0.5
                int_excl_zero_max:
                  type: integer
                  maximum: 0
                  exclusiveMaximum: true
                num_tight_range:
                  type: number
                  minimum: 0
                  exclusiveMinimum: true
                  maximum: 0.5
                num_open_range:
                  type: number
                  exclusiveMinimum: 0
                  exclusiveMaximum: 0.5
                num_excl_zero_max:
                  type: number
                  maximum: 0
                  exclusiveMaximum: true
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                type: object
                properties:
                  ok:
                    type: boolean
`
  const mdx = await generatePage(spec, 'bounds.mdx')

  const reqPayload = extractCurlPayload(mdx)
  assert.deepEqual(reqPayload, {
    int_frac_min: 2,
    int_excl_min: 2,
    int_neg_max: -1,
    int_excl_zero_max: -1,
    num_tight_range: 0.25,
    num_open_range: 0.25,
    num_excl_zero_max: -1,
  })
})

test('array item object with a property named example preserves all fields', async () => {
  const spec = `
openapi: 3.0.3
info:
  title: Test API
  version: 1.0.0
servers:
  - url: https://api.example.com
tags:
  - name: Samples
paths:
  /api/samples:
    post:
      tags:
        - Samples
      summary: Create Samples
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                items_with_example_field:
                  type: array
                  items:
                    type: object
                    properties:
                      example:
                        type: string
                      name:
                        type: string
                      hidden:
                        type: string
                        x-omit-from-example: true
                items_without_object_type:
                  type: array
                  items:
                    properties:
                      example:
                        type: string
                      count:
                        type: integer
                        minimum: 2
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    example:
                      type: string
                    label:
                      type: string
`
  const mdx = await generatePage(spec, 'samples.mdx')

  const reqPayload = extractCurlPayload(mdx)
  assert.deepEqual(reqPayload, {
    items_with_example_field: [
      {
        example: 'string',
        name: 'string',
      },
    ],
    items_without_object_type: [
      {
        example: 'string',
        count: 2,
      },
    ],
  })

  const respExample = extractResponseBlock(mdx, 'Example')
  assert.deepEqual(respExample, [
    {
      example: 'string',
      label: 'string',
    },
  ])

  const respSchema = extractResponseBlock(mdx, 'Schema')
  assert.deepEqual(respSchema, [
    {
      example: 'string',
      label: 'string',
    },
  ])
})
