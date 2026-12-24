# Design

## Context

`.tnum` in `apps/web/src/styles.css` sets `font-family: var(--face-data)` as
well as tabular numerals, so any element given `tnum` turns monospace. The
facts panel puts `tnum` on every `<dd>`. The emcee page builds its social list
from a hard-coded array of three networks; `web_emcee_detail` already returns
`facebook` and `spotify`, and every stored value is a full URL.

## Goals / Non-Goals

**Goals:** one reading face for facts values; tidy record block; all five
social networks on the profile.

**Non-Goals:** no restyle of other monospace data on the site (timestamps in
the transcript, table dates on lists); no change to `.tnum` itself, which
other pages rely on.

## Decisions

- Use Tailwind's `tabular-nums` (numeric variant only) on facts values and
  the header date instead of `.tnum`. Alternative: change `.tnum` globally;
  rejected because the lists and transcript intentionally use the data face.
- Record block: label as the site's `.label` style above a `text-sm` win
  rate in the reading face, with a small gap, aligned to the score baseline.
- Spotify has no brand icon in lucide; use `AudioLines` (a sound icon) with
  the visible "Spotify" label. Facebook uses lucide's `Facebook`. No new
  dependency.
- Social order: Facebook, Instagram, Twitter, YouTube, Spotify.

## Risks / Trade-offs

- [The body face may lack true tabular figures] → it falls back to its
  default figures; values still read correctly.
