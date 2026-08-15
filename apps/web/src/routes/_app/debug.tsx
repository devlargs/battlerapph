import { createFileRoute, Link } from '@tanstack/react-router'
import {
  getClientEnvDiagnostics,
  getImportMetaEnvEntries,
} from '#/lib/client-env-debug'

export const Route = createFileRoute('/_app/debug')({
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: DebugPage,
})

function DebugPage() {
  const entries = getImportMetaEnvEntries()
  const diagnostics = getClientEnvDiagnostics()

  return (
    <main className="shell max-w-4xl py-10 text-fg">
      <div className="mb-8">
        <Link
          to="/"
          className="label text-fg-muted transition-colors hover:text-accent"
        >
          ← Home
        </Link>
        <h1 className="mt-4 font-display text-3xl text-fg">
          Client env debug
        </h1>
        <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
          Values baked into the browser bundle at{' '}
          <code className="text-fg">vite build</code>. Only{' '}
          <code className="text-fg">VITE_*</code> and{' '}
          <code className="text-fg">NEXT_PUBLIC_*</code> are included (see{' '}
          <code className="text-fg">vite.config.ts</code> envPrefix). Server-only
          Railway variables without those prefixes never appear here.
        </p>
        <p className="mt-3 border-l-2 border-warn bg-warn-soft px-3 py-2 text-2xs uppercase tracking-label text-warn">
          Do not share screenshots of this page — API keys are visible.
        </p>
      </div>

      <section className="mb-8 border border-line bg-surface p-4">
        <h2 className="label mb-3 text-accent">
          Build / runtime flags
        </h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 tnum text-sm">
          <dt className="text-fg-subtle">MODE</dt>
          <dd>{diagnostics.mode}</dd>
          <dt className="text-fg-subtle">DEV</dt>
          <dd>{String(diagnostics.dev)}</dd>
          <dt className="text-fg-subtle">PROD</dt>
          <dd>{String(diagnostics.prod)}</dd>
          <dt className="text-fg-subtle">SSR</dt>
          <dd>{String(diagnostics.ssr)}</dd>
          <dt className="text-fg-subtle">BASE_URL</dt>
          <dd className="break-all">{diagnostics.baseUrl}</dd>
        </dl>
      </section>

      <section className="mb-8 border border-line bg-surface p-4">
        <h2 className="label mb-3 text-accent">
          Derived checks
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 tnum text-sm">
          <dt className="text-fg-subtle">Meilisearch configured</dt>
          <dd
            className={
              diagnostics.meilisearch.isConfigured
                ? 'text-success'
                : 'text-destructive'
            }
          >
            {String(diagnostics.meilisearch.isConfigured)}
          </dd>
          <dt className="text-fg-subtle">Meilisearch host</dt>
          <dd className="break-all">
            {diagnostics.meilisearch.host ?? (
              <span className="text-destructive">(missing)</span>
            )}
          </dd>
          <dt className="text-fg-subtle">Meilisearch environment</dt>
          <dd>{diagnostics.meilisearch.environment}</dd>
          <dt className="text-fg-subtle">Meilisearch API key</dt>
          <dd>
            {diagnostics.meilisearch.apiKeySet
              ? `set (${diagnostics.meilisearch.apiKeyLength} chars)`
              : '(missing)'}
          </dd>
          <dt className="text-fg-subtle">GraphQL URL</dt>
          <dd className="break-all">
            {diagnostics.appEnv.graphqlUrl ?? (
              <span className="text-destructive">(missing)</span>
            )}
          </dd>
          <dt className="text-fg-subtle">HTTP URL</dt>
          <dd className="break-all">
            {diagnostics.appEnv.httpUrl ?? (
              <span className="text-destructive">(missing)</span>
            )}
          </dd>
          <dt className="text-fg-subtle">WordPress URL</dt>
          <dd className="break-all">{diagnostics.wordpressUrl}</dd>
        </dl>
      </section>

      <section className="overflow-hidden border border-line bg-surface">
        <h2 className="label border-b border-line p-4 text-accent">
          import.meta.env ({entries.length} string keys)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left tnum text-sm">
            <thead>
              <tr className="border-b border-line text-2xs uppercase tracking-label text-fg-subtle">
                <th className="p-3 font-normal">Key</th>
                <th className="p-3 font-normal">Value</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(({ key, value }) => (
                <tr
                  key={key}
                  className="border-b border-line hover:bg-surface-2"
                >
                  <td className="whitespace-nowrap p-3 align-top text-accent">
                    {key}
                  </td>
                  <td className="break-all p-3 align-top text-fg">
                    {value === '' ? (
                      <span className="text-warn">(empty string)</span>
                    ) : (
                      value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {entries.length === 0 && (
          <p className="p-4 text-sm text-fg-subtle">No string env entries found.</p>
        )}
      </section>
    </main>
  )
}
