// web_battle_detail marks lyrics nobody has published yet as a draft.
export default async ({ db, as, check, equal, one, users: { admin } }) => {
  await check('battle draft flag: follows the verse status', async () => {
    const id = await as('authenticated', admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('DraftAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('DraftBravo') returning id`)).id
      return (await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'DraftAlpha vs DraftBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=draftdraft1'] }),
        [alpha, bravo],
        [alpha],
      ])).id
    })
    const isDraft = () =>
      as('anon', null, async () => (await db.query(`select public.web_battle_detail($1) as r`, [id])).rows[0].r.isDraft)
    equal(await isDraft(), false, 'no lyrics yet')
    await as('authenticated', admin, () =>
      db.query(`select public.save_battle_verses($1, $2, null, null, null)`, [
        id,
        JSON.stringify([{ id: 0, uid: 'draft_0', timestamp: 1, roundNumber: 1, speaker: 'DraftAlpha', text: 'Unang linya' }]),
      ]),
    )
    equal(await isDraft(), true, 'saved but not published')
    await as('authenticated', admin, () => db.query(`update public.battles set status = 'PUBLISHED' where id = $1`, [id]))
    equal(await isDraft(), false, 'published')
    await db.query(`delete from public.battles where id = $1`, [id])
  })
}
