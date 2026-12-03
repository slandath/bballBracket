import type { Match } from './data/types'
import { describe, expect, it } from 'vitest'
import { evaluateUserPicks, scoreUserPics } from './results_comparison'

function makeMatch(overrides: Partial<Match> & { id: string }): Match {
  return {
    roundIndex: 0,
    order: 0,
    sides: [],
    matchStatus: 'final',
    prediction: null,
    result: null,
    ...overrides,
  }
}

describe('scoreUserPics', () => {
  it('counts picks that match the result', () => {
    const matches = [
      makeMatch({ id: 'm1', prediction: 'team-a', result: 'team-a' }),
      makeMatch({ id: 'm2', prediction: 'team-b', result: 'team-b' }),
      makeMatch({ id: 'm3', prediction: 'team-c', result: 'team-d' }),
    ]
    expect(scoreUserPics(matches).correctPicks).toBe(2)
  })

  it('counts nothing when no picks match', () => {
    const matches = [
      makeMatch({ id: 'm1', prediction: 'team-a', result: 'team-b' }),
      makeMatch({ id: 'm2', prediction: 'team-a', result: null }),
    ]
    expect(scoreUserPics(matches).correctPicks).toBe(0)
  })

  it('returns zero for an empty match list', () => {
    expect(scoreUserPics([]).correctPicks).toBe(0)
  })
})

describe('evaluateUserPicks', () => {
  it('merges results and sides from actuals into the user bracket', () => {
    const userBracket = {
      rounds: [],
      teams: {},
      matches: [makeMatch({ id: 'm1', prediction: 'team-a', result: null, sides: [] })],
    }
    const actuals = [
      makeMatch({
        id: 'm1',
        result: 'team-a',
        matchStatus: 'final',
        sides: [{ teamId: 'team-a', score: 80, isWinner: true }],
      }),
    ]
    const merged = evaluateUserPicks(userBracket, actuals)
    const matches = merged?.matches
    expect(matches).toHaveLength(1)
    expect(matches?.[0].result).toBe('team-a')
    expect(matches?.[0].sides).toHaveLength(1)
    expect(matches?.[0].prediction).toBe('team-a')
  })

  it('drops matches that have no corresponding actual result', () => {
    const userBracket = {
      rounds: [],
      teams: {},
      matches: [makeMatch({ id: 'm1', prediction: 'team-a' })],
    }
    const merged = evaluateUserPicks(userBracket, [])
    expect(merged?.matches).toHaveLength(0)
  })

  it('drops matches whose actual result is missing and not scheduled', () => {
    const userBracket = {
      rounds: [],
      teams: {},
      matches: [makeMatch({ id: 'm1', prediction: 'team-a' })],
    }
    const actuals = [makeMatch({ id: 'm1', result: null, matchStatus: 'postponed' })]
    const merged = evaluateUserPicks(userBracket, actuals)
    expect(merged?.matches).toHaveLength(0)
  })

  it('keeps scheduled matches with a null result', () => {
    const userBracket = {
      rounds: [],
      teams: {},
      matches: [makeMatch({ id: 'm1', prediction: 'team-a' })],
    }
    const actuals = [makeMatch({ id: 'm1', result: null, matchStatus: 'scheduled' })]
    const merged = evaluateUserPicks(userBracket, actuals)
    const matches = merged?.matches
    expect(matches).toHaveLength(1)
    expect(matches?.[0].result).toBeNull()
    expect(matches?.[0].prediction).toBe('team-a')
  })
})
