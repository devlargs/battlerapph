// Small copies of emcee pictures and event posters: the site's functions
// return them, a new picture drops the old ones, and storing them is no edit.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  const cdn = (name) => `https://cdn.example.com/${name}.webp`
  const call = async (sql, params) => (await db.query(`select ${sql} as r`, params)).rows[0].r
  const ids = {}

  await check('picture copies: seed', () =>
    as('authenticated', admin, async () => {
      ids.emcee = (await one(`insert into public.emcees (alias, image) values ('Copy Cat', $1) returning id`, [cdn('a')])).id
      ids.event = (await one(`insert into public.events (name, image, date, is_complete) values ('Copy Night', $1, '2024-05-01', true) returning id`, [cdn('p')])).id
    }),
  )

  await check('picture copies: storing them keeps the last updated time', async () => {
    const before = async (table, id) => (await one(`update public.${table} set updated_at = now() where id = $1 returning updated_at`, [id])).updated_at
    const dates = [await before('emcees', ids.emcee), await before('events', ids.event)]
    await db.query(`select pg_sleep(0.01)`)
    const emcee = await one(`update public.emcees set face_image = $2, card_image = $3 where id = $1 returning updated_at, face_image`, [ids.emcee, cdn('a-face'), cdn('a-card')])
    const event = await one(`update public.events set card_image = $2 where id = $1 returning updated_at`, [ids.event, cdn('p-card')])
    equal([emcee.updated_at, event.updated_at].map(Number), dates.map(Number), 'dates kept')
    equal(emcee.face_image, cdn('a-face'), 'copy stored')
    const edited = await one(`update public.emcees set first_name = 'Cat', card_image = $2 where id = $1 returning updated_at`, [ids.emcee, cdn('a-card')])
    equal(Number(edited.updated_at) > Number(dates[0]), true, 'a real edit moves the date')
  })

  await check('picture copies: returned to visitors', () =>
    as('anon', null, async () => {
      const hit = await call(`public.web_emcee_hit($1)`, [ids.emcee])
      equal([hit.imageSource, hit.faceImage, hit.cardImage], [cdn('a'), cdn('a-face'), cdn('a-card')], 'emcee hit')
      equal((await call(`public.web_emcee_ref($1)`, [ids.emcee])).faceImage, cdn('a-face'), 'emcee ref')
      equal((await call(`public.web_emcee_detail($1)`, [ids.emcee])).cardImage, cdn('a-card'), 'emcee page')
      equal((await call(`public.web_event_hit($1)`, [ids.event])).cardImage, cdn('p-card'), 'event hit')
      const { id } = await one(`select battle_id as id from public.battle_emcees limit 1`)
      const battle = await call(`public.web_battle_hit($1)`, [id])
      equal(battle.emceeFaceImages.length, battle.emceeIds.length, 'one face entry per emcee')
      const tournament = await one(`select tournament_id as id from public.tournament_entrants limit 1`)
      const detail = await call(`public.web_tournament_detail($1)`, [tournament.id])
      equal('faceImage' in detail.emcees[0], true, 'tournament emcees')
    }),
  )

  await check('picture copies: a replaced picture drops the old copies', () =>
    as('authenticated', admin, async () => {
      const emcee = (set) => one(`update public.emcees set ${set} where id = $1 returning face_image, card_image`, [ids.emcee])
      equal(await emcee(`last_name = 'Copy'`), { face_image: cdn('a-face'), card_image: cdn('a-card') }, 'kept when the picture is unchanged')
      equal(await emcee(`image = '${cdn('b')}', face_image = '${cdn('b-face')}'`), { face_image: cdn('b-face'), card_image: null }, 'only the new copy stays')
      const event = await one(`update public.events set image = $2 where id = $1 returning card_image`, [ids.event, cdn('q')])
      equal(event.card_image, null, 'event copy cleared')
    }),
  )
}
