#!/usr/bin/env node
// Restore the custom package identity in the plugin sources.
//
// After rebasing patches/0001-*.patch onto a pristine dsh-better-workspace
// package, the sources still carry the upstream package name. The browser
// module ids must equal the installed package name (`dsh-better-workspace-custom`),
// so this script rewrites every `dsh-better-workspace` reference that is not
// already `dsh-better-workspace-custom`.
//
//   node tools/rename-identity.mjs [package-root]
//
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.argv[2] || process.cwd())
const files = [
  'src/index.js',
  'src/client.js',
  'src/client.locales.js',
  'src/client.styles.js',
  'src/title-source.js',
]
const re = /dsh-better-workspace(?!-custom)/g

let total = 0
for (const rel of files) {
  const file = path.join(root, rel)
  if (!fs.existsSync(file)) {
    console.error('missing: ' + rel)
    process.exit(1)
  }
  const before = fs.readFileSync(file, 'utf8')
  const count = (before.match(re) || []).length
  fs.writeFileSync(file, before.replace(re, 'dsh-better-workspace-custom'))
  total += count
  console.log(`${rel}: ${count} replacement(s)`)
}
console.log(`done: ${total} replacement(s) under ${root}`)
