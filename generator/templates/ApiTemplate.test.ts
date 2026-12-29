// Run with npx ts-node generator/templates/ApiTemplate.test.ts
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as ejs from 'ejs'
import template from './ApiTemplate'
import * as helpers from '../helpers'

const description = 'First line  \nSecond line\n\n```text\n  padded  \n```'
const data = { type: 'string', description: 'Label', example: 'two spaces  ' }

for (const withBody of [false, true]) {
  for (const withResponse of [false, true]) {
    test(`generated whitespace with body=${withBody}, response=${withResponse}`, () => {
      const operation = {
        operation: withBody ? 'post' : 'get',
        path: '/owners/{owner}/items/{id}',
        fullPath: 'https://example.org/owners/{owner}/items/{id}',
        summary: 'Items',
        description,
        parameters: [
          { name: 'id', in: 'path', description: 'Identifier' },
          { name: 'owner', in: 'path' },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
        ],
        requestBody: withBody && {
          content: {
            'application/json': {
              schema: {
                properties: {
                  nested: { type: 'object', properties: { label: data } },
                  optional: { type: 'string' },
                  list: { type: 'array', items: { type: 'object', properties: { label: data } } },
                },
              },
            },
          },
        },
        request: { example: { label: data.example } },
        responseList: [withResponse ? { content: { 'application/json': {} } } : {}],
        response: withResponse && { example: {}, schema: {} },
      }

      const page = ejs.render(template, {
        ...helpers,
        tag: 'Items',
        operations: [operation],
        escapeMdx: (text: string) => text,
      })
      assert.ok(page.includes(description))
      assert.ok(page.includes('name="owner"'))
      assert.ok(page.includes('name="page"'))
      assert.equal(page.includes('name="optional"'), withBody)
      assert.equal(page.includes('title="Response"'), withResponse)
      assert.equal(page.includes(data.example), withBody)
      // Only whitespace supplied in the description may end a line.
      assert.doesNotMatch(page.replace(description, 'example'), /[ \t]+$/m)
    })
  }
}
