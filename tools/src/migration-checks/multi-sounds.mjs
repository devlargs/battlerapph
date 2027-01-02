// The knowledge base of how words are said in a multi (openspec change auto-highlight-multis).

export default async ({ db, as, check, rejects, equal, one, users }) => {
  const add = (phrase, syllables, sounds) =>
    db.query(`insert into public.multi_sounds (phrase, syllables, sounds) values ($1, $2, $3) returning id`, [
      phrase,
      syllables,
      sounds,
    ])
  const count = async () => (await one(`select count(*)::int as n from public.multi_sounds`)).n

  await check('multi sounds: the first entries exist', async () => {
    const { rows } = await db.query(
      `select phrase, array_to_string(syllables, '-') as syllables, array_to_string(sounds, '-') as sounds
       from public.multi_sounds order by phrase`,
    )
    equal(
      rows.map((row) => [row.phrase, row.syllables, row.sounds]),
      [
        ['blades', 'blades', 'E'],
        ['blades of chaos', 'blades-of-cha-os', 'E-O-E-O'],
        ['chaos', 'cha-os', 'E-O'],
        ['cut', 'cut', 'A'],
        ['imagery', 'i-mage-ry', 'I-I-I'],
        ['punch', 'punch', 'A'],
      ],
      'entries',
    )
  })

  await check('multi sounds: visitors and plain users see nothing and add nothing', async () => {
    for (const [role, user] of [['anon', null], ['authenticated', users.fan]]) {
      await as(role, user, async () => equal(await count(), 0, `${role} sees`))
      await as(role, user, () => rejects(add('siopao', ['sio', 'pao'], ['O', 'O']), 'row-level security'))
    }
  })

  await check('multi sounds: an admin adds, replaces and deletes', async () => {
    await as('authenticated', users.admin, async () => {
      const { id } = (await add("Ito'y", ['i', "to'y"], ['I', 'O'])).rows[0]
      const replaced = await one(
        `insert into public.multi_sounds (phrase, syllables, sounds) values ('ITOY', '{i,toy}', '{E,O}')
         on conflict (phrase_key) do update set phrase = excluded.phrase, syllables = excluded.syllables, sounds = excluded.sounds
         returning id, sounds, updated_by`,
      )
      equal(replaced, { id, sounds: ['E', 'O'], updated_by: users.admin }, 'replaced entry')
      equal((await db.query(`delete from public.multi_sounds where id = $1 returning id`, [id])).rows.length, 1, 'deleted')
    })
  })

  await check('multi sounds: bad entries are refused', () =>
    as('service_role', null, async () => {
      await rejects(add('Blades,  of CHAOS!', ['blades', 'of', 'cha', 'os'], ['E', 'O', 'E', 'O']), 'multi_sounds_phrase_key')
      await rejects(add('siopao', ['sio', 'pao'], ['O']), 'multi_sounds_sound_per_syllable')
      await rejects(add('siopao', ['sio', 'pao'], ['O', 'W']), 'multi_sounds_vowels')
      await rejects(add('siopao', ['sho', 'pao'], ['O', 'O']), 'multi_sounds_spell_phrase')
      await rejects(add('...', ['a'], ['A']), 'multi_sounds_')
    }),
  )
}
