// save_battle_verses keeps a published battle published.
export default async ({ db, as, check, equal, one, users: { admin } }) => {
  await check('verse status: a save keeps Published, and Empty follows the lines', () =>
    as('authenticated', admin, async () => {
      const alpha = (await one(`insert into public.emcees (alias) values ('StatusAlpha') returning id`)).id
      const bravo = (await one(`insert into public.emcees (alias) values ('StatusBravo') returning id`)).id
      const { id } = await one(`select * from public.save_battle(null, $1, $2, $3)`, [
        JSON.stringify({ name: 'StatusAlpha vs StatusBravo', type: 'ONE_VS_ONE', promo: false, youtube_video_urls: ['https://www.youtube.com/watch?v=statusstat1'] }),
        [alpha, bravo],
        [alpha],
      ])
      const line = (text) => [{ id: 1, uid: 'sts_1', timestamp: 1, roundNumber: 1, speaker: 'StatusAlpha', text }]
      const statusAfter = async (verses) => {
        await db.query(`select public.save_battle_verses($1, $2)`, [id, JSON.stringify(verses)])
        return (await one(`select status from public.battles where id = $1`, [id])).status
      }
      const setStatus = (status) => db.query(`update public.battles set status = $2 where id = $1`, [id, status])

      equal(await statusAfter(line('Una')), 'IN_PROGRESS', 'from Empty')
      equal(await statusAfter(line('Dalawa')), 'IN_PROGRESS', 'from In Progress')
      await setStatus('PUBLISHED')
      equal(await statusAfter(line('Tatlo')), 'PUBLISHED', 'from Published')
      await setStatus('IN_PROGRESS')
      equal(await statusAfter(line('Apat')), 'IN_PROGRESS', 'after unpublishing')
      await setStatus('PUBLISHED')
      equal(await statusAfter([]), 'EMPTY', 'no lines left')
    }),
  )
}
