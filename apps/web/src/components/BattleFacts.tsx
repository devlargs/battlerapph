import { Fragment } from 'react';
import { Link } from '@tanstack/react-router';
import { ExternalLink } from 'lucide-react';
import type { BattleFactLink, BattleFactSection } from '#/lib/battle-facts';
import { EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params';

const linkClass = 'text-fg underline decoration-line-strong underline-offset-2 transition-colors hover:text-accent hover:decoration-accent';

function FactLink({ link }: { link: BattleFactLink }) {
  switch (link.kind) {
    case 'emcee':
      return (
        <Link to="/emcees/$emceeId" params={{ emceeId: link.handle }} className={linkClass}>
          {link.label}
        </Link>
      );
    case 'event':
      return (
        <Link to="/events/$eventId" params={{ eventId: link.handle }} className={linkClass}>
          {link.label}
        </Link>
      );
    case 'league':
      return (
        <Link
          to="/events"
          search={{ ...EVENTS_SEARCH_DEFAULTS, league: link.leagueId }}
          className={linkClass}
        >
          {link.label}
        </Link>
      );
    case 'venue':
      return (
        <Link to="/locations/$locationId" params={{ locationId: link.handle }} className={linkClass}>
          {link.label}
        </Link>
      );
    case 'external':
      return (
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 ${linkClass}`}
        >
          {link.label}
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      );
  }
}

export function BattleFacts({
  sections,
  resultsHidden,
  onReveal,
}: {
  sections: BattleFactSection[];
  resultsHidden: boolean;
  onReveal: () => void;
}) {
  return (
    <section aria-labelledby="battle-facts-heading">
      <div className="section-head">
        <h2 id="battle-facts-heading">Battle facts</h2>
      </div>
      <div className="border-y border-line">
        {sections.map((section) => (
          <div key={section.title} className="border-b border-line py-3 last:border-b-0">
            <h3 className="label text-fg-subtle">{section.title}</h3>
            <dl className="mt-2 grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              {section.rows.map((row) => (
                <Fragment key={row.label}>
                  <dt className="text-fg-muted">{row.label}</dt>
                  <dd className="tnum min-w-0 break-words text-fg">
                    {row.isResult && resultsHidden ? (
                      <span className="inline-flex flex-wrap items-baseline gap-x-2">
                        <span className="text-fg-subtle">Hidden</span>
                        <button
                          type="button"
                          onClick={onReveal}
                          className="text-2xs font-bold uppercase tracking-label text-accent transition-colors hover:text-accent-hover"
                        >
                          Reveal results
                        </button>
                      </span>
                    ) : row.links?.length ? (
                      row.links.map((link, index) => (
                        <Fragment key={`${link.kind}-${link.label}-${index}`}>
                          {index > 0 ? ', ' : null}
                          <FactLink link={link} />
                        </Fragment>
                      ))
                    ) : (
                      row.text
                    )}
                  </dd>
                </Fragment>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
