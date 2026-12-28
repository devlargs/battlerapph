import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useEmceeLetters } from '#/hooks/use-emcees'
import { emceeLetterLabel, emceeLetterName, OTHER_LETTER } from '#/lib/emcee-letters'
import { EMCEES_SEARCH_DEFAULTS } from '#/lib/list-search-params'

function LetterLink({
  letter,
  isCurrent,
  children,
}: {
  letter: string
  isCurrent: boolean
  children: ReactNode
}) {
  return (
    <Link
      to="/emcees"
      search={{ ...EMCEES_SEARCH_DEFAULTS, letter }}
      resetScroll={false}
      activeOptions={{ exact: true }}
      aria-current={isCurrent ? 'true' : undefined}
      className={`score flex h-11 items-center uppercase justify-center whitespace-nowrap text-lg transition-colors duration-[--dur-fast] ${
        isCurrent ? 'bg-fg text-fg-inverse' : 'text-fg hover:bg-fg hover:text-fg-inverse'
      }`}
    >
      {children}
    </Link>
  )
}

export default function EmceeLetterLinks({
  currentLetter,
  isWholeList,
}: {
  currentLetter: string
  isWholeList: boolean
}) {
  const letters = useEmceeLetters()
  if (letters.length === 0) return null

  return (
    <nav aria-label="Emcees by first letter" className="border-b border-line py-(--space-xs)">
      <ul className="grid grid-cols-9 sm:grid-cols-[repeat(auto-fit,minmax(2rem,1fr))]">
        <li>
          <LetterLink letter="" isCurrent={isWholeList}>
            All
          </LetterLink>
        </li>
        {letters.map(({ letter }) => (
          <li key={letter}>
            <LetterLink letter={letter} isCurrent={letter === currentLetter}>
              {letter === OTHER_LETTER ? (
                <>
                  <span aria-hidden="true">{emceeLetterLabel(letter)}</span>
                  <span className="sr-only">{emceeLetterName(letter)}</span>
                </>
              ) : (
                emceeLetterLabel(letter)
              )}
            </LetterLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
