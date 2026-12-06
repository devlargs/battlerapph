// Checks for 20261202000200_admin_functions.sql (the admin console's functions)
// and 20261206000200_enforce_judging_rules.sql (judging rules).
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The read-only judging audit documented in supabase/CLAUDE.md, run here so it
// stays valid as the schema changes.
const JUDGING_AUDIT = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../supabase/CLAUDE.md'), 'utf8')
  .split('<!-- judging-audit -->')[1]
  .match(/```sql\r?\n([\s\S]*?)```/)[1]

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const { admin, fan } = users
  const ids = {}

  await as('authenticated', admin, async () => {
    ids.emcees = []
    for (const alias of ['Judging A', 'Judging B', 'Judging C', 'Judging D', 'Judging E', 'Judging F']) {
      ids.emcees.push((await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id)
    }
    const battle = (alias, overrides = {}) =>
      JSON.stringify({
        name: alias,
        type: 'ONE_VS_ONE',
        promo: false,
        youtube_video_urls: [`https://www.youtube.com/watch?v=${alias.replace(/\W/g, '').padEnd(11, 'x').slice(0, 11)}`],
        ...overrides,
      })
    ids.battle = (await one(`select id from public.save_battle(null, $1, $2, $3)`, [battle('Judged battle'), ids.emcees.slice(0, 2), [ids.emcees[0]]])).id
    ids.promo = (await one(`select id from public.save_battle(null, $1, $2, $3)`, [battle('Judged promo', { promo: true }), ids.emcees.slice(0, 2), []])).id
    ids.tag = (await one(`select id from public.save_battle(null, $1, $2, $3)`, [battle('Judged tag team', { type: 'TWO_VS_TWO' }), ids.emcees.slice(0, 4), ids.emcees.slice(0, 2)])).id
  })

  await check('save_battle_judging stores entries and creates judges by name', () =>
    as('authenticated', admin, async () => {
      const judging = [
        { judgeId: ids.emcees[2], content: '<p>Clean</p>', votedFor: [ids.emcees[0]] },
        { judgeId: null, name: 'Guest Judge', content: 'Close', votedFor: [ids.emcees[1]] },
      ]
      const stored = (await one(`select public.save_battle_judging($1, $2) as j`, [ids.battle, JSON.stringify(judging)])).j
      equal(stored.length, 2, 'entries')
      equal(stored[0], { judgeId: ids.emcees[2], content: '<p>Clean</p>', votedFor: [ids.emcees[0]] }, 'emcee judge')
      if (!stored[1].judgeId.startsWith('jdg_')) throw new Error(`new judge id ${stored[1].judgeId}`)
      equal((await one(`select name from public.judges where id = $1`, [stored[1].judgeId])).name, 'Guest Judge', 'judge row')
      const again = (await one(`select public.save_battle_judging($1, $2) as j`, [ids.battle, JSON.stringify([{ judgeId: null, name: 'guest judge', content: 'Rematch', votedFor: [ids.emcees[0]] }])])).j
      equal(again[0].judgeId, stored[1].judgeId, 'an existing judge name is reused')
      equal((await one(`select jsonb_array_length(judging) as n from public.battles where id = $1`, [ids.battle])).n, 1, 'judging replaced')
    }),
  )

  await check('save_battle_judging rejects bad judging', () =>
    as('authenticated', admin, async () => {
      const save = (battleId, judging) => db.query(`select public.save_battle_judging($1, $2)`, [battleId, JSON.stringify(judging)])
      await rejects(db.query(`select public.save_battle_judging($1, '[]')`, [ids.promo]), 'battle_judging_promo')
      await rejects(save(ids.battle, [{ judgeId: ids.emcees[2], content: 'Close', votedFor: [ids.emcees[2]] }]), 'battle_judging_invalid')
      await rejects(save(ids.battle, [{ judgeId: 'usr_1', content: 'Close', votedFor: [ids.emcees[0]] }]), 'battle_judging_invalid')
      await rejects(db.query(`select public.save_battle_judging('btl_missing', '[]')`), 'battle_not_found')
    }),
  )

  await check('save_battle_judging enforces the judging rules', () =>
    as('authenticated', admin, async () => {
      const save = (battleId, judging) => db.query(`select public.save_battle_judging($1, $2)`, [battleId, JSON.stringify(judging)])
      const [a, b, c, d, e, f] = ids.emcees
      await rejects(save(ids.battle, [{ judgeId: c, content: '', votedFor: [a] }]), 'battle_judging_content')
      await rejects(save(ids.battle, [{ judgeId: c, content: '<p></p>', votedFor: [a] }]), 'battle_judging_content')
      await rejects(save(ids.battle, [{ judgeId: c, content: '<p> &nbsp; </p>', votedFor: [a] }]), 'battle_judging_content')
      await rejects(save(ids.battle, [{ judgeId: c, content: 'Close' }]), 'battle_judging_vote_count')
      await rejects(save(ids.battle, [{ judgeId: c, content: 'Close', votedFor: [a, b] }]), 'battle_judging_vote_count')
      await rejects(save(ids.tag, [{ judgeId: e, content: 'Close', votedFor: [a] }]), 'battle_judging_vote_count')
      await rejects(save(ids.tag, [{ judgeId: e, content: 'Close', votedFor: [a, a] }]), 'battle_judging_vote_count')
      await rejects(save(ids.battle, [{ judgeId: a, content: 'Close', votedFor: [b] }]), 'battle_judging_battler')
      await rejects(
        save(ids.battle, [
          { judgeId: c, content: 'Close', votedFor: [a] },
          { judgeId: c, content: 'Again', votedFor: [b] },
        ]),
        'battle_judging_duplicate',
      )
      await rejects(
        save(ids.battle, [
          { judgeId: null, name: 'Twice Judge', content: 'Close', votedFor: [a] },
          { judgeId: null, name: 'twice judge', content: 'Again', votedFor: [b] },
        ]),
        'battle_judging_duplicate',
      )
      await rejects(save(ids.battle, [{ judgeId: 'emc_missing', content: 'Close', votedFor: [a] }]), 'battle_judging_unknown_judge')
      await rejects(save(ids.battle, [{ judgeId: 'jdg_missing', content: 'Close', votedFor: [a] }]), 'battle_judging_unknown_judge')
      const tag = (await one(`select public.save_battle_judging($1, $2) as j`, [ids.tag, JSON.stringify([{ judgeId: e, content: '<p>Tight</p>', votedFor: [a, b] }, { judgeId: f, content: 'Fun', votedFor: [c, d] }])])).j
      equal(tag.map((entry) => entry.votedFor), [[a, b], [c, d]], 'a 2v2 judge votes for two emcees')
    }),
  )

  await check('the judging audit query lists battles that break the rules', () =>
    as('service_role', null, async () => {
      const [a, , c] = ids.emcees
      await db.query(`update public.battles set judging = $2 where id = $1`, [ids.battle, JSON.stringify([{ judgeId: c, content: '<p></p>', votedFor: [a] }])])
      await db.query(`update public.battles set judging = $2 where id = $1`, [ids.promo, JSON.stringify([{ judgeId: 'jdg_missing', content: 'Hi', votedFor: [a, a] }, { judgeId: 'jdg_missing', content: 'Hi', votedFor: [] }])])
      const mine = [ids.battle, ids.promo, ids.tag]
      const flagged = (await db.query(JUDGING_AUDIT)).rows.filter((row) => mine.includes(row.id))
      equal(
        Object.fromEntries(flagged.map((row) => [row.id, row.problems])),
        {
          [ids.battle]: ['battle_judging_content'],
          [ids.promo]: ['battle_judging_duplicate', 'battle_judging_promo', 'battle_judging_unknown_judge', 'battle_judging_vote_count'],
        },
        'flagged battles',
      )
    }),
  )

  await check('a plain user cannot save judging', () =>
    as('authenticated', fan, () => rejects(db.query(`select public.save_battle_judging($1, '[]')`, [ids.battle]), 'battle_not_found')),
  )

  await check('admin_dev_stats counts rows, pictures and stored pictures', () =>
    as('authenticated', admin, async () => {
      await db.query(`update public.emcees set image = 'https://cdn.example.com/a.jpg' where id = $1`, [ids.emcees[0]])
      await db.query(`update public.emcees set image = 'https://x.supabase.co/storage/v1/object/public/images/emcee/b.webp' where id = $1`, [ids.emcees[1]])
      const rows = (await db.query(`select * from public.admin_dev_stats()`)).rows
      equal(rows.map((row) => row.collection), ['emcees', 'battles', 'events', 'leagues', 'locations', 'reppins', 'founders', 'users'], 'collections')
      const emcees = rows[0]
      const expected = (await one(`select count(*)::int as total, count(*) filter (where nullif(image, '') is not null)::int as with_image, count(*) filter (where image like '%/storage/v1/object/public/%')::int as in_storage from public.emcees`))
      equal([Number(emcees.total), Number(emcees.with_image), Number(emcees.in_storage)], [expected.total, expected.with_image, expected.in_storage], 'emcee counts')
      if (Number(emcees.in_storage) < 1 || Number(emcees.with_image) < 2) throw new Error('pictures not counted')
      if (Number(rows[7].total) < 3) throw new Error('admins see every profile')
    }),
  )

  await check('anon cannot call the admin functions', () =>
    as('anon', null, async () => {
      await rejects(db.query(`select * from public.admin_dev_stats()`), 'permission denied')
      await rejects(db.query(`select public.save_battle_judging($1, '[]')`, [ids.battle]), 'permission denied')
    }),
  )
}
