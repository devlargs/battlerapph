import { battleRoundShortName } from '@battlerapph/utils'
import { getSpeakerLabel } from './lyrics'
import { speakerKey } from './speaker-voices'
import { getVerseGroupForLineId } from './verse-groups'
import type { BattleLyricsVideo, LyricLine, VerseGroup } from './types'

export type BattleVideo = BattleLyricsVideo

const ROUND_MARKER_PATTERN = /^Round\s+(\d+)(?:\s*,|\s*$)/i;

const ANONYMOUS_SPEAKERS = new Set(["UNKNOWN", "Unassigned"]);
const PLACEHOLDER_SPEAKER = /^SPEAKER\s+\d+$/i;
const USUAL_HOST_SPEAKERS = new Set(["SPEAKER 01", "SPEAKER 04"]);

export interface SpeakerSection {
  speaker: string;
  displayName: string;
  mcIndex: number | null;
  lines: LyricLine[];
  startIndex: number;
}

export interface RoundSection {
  roundNumber: number;
  label: string;
  lineCount: number;
  speakers: SpeakerSection[];
  startIndex: number;
}

export interface ActiveLyricsContext {
  round: RoundSection;
  speaker: SpeakerSection;
  line: LyricLine;
  verseGroup: VerseGroup | null;
}

export function isRoundMarker(text: string): boolean {
  return ROUND_MARKER_PATTERN.test(text);
}

export function getRoundNumberFromLine(text: string): number | null {
  const match = text.match(ROUND_MARKER_PATTERN);
  return match ? Number.parseInt(match[1], 10) : null;
}

export interface SpeakerMeta {
  displayName: string;
  mcIndex: number;
}

function resolveArtistIndexForSpeaker(
  speaker: string,
  artists: string[],
): number | null {
  const normalized = speakerKey(speaker);
  const index = artists.findIndex(
    (artist) => speakerKey(artist) === normalized,
  );
  return index >= 0 ? index : null;
}

export function buildSpeakerMetaMap(
  video: BattleVideo,
): Map<string, SpeakerMeta> {
  const map = new Map<string, SpeakerMeta>();
  if (video.artists.length === 0) return map;

  const counts = new Map<string, { count: number; firstTimestamp: number }>();

  for (const line of video.lines) {
    if (ANONYMOUS_SPEAKERS.has(line.speaker)) continue;

    const existing = counts.get(line.speaker);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(line.speaker, {
        count: 1,
        firstTimestamp: line.timestamp,
      });
    }
  }

  const unmatchedSpeakers: string[] = [];

  for (const [speaker] of counts) {
    const artistIndex = resolveArtistIndexForSpeaker(speaker, video.artists);
    if (artistIndex !== null) {
      map.set(speaker, {
        displayName: video.artists[artistIndex],
        mcIndex: artistIndex,
      });
    } else if (PLACEHOLDER_SPEAKER.test(speaker.trim())) {
      unmatchedSpeakers.push(speaker);
    }
  }

  const canFillOpenSlots = map.size === 0 || video.artists.length <= 2;

  if (unmatchedSpeakers.length > 0 && canFillOpenSlots) {
    const usedIndices = new Set(
      [...map.values()].map((meta) => meta.mcIndex),
    );
    const openSlots = video.artists
      .map((_, index) => index)
      .filter((index) => !usedIndices.has(index));

    const rankedUnmatched = unmatchedSpeakers
      .map((speaker) => [speaker, counts.get(speaker)!] as const)
      .sort((a, b) => {
        if (b[1].count !== a[1].count) {
          return b[1].count - a[1].count;
        }
        return a[1].firstTimestamp - b[1].firstTimestamp;
      })
      .slice(0, openSlots.length);

    rankedUnmatched.forEach(([speaker], index) => {
      const slot = openSlots[index];
      if (slot === undefined) return;

      map.set(speaker, {
        displayName: video.artists[slot] ?? getSpeakerLabel(speaker),
        mcIndex: slot,
      });
    });
  }

  return map;
}

export function getSpeakerDisplayName(
  speaker: string,
  speakerMetaMap: Map<string, SpeakerMeta>,
): string {
  return (
    speakerMetaMap.get(speaker)?.displayName ||
    getSpeakerLabel(speaker) ||
    speaker.replace("SPEAKER ", "MC ")
  );
}

function groupLinesBySpeaker(
  lines: LyricLine[],
  roundStartIndex: number,
  speakerMetaMap: Map<string, SpeakerMeta>,
): SpeakerSection[] {
  const sections: SpeakerSection[] = [];
  let current: SpeakerSection | null = null;

  lines.forEach((line, offset) => {
    const meta = speakerMetaMap.get(line.speaker);
    if (ANONYMOUS_SPEAKERS.has(line.speaker)) return;
    if (!meta && USUAL_HOST_SPEAKERS.has(line.speaker)) return;

    const globalIndex = roundStartIndex + offset;

    if (current && current.speaker === line.speaker) {
      current.lines.push(line);
      return;
    }

    current = {
      speaker: line.speaker,
      displayName: getSpeakerDisplayName(line.speaker, speakerMetaMap),
      mcIndex: meta?.mcIndex ?? null,
      lines: [line],
      startIndex: globalIndex,
    };
    sections.push(current);
  });

  return sections;
}

