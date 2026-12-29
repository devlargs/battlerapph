// Admin Emcees "Accolades" sort (emcee_accolade_count): every accolade counts
// as one, an emcee without any counts 0, and the list can be ordered by it.

export default async ({ db, as, check, equal, users: { admin } }) => {
  await check('emcee accolade count: ordered most first, ties by alias, none is 0', () =>
    as('authenticated', admin, async () => {
      const seeds = [
        ['TAccoladeOne', ['Champion']],
        ['TAccoladeNone', []],
        ['TAccoladeTieB', ['Champion', 'Finalist']],
        ['TAccoladeTieA', ['Finalist', 'Semi-Finalist']],
      ]
      for (const seed of seeds) {
        await db.query(`insert into public.emcees (alias, accolades) values ($1, $2)`, seed)
      }
      const { rows } = await db.query(
        `select e.alias, public.emcee_accolade_count(e) as n from public.emcees e
         where e.alias like 'TAccolade%' order by public.emcee_accolade_count(e) desc, e.alias`,
      )
      equal(
        rows.map((row) => [row.alias, row.n]),
        [['TAccoladeTieA', 2], ['TAccoladeTieB', 2], ['TAccoladeOne', 1], ['TAccoladeNone', 0]],
        'accolade counts',
      )
    }),
  )
}
