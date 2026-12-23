import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const sourceDir = fileURLToPath(new URL('..', import.meta.url))

function listSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : listSources(path)
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : []
  })
}

const sourceFiles = listSources(sourceDir).map((path) => relative(sourceDir, path))
const allowedPackages = ['@tanstack/react-query', '@battlerapph/utils']

function importsOf(source: string) {
  return [...source.matchAll(/\bimport\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/g)].map((match) => ({
    typeOnly: Boolean(match[1]),
    specifier: match[2] ?? '',
  }))
}

describe('platform-neutral package', () => {
  it('finds the source files', () => {
    expect(sourceFiles).toContain('index.ts')
  })

  it.each(sourceFiles)('%s only imports relative modules and allowed packages', (name) => {
    const source = readFileSync(join(sourceDir, name), 'utf8')
    const outside = importsOf(source).filter(({ specifier, typeOnly }) => {
      if (specifier.startsWith('./') || specifier.startsWith('../')) return false
      if (specifier === '@supabase/supabase-js') return !typeOnly
      return !allowedPackages.includes(specifier)
    })
    expect(outside).toEqual([])
    expect(source).not.toMatch(/\bexport\s+[^'"]*from\s+['"](?!\.\.?\/)/)
  })

  it.each(sourceFiles)('%s does not touch browser, Node or env globals', (name) => {
    const source = readFileSync(join(sourceDir, name), 'utf8')
    expect(source).not.toMatch(
      /\b(window|document|localStorage|sessionStorage|navigator|process\.env|import\.meta\.env|require)\b/,
    )
  })
})
