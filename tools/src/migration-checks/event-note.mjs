// An event's optional note: written by admins, returned with the event page.
export default async ({ db, as, check, equal, one, rejects, users: { admin, fan } }) => {
  let id
  const setNote = (note) => db.query(`update public.events set note = $1 where id = $2`, [note, id])
  const pageNote = () =>
    as('anon', null, async () => (await one(`select public.web_event_detail($1) as r`, [id])).r.note)

  await check('event note: none by default, then saved and cleared by an admin', async () => {
    await as('authenticated', admin, async () => {
      id = (await one(`insert into public.events (name, date, is_complete) values ('Event Note Night', '2011-03-01', true) returning id`)).id
    })
    equal(await pageNote(), null, 'no note yet')
    await as('authenticated', admin, () => setNote('Exact date unknown.\nHeld sometime in March 2011.'))
    equal(await pageNote(), 'Exact date unknown.\nHeld sometime in March 2011.', 'shown with its line break')
    await as('authenticated', admin, () => setNote(null))
    equal(await pageNote(), null, 'cleared')
  })

  await check('event note: a fan cannot write one', async () => {
    await as('authenticated', fan, () => setNote('Not mine to write'))
    equal(await pageNote(), null, 'unchanged')
  })

  await check('event note: blank or longer than 500 characters is refused', () =>
    as('authenticated', admin, async () => {
      await rejects(setNote(' \n '), 'events_note_check')
      await rejects(setNote('a'.repeat(501)), 'events_note_check')
      await setNote('a'.repeat(500))
    }))
}
