import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENTS = join(__dirname, '..', 'components')
const IMAGE_COMPONENT = join(COMPONENTS, 'ui', 'Img.tsx')

function componentFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return componentFiles(path)
    return entry.name.endsWith('.tsx') && !entry.name.endsWith('.test.tsx') ? [path] : []
  })
}

const sources = componentFiles(COMPONENTS)
  .filter((path) => path !== IMAGE_COMPONENT)
  .map((path) => ({ file: relative(COMPONENTS, path), text: readFileSync(path, 'utf8') }))

describe('content images', () => {
  it('render through the shared image component', () => {
    const raw = sources.filter(({ text }) => /<img\b/.test(text)).map(({ file }) => file)
    expect(raw).toEqual([])
  })

  it('never use an empty alt; decorative pictures say so', () => {
    const empty = sources.filter(({ text }) => /alt=(""|''|\{\s*(''|"")\s*\})/.test(text)).map(({ file }) => file)
    expect(empty).toEqual([])
  })

  it('give every image its size', () => {
    const missing = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/<Img\b[^>]*?\/>/gs)]
        .filter(([tag]) => !/\bwidth=/.test(tag) || !/\bheight=/.test(tag))
        .map(() => file),
    )
    expect(missing).toEqual([])
  })
})
