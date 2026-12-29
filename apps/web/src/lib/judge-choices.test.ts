import { describe, expect, it } from 'vitest'

import { judgeChoices, MISSING_JUDGE } from './judge-choices'

const emceeNames = new Map([
  ['emc_1', 'Loonie'],
  ['emc_2', 'Abra'],
])

const entry = (alias: string, votedFor: string[], content = '') => ({
  judge: { id: `jdg_${alias}`, alias },
  votedFor,
  content,
})

describe('judgeChoices', () => {
  it('offers only a missing judge when none are recorded', () => {
    const only = [{ label: MISSING_JUDGE, listed: 'No judges listed yet' }]
    expect(judgeChoices(null, emceeNames, false)).toEqual(only)
    expect(judgeChoices([], emceeNames, false)).toEqual(only)
  })

  it('lists each judge with their vote and comment', () => {
    expect(judgeChoices([entry('Batas', ['emc_1'], 'Clean rounds'), entry('Anygma', [])], emceeNames, false)).toEqual([
      { label: MISSING_JUDGE, listed: '2 judges listed' },
      { label: 'Judge Batas', listed: 'Voted for Loonie · Clean rounds' },
      { label: 'Judge Anygma', listed: 'No vote listed' },
    ])
  })

  it('names every vote of a team battle', () => {
    expect(judgeChoices([entry('Batas', ['emc_1', 'emc_2'])], emceeNames, false)[1].listed).toBe(
      'Voted for Loonie, Abra',
    )
  })

  it('hides votes and comments while results are hidden', () => {
    expect(judgeChoices([entry('Batas', ['emc_1'], 'Loonie won it')], emceeNames, true)[1]).toEqual({
      label: 'Judge Batas',
      listed: 'Hidden',
    })
  })

  it('shortens a long comment', () => {
    const { listed } = judgeChoices([entry('Batas', ['emc_1'], 'a'.repeat(900))], emceeNames, false)[1]
    expect(listed).toBe(`Voted for Loonie · ${'a'.repeat(200)}…`)
  })

  it('keeps two judges with the same name apart', () => {
    const labels = judgeChoices([entry('Batas', []), entry('Batas', [])], emceeNames, false).map((c) => c.label)
    expect(labels).toEqual([MISSING_JUDGE, 'Judge Batas', 'Judge Batas (2)'])
  })
})
