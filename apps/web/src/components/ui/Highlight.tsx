import { Fragment } from 'react'
import { highlightSegments } from '#/lib/highlight'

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
