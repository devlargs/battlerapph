import { describe, expect, it } from 'vitest'
import { battleEmceeGroups } from '../index'

const em = (id: string, wins = 0, losses = 0) => ({ _id: id, alias: id, wins, losses })
const shape = (groups: ReturnType<typeof battleEmceeGroups>) =>
  groups.map((group) => ({
    ids: group.emcees.map((emcee) => emcee._id),
    record: group.record,
  }))

describe('battleEmceeGroups', () => {
  it('gives each one-on-one emcee their record', () => {
    const battle = { type: 'ONE_VS_ONE', emcees: [em('a', 13, 6), em('b', 0, 1)] }
    expect(shape(battleEmceeGroups(battle))).toEqual([
      { ids: ['a'], record: { label: 'Record', wins: 13, losses: 6 } },
      { ids: ['b'], record: { label: 'Record', wins: 0, losses: 1 } },
    ])
  })

  it('groups a 2v2 with a result into sides with team records', () => {
    const battle = {
      type: 'TWO_VS_TWO',
      emcees: [em('a'), em('b'), em('c'), em('d')],
      teams: [
        { emceeIds: ['a', 'c'], wins: 3, losses: 2 },
        { emceeIds: ['b', 'd'], wins: 0, losses: 1 },
      ],
    }
    expect(shape(battleEmceeGroups(battle))).toEqual([
      { ids: ['a', 'c'], record: { label: 'Team record', wins: 3, losses: 2 } },
      { ids: ['b', 'd'], record: { label: 'Team record', wins: 0, losses: 1 } },
    ])
  })

  it('lists 2v2 emcees with no record when sides are unknown', () => {
    const battle = { type: 'TWO_VS_TWO', emcees: [em('a', 5, 1), em('b'), em('c'), em('d')], teams: null }
    expect(shape(battleEmceeGroups(battle))).toEqual(
      ['a', 'b', 'c', 'd'].map((id) => ({ ids: [id], record: null })),
    )
  })

  it('gives 1v1v1 emcees their one-on-one record', () => {
    const battle = { type: 'ONE_VS_ONE_VS_ONE', emcees: [em('a', 2, 1), em('b'), em('c')] }
    expect(battleEmceeGroups(battle).map((group) => group.record?.label)).toEqual([
      '1v1 record',
      '1v1 record',
      '1v1 record',
    ])
  })

  it('gives Royal Rumble emcees their one-on-one record', () => {
    const battle = { type: 'ROYAL_RUMBLE', emcees: [em('a', 2, 1), em('b'), em('c')] }
    expect(battleEmceeGroups(battle).map((group) => group.record?.label)).toEqual([
      '1v1 record',
      '1v1 record',
      '1v1 record',
    ])
  })
})
