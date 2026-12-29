import { lineAnchorId, type UserAnnotation } from '@battlerapph/data'

import { EventDate } from '#/components/ui/EventDate'

export function AnnotationEntry({ item }: { item: UserAnnotation }) {
  const isWholeLine = item.start === 0 && item.end >= item.lineText.length
  const anchor = lineAnchorId({ id: item.lineId, uid: item.lineUid })

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="text-sm text-fg-muted">{isWholeLine ? 'Whole line' : 'Phrase in a line'}</span>
        <EventDate value={item.createdAt} className="tnum ml-auto text-sm text-fg-subtle" />
      </div>

      <p className="mt-2 min-w-0 font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
        <a
          href={`/battles/${encodeURIComponent(item.battle.slug)}#${anchor}`}
          className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent"
        >
          {item.battle.name}
        </a>
      </p>

      <blockquote
        lang="fil"
        className="mt-3 border-l-[3px] border-line-strong pl-3 text-base leading-relaxed text-fg-muted [overflow-wrap:anywhere]"
      >
        {isWholeLine ? (
          item.lineText
        ) : (
          <>
            {item.lineText.slice(0, item.start)}
            <mark className="bg-accent-soft text-fg">{item.lineText.slice(item.start, item.end)}</mark>
            {item.lineText.slice(item.end)}
          </>
        )}
      </blockquote>

      <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-fg [overflow-wrap:anywhere]">
        {item.body}
      </p>
    </>
  )
}
