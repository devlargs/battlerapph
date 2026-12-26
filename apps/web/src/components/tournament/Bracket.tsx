import { Fragment, createContext, useContext, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, User } from 'lucide-react'
import ZoomViewport from './ZoomViewport'
import ChampionPictures from './ChampionPictures'
import { Img } from '#/components/ui/Img'
import { bracketColumns, roundName, type BracketColumn } from '@battlerapph/utils'
import type { TournamentEmcee } from '@battlerapph/data'
import {
  isChampionSide,
  matchBattleName,
  type BracketMatchView,
  type BracketView,
} from '#/lib/tournament-view'

type Half = 'left' | 'right'
type RowTone = 'champion' | 'winner' | 'loser' | 'open'

const LinksActive = createContext(true)

const ROW_TONES: Record<RowTone, string> = {
  champion: 'bg-accent font-bold text-accent-fg',
  winner: 'bg-surface-3 font-bold text-fg',
  loser: 'text-fg-muted',
  open: 'text-fg',
}

const OUTGOING_EDGE: Record<Half, string> = {
  left: 'right-0',
  right: 'right-0 lg:left-0 lg:right-auto',
}

const INCOMING_EDGE: Record<Half, string> = {
  left: 'left-0',
  right: 'left-0 lg:left-auto lg:right-0',
}

const CHAMPION_HEADROOM: Record<number, string> = { 4: 'lg:pb-6 lg:pt-40', 8: 'lg:pt-20' }

const lineColor = (onRoute: boolean) => (onRoute ? 'z-[1] bg-accent' : 'bg-line-strong')

function useBracketLinkProps(className: string) {
  return useContext(LinksActive)
    ? { className }
    : { className: `${className} pointer-events-none`, tabIndex: -1 }
}

function EmceeFace({ emcee, dimmed }: { emcee: TournamentEmcee; dimmed: boolean }) {
  return (
    <span
      className={`hidden h-7 w-7 shrink-0 items-center justify-center overflow-hidden bg-bg-inset @[8.5rem]:flex ${
        dimmed ? 'opacity-60 grayscale' : ''
      }`}
    >
      {emcee.image ? (
        <Img
          src={emcee.faceImage ?? emcee.image}
          decorative
          width={48}
          height={48}
          className="h-full w-full object-cover"
        />
      ) : (
        <User className="h-3.5 w-3.5 text-fg-subtle" aria-hidden="true" />
      )}
    </span>
  )
}

function EmceeRow({ emcee, tone }: { emcee: TournamentEmcee; tone: RowTone }) {
  const linkProps = useBracketLinkProps(
    'group flex min-h-0 flex-1 items-center gap-2 px-2 focus-visible:-outline-offset-2',
  )
  return (
    <Link to="/emcees/$emceeId" params={{ emceeId: emcee.slug ?? emcee._id }} {...linkProps}>
      <EmceeFace emcee={emcee} dimmed={tone === 'loser'} />
      <span className="line-clamp-2 min-w-0 decoration-1 underline-offset-2 [overflow-wrap:anywhere] group-hover:underline">
        {emcee.alias}
      </span>
    </Link>
  )
}

function ChampionLink({ emcee }: { emcee: TournamentEmcee }) {
  const linkProps = useBracketLinkProps('hover:text-accent')
  return (
    <Link to="/emcees/$emceeId" params={{ emceeId: emcee.slug ?? emcee._id }} {...linkProps}>
      {emcee.alias}
    </Link>
  )
}

function SideRow({
  emcees,
  tone,
  isDuo,
}: {
  emcees: TournamentEmcee[]
  tone: RowTone
  isDuo: boolean
}) {
  return (
    <div
      className={`flex flex-col text-[0.8125rem] leading-[1.25] sm:text-sm sm:leading-[1.25] ${
        isDuo ? 'h-[4.5rem]' : 'h-10'
      } ${ROW_TONES[tone]}`}
    >
      {emcees.length === 0 ? (
        <span className="flex flex-1 items-center px-2 text-fg-subtle">?</span>
      ) : (
        emcees.map((emcee) => <EmceeRow key={emcee._id} emcee={emcee} tone={tone} />)
      )}
      {tone === 'winner' || tone === 'champion' ? <span className="sr-only">Winner</span> : null}
    </div>
  )
}