function mergeDuplicateRounds(
  rounds: RoundSection[],
  lines: LyricLine[],
  speakerMetaMap: Map<string, SpeakerMeta>,
): RoundSection[] {
  const grouped = new Map<number, RoundSection[]>();

  for (const round of rounds) {
    const existing = grouped.get(round.roundNumber);
    if (existing) {
      existing.push(round);
    } else {
      grouped.set(round.roundNumber, [round]);
    }
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a - b)
    .map(([roundNumber, sections]) => {
      const startIndex = Math.min(...sections.map((section) => section.startIndex));
      const endIndex = Math.max(
        ...sections.map((section) => section.startIndex + section.lineCount),
      );
      const roundLines = lines.slice(startIndex, endIndex);

      return {
        roundNumber,
        label: battleRoundShortName(roundNumber),
        lineCount: roundLines.length,
        speakers: groupLinesBySpeaker(roundLines, startIndex, speakerMetaMap),
        startIndex,
      };
    });
}

function groupLinesByRoundNumberField(
  video: BattleVideo,
  speakerMetaMap: Map<string, SpeakerMeta>,
): RoundSection[] | null {
  if (!video.lines.some((line) => line.roundNumber != null)) {
    return null;
  }

  const boundaries: { roundNumber: number; startIndex: number }[] = [];

  video.lines.forEach((line, index) => {
    const roundNumber =
      line.roundNumber ?? boundaries.at(-1)?.roundNumber ?? 1;
    const last = boundaries.at(-1);

    if (!last || last.roundNumber !== roundNumber) {
      boundaries.push({ roundNumber, startIndex: index });
    }
  });

  return boundaries.map((boundary, boundaryIndex) => {
    const nextStart =
      boundaries[boundaryIndex + 1]?.startIndex ?? video.lines.length;
    const roundLines = video.lines.slice(boundary.startIndex, nextStart);

    return {
      roundNumber: boundary.roundNumber,
      label: battleRoundShortName(boundary.roundNumber),
      lineCount: roundLines.length,
      speakers: groupLinesBySpeaker(
        roundLines,
        boundary.startIndex,
        speakerMetaMap,
      ),
      startIndex: boundary.startIndex,
    };
  });
}

function groupLinesByTextMarkers(
  video: BattleVideo,
  speakerMetaMap: Map<string, SpeakerMeta>,
): RoundSection[] {
  const roundBoundaries: { roundNumber: number; startIndex: number }[] = [];

  video.lines.forEach((line, index) => {
    const roundNumber = getRoundNumberFromLine(line.text);
    if (roundNumber !== null) {
      roundBoundaries.push({ roundNumber, startIndex: index });
    }
  });

  if (roundBoundaries.length === 0) {
    return [
      {
        roundNumber: 1,
        label: battleRoundShortName(1),
        lineCount: video.lines.length,
        speakers: groupLinesBySpeaker(video.lines, 0, speakerMetaMap),
        startIndex: 0,
      },
    ];
  }

  const rounds: RoundSection[] = [];

  if (roundBoundaries[0].startIndex > 0) {
    const introLines = video.lines.slice(0, roundBoundaries[0].startIndex);
    rounds.push({
      roundNumber: 1,
      label: battleRoundShortName(1),
      lineCount: introLines.length,
      speakers: groupLinesBySpeaker(introLines, 0, speakerMetaMap),
      startIndex: 0,
    });
  }

  roundBoundaries.forEach((boundary, boundaryIndex) => {
    const nextStart =
      roundBoundaries[boundaryIndex + 1]?.startIndex ?? video.lines.length;
    const roundLines = video.lines.slice(boundary.startIndex, nextStart);

    rounds.push({
      roundNumber: boundary.roundNumber,
      label: battleRoundShortName(boundary.roundNumber),
      lineCount: roundLines.length,
      speakers: groupLinesBySpeaker(
        roundLines,
        boundary.startIndex,
        speakerMetaMap,
      ),
      startIndex: boundary.startIndex,
    });
  });

  return mergeDuplicateRounds(rounds, video.lines, speakerMetaMap);
}

export function groupLinesIntoRounds(video: BattleVideo): RoundSection[] {
  const speakerMetaMap = buildSpeakerMetaMap(video);
  const fromRoundNumber = groupLinesByRoundNumberField(video, speakerMetaMap);

  if (fromRoundNumber) {
    return fromRoundNumber;
  }

  return groupLinesByTextMarkers(video, speakerMetaMap);
}

export function getActiveLyricsContext(
  rounds: RoundSection[],
  lines: LyricLine[],
  activeIndex: number,
  verseGroups?: VerseGroup[],
): ActiveLyricsContext | null {
  const line = lines[activeIndex];
  if (!line) return null;

  const round = rounds.find((item) => {
    const endIndex = item.startIndex + item.lineCount - 1;
    return activeIndex >= item.startIndex && activeIndex <= endIndex;
  });
  if (!round) return null;

  const verseGroup = getVerseGroupForLineId(line.id, verseGroups);

  for (const speaker of round.speakers) {
    const speakerEndIndex = speaker.startIndex + speaker.lines.length - 1;
    if (
      speaker.speaker === line.speaker &&
      activeIndex >= speaker.startIndex &&
      activeIndex <= speakerEndIndex
    ) {
      return { round, speaker, line, verseGroup };
    }
  }

  const speaker =
    round.speakers.find((item) => item.speaker === line.speaker) ??
    [...round.speakers]
      .reverse()
      .find((item) => item.startIndex <= activeIndex) ??
    round.speakers[0];
  if (!speaker) return null;

  return { round, speaker, line, verseGroup };
}

export function getGlobalLineIndex(
  lines: LyricLine[],
  lineId: number,
): number {
  return lines.findIndex((line) => line.id === lineId);
}
