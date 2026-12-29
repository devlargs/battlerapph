const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const manilaMonth = (date) => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit' }).formatToParts(date)
    return `${parts.find((p) => p.type === 'year').value}-${parts.find((p) => p.type === 'month').value}`
  }
  const month = manilaMonth(new Date())

  await check('web: seed a battle with verses, groups, references and judging', () =>
    as('authenticated', users.admin, async () => {
      ids.league = (await one(`insert into public.leagues (name) values ('Web League') returning id`)).id
      ids.location = (await one(`insert into public.locations (name, address, province, region, image, is_complete) values ('Web Venue', 'Makati', 'Metro Manila', 'NCR', 'https://cdn.example.com/venue.webp', true) returning id`)).id
      ids.event = (await one(`insert into public.events (name, league_id, location_id, date, is_complete) values ('Web Event', $1, $2, now(), true) returning id`, [ids.league, ids.location])).id
      ids.alpha = (await one(`insert into public.emcees (alias, first_name, image, other_aliases) values ('WebAlpha', 'Juan', 'https://cdn.example.com/alpha.webp', '{Alfa}') returning id`)).id
      ids.bravo = (await one(`insert into public.emcees (alias, short_description) values ('WebBravo', 'Kilala sa punchline') returning id`)).id
      ids.judge = (await one(`insert into public.judges (name) values ('Web Judge') returning id`)).id
      const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({
          name: 'WebAlpha vs WebBravo',
          type: 'ONE_VS_ONE',
          promo: false,
          event_id: ids.event,
          youtube_video_urls: ['https://www.youtube.com/watch?v=webwebweb01'],
          verse: '<p>Kanta</p>',
        }),
        [ids.alpha, ids.bravo],
        [ids.alpha],
      ])
      ids.battle = battle.id
      const verses = [
        { id: 1, uid: 'wln_1', timestamp: 10, roundNumber: 1, speaker: 'WebAlpha', text: 'Bumabagsak ang ulan sa kalsada' },
        { id: 2, uid: 'wln_2', timestamp: 14, roundNumber: 1, speaker: 'WebAlpha', text: 'Tumatama ang tugma sa entablado' },
        { id: 3, uid: 'wln_3', timestamp: 20, roundNumber: 1, speaker: 'WebBravo', text: 'Sagot ko sa ulan ay payong' },
      ]
      const tags = [{ id: 'rt_1', lineId: 1, syllables: [{ word: 'ulan', color: '#38bdf8', start: 15, end: 19 }] }]
      const groups = [{ id: 'vgr_web', roundNumber: 1, speaker: 'WebAlpha', startLineId: 1, endLineId: 2, startLineUid: 'wln_1', endLineUid: 'wln_2', label: 'Ulan scheme', techniques: ['multis'] }]
      const references = [
        { id: 'vrf_web1', scope: 'line', kind: 'line-reference', lineId: 3, lineUid: 'wln_3', targetLineId: 1, targetLineUid: 'wln_1' },
        { id: 'vrf_web2', scope: 'line', kind: 'line-reference', lineId: 3, lineUid: 'wln_3', targetLineId: 1, targetLineUid: 'wln_1' },
        { id: 'vrf_web3', scope: 'highlight', kind: 'highlight-emcee', lineId: 2, lineUid: 'wln_2', targetEmceeId: ids.bravo },
        { id: 'vrf_web5', scope: 'highlight', kind: 'highlight-league', lineId: 2, lineUid: 'wln_2', targetLeagueId: ids.league },
        { id: 'vrf_web6', scope: 'highlight', kind: 'highlight-event', lineId: 2, lineUid: 'wln_2', targetEventId: ids.event },
        { id: 'vrf_web4', scope: 'verse-group', kind: 'verse-group-parody', lineId: 3, lineUid: 'wln_3', targetVerseGroupId: 'vgr_web' },
      ]
      await db.query(`select public.save_battle_verses($1, $2, $3, $4, $5)`, [ids.battle, JSON.stringify(verses), JSON.stringify(tags), JSON.stringify(groups), JSON.stringify(references)])
      await db.query(`update public.battles set status = 'PUBLISHED', youtube_views = 5000, judging = $2 where id = $1`, [
        ids.battle,
        JSON.stringify([{ judgeId: ids.judge, content: 'Alpha took it', votedFor: [ids.alpha] }, { judgeId: ids.bravo, content: 'Close', votedFor: [ids.alpha] }]),
      ])
      await db.query(`insert into public.featured_battles (month_year, battle_id) values ($1, $2)`, [month, ids.battle])
    }),
  )

  await check('web: battle detail by slug and by id, in the API shape', () =>
    as('anon', null, async () => {
      const bySlug = await rpc(db, 'web_battle_detail', ['webalpha-vs-webbravo'])
      const byId = await rpc(db, 'web_battle_detail', [ids.battle])
      equal(bySlug._id, ids.battle, 'by slug')
      equal(byId.slug, 'webalpha-vs-webbravo', 'by id')
      equal(bySlug.youtubeId, 'webwebweb01', 'youtubeId')
      equal(bySlug.emcees.map((e) => [e._id, e.wins, e.losses]), [[ids.alpha, 0, 0], [ids.bravo, 0, 0]], 'Web League battles are not in the FlipTop record')
      equal(bySlug.emcees[0].image, 'https://cdn.example.com/alpha.webp', 'image url as stored')
      equal(bySlug.winners.map((e) => e._id), [ids.alpha], 'winners')
      equal([bySlug.event._id, bySlug.event.league.name, bySlug.event.location.name], [ids.event, 'Web League', 'Web Venue'], 'event')
      equal(bySlug.verses.length, 3, 'verses')
      equal(bySlug.rhymeTags[0].lineId, 1, 'rhyme tags')
      equal(bySlug.verseGroups[0], { id: 'vgr_web', label: 'Ulan scheme', explanation: null, roundNumber: 1, speaker: 'WebAlpha', startLineId: 1, endLineId: 2, techniques: ['multis'] }, 'verse group')
      const line = bySlug.references.find((r) => r.id === 'vrf_web1')
      equal([line.targetTimestamp, line.targetLineText, line.linkBattleId, line.linkBattleName], [10, 'Bumabagsak ang ulan sa kalsada', ids.battle, null], 'line reference resolved')
      const parody = bySlug.references.find((r) => r.id === 'vrf_web4')
      equal([parody.targetTimestamp, parody.targetLineText], [10, 'Ulan scheme'], 'group reference resolved')
      equal(bySlug.judging.map((j) => j.judge.alias), ['Web Judge', 'WebBravo'], 'judges resolved')
      equal(bySlug.judging.map((j) => j.judge.slug), [null, 'webbravo'], 'only a judge who is an emcee has a slug')
      const slugsOf = (id) => {
        const { targetEmceeSlug, targetLeagueSlug, targetEventSlug } = bySlug.references.find((r) => r.id === id)
        return [targetEmceeSlug, targetLeagueSlug, targetEventSlug]
      }
      equal([slugsOf('vrf_web3'), slugsOf('vrf_web5'), slugsOf('vrf_web6')], [['webbravo', null, null], [null, 'web-league', null], [null, null, 'web-event']], 'highlighted records by slug')
      equal(await rpc(db, 'web_battle_detail', ['no-such-battle']), null, 'missing battle is null')
    }),
  )

  await check('web: battle video publish time and duration', async () => {
    await db.query(`update public.battles set youtube_published_at = '2012-03-04T05:06:07Z', youtube_duration_seconds = 725 where id = $1`, [ids.battle])
    const detail = await as('anon', null, () => rpc(db, 'web_battle_detail', [ids.battle]))
    equal(new Date(detail.youtubePublishedAt).toISOString(), '2012-03-04T05:06:07.000Z', 'publish time')
    equal(detail.youtubeDurationSeconds, 725, 'duration')
    if (!detail.createdAt) throw new Error('createdAt missing')
    await db.query(`update public.battles set youtube_views = 6000 where id = $1`, [ids.battle])
    equal((await one(`select youtube_duration_seconds as d from public.battles where id = $1`, [ids.battle])).d, 725, 'kept when the video is unchanged')
    await db.query(`update public.battles set youtube_video_urls = array['https://www.youtube.com/watch?v=webwebweb02'] where id = $1`, [ids.battle])
    const row = await one(`select youtube_published_at, youtube_duration_seconds from public.battles where id = $1`, [ids.battle])
    equal([row.youtube_published_at, row.youtube_duration_seconds], [null, null], 'cleared when the first video changes')
    await db.query(`update public.battles set youtube_video_urls = array['https://www.youtube.com/watch?v=webwebweb01'] where id = $1`, [ids.battle])
  })

  await check('web: emcee, event and location pages', () =>
    as('anon', null, async () => {
      const emcee = await rpc(db, 'web_emcee_detail', ['webalpha'])
      equal([emcee._id, emcee.wins, emcee.losses, emcee.winRate, emcee.updatedBy.username.length > 0], [ids.alpha, 0, 0, 0, true], 'emcee detail (Web League is not FlipTop)')
      equal(await rpc(db, 'web_emcee_detail', ['nobody']), null, 'missing emcee')
      const battles = await rpc(db, 'web_emcee_battles', [ids.bravo])
      equal(battles.map((b) => [b._id, b.winners[0]._id, b.event.league.name]), [[ids.battle, ids.alpha, 'Web League']], 'emcee battles')
      const event = await rpc(db, 'web_event_detail', ['web-event'])
      equal([event._id, event.league.slug, event.location.slug], [ids.event, 'web-league', 'web-venue'], 'event detail')
      equal((await rpc(db, 'web_event_battles', [ids.event])).map((b) => b.name), ['WebAlpha vs WebBravo'], 'event battles')
      const location = await rpc(db, 'web_location_detail', [ids.location])
      equal([location.slug, location.imageSource, location.province], ['web-venue', 'https://cdn.example.com/venue.webp', 'Metro Manila'], 'location detail')
      equal((await rpc(db, 'web_location_events', [ids.location])).map((e) => e._id), [ids.event], 'location events')
      const locations = await rpc(db, 'web_locations', [100, 0])
      if (!locations.locations.some((l) => l._id === ids.location)) throw new Error('location missing from list')
      equal(locations.totalCount, locations.locations.length, 'location total')
    }),
  )

  await check('web: home, stats and featured battle', () =>
    as('anon', null, async () => {
      const recent = await rpc(db, 'web_recent_battles', [4, null, null])
      equal(recent.map((b) => b._id), [ids.battle], 'only published battles with verses')
      equal(await rpc(db, 'web_recent_battles', [4, ids.battle, null]), [], 'excluded battle')
      equal((await rpc(db, 'web_recent_battles', [4, null, ids.league])).length, 1, 'league filter')
      const featured = await rpc(db, 'web_featured_battle', [month])
      equal([featured.monthYear, featured.battle._id], [month, ids.battle], 'featured')
      equal(featured.battle.event.slug, 'web-event', 'featured event slug')
      equal(await rpc(db, 'web_featured_battle', ['1999-01']), null, 'no feature that month')
      equal((await rpc(db, 'web_featured_battle', [null])).monthYear, month, 'defaults to the Philippine month')
      const definition = (await one(`select pg_get_functiondef('public.web_featured_battle(text)'::regprocedure) as d`)).d
      if (!definition.includes(`'Asia/Manila'`)) throw new Error(`featured month not in Asia/Manila: ${definition}`)
      equal((await one(`select to_char(timestamptz '2026-02-28 19:00:00+00' at time zone 'Asia/Manila', 'YYYY-MM') as m`)).m, '2026-03', 'Manila month at 03:00 on 1 March')
      const stats = await rpc(db, 'web_site_stats')
      const battles = Number((await one(`select count(*) as n from public.battles where part_of is null`)).n)
      equal(stats.battles, battles, 'battle count')
      if (!(stats.emcees >= 2 && stats.leagues >= 1 && stats.locations >= 1 && stats.events >= 1)) throw new Error('counts')
    }),
  )

  await check('web: site stats estimate the transcribed lines', async () => {
    await db.exec('analyze public.battle_lines')
    const lines = Number((await one(`select count(*) as n from public.battle_lines`)).n)
    if (!lines) throw new Error('no lines to count')
    await as('anon', null, async () => equal((await rpc(db, 'web_site_stats')).lines, lines, 'line estimate'))
  })

  await check('web: browse and search battles', () =>
    as('anon', null, async () => {
      const all = await rpc(db, 'web_search_battles', ['', 'highest_viewed', null, null, null, 24, 0])
      equal(all.hits[0]._id, ids.battle, 'most viewed first')
      equal(all.totalHits, Number((await one(`select count(*) as n from public.battles where part_of is null`)).n), 'total')
      const hit = all.hits[0]
      equal([hit.eventName, hit.leagueId, hit.emceeAliases, hit.emceeImageSources[0]], ['Web Event', ids.league, ['WebAlpha', 'WebBravo'], 'https://cdn.example.com/alpha.webp'], 'hit shape')
      equal([hit.eventSlug, hit.emceeIds, hit.emceeSlugs], ['web-event', [ids.alpha, ids.bravo], ['webalpha', 'webbravo']], 'hit slugs, in the order of the ids')
      equal((await rpc(db, 'web_search_battles', ['webbravo', 'recent', null, null, null, 24, 0])).hits.map((h) => h._id), [ids.battle], 'by alias')
      equal((await rpc(db, 'web_search_battles', ['entabla', 'recent', null, null, null, 24, 0])).hits.map((h) => h._id), [], 'verse text does not match')
      equal((await rpc(db, 'web_search_battles', ['WebAlfa vs', 'recent', null, null, null, 24, 0])).totalHits >= 1, true, 'typo tolerant')
      equal((await rpc(db, 'web_search_battles', ['', 'recent', ids.league, null, null, 24, 0])).totalHits, 1, 'league filter')
      equal((await rpc(db, 'web_search_battles', ['', 'recent', null, ids.event, ids.bravo, 24, 0])).totalHits, 1, 'event and emcee filter')
      const paged = await rpc(db, 'web_search_battles', ['', 'recent', null, null, null, 1, 1])
      equal([paged.hits.length, paged.limit, paged.offset], [1, 1, 1], 'paging')
      equal((await rpc(db, 'web_search_battles', ['zzqqxx', 'recent', null, null, null, 24, 0])).totalHits, 0, 'no match')
      equal((await rpc(db, 'web_search_battles', ['100%_', 'recent', null, null, null, 24, 0])).totalHits, 0, 'wildcards are literal')
    }),
  )

  await check('web: battle years cover every dated battle once', () =>
    as('anon', null, async () => {
      const dated = Number((await one(`select count(*) as n from public.battles b join public.events e on e.id = b.event_id where b.part_of is null and e.date is not null`)).n)
      const years = await rpc(db, 'web_battle_years')
      equal(years.map((y) => y.year), years.map((y) => y.year).sort((a, b) => b - a), 'newest year first')
      const listed = []
      for (const { year, battles, updatedAt } of years) {
        const rows = await rpc(db, 'web_year_battles', [year])
        equal(rows.length, battles, `battles in ${year}`)
        if (!updatedAt) throw new Error(`no date for ${year}`)
        for (const row of rows) equal(new Date(row.eventDate).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' }).slice(0, 4), String(year), 'event year')
        listed.push(...rows.map((row) => row._id))
      }
      equal([listed.length, new Set(listed).size], [dated, dated], 'every dated battle once')
      if (!listed.includes(ids.battle)) throw new Error('seeded battle missing')
      equal(await rpc(db, 'web_year_battles', [1950]), [], 'year without battles')
      equal(await rpc(db, 'web_year_battles', [0]), [], 'year out of range')
      equal(await rpc(db, 'web_year_battles', [null]), [], 'no year')
    }),
  )

  await check('web: a battle early on 1 January in Manila belongs to the new year', async () => {
    const before = (await one(`select date from public.events where id = $1`, [ids.event])).date
    await db.query(`update public.events set date = '2018-12-31T17:00:00Z' where id = $1`, [ids.event])
    await as('anon', null, async () => {
      equal((await rpc(db, 'web_year_battles', [2019])).some((row) => row._id === ids.battle), true, 'listed in 2019')
      equal((await rpc(db, 'web_year_battles', [2018])).some((row) => row._id === ids.battle), false, 'not listed in 2018')
      equal((await rpc(db, 'web_battle_years')).some((entry) => entry.year === 2019), true, '2019 has battles')
    })
    await db.query(`update public.events set date = $2 where id = $1`, [ids.event, before])
  })

  await check('web: event years list every dated event once, in Philippine time', async () => {
    const before = (await one(`select date from public.events where id = $1`, [ids.event])).date
    await db.query(`update public.events set date = '2018-12-31T17:00:00Z' where id = $1`, [ids.event])
    await as('anon', null, async () => {
      const dated = Number((await one(`select count(*) as n from public.events where date is not null`)).n)
      const years = await rpc(db, 'web_event_years')
      equal(years.map((y) => y.year), years.map((y) => y.year).sort((a, b) => b - a), 'newest year first')
      const listed = []
      for (const { year, events, updatedAt } of years) {
        const { hits, totalHits } = await rpc(db, 'web_search_events', ['', 'date_desc', null, null, 500, 0, year])
        equal([hits.length, totalHits], [events, events], `events in ${year}`)
        if (!updatedAt) throw new Error(`no date for ${year}`)
        if (year === 2019) equal(hits.some((hit) => hit._id === ids.event), true, 'New Year event in 2019')
        listed.push(...hits.map((hit) => hit._id))
      }
      equal([listed.length, new Set(listed).size], [dated, dated], 'every dated event once')
      equal((await rpc(db, 'web_search_events', ['', 'date_desc', null, null, 24, 0, 1950])).totalHits, 0, 'year without events')

      const inLeague = await rpc(db, 'web_event_years', [ids.league])
      equal(inLeague.some((entry) => entry.year === 2019), true, 'the league has 2019')
      for (const { year, events } of inLeague) {
        const { totalHits } = await rpc(db, 'web_search_events', ['', 'date_desc', ids.league, null, 24, 0, year])
        equal(totalHits, events, `the league's events in ${year}`)
      }
      equal(
        inLeague.reduce((sum, entry) => sum + entry.events, 0),
        Number((await one(`select count(*) as n from public.events where date is not null and league_id = $1`, [ids.league])).n),
        'only the events of the league',
      )
      equal(await rpc(db, 'web_event_years', ['leg_unknown']), [], 'a league without events has no years')
    })
    await db.query(`update public.events set date = $2 where id = $1`, [ids.event, before])
  })

  await check('web: event neighbours follow the league by day, then name', async () => {
    const made = {}
    await as('authenticated', users.admin, async () => {
      const league = (await one(`insert into public.leagues (name) values ('Neighbour League') returning id`)).id
      const add = async (name, date, leagueId = league) =>
        (await one(`insert into public.events (name, league_id, date, is_complete) values ($1, $2, $3, true) returning id`, [name, leagueId, date])).id
      made.dayTwo = await add('Neighbour Day 2', '2020-05-01T16:00:00Z')
      made.dayOne = await add('Neighbour Day 1', '2020-05-02T03:00:00Z')
      made.first = await add('Neighbour First', '2020-04-01T16:00:00Z')
      made.undated = await add('Neighbour Undated', null)
      made.other = await add('Neighbour Elsewhere', '2020-05-01T16:00:00Z', ids.league)
    })
    const around = async (id) => {
      const { previous, next } = await rpc(db, 'web_event_neighbours', [id])
      return [previous?._id ?? null, next?._id ?? null]
    }
    await as('anon', null, async () => {
      equal(await around(made.first), [null, made.dayOne], 'first event')
      equal(await around(made.dayOne), [made.first, made.dayTwo], 'day 1')
      equal(await around(made.dayTwo), [made.dayOne, null], 'day 2, no other league, no undated')
      equal(await around(made.undated), [null, null], 'undated event')
      equal(await around('missing'), [null, null], 'unknown event')
      const { next } = await rpc(db, 'web_event_neighbours', [made.first])
      equal([next.name, next.slug, Boolean(next.date)], ['Neighbour Day 1', 'neighbour-day-1', true], 'shape')
    })
    await as('authenticated', users.superadmin, () =>
      db.query(`delete from public.events where id = any($1)`, [Object.values(made)]))
  })

  await check('web: emcees, events, lines and the search box', () =>
    as('anon', null, async () => {
      const emcees = await rpc(db, 'web_search_emcees', ['web', 'alias_desc', 24, 0])
      equal(emcees.hits.map((h) => h.alias), ['WebBravo', 'WebAlpha'], 'alias desc')
      equal((await rpc(db, 'web_search_emcees', ['alfa', 'alias_asc', 24, 0])).hits[0]._id, ids.alpha, 'other aliases')
      equal((await rpc(db, 'web_search_emcees', ['punchline', 'alias_asc', 24, 0])).hits[0]._id, ids.bravo, 'descriptions')
      equal(emcees.hits[1].socials.facebook, null, 'socials')
      const sample = await rpc(db, 'web_random_emcees', [100])
      const roster = new Set((await db.query(`select alias from public.emcees`)).rows.map((row) => row.alias))
      equal(sample.length, Math.min(100, roster.size), 'random sample is as large as asked, or the whole roster')
      equal(sample.every((alias) => roster.has(alias)), true, 'random sample comes from the roster')
      equal(new Set(sample).size, sample.length, 'random sample has no repeats')
      equal((await rpc(db, 'web_random_emcees', [1])).length, 1, 'random sample limit')
      equal((await rpc(db, 'web_random_emcees', [0])).length, 1, 'random sample limit is clamped')
      const events = await rpc(db, 'web_search_events', ['web ev', 'name_asc', ids.league, null, 24, 0])
      equal([events.totalHits, events.hits[0].leagueName], [1, 'Web League'], 'events')
      equal([events.hits[0].locationId, events.hits[0].locationSlug, events.hits[0].locationName], [ids.location, 'web-venue', 'Web Venue'], 'event venue')
      equal((await rpc(db, 'web_search_events', ['', 'date_desc', null, ids.location, 24, 0])).totalHits, 1, 'location filter')
      const lines = await rpc(db, 'web_quick_search_lines', ['ulan', 8])
      equal(lines.length, 2, 'line matches')
      equal(lines[0]._id.startsWith(`${ids.battle}_wln_`), true, 'line id shape')
      equal((await rpc(db, 'web_quick_search_lines', ['tugma', 8])).filter((h) => h.battleId === ids.battle).map((h) => [h.lineId, h.timestamp, h.battleSlug]), [[2, 14, 'webalpha-vs-webbravo']], 'line hit')
      const omni = await rpc(db, 'web_omnisearch', ['webalpha'])
      equal([omni.emcees[0]._id, omni.battles[0]._id, omni.verses[0].speaker], [ids.alpha, ids.battle, 'WebAlpha'], 'omnisearch')
      equal(await rpc(db, 'web_omnisearch', ['  ']), { emcees: [], battles: [], events: [], verses: [] }, 'blank omnisearch')
      if (!(await rpc(db, 'web_filter_leagues')).some((l) => l._id === ids.league)) throw new Error('filter leagues')
      equal((await rpc(db, 'web_filter_events', [ids.league])).map((e) => e._id), [ids.event], 'filter events')
    }),
  )

  // web_search_lines is not callable by clients (issue #14); it still works for the owner.
  await check('web: full line search for the owner', async () => {
    const lines = await rpc(db, 'web_search_lines', ['ulan', null, 8, 0])
    equal(lines.totalHits, 2, 'line matches')
    equal((await rpc(db, 'web_search_lines', ['tugma', ids.battle, 8, 0])).hits.map((h) => [h.lineId, h.timestamp, h.battleSlug]), [[2, 14, 'webalpha-vs-webbravo']], 'line hit')
    equal((await rpc(db, 'web_search_lines', ['', null, 8, 0])).totalHits, 0, 'empty query')
  })

  await check('web: reference leaderboards', () =>
    as('anon', null, async () => {
      const boards = await rpc(db, 'web_reference_leaderboards', [20])
      const line = boards.referencedLines.find((entry) => entry.battleId === ids.battle)
      equal([line.referenceCount, line.label, line.lineTimestamp, line.battleSlug], [2, 'Bumabagsak ang ulan sa kalsada', 10, 'webalpha-vs-webbravo'], 'referenced line')
      const emcee = boards.referencedEmcees.find((entry) => entry.emceeId === ids.bravo)
      equal([emcee.label, emcee.emceeSlug, emcee.rank], ['WebBravo', 'webbravo', 1], 'referenced emcee')
      const parody = boards.parodiedVerseGroups.find((entry) => entry.verseGroupId === 'vgr_web')
      equal([parody.label, parody.subtitle, parody.lineTimestamp], ['Ulan scheme', 'WebAlpha vs WebBravo', 10], 'parodied group')
      equal((await rpc(db, 'web_reference_leaderboards', [1])).referencedLines.length <= 1, true, 'limit')
    }),
  )

  const transcribed = `from public.battles b where exists (select 1 from public.battle_lines l where l.battle_id = b.id) or coalesce(trim(b.verse), '') <> ''`

  await check('web: sitemap pages', async () => {
    const total = Number((await one(`select count(*) as n ${transcribed}`)).n)
    await as('anon', null, async () => {
      const first = await rpc(db, 'web_sitemap_page', ['battles', 1, 0])
      equal([first.items.length, first.totalCount], [1, total], 'battles page')
      const emcees = await rpc(db, 'web_sitemap_page', ['emcees', 1000, 0])
      if (!emcees.items.some((item) => item.handle === 'webalpha' && item.updatedAt)) throw new Error('emcee handle')
      if (!(await rpc(db, 'web_sitemap_page', ['locations', 1000, 0])).items.some((item) => item.handle === 'web-venue')) throw new Error('location handle')
      equal((await rpc(db, 'web_sitemap_page', ['events', 1000, 0])).totalCount >= 1, true, 'events')
      await rejects(rpc(db, 'web_sitemap_page', ['users', 10, 0]), 'web_sitemap_kind')
    })
  })

  await check('web: sitemap venue dates follow their events and the index lists one date per slice', async () => {
    await db.query(`set session_replication_role = replica`)
    await db.query(`update public.locations set updated_at = '2026-01-01T00:00:00Z' where id = $1`, [ids.location])
    await db.query(`update public.events set updated_at = '2026-03-04T00:00:00Z' where id = $1`, [ids.event])
    await db.query(`set session_replication_role = origin`)
    const battleCount = Number((await one(`select count(*) as n ${transcribed}`)).n)
    const latest = (await one(`select max(b.updated_at) as m ${transcribed}`)).m
    await as('anon', null, async () => {
      const venue = (await rpc(db, 'web_sitemap_page', ['locations', 1000, 0])).items.find((item) => item.handle === 'web-venue')
      equal(new Date(venue.updatedAt).toISOString(), '2026-03-04T00:00:00.000Z', 'venue date is its latest event')

      const sliced = await rpc(db, 'web_sitemap_index', [1])
      equal(Object.keys(sliced).sort(), ['battles', 'emcees', 'events', 'leagues', 'locations', 'tournaments'], 'index kinds')
      equal(sliced.battles.length, battleCount, 'one slice per battle at chunk 1')
      const whole = await rpc(db, 'web_sitemap_index', [10000])
      equal(whole.battles.length, battleCount > 0 ? 1 : 0, 'one slice at chunk 10000')
      equal(new Date(whole.battles[0]).getTime(), new Date(latest).getTime(), 'slice date is the latest update')

      const pages = []
      for (let offset = 0; offset < battleCount; offset += 1) {
        pages.push((await rpc(db, 'web_sitemap_page', ['battles', 1, offset])).items[0].handle)
      }
      equal(new Set(pages).size, battleCount, 'paging covers every battle once')
      equal((await rpc(db, 'web_sitemap_index', [0])).battles.length, battleCount, 'chunk below 1 is treated as 1')
    })
  })

  await check('web: annotations list with author bylines', async () => {
    await as('authenticated', users.fan, () =>
      db.query(`insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body) values ($1, 'wln_1', 1, 0, 10, 'Rain bars')`, [ids.battle]),
    )
    const fanName = (await one(`select username from public.profiles where id = $1`, [users.fan])).username
    await as('anon', null, async () => {
      const notes = await rpc(db, 'web_battle_annotations', [ids.battle])
      equal(notes.map((n) => [n.lineId, n.start, n.end, n.body, n.author.username]), [[1, 0, 10, 'Rain bars', fanName]], 'annotations')
    })
  })

  await check('web: previous editors names only approvers who are still admins, skipping the newest', async () => {
    const insert = (status, updatedBy, minutesAgo) =>
      as('service_role', null, () => db.query(
        `insert into public.feedbacks (page, page_id, content, status, created_by, updated_by, created_at) values ('emcee', $1, 'fix', $2, $3, $4, now() - make_interval(mins => $5))`,
        [ids.alpha, status, users.fan, updatedBy, minutesAgo],
      ))
    await insert('approved', users.superadmin, 1)
    await insert('approved', users.fan, 2)
    await insert('approved', users.admin, 3)
    await insert('approved', users.admin, 4)
    await insert('pending', users.superadmin, 5)
    await insert('approved', users.superadmin, 6)
    await as('anon', null, async () => {
      const rows = (await db.query(`select * from public.web_previous_editors($1)`, [ids.alpha])).rows
      equal(rows.map((r) => r.id), [users.admin, users.superadmin], 'editors')
      equal(Object.keys(rows[0]).sort(), ['id', 'username'], 'only id and username')
      equal((await db.query(`select id from public.feedbacks`)).rows.length, 0, 'anon still cannot read feedback')
    })
  })
  await check('web: renamed records keep their former slugs', async () => {
    const slugs = {}
    const history = async (id) => (await db.query(`select slug from public.slug_history where record_id = $1 order by slug`, [id])).rows.map((r) => r.slug)
    await as('authenticated', users.admin, async () => {
      slugs.a = (await one(`insert into public.emcees (alias) values ('Slug Old') returning id`)).id
      await db.query(`update public.emcees set alias = 'Slug New' where id = $1`, [slugs.a])
      slugs.loc = (await one(`insert into public.locations (name, is_complete) values ('Old Venue', true) returning id`)).id
      await db.query(`update public.locations set name = 'New Venue' where id = $1`, [slugs.loc])
    })
    await as('anon', null, async () => {
      const emcee = await rpc(db, 'web_emcee_detail', ['slug-old'])
      equal([emcee._id, emcee.slug], [slugs.a, 'slug-new'], 'renamed emcee found by old slug')
      equal((await rpc(db, 'web_location_detail', ['old-venue']))?.slug, 'new-venue', 'renamed location found by old slug')
      equal(await rpc(db, 'web_event_detail', ['old-venue']), null, 'former slugs are per table')
      await rejects(db.query(`insert into public.slug_history (table_name, slug, record_id) values ('emcees', 'hijack', $1)`, [ids.alpha]), 'row-level security')
    })
    await as('authenticated', users.admin, async () => {
      await rejects(db.query(`insert into public.slug_history (table_name, slug, record_id) values ('emcees', 'hijack', $1)`, [ids.alpha]), 'row-level security')
      await db.query(`update public.emcees set alias = 'Slug Old' where id = $1`, [slugs.a])
      equal(await history(slugs.a), ['slug-new'], 'renaming back restores the slug')
      await db.query(`update public.emcees set alias = 'Slug Third' where id = $1`, [slugs.a])
      equal(await history(slugs.a), ['slug-new', 'slug-old'], 'both former slugs kept')
      slugs.b = (await one(`insert into public.emcees (alias) values ('Slug Old') returning id`)).id
    })
    await as('anon', null, async () => {
      equal((await rpc(db, 'web_emcee_detail', ['slug-old']))._id, slugs.b, 'current slug beats a former one')
      equal((await rpc(db, 'web_emcee_detail', ['slug-new']))._id, slugs.a, 'other former slug still resolves')
    })
    await as('authenticated', users.superadmin, () => db.query(`delete from public.emcees where id = $1`, [slugs.a]))
    equal(await history(slugs.a), [], 'deleting the record removes its history')
    await as('anon', null, async () => equal(await rpc(db, 'web_emcee_detail', ['slug-new']), null, 'deleted record no longer resolves'))
  })

  await check('web: most recent battles follow the event date, not the last edit', async () => {
    const recent = {}
    await as('authenticated', users.admin, async () => {
      recent.league = (await one(`insert into public.leagues (name) values ('Recent League') returning id`)).id
      const event = async (name, date) => (await one(`insert into public.events (name, league_id, date, is_complete) values ($1, $2, $3, true) returning id`, [name, recent.league, date])).id
      recent.oldEvent = await event('Recent Old Event', '2020-01-01')
      recent.newEvent = await event('Recent New Event', '2024-01-01')
      recent.undated = await event('Recent Undated Event', null)
      const battle = async (name, eventId) => (await one(`insert into public.battles (name, type, promo, event_id, youtube_id) values ($1, 'ONE_VS_ONE', false, $2, md5($1)) returning id`, [name, eventId])).id
      recent.newBattle = await battle('Recent New Battle', recent.newEvent)
      recent.undatedBattle = await battle('Recent Undated Battle', recent.undated)
      recent.oldBattle = await battle('Recent Old Battle', recent.oldEvent)
      await db.query(`update public.battles set updated_at = now() + interval '1 day', verse = '<p>Edited</p>' where id = $1`, [recent.oldBattle])
    })
    await as('anon', null, async () => {
      const page = await rpc(db, 'web_search_battles', ['', 'recent', recent.league, null, null, 24, 0])
      equal(page.hits.map((h) => h._id), [recent.newBattle, recent.oldBattle, recent.undatedBattle], 'newest event first, undated last, edits ignored')
    })
    await as('authenticated', users.superadmin, async () => {
      await db.query(`delete from public.battles where id = any($1)`, [[recent.newBattle, recent.oldBattle, recent.undatedBattle]])
      await db.query(`delete from public.events where id = any($1)`, [[recent.oldEvent, recent.newEvent, recent.undated]])
      await db.query(`delete from public.leagues where id = $1`, [recent.league])
    })
  })
}
