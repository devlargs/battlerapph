/**
 * Index of the line being said at `time`: the latest timestamp that is not after
 * it, the last one on a tie, or -1 before the first line. Lines may be out of
 * order while they are being edited.
 */
export function getPlayingLineIndex(lines: { timestamp: number }[], time: number): number {
  let playing = -1;

  lines.forEach((line, index) => {
    if (line.timestamp <= time && (playing === -1 || line.timestamp >= lines[playing]!.timestamp)) {
      playing = index;
    }
  });

  return playing;
}
