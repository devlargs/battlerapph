# Design

## Context

See proposal.md for motivation. On 2026-12-25: 181 of 189 events have a poster, all in our bucket; 19 emcee pictures are in our bucket and 162 on `www.fliptop.com.ph`. Supabase's image resizing is not on this plan.

## Goals / Non-Goals

**Goals:** no picture drawn at 64 px or less downloads over 20 KB once it has a copy; `/events` under 700 KB of posters.

**Non-Goals:** deciding whether to copy the hotlinked pictures; tournament and league art; the mobile app.

## Decisions

- **Stored copies in columns**, as venues do: `emcees.face_image`, `emcees.card_image`, `events.card_image`. A missing copy is a null, never a broken picture.
- **Faces are a centred 160 px square.** Every small box is square and crops to the centre, so nothing visible is lost and a tall portrait does not turn blurry.
- **Cards are 480 px, not 640.** The 24 newest posters measured 589 KB at 480 px and 852 KB at 640 px (WebP quality 80); the target is 700 KB. Venue cards keep 640 px.
- **Lists use the copy alone, without `srcset`.** A 3x phone would pick the original from a `srcset` and undo the saving. The emcee and venue pages, where the picture is large, offer both. Widths come from the `--w=` in the address; a picture without it is not offered.
- **Triggers clear stale copies**, as for venues. Another trigger keeps `updated_at` when only copies change, so a backfill does not mark hundreds of pages as edited in the sitemap.
- **The backfill encodes with `cwebp`**, called as a program. A Node image library would be a new dependency.
- **Hotlinked pictures need `external` on the command line.** The option stores copies only and leaves the original address alone.

## Risks / Trade-offs

- [Hotlinked portraits stay heavy until the owner decides] → One command fills them in; the website needs no change.
- [Photos with a rotation flag come out sideways, as `cwebp` ignores it] → The script skips and lists them.

## Migration Plan

Apply the migration, run the backfill, then deploy web and admin. Old clients ignore the new fields.
