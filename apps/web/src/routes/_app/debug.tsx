import { createFileRoute, Link } from '@tanstack/react-router'
import {
  getClientEnvDiagnostics,
  getImportMetaEnvEntries,
} from '#/lib/client-env-debug'

export const Route = createFileRoute('/_app/debug')({
  component: DebugPage,
})

function DebugPage() {
  const entries = getImportMetaEnvEntries()
  const diagnostics = getClientEnvDiagnostics()

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 font-sans text-white">
      <div className="mb-8">
        <Link
          to="/"
          className="text-xs uppercase tracking-widest text-white/50 hover:text-accent transition-colors"
        >
          ← Home
        </Link>
        <h1 className="mt-4 text-2xl font-black uppercase tracking-tight text-accent">
          Client env debug
        </h1>
        <p className="mt-2 text-sm text-white/60 max-w-2xl">
          Values baked into the browser bundle at{' '}
          <code className="text-white/80">vite build</code>. Only{' '}
          <code className="text-white/80">VITE_*</code> and{' '}
          <code className="text-white/80">NEXT_PUBLIC_*</code> are included (see{' '}
          <code className="text-white/80">vite.config.ts</code> envPrefix). Server-only
          Railway variables without those prefixes never appear here.
        </p>
        <p className="mt-2 text-xs text-amber-400/90 uppercase tracking-wide">
          Do not share screenshots of this page — API keys are visible.
        </p>
      </div>

      <section className="mb-10 border border-white/10 bg-white/5 p-4">
        <h2 className="text-xs font-mono uppercase tracking-widest text-accent mb-3">
          Build / runtime flags
        </h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-mono">
          <dt className="text-white/50">MODE</dt>
          <dd>{diagnostics.mode}</dd>
          <dt className="text-white/50">DEV</dt>
          <dd>{String(diagnostics.dev)}</dd>
          <dt className="text-white/50">PROD</dt>
          <dd>{String(diagnostics.prod)}</dd>
          <dt className="text-white/50">SSR</dt>
          <dd>{String(diagnostics.ssr)}</dd>
          <dt className="text-white/50">BASE_URL</dt>
          <dd className="break-all">{diagnostics.baseUrl}</dd>
        </dl>
      </section>

      <section className="mb-10 border border-white/10 bg-white/5 p-4">
        <h2 className="text-xs font-mono uppercase tracking-widest text-accent mb-3">
          Derived checks
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm font-mono">
          <dt className="text-white/50">Meilisearch configured</dt>
          <dd
            className={
              diagnostics.meilisearch.isConfigured
                ? 'text-green-400'
                : 'text-red-400'
            }
          >
            {String(diagnostics.meilisearch.isConfigured)}
          </dd>
          <dt className="text-white/50">Meilisearch host</dt>
          <dd className="break-all">
            {diagnostics.meilisearch.host ?? (
              <span className="text-red-400">(missing)</span>
            )}
          </dd>
          <dt className="text-white/50">Meilisearch environment</dt>
          <dd>{diagnostics.meilisearch.environment}</dd>
          <dt className="text-white/50">Meilisearch API key</dt>
          <dd>
            {diagnostics.meilisearch.apiKeySet
              ? `set (${diagnostics.meilisearch.apiKeyLength} chars)`
              : '(missing)'}
          </dd>
          <dt className="text-white/50">GraphQL URL</dt>
          <dd className="break-all">
            {diagnostics.appEnv.graphqlUrl ?? (
              <span className="text-red-400">(missing)</span>
            )}
          </dd>
          <dt className="text-white/50">HTTP URL</dt>
          <dd className="break-all">
            {diagnostics.appEnv.httpUrl ?? (
              <span className="text-red-400">(missing)</span>
            )}
          </dd>
          <dt className="text-white/50">WordPress URL</dt>
          <dd className="break-all">{diagnostics.wordpressUrl}</dd>
        </dl>
      </section>

      <section className="border border-white/10 bg-white/5 overflow-hidden">
        <h2 className="text-xs font-mono uppercase tracking-widest text-accent p-4 border-b border-white/10">
          import.meta.env ({entries.length} string keys)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead>
              <tr className="border-b border-white/10 text-white/50 text-xs uppercase">
                <th className="p-3 font-normal">Key</th>
                <th className="p-3 font-normal">Value</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(({ key, value }) => (
                <tr
                  key={key}
                  className="border-b border-white/5 hover:bg-white/5"
                >
                  <td className="p-3 align-top text-accent/90 whitespace-nowrap">
                    {key}
                  </td>
                  <td className="p-3 align-top break-all text-white/80">
                    {value === '' ? (
                      <span className="text-amber-400">(empty string)</span>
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
          <p className="p-4 text-white/50 text-sm">No string env entries found.</p>
        )}
      </section>
    </main>
  )
}