function BattleLink({ battle }: { battle: NonNullable<BracketMatchView['battle']> }) {
  const linkProps = useBracketLinkProps(
    'group flex h-8 items-center justify-between gap-1 border-t border-line px-2 text-xs text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:text-fg focus-visible:-outline-offset-2',
  )
  return (
    <Link to="/battles/$battleId" params={{ battleId: battle.slug ?? battle._id }} {...linkProps}>
      <span className="whitespace-nowrap">
        View battle<span className="sr-only">: {matchBattleName(battle.name)}</span>
      </span>
      <ArrowRight className="hidden h-3 w-3 shrink-0 @[5.5rem]:block" aria-hidden="true" />
    </Link>
  )
}

function MatchCard({
  match,
  view,
  isDuo,
  className,
}: {
  match: BracketMatchView | undefined
  view: BracketView
  isDuo: boolean
  className: string
}) {
  const toneOf = (side: 1 | 2): RowTone => {
    if (!match?.winnerSide) return 'open'
    if (match.winnerSide !== side) return 'loser'
    return isChampionSide(view, match.sides[side - 1]) ? 'champion' : 'winner'
  }
  return (
    <div
      className={`@container relative z-[2] w-full border border-line-strong bg-surface ${className}`}
    >
      <SideRow emcees={match?.sides[0] ?? []} tone={toneOf(1)} isDuo={isDuo} />
      <div className="border-t border-line" aria-hidden="true" />
      <SideRow emcees={match?.sides[1] ?? []} tone={toneOf(2)} isDuo={isDuo} />
      {match?.battle ? <BattleLink battle={match.battle} /> : null}
    </div>
  )
}

function Line({ className, onRoute }: { className: string; onRoute: boolean }) {
  return <span aria-hidden="true" className={`absolute ${className} ${lineColor(onRoute)}`} />
}

function PairLines({ half, isUpper, onRoute }: { half: Half; isUpper: boolean; onRoute: boolean }) {
  const edge = OUTGOING_EDGE[half]
  return (
    <>
      <Line className={`top-1/2 h-0.5 w-1/2 -translate-y-1/2 ${edge}`} onRoute={onRoute} />
      <Line
        className={`h-[calc(50%+1px)] w-0.5 ${edge} ${isUpper ? 'bottom-[-1px]' : 'top-[-1px]'}`}
        onRoute={onRoute}
      />
    </>
  )
}

