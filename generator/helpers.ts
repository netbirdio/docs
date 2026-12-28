import * as _ from 'lodash'
import * as fs from 'fs'

export const slugify = (text: string) => {
  if (!text) return ''
  return text
    .toString()
    .toLowerCase()
    .replace(/[. )(]/g, '-') // Replace spaces and brackets -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, '') // Trim - from end of text
}

// Uppercase the first letter of a string
export const toTitle = (text: string) => {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * writeToDisk()
 */
export const writeToDisk = (fileName: string, content: any) => {
  // The docs spell the brand "Netbird"; the upstream spec does not. Leave the
  // macOS app path in examples alone.
  const branded = String(content).replace(/NetBird(?!\.app\b)/g, 'Netbird')
  return new Promise((resolve, reject) => {
    fs.writeFile(fileName, branded, (err: any) => {
      if (err) return reject(err)
      else return resolve(true)
    })
  })
}

/**
 * Convert Object to Array of values
 */
export const toArrayWithKey = (obj: object, keyAs: string) =>
  _.values(
    _.mapValues(obj, (value: any, key: string) => {
      value[keyAs] = key
      return value
    })
  )

// The API examples paste a JSON body into source code. These helpers turn the
// JSON text into a valid literal for each language.

const pythonNames = { true: 'True', false: 'False', null: 'None' }

// Matches whole strings first, so only bare true/false/null are renamed.
export const toPythonLiteral = (json: string) =>
  json.replace(
    /"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b/g,
    (token) => pythonNames[token] ?? token
  )

// Inside a single-quoted shell string
export const escapeShell = (json: string) => json.replace(/'/g, `'\\''`)

// Inside a single-quoted PHP string
export const escapePhp = (json: string) => json.replace(/[\\']/g, '\\$&')

// Raw string, which cannot contain a backtick
export const toGoString = (json: string) =>
  '`' + json.replace(/`/g, '` + "`" + `') + '`'

// Text block (Java 15+)
export const toJavaString = (json: string) =>
  '"""\n' + json.replace(/\\/g, '\\\\') + '"""'
