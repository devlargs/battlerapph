// Tournaments: single-elimination brackets. The bracket's matches exist from
// creation, only opening-round sides are stored, later sides come from the
// winners, a bound battle must be exactly the match's emcees, its result
// decides the winner, and a match is locked once the next round has used it.

export default async ({ db, as, check, rejects, equal, one, users: { superadmin, admin } }) => {
  const ids = {}
  let video = 0
  const battle = (name, type, emcees, winners, extra = {}) =>
    one(`select id from public.save_battle(null, $1, $2, $3)`, [
      JSON.stringify({
        name,
        type,
        promo: false,
        event_id: ids.event,
        youtube_video_urls: [`https://www.youtube.com/watch?v=tourneyvd${String(++video).padStart(2, '0')}`],
        ...extra,
      }),
      emcees,
      winners,
    ])
  const setMatch = (tournament, round, position, side1, side2, battleId, winner) =>
    db.query(`select public.set_tournament_match($1, $2, $3, $4, $5, $6, $7)`, [
      tournament,
      round,
      position,
      side1,
      side2,
      battleId,
      winner,
    ])
  const match = (tournament, round, position) =>
    one(`select battle_id, winner_side from public.tournament_matches where tournament_id = $1 and round = $2 and position = $3`, [
      tournament,
      round,
      position,
    ])
  const side = async (tournament, round, position, s) =>
    (await one(`select public.tournament_side_emcees($1, $2, $3, $4) as e`, [tournament, round, position, s])).e

  await check('tournaments: seed a league, emcees, battles and a 4-entrant bracket', () =>
    as('authenticated', admin, async () => {
      ids.league = (await one(`insert into public.leagues (name) values ('Tourney League') returning id`)).id
      ids.venue = (await one(`insert into public.locations (name, address, province, is_complete) values ('Tourney Hall', '1 Hall St', 'Metro Manila', true) returning id`)).id
      ids.event = (await one(`insert into public.events (name, date, league_id, location_id, is_complete) values ('Tourney Night', '2026-03-01', $1, $2, true) returning id`, [ids.league, ids.venue])).id
      for (const alias of ['TA', 'TB', 'TC', 'TD', 'TE', 'TF', 'TG', 'TH']) {
        ids[alias] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [`Tourney${alias}`])).id
      }
      ids.ab = (await battle('Tourney TA vs TB', 'ONE_VS_ONE', [ids.TA, ids.TB], [ids.TB])).id
      ids.cd = (await battle('Tourney TC vs TD', 'ONE_VS_ONE', [ids.TC, ids.TD], [ids.TC])).id
      ids.ac = (await battle('Tourney TA vs TC', 'ONE_VS_ONE', [ids.TA, ids.TC], [ids.TA])).id
      ids.promo = (await battle('Tourney TA vs TB promo', 'ONE_VS_ONE', [ids.TA, ids.TB], [], { promo: true })).id
      ids.team = (await battle('Tourney TA TB vs TC TD', 'TWO_VS_TWO', [ids.TA, ids.TB, ids.TC, ids.TD], [ids.TA, ids.TB])).id
      ids.t = (await one(`insert into public.tournaments (name, league_id, type, size) values ('Tourney Cup', $1, 'ONE_VS_ONE', 4) returning id, slug`, [ids.league])).id
      ids.big = (await one(`insert into public.tournaments (name, league_id, size) values ('Tourney Big', $1, 16) returning id`, [ids.league])).id
      ids.duo = (await one(`insert into public.tournaments (name, league_id, type, size) values ('Tourney Duo', $1, 'TWO_VS_TWO', 4) returning id`, [ids.league])).id
    }),
  )

  await check('tournaments: matches are created for every round', async () => {
    const rows = (await db.query(`select round, count(*)::int as n from public.tournament_matches where tournament_id = $1 group by round order by round`, [ids.big])).rows
    equal(rows.map((r) => [r.round, r.n]), [[1, 8], [2, 4], [3, 2], [4, 1]], '16-entrant rounds')
    equal((await one(`select slug from public.tournaments where id = $1`, [ids.t])).slug, 'tourney-cup', 'slug')
  })

  await check('tournaments: name unique ignoring case, format and size fixed', () =>
    as('authenticated', admin, async () => {
      await rejects(db.query(`insert into public.tournaments (name, league_id) values ('tourney cup ', $1)`, [ids.league]), 'tournament_name_taken')
      await rejects(db.query(`update public.tournaments set size = 8 where id = $1`, [ids.t]), 'tournament_fixed')
      await rejects(db.query(`update public.tournaments set type = 'TWO_VS_TWO' where id = $1`, [ids.t]), 'tournament_fixed')
      await rejects(db.query(`insert into public.tournaments (name, league_id, type) values ('Tourney Rumble', $1, 'ROYAL_RUMBLE')`, [ids.league]), 'check')
      await db.query(`update public.tournaments set name = 'Tourney Cup', is_complete = true where id = $1`, [ids.t])
    }),
  )

  await check('tournaments: opening sides need the right size and unique emcees', () =>
    as('authenticated', admin, async () => {
      await rejects(setMatch(ids.duo, 1, 1, [ids.TA], [ids.TC, ids.TD], null, null), 'tournament_side_size')
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TA], null, null), 'tournament_emcee_duplicate')
      await setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], null, null)
      await rejects(setMatch(ids.t, 1, 2, [ids.TA], [ids.TD], null, null), 'tournament_emcee_duplicate')
      await setMatch(ids.t, 1, 2, [ids.TC], [], null, null)
      equal(await side(ids.t, 1, 1, 1), [ids.TA], 'side 1 stored')
      await rejects(setMatch(ids.t, 2, 1, [ids.TA], [], null, null), 'tournament_sides_fixed')
    }),
  )

  await check('tournaments: battles and winners need both sides', () =>
    as('authenticated', admin, async () => {
      await rejects(setMatch(ids.t, 1, 2, [ids.TC], [], null, 1), 'tournament_sides_unknown')
      await rejects(setMatch(ids.t, 2, 1, null, null, ids.ac, null), 'tournament_sides_unknown')
    }),
  )

  await check('tournaments: a bound battle must fit the match', () =>
    as('authenticated', admin, async () => {
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], ids.cd, null), 'tournament_battle_mismatch')
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], ids.promo, null), 'tournament_battle_promo')
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], ids.team, null), 'tournament_battle_type')
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], ids.ab, 1), 'tournament_winner_mismatch')
      await setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], ids.ab, null)
      equal(await match(ids.t, 1, 1), { battle_id: ids.ab, winner_side: 2 }, 'winner taken from the battle')
    }),
  )

  await check('tournaments: a winner without a battle, and winners advance', () =>
    as('authenticated', admin, async () => {
      await setMatch(ids.t, 1, 2, [ids.TC], [ids.TD], null, 1)
      equal(await side(ids.t, 2, 1, 1), [ids.TB], 'final side 1 is the winner of match 1')
      equal(await side(ids.t, 2, 1, 2), [ids.TC], 'final side 2 is the winner of match 2')
      await setMatch(ids.t, 1, 2, [ids.TC], [ids.TD], null, 2)
      equal(await side(ids.t, 2, 1, 2), [ids.TD], 'changed winner moves on while the final is open')
      await setMatch(ids.t, 1, 2, [ids.TC], [ids.TD], ids.cd, null)
      equal((await match(ids.t, 1, 2)).winner_side, 1, 'battle result fills the winner')
    }),
  )

  await check('tournaments: a battle is bound once, and a used match is locked', () =>
    as('authenticated', admin, async () => {
      await setMatch(ids.big, 1, 1, [ids.TA], [ids.TB], null, null)
      const part = (await battle('Tourney TA vs TB pt. 2', 'ONE_VS_ONE', [ids.TA, ids.TB], [], { part_of: ids.ab, part_number: 2 })).id
      await rejects(setMatch(ids.big, 1, 1, [ids.TA], [ids.TB], part, null), 'tournament_battle_part')
      await rejects(setMatch(ids.big, 1, 1, [ids.TA], [ids.TB], ids.ab, null), 'tournament_battle_taken')
      await setMatch(ids.t, 2, 1, null, null, null, 1)
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TB], ids.ab, 1), 'tournament_match_locked')
      await rejects(setMatch(ids.t, 1, 2, [ids.TC], [ids.TD], null, null), 'tournament_match_locked')
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TE], null, null), 'tournament_match_locked')
      await setMatch(ids.t, 2, 1, null, null, null, null)
      await rejects(setMatch(ids.t, 1, 1, [ids.TA], [ids.TE], ids.ab, null), 'tournament_match_decided')
      await setMatch(ids.t, 2, 1, null, null, null, 2)
      equal(await side(ids.t, 2, 1, 2), [ids.TC], 'champion side')
    }),
  )

  await check('tournaments: complete follows the winner of the final', () =>
    as('authenticated', admin, async () => {
      const complete = async (id) => (await one(`select is_complete from public.tournaments where id = $1`, [id])).is_complete
      equal(await complete(ids.t), true, 'complete once the final is decided')
      await db.query(`update public.tournaments set is_complete = false where id = $1`, [ids.t])
      equal(await complete(ids.t), true, 'stays complete while the final has a winner')
      await setMatch(ids.t, 2, 1, null, null, null, null)
      equal(await complete(ids.t), false, 'ongoing again without a winner')
      await setMatch(ids.t, 2, 1, null, null, null, 2)
      equal(await complete(ids.t), true, 'complete again')
      equal(await complete(ids.big), false, 'an opening match does not complete a tournament')
      await db.query(`update public.tournaments set is_complete = true where id = $1`, [ids.duo])
      equal(await complete(ids.duo), true, 'can be marked complete without a champion')
      await db.query(`update public.tournaments set is_complete = false where id = $1`, [ids.duo])
    }),
  )

  await check('tournaments: deleting a battle unbinds it and keeps the winner', async () => {
    const extra = (await as('authenticated', admin, () => battle('Tourney TE vs TF', 'ONE_VS_ONE', [ids.TE, ids.TF], [ids.TE]))).id
    await as('authenticated', admin, async () => {
      await setMatch(ids.big, 1, 2, [ids.TE], [ids.TF], extra, null)
    })
    await as('authenticated', superadmin, () => db.query(`delete from public.battles where id = $1`, [extra]))
    equal(await match(ids.big, 1, 2), { battle_id: null, winner_side: 1 }, 'unbound, winner kept')
  })

  await check('tournaments: year commenced is optional and a sane year', () =>
    as('authenticated', admin, async () => {
      equal((await one(`select year_commenced from public.tournaments where id = $1`, [ids.t])).year_commenced, null, 'unset by default')
      await db.query(`update public.tournaments set year_commenced = 2026 where id = $1`, [ids.t])
      await rejects(db.query(`update public.tournaments set year_commenced = 26 where id = $1`, [ids.big]), 'check')
    }),
  )

  await check('tournaments: website list, filters and bracket', () =>
    as('anon', null, async () => {
      const list = async (league, year) =>
        (await one(`select public.web_tournaments($1, $2) as r`, [league, year])).r
      const all = await list(ids.league, null)
      equal(all.hits.map((h) => h.name), ['Tourney Big', 'Tourney Duo', 'Tourney Cup'], 'undated first, then newest')
      const cup = all.hits[2]
      equal(cup.champion.map((c) => c.alias), ['TourneyTC'], 'champion')
      equal(cup.champion.map((c) => c.image), [null], 'champion image')
      equal(cup.runnerUp.map((c) => c.alias), ['TourneyTB'], 'runner-up')
      equal(all.hits[0].runnerUp, null, 'no runner-up yet')
      equal([cup.startDate?.slice(0, 10), cup.endDate?.slice(0, 10)], ['2026-03-01', '2026-03-01'], 'dates from bound battles')
      equal([cup.leagueName, cup.size, cup.type, cup.isComplete], ['Tourney League', 4, 'ONE_VS_ONE', true], 'fields')
      equal(all.hits[0].champion, null, 'no champion yet')
      equal(all.hits[0].startDate, null, 'undated')
      equal([cup.yearCommenced, all.hits[0].yearCommenced], [2026, null], 'year commenced in list')
      equal((await list(ids.league, 2026)).hits.map((h) => h.name), ['Tourney Cup'], 'year filter')
      equal((await list(ids.league, 2025)).hits, [], 'no tournament that year')
      equal(all.years.includes(2026), true, 'years')
      equal(all.leagues.some((l) => l._id === ids.league), true, 'leagues with tournaments')
      equal((await list('leg_none', null)).hits, [], 'league filter')

      const detail = async (handle) => (await one(`select public.web_tournament_detail($1) as r`, [handle])).r
      const bracket = await detail('tourney-cup')
      equal(bracket._id, ids.t, 'by slug')
      equal((await detail(ids.t)).slug, 'tourney-cup', 'by id')
      equal(bracket.matches.length, 3, 'matches')
      equal(bracket.matches[2], { round: 2, position: 1, battleId: null, winnerSide: 2 }, 'final')
      equal(bracket.entrants.length, 4, 'entrants')
      equal(bracket.emcees.map((e) => e.alias).sort(), ['TourneyTA', 'TourneyTB', 'TourneyTC', 'TourneyTD'], 'emcees')
      equal(bracket.emcees.every((e) => 'image' in e), true, 'emcee images')
      equal(bracket.battles.map((b) => b._id).sort(), [ids.ab, ids.cd].sort(), 'bound battles')
      equal(bracket.league.name, 'Tourney League', 'league')
      equal(bracket.yearCommenced, 2026, 'year commenced on detail')
      equal(await detail('no-such-tournament'), null, 'unknown')
      equal(bracket.venues.map((v) => [v._id, v.name, v.address, v.province]), [[ids.venue, 'Tourney Hall', '1 Hall St', 'Metro Manila']], 'each venue once')
      equal((await detail(ids.duo)).venues, [], 'no venues without battles')
      equal([bracket.previous, bracket.next], [null, null], 'tournaments without a year are not neighbours')
    }),
  )

  await check('tournaments: previous and next follow the league and the year', async () => {
    await as('authenticated', admin, async () => {
      const other = (await one(`insert into public.leagues (name) values ('Tourney Other League') returning id`)).id
      await db.query(`insert into public.tournaments (name, league_id, year_commenced) values ('Tourney Other 2025', $1, 2025)`, [other])
      await db.query(`insert into public.tournaments (name, league_id, year_commenced) values ('Tourney Old', $1, 2020)`, [ids.league])
      await db.query(`update public.tournaments set year_commenced = 2024 where id = $1`, [ids.duo])
      await db.query(`update public.tournaments set year_commenced = 2026 where id = $1`, [ids.big])
    })
    await as('anon', null, async () => {
      const names = async (id) => {
        const r = (await one(`select public.web_tournament_detail($1) as r`, [id])).r
        return [r.previous?.name ?? null, r.next?.name ?? null]
      }
      equal(await names(ids.t), ['Tourney Duo', 'Tourney Big'], 'same year: the undated one comes after')
      equal(await names(ids.duo), ['Tourney Old', 'Tourney Cup'], 'middle')
      equal(await names(ids.big), ['Tourney Cup', null], 'last')
    })
  })

  await check('tournaments: sitemap lists every tournament, dated by its latest match', async () => {
    await db.query(`set session_replication_role = replica`)
    await db.query(`update public.tournaments set updated_at = '2026-01-01T00:00:00Z' where id = $1`, [ids.t])
    await db.query(`update public.tournament_matches set updated_at = '2026-02-01T00:00:00Z' where tournament_id = $1`, [ids.t])
    await db.query(`update public.tournament_matches set updated_at = '2026-05-06T00:00:00Z' where tournament_id = $1 and round = 1 and position = 1`, [ids.t])
    await db.query(`set session_replication_role = origin`)
    await as('anon', null, async () => {
      const page = (await one(`select public.web_sitemap_page('tournaments', 1000, 0) as r`)).r
      const total = (await one(`select count(*)::int as n from public.tournaments`)).n
      equal(page.totalCount, total, 'every tournament')
      const cup = page.items.find((item) => item.handle === 'tourney-cup')
      equal(new Date(cup.updatedAt).toISOString(), '2026-05-06T00:00:00.000Z', 'date is the latest match')
      const index = (await one(`select public.web_sitemap_index(10000) as r`)).r
      equal(index.tournaments.length, 1, 'one tournaments slice')
    })
  })

  await check('tournaments: access rules', async () => {
    await as('anon', null, async () => {
      equal((await one(`select count(*)::int as n from public.tournament_matches where tournament_id = $1`, [ids.t])).n, 3, 'anon reads matches')
      await rejects(db.query(`insert into public.tournaments (name, league_id) values ('Tourney Anon', $1)`, [ids.league]), 'row-level security')
      await rejects(setMatch(ids.big, 1, 3, [ids.TG], [ids.TH], null, null), 'permission denied')
    })
    await as('authenticated', admin, async () => {
      await rejects(db.query(`insert into public.tournament_matches (tournament_id, round, position) values ($1, 9, 1)`, [ids.t]), 'row-level security')
      await db.query(`delete from public.tournaments where id = $1`, [ids.t])
      equal((await one(`select count(*)::int as n from public.tournaments where id = $1`, [ids.t])).n, 1, 'admin delete does nothing')
    })
    await as('authenticated', superadmin, () => db.query(`delete from public.tournaments where id = $1`, [ids.t]))
    equal((await one(`select count(*)::int as n from public.tournament_matches where tournament_id = $1`, [ids.t])).n, 0, 'matches cascade')
    equal((await one(`select count(*)::int as n from public.tournament_entrants where tournament_id = $1`, [ids.t])).n, 0, 'entrants cascade')
    equal((await one(`select count(*)::int as n from public.battles where id = any($1)`, [[ids.ab, ids.cd]])).n, 2, 'battles kept')
  })
}
