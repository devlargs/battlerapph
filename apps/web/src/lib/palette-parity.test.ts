import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { darkColors, lightColors } from '@battlerapph/tokens'

const css = readFileSync(
  fileURLToPath(new URL('../styles/tokens.css', import.meta.url)),
  'utf8',
)

function themeBlock(selector: string): string {
  const start = css.indexOf(selector)
  const end = css.indexOf('}', start)
  return css.slice(start, end)
}

function colourVariables(block: string): Record<string, string> {
  const matches = block.matchAll(/^[ \t]*--([a-z0-9-]+):\s*(oklch\([^,;\n]*\));$/gm)
  return Object.fromEntries([...matches].map(([, name, value]) => [name, value]))
}

describe('shared palette', () => {
  it('matches the dark theme colours', () => {
    expect(colourVariables(themeBlock(":root,\n[data-theme='dark']"))).toEqual(darkColors)
  })

  it('matches the light theme colours', () => {
    expect(colourVariables(themeBlock("[data-theme='light'],\n.brp-theme-light"))).toEqual(
      lightColors,
    )
  })
})
