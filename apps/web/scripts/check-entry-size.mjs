import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const LIMIT_BYTES = 150_000

const outputDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.output')

async function readStartManifest() {
  const serverDir = path.join(outputDir, 'server')
  const file = (await readdir(serverDir)).find((name) => name.startsWith('_tanstack-start-manifest'))
  if (!file) throw new Error('No start manifest in the build output. Run the build first.')
  const exported = await import(pathToFileURL(path.join(serverDir, file)).href)
  return Object.values(exported).find((value) => typeof value === 'function')?.()
}

function rootScripts(manifest) {
  const root = manifest?.routes?.__root__
  const urls = [...(root?.preloads ?? []), ...(root?.scripts ?? []).map((script) => script.attrs?.src)]
  return [...new Set(urls)].filter((url) => typeof url === 'string' && url.endsWith('.js'))
}

const scripts = rootScripts(await readStartManifest())
if (scripts.length === 0) throw new Error('The start manifest lists no scripts for the root route.')

let total = 0
for (const url of scripts) {
  const code = await readFile(path.join(outputDir, 'public', ...url.split('/').filter(Boolean)))
  const size = gzipSync(code, { level: 9 }).length
  total += size
  console.log(`${url} ${size} bytes gzipped`)
}

if (total > LIMIT_BYTES) {
  console.error(`The entry script is ${total} bytes gzipped, over the limit of ${LIMIT_BYTES}.`)
  process.exit(1)
}
console.log(`ok   entry script ${total} of ${LIMIT_BYTES} bytes gzipped`)
