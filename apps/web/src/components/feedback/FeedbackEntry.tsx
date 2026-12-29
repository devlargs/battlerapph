import type { ReactNode } from 'react'
import { type FeedbackStatus, leaguePath, type MyFeedbackItem } from '@battlerapph/data'

import { EventDate } from '#/components/ui/EventDate'

const STATUS_LABEL: Record<FeedbackStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

const STATUS_CLASS: Record<FeedbackStatus, string> = {
  pending: 'bg-warn-soft text-warn',
  approved: 'bg-success-soft text-success',
  rejected: 'bg-destructive-soft text-destructive',
  withdrawn: 'bg-surface-2 text-fg-subtle',
}

const FIELD_LABEL: Record<string, string> = {
  image: 'Avatar',
  alias: 'Alias',
  firstName: 'First name',
  lastName: 'Last name',
  shortDescription: 'Short description',
  longDescription: 'Bio',
  location: 'Location',
  hometown: 'Hometown',
  facebook: 'Facebook',
  instagram: 'Instagram',
  twitter: 'Twitter',
  youtube: 'YouTube',
  spotify: 'Spotify',
  about: 'About',
  phone: 'Phone',
  address: 'Address',
  email: 'Email',
  matchup: 'Matchup',
  facts: 'Facts',
}

function kindLabel(item: MyFeedbackItem): string {
  const field = item.field ? (FIELD_LABEL[item.field] ?? item.field) : null
  if (item.page === 'verse') return 'Lyric line'
  if (item.page === 'battle') return field ? `Battle · ${field}` : 'Battle transcript'
  if (item.page === 'emcee' && item.field === 'facts') return 'Emcee · Battle history'
  const page =
    item.page === 'location'
      ? 'Venue'
      : item.page === 'league'
        ? 'League'
        : item.page === 'event'
          ? 'Event'
          : item.page === 'tournament'
            ? 'Tournament'
            : 'Emcee'
  return field ? `${page} · ${field}` : page
}

function targetHref(item: MyFeedbackItem): string | null {
  if (!item.target) return null
  const slug = encodeURIComponent(item.target.slug)
  switch (item.page) {
    case 'emcee':
      return `/emcees/${slug}`
    case 'location':
      return `/locations/${slug}`
    case 'event':
      return `/events/${slug}`
    case 'tournament':
      return `/tournaments/${slug}`
    case 'league':
      return leaguePath({ _id: item.pageId, slug: item.target.slug })
    case 'verse':
      return `/battles/${slug}${item.lineCorrection ? `#${item.lineCorrection.lineAnchor}` : ''}`
    default:
      return `/battles/${slug}`
  }
}

export function FeedbackEntry({
  item,
  correctionLabel,
  picture,
}: {
  item: MyFeedbackItem
  correctionLabel: string
  picture: ReactNode
}) {
  const href = targetHref(item)

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span
          className={`inline-flex items-center px-2 py-0.5 text-2xs font-semibold uppercase tracking-label ${STATUS_CLASS[item.status]}`}
        >
          {STATUS_LABEL[item.status]}
        </span>
        <span className="text-sm text-fg-muted">{kindLabel(item)}</span>
        <EventDate value={item.createdAt} className="tnum ml-auto text-sm text-fg-subtle" />
      </div>

      <p className="mt-2 min-w-0 font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
        {item.target && href ? (
          <a
            href={href}
            className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent"
          >
            {item.target.name}
          </a>
        ) : (
          <span className="text-fg-subtle">No longer on the site</span>
        )}
      </p>

      {item.lineCorrection ? (
        <div lang="fil" className="mt-3 space-y-1.5 text-base leading-relaxed">
          <p className="text-fg-subtle line-through decoration-fg-subtle decoration-2 [overflow-wrap:anywhere]">
            <span className="sr-only">Was: </span>
            {item.lineCorrection.original}
          </p>
          <p className="border-l-[3px] border-accent pl-3 text-fg [overflow-wrap:anywhere]">
            <span className="sr-only">{correctionLabel}: </span>
            {item.lineCorrection.suggested}
          </p>
        </div>
      ) : item.page === 'emcee' && item.field === 'image' ? (
        picture
      ) : (
        <p className="mt-3 line-clamp-4 whitespace-pre-line text-base leading-relaxed text-fg [overflow-wrap:anywhere]">
          {item.content}
        </p>
      )}
    </>
  )
}
