import { Fragment } from 'react'
import { highlightSegments } from '#/lib/highlight'

/**
 * Renders `text` with every occurrence of a term from `query` wrapped in
 * <mark>. Mark styling is tokenised in styles.css so it reads identically in
 * both themes.
 */
export default function Highlight({
  text,
  query,
}: {
  text: string
  query?: string
}) {
  if (!query?.trim()) return <>{text}</>

  return (
    <>
      {highlightSegments(text, query).map((segment, i) =>
        segment.match ? (
          <mark key={i}>{segment.text}</mark>
        ) : (
          <Fragment key={i}>{segment.text}</Fragment>
        ),
      )}
    </>
  )
}
