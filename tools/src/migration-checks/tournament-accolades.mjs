// Tournament accolades: the final and the semifinals add accolades to the
// emcees they place, and the accolades follow corrections, renames and deletes
// without touching the ones typed by hand.

export default async ({ db, as, check, rejects, equal, one, users: { superadmin, admin } }) => {
  const ids = {}
  const setMatch = (tournament, round, position, side1, side2, winner) =>
    db.query(`select public.set_tournament_match($1, $2, $3, $4, $5, null, $6)`, [tournament, round, position, side1, side2, winner])
  const accolades = async (...aliases) => {
    const found = {}
    for (const alias of aliases) {
      found[alias] = (await one(`select accolades from public.emcees where id = $1`, [ids[alias]])).accolades
    }
    return found
  }

  await check('accolades: seed a singles and a team bracket', () =>
    as('authenticated', admin, async () => {
      ids.league = (await one(`insert into public.leagues (name) values ('Accolade League') returning id`)).id
      for (const alias of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']) {
        ids[alias] = (await one(`insert into public.emcees (alias, accolades) values ($1, $2) returning id`, [
          `Accolade${alias}`,
          alias === 'A' ? ['Hall of Fame', '🏆 Acco Cup Champion'] : [],
        ])).id
      }
      ids.cup = (await one(`insert into public.tournaments (name, league_id, size) values ('Acco Cup', $1, 8) returning id`, [ids.league])).id
      ids.duo = (await one(`insert into public.tournaments (name, league_id, type, size) values ('Acco Duo', $1, 'TWO_VS_TWO', 4) returning id`, [ids.league])).id
    }),
  )

  await check('accolades: opening rounds give none, a semifinal places its loser', () =>
    as('authenticated', admin, async () => {
      await setMatch(ids.cup, 1, 1, [ids.A], [ids.B], 1)
      await setMatch(ids.cup, 1, 2, [ids.C], [ids.D], 1)
      await setMatch(ids.cup, 1, 3, [ids.E], [ids.F], 1)
      await setMatch(ids.cup, 1, 4, [ids.G], [ids.H], 1)
      equal(await accolades('B', 'D'), { B: [], D: [] }, 'quarterfinal losers')
      await setMatch(ids.cup, 2, 1, null, null, 1)
      await setMatch(ids.cup, 2, 2, null, null, 1)
      equal(await accolades('C', 'E', 'G'), { C: ['🥉 Acco Cup Semi-Finalist'], E: [], G: ['🥉 Acco Cup Semi-Finalist'] }, 'semifinals')
    }),
  )

  await check('accolades: the final gives champion and finalist, each once', () =>
    as('authenticated', admin, async () => {
      await setMatch(ids.cup, 3, 1, null, null, 1)
      equal(await accolades('A', 'E'), { A: ['Hall of Fame', '🏆 Acco Cup Champion'], E: ['🥈 Acco Cup Finalist'] }, 'final')
    }),
  )

  await check('accolades: follow a corrected and a cleared result', () =>
    as('authenticated', admin, async () => {
      await setMatch(ids.cup, 3, 1, null, null, 2)
      equal(await accolades('A', 'E'), { A: ['Hall of Fame', '🥈 Acco Cup Finalist'], E: ['🏆 Acco Cup Champion'] }, 'swapped')
      await setMatch(ids.cup, 3, 1, null, null, null)
      equal(await accolades('A', 'E'), { A: ['Hall of Fame'], E: [] }, 'cleared')
      await setMatch(ids.cup, 2, 1, null, null, 2)
      equal(await accolades('A', 'C'), { A: ['Hall of Fame', '🥉 Acco Cup Semi-Finalist'], C: [] }, 'semifinal corrected')
      await setMatch(ids.cup, 3, 1, null, null, 1)
      equal(await accolades('C', 'E'), { C: ['🏆 Acco Cup Champion'], E: ['🥈 Acco Cup Finalist'] }, 'decided again')
    }),
  )

  await check('accolades: both members of a team get them', () =>
    as('authenticated', admin, async () => {
      await setMatch(ids.duo, 1, 1, [ids.A, ids.B], [ids.C, ids.D], 1)
      await setMatch(ids.duo, 1, 2, [ids.E, ids.F], [ids.G, ids.H], 1)
      await setMatch(ids.duo, 2, 1, null, null, 1)
      equal(
        await accolades('B', 'D', 'F'),
        { B: ['🏆 Acco Duo Champion'], D: ['🥉 Acco Duo Semi-Finalist'], F: ['🥈 Acco Duo Finalist'] },
        'team accolades',
      )
      equal((await accolades('C')).C, ['🏆 Acco Cup Champion', '🥉 Acco Duo Semi-Finalist'], 'several accolades')
    }),
  )

  const linked = async (alias) =>
    (await one(`select public.web_emcee_detail($1) ->> 'accoladeTournaments' as links`, [ids[alias]])).links

  await check('accolades: a visitor gets the tournament behind each one', () =>
    as('anon', null, async () => {
      const links = JSON.parse(await linked('C'))
      equal(
        links.map(({ accolade, _id }) => [accolade, _id]),
        [['🏆 Acco Cup Champion', ids.cup], ['🥉 Acco Duo Semi-Finalist', ids.duo]],
        'both tournaments, in order',
      )
      equal(links[0].slug, 'acco-cup', 'slug')
      equal(
        JSON.parse(await linked('A')).some(({ accolade }) => accolade === 'Hall of Fame'),
        false,
        'hand-typed accolade has no tournament',
      )
    }),
  )

  await check('accolades: follow a rename and a delete', async () => {
    await as('authenticated', admin, () => db.query(`update public.tournaments set name = 'Acco Cup 2026 ' where id = $1`, [ids.cup]))
    equal((await accolades('C')).C, ['🏆 Acco Cup 2026 Champion', '🥉 Acco Duo Semi-Finalist'], 'renamed in place')
    equal(JSON.parse(await linked('C')).map(({ _id }) => _id), [ids.cup, ids.duo], 'still linked after the rename')
    await as('authenticated', superadmin, () => db.query(`delete from public.tournaments where id = any($1)`, [[ids.cup, ids.duo]]))
    equal(await accolades('A', 'B', 'C', 'G'), { A: ['Hall of Fame'], B: [], C: [], G: [] }, 'only the hand-typed one is left')
  })

  await check('accolades: clients cannot run the sync', () =>
    as('authenticated', admin, () =>
      rejects(db.query(`select public.sync_tournament_accolades($1)`, [ids.cup]), 'permission denied'),
    ),
  )
}
