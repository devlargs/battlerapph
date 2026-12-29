// Admin Events "Battles" and "Videos" columns and the "Battle videos" filter:
// parts count once, promos count, and the status agrees with the two numbers.

export default async ({ db, as, check, equal, one, users: { admin } }) => {
  await check('event battle counts: none, some and all videos, a split upload and a promo', () =>
    as('authenticated', admin, async () => {
      const ids = {}
      for (const name of ['ECount Empty', 'ECount None', 'ECount Some', 'ECount All']) {
        ids[name] = (await one(`insert into public.events (name, date, is_complete) values ($1, '2013-05-10', true) returning id`, [name])).id
      }
      const emcees = []
      for (const alias of ['ECountOne', 'ECountTwo']) {
        emcees.push((await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id)
      }
      let video = 0
      const save = async (event, hasVideo, extra = {}) => {
        const number = String(++video).padStart(2, '0')
        const battle = {
          name: `ECount battle ${number}`,
          type: 'ONE_VS_ONE',
          promo: false,
          event_id: ids[event],
          youtube_video_urls: hasVideo ? [`https://www.youtube.com/watch?v=ecountvid${number}`] : [],
          no_video_yet: !hasVideo,
          ...extra,
        }
        const winners = extra.promo || extra.part_of ? [] : [emcees[0]]
        return (await one(`select * from public.save_battle(null, $1, $2, $3)`, [JSON.stringify(battle), emcees, winners])).id
      }
      await save('ECount None', false)
      await save('ECount None', false)
      await save('ECount Some', true)
      await save('ECount Some', false)
      await save('ECount Some', true, { promo: true })
      const main = await save('ECount All', false)
      await save('ECount All', true, { part_of: main, part_number: 2 })

      const { rows } = await db.query(
        `select e.name, public.event_battle_count(e) as battles, public.event_video_count(e) as videos,
                public.event_video_status(e) as status
         from public.events e where e.name like 'ECount %' order by e.name`,
      )
      equal(
        rows.map((row) => [row.name, row.battles, row.videos, row.status]),
        [
          ['ECount All', 1, 1, 'ALL'],
          ['ECount Empty', 0, 0, 'NO_BATTLES'],
          ['ECount None', 2, 0, 'NONE'],
          ['ECount Some', 3, 2, 'SOME'],
        ],
        'event counts',
      )
    }),
  )
}
