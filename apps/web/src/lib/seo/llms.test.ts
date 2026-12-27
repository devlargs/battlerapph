import { describe, expect, it } from 'vitest'

import { buildLlmsTxt, type LlmsArchive } from '#/lib/seo/llms'

const BASE = 'https://staging.example.com'

const archive: LlmsArchive = {
  stats: { battles: 1366, emcees: 440, events: 189, leagues: 1, locations: 61, lines: 534021 },
  leagues: [{ _id: 'leg_1', name: 'FlipTop', slug: 'fliptop' }],
  tournaments: [
    {
      _id: 'trn_1',
      name: 'Isabuhay 2025',
      slug: 'isabuhay-2025',
      image: null,
      type: 'ONE_VS_ONE',
      size: 16,
      isComplete: true,
      leagueId: 'leg_1',
      leagueName: 'FlipTop',
      yearCommenced: 2025,
      startDate: null,
      endDate: null,
      champion: [{ _id: 'emc_1', alias: 'Katana', slug: 'katana', image: null }],
      runnerUp: [{ _id: 'emc_2', alias: 'Lhipkram', slug: 'lhipkram', image: null }],
    },
    {
      _id: 'trn_2',
      name: 'Isabuhay 2026',
      slug: 'isabuhay-2026',
      image: null,
      type: 'ONE_VS_ONE',
      size: 16,
      isComplete: false,
      leagueId: 'leg_1',
      leagueName: 'FlipTop',
      yearCommenced: 2026,
      startDate: null,
      endDate: null,
      champion: null,
      runnerUp: null,
    },
  ],
  battles: [
    { _id: 'bat_1', name: 'Loonie vs Tipsy D', slug: 'loonie-vs-tipsy-d', type: 'ONE_VS_ONE', eventName: 'Bwelta Balentong 3' },
    { _id: 'bat_2', name: 'A [Remix]\nvs B', slug: null, type: 'TWO_VS_TWO', eventName: null },
  ],
  emcees: [
    { _id: 'emc_3', alias: 'Loonie', slug: 'loonie', wins: 8, losses: 1, battleCount: 14 },
    { _id: 'emc_4', alias: 'Newcomer', slug: 'newcomer', wins: 0, losses: 0, battleCount: 0 },
  ],
  battleYears: [{ year: 2019, battles: 113 }],
  eventYears: [{ year: 2019, events: 14 }],
  letters: [
    { letter: 'a', emcees: 23 },
    { letter: 'other', emcees: 1 },
  ],
}

function linkTargets(text: string): string[] {
  return [...text.matchAll(/\]\(([^)]*)\)/g)].map((match) => match[1])
}

describe('buildLlmsTxt', () => {
  it('opens with the site name and a quoted summary, then keeps to one top heading', () => {
    const lines = buildLlmsTxt(archive, BASE).split('\n')
    expect(lines[0]).toBe('# Battle Rap PH')
    expect(lines[2]).toMatch(/^> /)
    expect(lines.filter((line) => line.startsWith('# '))).toHaveLength(1)
  })

  it('holds nothing but links under second-level headings', () => {
    const [, ...sections] = buildLlmsTxt(archive, BASE).split(/^## /m)
    expect(sections.length).toBeGreaterThan(0)
    for (const section of sections) {
      const [, ...body] = section.split('\n').filter(Boolean)
      expect(body.length).toBeGreaterThan(0)
      expect(body.every((line) => /^- \[.+\]\(https:\/\/\S+\)(: .+)?$/.test(line))).toBe(true)
    }
  })

  it('links to the configured site only', () => {
    const text = buildLlmsTxt(archive, BASE)
    expect(linkTargets(text).every((target) => target.startsWith(`${BASE}/`))).toBe(true)
    expect(text).not.toContain('https://battlerapph.com')
  })

  it('describes what the archive holds', () => {
    const text = buildLlmsTxt(archive, BASE)
    expect(text).toContain('1,366 battles, 440 emcees, 189 events and 61 venues')
    expect(text).toContain(`- [FlipTop](${BASE}/leagues/fliptop)`)
    expect(text).toContain(
      `- [Isabuhay 2025](${BASE}/tournaments/isabuhay-2025): 1v1; won by Katana over Lhipkram`,
    )
    expect(text).toContain(
      `- [Isabuhay 2026](${BASE}/tournaments/isabuhay-2026): 1v1; no champion recorded`,
    )
    expect(text).toContain(
      `- [Loonie vs Tipsy D](${BASE}/battles/loonie-vs-tipsy-d): 1v1; Bwelta Balentong 3`,
    )
    expect(text).toContain(
      `- [Loonie](${BASE}/emcees/loonie): 8 wins, 1 loss in FlipTop 1v1s; 14 battles in the archive`,
    )
    expect(text).toContain(`- [2019 battles](${BASE}/battles?year=2019): 113 battles`)
    expect(text).toContain(`- [2019 events](${BASE}/events?year=2019): 14 events`)
    expect(text).toContain(`- [Emcees](${BASE}/emcees): every emcee, most viewed first`)
    expect(text).not.toContain('sort=views_desc')
    expect(text).toContain(`- [Emcees starting with A](${BASE}/emcees?letter=a): 23 emcees`)
    expect(text).toContain(
      `- [Emcees starting with a number or symbol](${BASE}/emcees?letter=other): 1 emcee`,
    )
  })

  it('leaves out the note of an emcee with nothing recorded', () => {
    expect(buildLlmsTxt(archive, BASE)).toContain(`- [Newcomer](${BASE}/emcees/newcomer)\n`)
  })

  it('keeps links intact when a name has brackets or line breaks, and falls back to the id', () => {
    expect(buildLlmsTxt(archive, BASE)).toContain(
      `- [A \\[Remix\\] vs B](${BASE}/battles/bat_2): 2v2`,
    )
  })

  it('keeps the advice and main links when the archive cannot be read', () => {
    const text = buildLlmsTxt({}, BASE)
    expect(text).toContain('### Reading without a browser')
    expect(text).toContain(`${BASE}/battles/{slug}?t=90`)
    expect(text).toContain(`- [Sitemap index](${BASE}/sitemap.xml)`)
    expect(text).not.toContain('## Tournaments')
    expect(text).not.toContain('undefined')
  })
})
