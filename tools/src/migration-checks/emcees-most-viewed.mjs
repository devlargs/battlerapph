// Emcee directory "Most viewed" (web_search_emcees with 'views_desc'): emcees
// ordered by the total views of their battles, a battle uploaded in parts
// counted once with every part's views, emcees without battles last by alias.

const search = async (db, query, sort) =>
  (await db.query(`select public.web_search_emcees($1, $2, 24, 0) as r`, [query, sort])).rows[0].r

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const save = (battle, emcees, winners) =>
    one(`select * from public.save_battle(null, $1, $2, $3)`, [
      JSON.stringify({
        type: 'ONE_VS_ONE',
        promo: false,
        event_id: ids.event,
        youtube_video_urls: [`https://www.youtube.com/watch?v=mvsortvid${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      emcees,
      winners,
    ])

  await check('emcees most viewed: seed battles, a split upload and emcees without battles', () =>
    as('authenticated', admin, async () => {
      ids.event = (await one(`insert into public.events (name, date, league_id, is_complete) select 'MvSort Ahon', '2012-03-10', id, true from public.leagues where slug = 'fliptop' returning id`)).id
      for (const alias of ['MvSortOpp', 'MvSortHigh', 'MvSortLow', 'MvSortZero', 'MvSortAlpha']) {
        ids[alias] = (await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id
      }
      const high = [ids.MvSortHigh, ids.MvSortOpp]
      const main = await save({ name: 'MvSortHigh vs MvSortOpp pt. 1' }, high, [ids.MvSortHigh])
      const part = await save({ name: 'MvSortHigh vs MvSortOpp pt. 2', part_of: main.id, part_number: 2 }, high, [])
      const low = await save({ name: 'MvSortLow vs MvSortOpp' }, [ids.MvSortLow, ids.MvSortOpp], [ids.MvSortOpp])
      await db.query(`update public.battles set youtube_views = 100 where id = $1`, [main.id])
      await db.query(`update public.battles set youtube_views = 40 where id = $1`, [part.id])
      await db.query(`update public.battles set youtube_views = 50 where id = $1`, [low.id])
    }),
  )

  await check('emcees most viewed: ranks by total views, parts counted once, no battles last by alias', () =>
    as('anon', null, async () => {
      const aliases = (await search(db, 'MvSort', 'views_desc')).hits.map((hit) => hit.alias)
      equal(aliases, ['MvSortOpp', 'MvSortHigh', 'MvSortLow', 'MvSortAlpha', 'MvSortZero'], 'most viewed order')
    }),
  )

  await check('emcees most viewed: the alphabetical sorts are unchanged', () =>
    as('anon', null, async () => {
      const asc = (await search(db, 'MvSort', 'alias_asc')).hits.map((hit) => hit.alias)
      equal(asc, ['MvSortAlpha', 'MvSortHigh', 'MvSortLow', 'MvSortOpp', 'MvSortZero'], 'A → Z')
      const desc = (await search(db, 'MvSort', 'alias_desc')).hits.map((hit) => hit.alias)
      equal(desc, ['MvSortZero', 'MvSortOpp', 'MvSortLow', 'MvSortHigh', 'MvSortAlpha'], 'Z → A')
    }),
  )

  await check('emcees most viewed: match rank still comes first with a query', () =>
    as('anon', null, async () => {
      // "MvSortZ" starts MvSortZero's alias (rank 4); nothing else matches it.
      const aliases = (await search(db, 'MvSortZ', 'views_desc')).hits.map((hit) => hit.alias)
      equal(aliases[0], 'MvSortZero', 'prefix match first')
    }),
  )

  await check('emcee card views: every hit carries totalViews under every sort', () =>
    as('anon', null, async () => {
      const expected = { MvSortOpp: 190, MvSortHigh: 140, MvSortLow: 50, MvSortAlpha: 0, MvSortZero: 0 }
      for (const sort of ['alias_asc', 'alias_desc', 'views_desc']) {
        const views = Object.fromEntries(
          (await search(db, 'MvSort', sort)).hits.map((hit) => [hit.alias, hit.totalViews]),
        )
        equal(views, expected, `totalViews (${sort})`)
      }
    }),
  )

  await check('emcee cards: every hit carries its record, battle count and hometown', () =>
    as('anon', null, async () => {
      const facts = Object.fromEntries(
        (await search(db, 'MvSort', 'alias_asc')).hits.map((hit) => [
          hit.alias,
          [hit.wins, hit.losses, hit.battleCount, hit.hometown],
        ]),
      )
      equal(
        facts,
        {
          MvSortAlpha: [0, 0, 0, []],
          MvSortHigh: [1, 0, 1, []],
          MvSortLow: [0, 1, 1, []],
          MvSortOpp: [1, 1, 2, []],
          MvSortZero: [0, 0, 0, []],
        },
        'wins, losses, battles, hometown',
      )
    }),
  )

  await check('emcees with a picture: others are skipped before the page is cut', async () => {
    await as('authenticated', admin, async () => {
      await db.query(`update public.emcees set image = 'https://img.test/high.webp' where id = $1`, [ids.MvSortHigh])
      await db.query(`update public.emcees set image_source = 'https://img.test/zero.webp' where id = $1`, [ids.MvSortZero])
      await db.query(`update public.emcees set image = ' ', image_source = '' where id = $1`, [ids.MvSortLow])
    })
    await as('anon', null, async () => {
      const pictured = async (value) =>
        (
          await db.query(
            `select public.web_search_emcees(p_query => 'MvSort', p_sort => 'views_desc', p_limit => 2, p_with_picture => $1) as r`,
            [value],
          )
        ).rows[0].r
      const withPicture = await pictured(true)
      equal(withPicture.hits.map((hit) => hit.alias), ['MvSortHigh', 'MvSortZero'], 'only emcees with a picture')
      equal(withPicture.totalHits, 2, 'total counts only them')
      for (const value of [false, null]) {
        equal((await pictured(value)).hits.map((hit) => hit.alias), ['MvSortOpp', 'MvSortHigh'], `everyone (${value})`)
      }
    })
  })

  await check('emcee letters: one letter at a time, digits and symbols together, counts add up', async () => {
    await as('authenticated', admin, async () => {
      for (const alias of ['xmvLower', 'XmvUpper', '3mvDigit', '$mvSymbol']) {
        await db.query(`insert into public.emcees (alias) values ($1)`, [alias])
      }
    })
    await as('anon', null, async () => {
      const byLetter = async (letter) =>
        (await db.query(`select public.web_search_emcees('', 'alias_asc', 100, 0, $1) as r`, [letter])).rows[0].r
      equal((await byLetter('x')).hits.map((hit) => hit.alias), ['xmvLower', 'XmvUpper'], 'x, ignoring case')
      equal((await byLetter('X')).totalHits, 2, 'capital letter')
      const other = (await byLetter('other')).hits.map((hit) => hit.alias)
      equal(other.includes('3mvDigit') && other.includes('$mvSymbol'), true, 'digits and symbols')
      equal(other.some((alias) => /^[a-z]/i.test(alias)), false, 'no letters under other')

      const letters = (await db.query(`select public.web_emcee_letters() as r`)).rows[0].r
      equal(letters.at(-1).letter, 'other', 'other is last')
      equal(letters.find((entry) => entry.letter === 'x').emcees, 2, 'letter count')
      const everyone = await byLetter('')
      equal(letters.reduce((sum, entry) => sum + entry.emcees, 0), everyone.totalHits, 'counts add up')
    })
  })
}
