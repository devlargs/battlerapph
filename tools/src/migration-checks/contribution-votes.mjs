// Likes, dislikes, props and a user's annotations (openspec change user-annotations-and-props).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const ids = {}
  const newUser = async (name) => {
    const { id } = await one(`insert into auth.users (email) values ($1) returning id`, [`${name}@example.com`])
    await db.query(`update public.profiles set username = $2 where id = $1`, [id, name])
    return id
  }
  const votes = async (...list) => (await one(`select public.web_contribution_votes($1) as r`, [list])).r
  const vote = async (id, value) => (await one(`select public.set_contribution_vote($1, $2) as r`, [id, value])).r
  const voteAs = (user, id, value) => as('authenticated', user, () => vote(id, value))
  const props = () =>
    as('anon', null, async () => (await one(`select public.web_user_feedback('PropsAuthor') as r`)).r.props)
  const annotations = (limit = 20, offset = 0) =>
    as('anon', null, async () => (await one(`select public.web_user_annotations('propsauthor', $1, $2) as r`, [limit, offset])).r)
  const share = (value) => db.query(`update public.profiles set show_feedback = $2 where id = $1`, [ids.author, value])
  const setLineHidden = (hidden) =>
    db.query(`update public.battles set verses = $2 where id = $1`, [
      ids.battle,
      JSON.stringify([
        { id: 1, uid: 'cv1', speaker: 'A', text: 'Tugma sa tugma', ...(hidden ? { hidden: true } : {}) },
        { id: 2, uid: 'cv2', speaker: 'A', text: 'second line' },
      ]),
    ])

  await check('contribution votes: seed an author, voters and their contributions', async () => {
    ids.author = await newUser('PropsAuthor')
    ids.voter = await newUser('PropsVoter')
    ids.other = await newUser('PropsOther')
    ids.battle = (await one(`insert into public.battles (name, type) values ('Props vs Karma', 'ONE_VS_ONE') returning id`)).id
    await setLineHidden(false)
    const annotate = async (uid, lineId, end) =>
      (
        await one(
          `insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body) values ($1, $2, $3, 0, $4, 'Means this') returning id`,
          [ids.battle, uid, lineId, end],
        )
      ).id
    await as('authenticated', ids.author, async () => {
      ids.note = await annotate('cv1', 1, 5)
      ids.second = await annotate('cv2', 2, 6)
    })
    ids.feedback = (
      await one(
        `insert into public.feedbacks (page, page_id, content, field, ip_address, created_by) values ('battle', $1, 'Venue: X', 'facts', '10.7.7.7', $2) returning id`,
        [ids.battle, ids.author],
      )
    ).id
  })

  await check('contribution votes: one vote per account, which can switch or be taken back', () =>
    as('authenticated', ids.voter, async () => {
      equal(await vote(ids.note, 1), { likes: 1, dislikes: 0, mine: 1 }, 'like')
      equal(await vote(ids.note, 1), { likes: 1, dislikes: 0, mine: 1 }, 'like again')
      equal(await vote(ids.note, -1), { likes: 0, dislikes: 1, mine: -1 }, 'switch')
      equal(await vote(ids.note, 0), { likes: 0, dislikes: 0, mine: 0 }, 'taken back')
      equal(await vote(ids.feedback, 1), { likes: 1, dislikes: 0, mine: 1 }, 'feedback')
    }),
  )

  await check('contribution votes: own, unknown and invalid votes and signed-out callers are refused', async () => {
    await as('authenticated', ids.author, async () => {
      await rejects(vote(ids.note, 1), 'contribution_vote_own')
      await rejects(vote(ids.feedback, 1), 'contribution_vote_own')
    })
    await as('authenticated', ids.voter, async () => {
      await rejects(vote('ann_missing', 1), 'contribution_vote_not_found')
      await rejects(vote(ids.note, 5), 'contribution_vote_invalid')
    })
    await as('anon', null, () => rejects(vote(ids.note, 1), 'permission denied'))
  })

  await check('contribution votes: nobody reads who voted', async () => {
    for (const [role, user] of [['anon', null], ['authenticated', ids.voter], ['authenticated', users.admin]]) {
      await as(role, user, async () => {
        await rejects(db.query(`select * from public.contribution_votes`), 'permission denied')
        await rejects(db.query(`select * from public.public_contributions`), 'permission denied')
        await rejects(
          db.query(`insert into public.contribution_votes (user_id, annotation_id, value) values ($1, $2, 1)`, [ids.other, ids.note]),
          'permission denied',
        )
      })
    }
  })

  await check('props: likes minus dislikes on public contributions, below zero included', async () => {
    equal(await props(), 1, 'one liked feedback')
    await voteAs(ids.voter, ids.note, -1)
    await voteAs(ids.other, ids.note, -1)
    equal(await props(), -1, 'two dislikes')
    await voteAs(ids.voter, ids.note, 1)
    await voteAs(ids.other, ids.note, 1)
    equal(await props(), 3, 'three likes')
    equal(await as('anon', null, () => votes(ids.note, ids.second, 'ann_missing')), {
      [ids.note]: { likes: 2, dislikes: 0, mine: 0 },
      [ids.second]: { likes: 0, dislikes: 0, mine: 0 },
    }, 'counts for a visitor')
  })

  await check('props: private and withdrawn feedback neither counts nor takes votes', async () => {
    await share(false)
    equal(await props(), 2, 'private')
    equal(await votes(ids.feedback), {}, 'no counts')
    await rejects(voteAs(ids.other, ids.feedback, 1), 'contribution_vote_not_found')
    equal((await annotations()).totalCount, 2, 'annotations stay')
    await share(true)
    equal(await props(), 3, 'shared again')
    await db.query(`update public.feedbacks set status = 'withdrawn' where id = $1`, [ids.feedback])
    equal(await props(), 2, 'withdrawn')
  })

  await check('user annotations: newest first with their line and battle, paged', async () => {
    const all = await annotations()
    equal(all.items.map((item) => item.id).sort(), [ids.note, ids.second].sort(), 'items')
    const note = all.items.find((item) => item.id === ids.note)
    equal(
      [note.lineText, note.start, note.end, note.lineUid, note.body, note.battle.name],
      ['Tugma sa tugma', 0, 5, 'cv1', 'Means this', 'Props vs Karma'],
      'fields',
    )
    const second = await annotations(1, 1)
    equal([second.items.length, second.totalCount], [1, 2], 'second page')
    equal((await one(`select public.web_user_annotations('nobody-has-this') as r`)).r, null, 'unknown user')
  })

  await check('user annotations: a hidden line takes its annotation and votes away', async () => {
    await setLineHidden(true)
    equal((await annotations()).items.map((item) => item.id), [ids.second], 'list')
    equal(await props(), 0, 'props')
    await rejects(voteAs(ids.voter, ids.note, 1), 'contribution_vote_not_found')
    await setLineHidden(false)
    equal(await props(), 2, 'shown again')
  })

  await check('contribution votes: leave with the voter and with the contribution', async () => {
    await db.query(`delete from auth.users where id = $1`, [ids.other])
    equal(await props(), 1, 'voter gone')
    await db.query(`delete from public.line_annotations where id = $1`, [ids.note])
    equal((await one(`select count(*)::int as n from public.contribution_votes where annotation_id = $1`, [ids.note])).n, 0, 'annotation gone')
  })
}
