// The desk is a static ES module, also bundled inside the personal edition.
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
const file = name => fileURLToPath(new URL(name, import.meta.url))
import { readFileSync } from 'node:fs'
const deps = [
  'prosemirror-model',
  'prosemirror-commands',
  'prosemirror-view',
  'prosemirror-state',
  'prosemirror-schema-basic',
  'prosemirror-schema-list',
  'prosemirror-transform',
  'prosemirror-history',
  'prosemirror-keymap',
  'w3c-keyname',
  'rope-sequence',
  'orderedmap',
]
const notices = deps
  .map(name => name + '\n' + readFileSync(file('../node_modules/' + name + '/LICENSE'), 'utf8'))
  .join('\n')
await build({
  banner: { js: '/*!\n' + notices + '\n*/' },
  entryPoints: [file('./visual-editor.mjs')],
  outfile: file('../public/liminal/visual-engine.mjs'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  legalComments: 'inline',
})
