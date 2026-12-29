// Battle parts: an early battle uploaded as several videos is one battle. A
// part points at its main battle (same event, dated), cannot have winners,
// never counts toward records, and lists show the main battle once with the
// views of every part added up. Rematches (another event or date) stay apart.

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const migration = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../../supabase/supabase/migrations/20261218000400_battle_parts.sql'),
  'utf8',
)
const backfill = migration.slice(migration.indexOf('-- Backfill:'))

const rpc = async (db, fn, args = []) => {
  const placeholders = args.map((_, index) => `$${index + 1}`).join(', ')
  return (await db.query(`select public.${fn}(${placeholders}) as r`, args)).rows[0].r
}

export default async ({ db, as, check, rejects, equal, one, users: { admin } }) => {
  const ids = {}
  let video = 0
  const save = (id, battle, emcees, winners) =>
    one(`select * from public.save_battle($1, $2, $3, $4)`, [
      id,
      JSON.stringify({
        type: 'ONE_VS_ONE',
        promo: false,
        youtube_video_urls: [`https://www.youtube.com/watch?v=partspart${String(++video).padStart(2, '0')}`],
        ...battle,
      }),
      emcees,
      winners,
    ])

  await check('battle parts: seed a split battle, a rematch and an undated event', () =>
    as('authenticated', admin, async () => {
      ids.event = (await one(`insert into public.events (name, date, is_complete) values ('Parts Ahon', '2010-05-15', true) returning id`)).id
      ids.later = (await one(`insert into public.events (name, date, is_complete) values ('Parts Later', '2021-10-07', true) returning id`)).id
      ids.undated = (await one(`insert into public.events (name, is_complete) values ('Parts Undated', true) returning id`)).id
      ids.loonie = (await one(`insert into public.emcees (alias) values ('PartsLoonie') returning id`)).id
      ids.zaito = (await one(`insert into public.emcees (alias) values ('PartsZaito') returning id`)).id
      const pair = [ids.loonie, ids.zaito]
      ids.main = (await save(null, { name: 'PartsLoonie vs PartsZaito pt. 1', event_id: ids.event }, pair, [ids.zaito])).id
      ids.part = (await save(null, { name: 'PartsLoonie vs PartsZaito pt.2', event_id: ids.event }, pair, [ids.zaito])).id
      ids.rematch = (await save(null, { name: 'PartsLoonie vs PartsZaito 2', event_id: ids.later }, pair, [ids.loonie])).id
      ids.undatedA = (await save(null, { name: 'PartsUndated pt. 1', event_id: ids.undated }, pair, [ids.loonie])).id
      ids.undatedB = (await save(null, { name: 'PartsUndated pt. 2', event_id: ids.undated }, pair, [ids.loonie])).id
      await db.query(`update public.battles set youtube_views = 100 where id = $1`, [ids.main])
      await db.query(`update public.battles set youtube_views = 40 where id = $1`, [ids.part])
      await db.query(`update public.battles set youtube_views = 7 where id = $1`, [ids.rematch])
    }),
  )

  await check('battle parts: a part cannot have winners', () =>
    as('authenticated', admin, () =>
      rejects(
        save(ids.part, { part_of: ids.main, part_number: 2 }, [ids.loonie, ids.zaito], [ids.zaito]),
        'battle_part_winners',
      ),
    ),
  )

  await check('battle parts: the backfill links the split upload only', async () => {
    await db.query(`update public.battle_emcees set is_winner = false where battle_id = $1`, [ids.part])
    await db.query(backfill)
    const rows = (
      await db.query(`select id, part_of, part_number from public.battles where id = any($1) order by name`, [
        [ids.main, ids.part, ids.rematch, ids.undatedA, ids.undatedB],
      ])
    ).rows
    const byId = Object.fromEntries(rows.map((row) => [row.id, row]))
    equal(byId[ids.part].part_of, ids.main, 'pt.2 linked to pt. 1')
    equal(byId[ids.part].part_number, 2, 'part number')
    equal(byId[ids.main].part_of, null, 'main stays main')
    equal(byId[ids.rematch].part_of, null, 'rematch not linked')
    equal(byId[ids.undatedB].part_of, null, 'undated event not linked')
  })

  await check('battle parts: links must stay in one dated event and never chain', () =>
    as('authenticated', admin, async () => {
      await rejects(
        db.query(`update public.battles set part_of = $1, part_number = 2 where id = $2`, [ids.main, ids.rematch]),
        'battle_part_event',
      )
      await rejects(
        db.query(`update public.battles set part_of = $1, part_number = 2 where id = $2`, [ids.undatedA, ids.undatedB]),
        'battle_part_event_date',
      )
      await rejects(
        db.query(`update public.battles set part_of = $1, part_number = 3 where id = $2`, [ids.part, ids.undatedA]),
        'battle_part_',
      )
      await rejects(
        db.query(`update public.battles set part_of = $1, part_number = 3 where id = $2`, [ids.rematch, ids.main]),
        'battle_part_',
      )
      await rejects(
        db.query(`update public.battles set event_id = $1 where id = $2`, [ids.later, ids.main]),
        'battle_part_main_moved',
      )
      await rejects(
        db.query(`update public.battle_emcees set is_winner = true where battle_id = $1 and emcee_id = $2`, [ids.part, ids.zaito]),
        'battle_part_winners',
      )
    }),
  )

  await check('battle parts: save_battle keeps the link and accepts no winners', () =>
    as('authenticated', admin, async () => {
      const saved = await save(ids.part, { name: 'PartsLoonie vs PartsZaito pt.2' }, [ids.loonie, ids.zaito], [])
      equal(saved.part_of, ids.main, 'link kept when not sent')
      equal(saved.part_number, 2, 'number kept')
    }),
  )

  await check('battle parts: records and lists count the battle once', () =>
    as('anon', null, async () => {
      equal(
        (await one(`select count(*)::int as n from public.battle_records where participant_id = $1`, [ids.zaito])).n,
        4,
        'zaito: main battle, rematch and the two undated battles, not the part',
      )
      const history = await rpc(db, 'web_emcee_battles', [ids.zaito])
      const names = history.map((battle) => battle.name)
      equal(names.includes('PartsLoonie vs PartsZaito pt.2'), false, 'part not in history')
      const main = history.find((battle) => battle._id === ids.main)
      equal(main.youtubeViews, 140, 'views totalled')
      equal(main.partNumber, 1, 'main is part 1')
      equal(main.parts.map((entry) => [entry._id, entry.partNumber]), [[ids.main, 1], [ids.part, 2]], 'parts in order')
      equal(history.find((battle) => battle._id === ids.rematch).parts, [], 'rematch has no parts')
      const event = await rpc(db, 'web_event_battles', [ids.event])
      equal(event.map((battle) => battle._id), [ids.main], 'event lists the main battle once')
      const search = await rpc(db, 'web_search_battles', ['PartsLoonie', 'highest_viewed', null, null, null, 24, 0])
      equal(search.hits.some((hit) => hit._id === ids.part), false, 'search leaves the part out')
      equal(search.hits.find((hit) => hit._id === ids.main).youtubeViews, 140, 'search hit views totalled')
    }),
  )

  await check('battle parts: a part page shows its own video and the main result', () =>
    as('anon', null, async () => {
      const part = await rpc(db, 'web_battle_detail', [ids.part])
      equal(part.youtubeViews, 40, 'own views on the page')
      equal(part.partNumber, 2, 'part number')
      equal(part.partOf._id, ids.main, 'main battle')
      equal(part.winners.map((winner) => winner._id), [ids.zaito], 'main battle result')
      const main = await rpc(db, 'web_battle_detail', [ids.main])
      equal(main.youtubeViews, 100, 'main page shows its own views')
      equal(main.parts.length, 2, 'main lists both parts')
    }),
  )
}