function FinalLines({
  half,
  onRoute,
  scrollsOnPhones,
}: {
  half: Half
  onRoute: boolean
  scrollsOnPhones: boolean
}) {
  return (
    <>
      <Line
        className={`top-1/2 hidden h-0.5 w-1/2 -translate-y-1/2 lg:block ${OUTGOING_EDGE[half]}`}
        onRoute={onRoute}
      />
      <Line
        className={`left-1/2 w-0.5 -translate-x-1/2 lg:hidden ${scrollsOnPhones ? 'max-md:hidden' : ''} ${
          half === 'left' ? 'top-1/2 h-[calc(50%+1.5rem)]' : 'bottom-1/2 h-[calc(50%+5.5rem)]'
        }`}
        onRoute={onRoute}
      />
    </>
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
  const scrollsOnPhones = size > 16
  const isDuo = [...view.matches.values()].some((match) =>
    match.sides.some((side) => side.length > 1),
  )
  const matchAt = (round: number, position: number) => view.matches.get(`${round}:${position}`)
  const isOnRoute = (round: number, position: number) => {
    const match = matchAt(round, position)
    return Boolean(match?.winnerSide && isChampionSide(view, match.sides[match.winnerSide - 1]))
  }
  const championEntersFrom = (round: number, position: number) =>
    isOnRoute(round - 1, position * 2 - 1) || isOnRoute(round - 1, position * 2)

  const renderColumn = ({ round, positions }: BracketColumn, half: Half, isLast: boolean) => (
    <div key={round} className={`flex flex-1 flex-col lg:w-40 lg:flex-none ${scrollsOnPhones ? 'min-w-28' : 'min-w-0'}`}>
      <h3 className="label relative z-[2] mx-auto flex h-6 items-center bg-bg px-1 text-[0.625rem] lg:bg-transparent lg:text-[length:var(--size-2xs)]">
        {roundName(round, size)}
        <span className="sr-only">, {half} bracket</span>
      </h3>
      <div className="flex flex-1 flex-col">
        {positions.map((position, index) => (
          <div key={position} className="relative flex flex-1 items-center justify-center px-2 py-2">
            {round > 1 ? (
              <Line
                className={`top-1/2 h-0.5 w-1/2 -translate-y-1/2 ${INCOMING_EDGE[half]}`}
                onRoute={championEntersFrom(round, position)}
              />
            ) : null}
            {isLast ? (
              <FinalLines
                half={half}
                onRoute={isOnRoute(round, position)}
                scrollsOnPhones={scrollsOnPhones}
              />
            ) : (
              <PairLines
                half={half}
                isUpper={index % 2 === 0}
                onRoute={isOnRoute(round, position)}
              />
            )}
            <MatchCard
              match={matchAt(round, position)}
              view={view}
              isDuo={isDuo}
              className="max-w-64"
            />
          </div>
        ))}
      </div>
    </div>
  )

  const renderHalf = (half: Half) => {
    const sideColumns = half === 'left' ? columns.left : columns.right
    return (
      <div className="flex min-w-0 flex-col">
        <p className="flex h-8 items-center px-2 font-display text-lg font-bold uppercase leading-none text-fg lg:hidden">
          {half === 'left' ? 'Left bracket' : 'Right bracket'}
        </p>
        <div
          className={`flex flex-1 max-lg:pt-2 ${scrollsOnPhones ? 'max-md:overflow-x-auto max-md:overflow-y-hidden' : ''} ${
            half === 'right' ? 'lg:flex-row-reverse' : ''
          }`}
        >
          {sideColumns.map((column, index) =>
            renderColumn(column, half, index === sideColumns.length - 1),
          )}
        </div>
      </div>
    )
  }

  const finalSideOnRoute = (position: number) => isOnRoute(columns.final - 1, position)

  return (
    <ZoomViewport>
      {(linksActive) => (
        <LinksActive value={linksActive}>
          <div
            className={`-mx-2 flex flex-col lg:mx-0 lg:w-max lg:flex-row lg:items-stretch ${CHAMPION_HEADROOM[size] ?? ''}`}
            data-testid="tournament-bracket"
          >
            {renderHalf('left')}
            <div className="mx-2 my-6 flex flex-col border border-line-strong bg-bg-inset px-4 pb-6 pt-5 lg:m-0 lg:w-52 lg:border-0 lg:bg-transparent lg:p-0 lg:pt-6">
              <div className="relative flex flex-1 flex-col items-center justify-center lg:px-2 lg:py-2">
                <Line
                  className="left-0 top-1/2 hidden h-0.5 w-1/2 -translate-y-1/2 lg:block"
                  onRoute={finalSideOnRoute(1)}
                />
                <Line
                  className="right-0 top-1/2 hidden h-0.5 w-1/2 -translate-y-1/2 lg:block"
                  onRoute={finalSideOnRoute(2)}
                />
                <div className="relative z-[2] flex w-full max-w-72 flex-col items-center">
                  <div className="mb-5 flex flex-col items-center gap-2 text-center lg:absolute lg:bottom-full lg:mb-3 lg:w-96">
                    {champion ? <ChampionPictures emcees={champion} size="2xl" /> : null}
                    <p className="label">Champion</p>
                    <p className="font-display text-4xl font-bold uppercase leading-[0.9] text-fg [overflow-wrap:anywhere] lg:text-3xl lg:leading-[0.9]">
                      {champion
                        ? champion.map((emcee, index) => (
                            <Fragment key={emcee._id}>
                              {index > 0 ? ' & ' : null}
                              <ChampionLink emcee={emcee} />
                            </Fragment>
                          ))
                        : championLabel}
                    </p>
                  </div>
                  <h3 className="label flex h-6 items-center lg:absolute lg:top-full lg:mt-1">
                    {roundName(columns.final, size)}
                  </h3>
                  <MatchCard
                    match={matchAt(columns.final, 1)}
                    view={view}
                    isDuo={isDuo}
                    className="border-fg"
                  />
                </div>
              </div>
            </div>
            {renderHalf('right')}
          </div>
        </LinksActive>
      )}
    </ZoomViewport>
  )
}
