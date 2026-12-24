import { Fragment, createContext, useContext, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Trophy } from 'lucide-react'
import ZoomViewport from './ZoomViewport'
import ChampionPictures from './ChampionPictures'
import { bracketColumns, roundName, type BracketColumn } from '@battlerapph/utils'
import type { TournamentEmcee } from '@battlerapph/data'
import { matchBattleName, type BracketMatchView, type BracketView } from '#/lib/tournament-view'

type Direction = 'left' | 'right'

const MATCH_HEIGHT = 104
const SLOT_GAP = 16

const LinksActive = createContext(true)

function useBracketLinkProps(className: string) {
  return useContext(LinksActive)
    ? { className }
    : { className: `${className} pointer-events-none`, tabIndex: -1 }
}

function EmceeLink({ emcee }: { emcee: TournamentEmcee }) {
  const linkProps = useBracketLinkProps('py-1.5 hover:text-accent')
  return (
    <Link to="/emcees/$emceeId" params={{ emceeId: emcee.slug ?? emcee._id }} {...linkProps}>
      {emcee.alias}
    </Link>
  )
}

function BattleLink({ battle }: { battle: NonNullable<BracketMatchView['battle']> }) {
  const linkProps = useBracketLinkProps('wiki block truncate text-xs leading-8 text-fg-muted')
  return (
    <Link to="/battles/$battleId" params={{ battleId: battle.slug ?? battle._id }} {...linkProps}>
      {matchBattleName(battle.name)}
    </Link>
  )
}

function HorizontalLine({ atEnd }: { atEnd: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute top-1/2 h-0.5 w-4 bg-line-strong ${atEnd ? 'right-0' : 'left-0'}`}
    />
  )
}

function VerticalLine({ atEnd, upper }: { atEnd: boolean; upper: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute h-1/2 w-0.5 bg-line-strong ${atEnd ? 'right-0' : 'left-0'} ${
        upper ? 'top-1/2' : 'top-0'
      }`}
    />
  )
}

function Slot({
  incoming,
  outgoing,
  pair,
  children,
}: {
  incoming: Direction[]
  outgoing: Direction | null
  pair: 'upper' | 'lower' | null
  children: ReactNode
}) {
  const outAtEnd = outgoing === 'left'
  return (
    <div className="relative flex flex-1 items-center px-4">
      {incoming.map((direction) => (
        <HorizontalLine key={direction} atEnd={direction === 'right'} />
      ))}
      {outgoing ? <HorizontalLine atEnd={outAtEnd} /> : null}
      {outgoing && pair ? <VerticalLine atEnd={outAtEnd} upper={pair === 'upper'} /> : null}
      {children}
    </div>
  )
}

function SideRow({
  emcees,
  won,
  lost,
}: {
  emcees: TournamentEmcee[]
  won: boolean
  lost: boolean
}) {
  return (
    <div
      className={`flex min-w-0 items-center justify-between gap-2 ${
        lost ? 'text-fg-subtle' : 'text-fg'
      }`}
    >
      <span className={`truncate text-sm leading-8 ${won ? 'font-bold' : ''}`}>
        {emcees.length === 0
          ? '?'
          : emcees.map((emcee, index) => (
              <span key={emcee._id}>
                {index > 0 ? ' & ' : null}
                <EmceeLink emcee={emcee} />
              </span>
            ))}
      </span>
      {won ? <Trophy className="h-3.5 w-3.5 shrink-0 text-accent" aria-label="Winner" /> : null}
    </div>
  )
}

function MatchCard({ match }: { match: BracketMatchView | undefined }) {
  const winner = match?.winnerSide ?? null
  return (
    <div
      className="flex w-44 flex-col justify-center border border-line-strong bg-surface px-2.5"
      style={{ height: MATCH_HEIGHT }}
    >
      <SideRow emcees={match?.sides[0] ?? []} won={winner === 1} lost={winner === 2} />
      <span className="label pointer-events-none relative h-0 text-[0.65rem] leading-none">
        <span className="absolute left-0 top-0 -translate-y-1/2">vs</span>
      </span>
      <SideRow emcees={match?.sides[1] ?? []} won={winner === 2} lost={winner === 1} />
      {match?.battle ? <BattleLink battle={match.battle} /> : null}
    </div>
  )
}

export default function Bracket({
  size,
  view,
  champion,
  championLabel,
}: {
  size: number
  view: BracketView
  champion: TournamentEmcee[] | null
  championLabel: ReactNode
}) {
  const columns = bracketColumns(size)
  const championNames: ReactNode =
    champion && champion.length > 0
      ? champion.map((emcee, index) => (
          <Fragment key={emcee._id}>
            {index > 0 ? ' & ' : null}
            <EmceeLink emcee={emcee} />
          </Fragment>
        ))
      : championLabel
  const bodyHeight = Math.max(2, size / 4) * (MATCH_HEIGHT + SLOT_GAP)
  const matchAt = (round: number, position: number) => view.matches.get(`${round}:${position}`)

  const renderColumn = ({ round, positions }: BracketColumn, direction: Direction, isLast: boolean) => (
    <div key={round} className="flex flex-col">
      <h3 className="label h-6 text-center text-accent">
        {roundName(round, size)}
        <span className="sr-only">, {direction} bracket</span>
      </h3>
      <div className="flex flex-col" style={{ height: bodyHeight }}>
        {positions.map((position, index) => (
          <Slot
            key={position}
            incoming={round > 1 ? [direction] : []}
            outgoing={direction}
            pair={isLast ? null : index % 2 === 0 ? 'upper' : 'lower'}
          >
            <MatchCard match={matchAt(round, position)} />
          </Slot>
        ))}
      </div>
    </div>
  )

  const renderHalf = (direction: Direction) => {
    const sideColumns = direction === 'left' ? columns.left : columns.right
    return (
      <div className="flex flex-col">
        <p className="label mx-4 mb-2 h-6 border-b border-line text-center">
          {direction === 'left' ? 'Left bracket' : 'Right bracket'}
        </p>
        <div className={`flex ${direction === 'right' ? 'flex-row-reverse' : ''}`}>
          {sideColumns.map((column, index) =>
            renderColumn(column, direction, index === sideColumns.length - 1),
          )}
        </div>
      </div>
    )
  }

  return (
    <ZoomViewport>
      {(linksActive) => (
        <LinksActive value={linksActive}>
          <div className="flex w-max items-start" data-testid="tournament-bracket">
            {renderHalf('left')}
            <div className="flex flex-col">
              <p className="label mx-4 mb-2 h-6 border-b border-line text-center">Championship</p>
              <h3 className="label h-6 text-center text-accent">{roundName(columns.final, size)}</h3>
              <div className="flex flex-col" style={{ height: bodyHeight }}>
                <Slot incoming={['left', 'right']} outgoing={null} pair={null}>
                  <div className="flex flex-col items-center">
                    <MatchCard match={matchAt(columns.final, 1)} />
                  </div>
                </Slot>
              </div>
              <div className="flex flex-col items-center gap-2 px-4 pb-2">
                <span className="label flex items-center gap-1.5 text-accent">
                  <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Champion
                </span>
                {champion ? <ChampionPictures emcees={champion} size="xl" /> : null}
                <span className="whitespace-nowrap font-display text-2xl font-bold uppercase leading-none text-fg">
                  {championNames}
                </span>
              </div>
            </div>
            {renderHalf('right')}
          </div>
        </LinksActive>
      )}
    </ZoomViewport>
  )
}
