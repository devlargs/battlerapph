# Design

## Context

See proposal.md for motivation. Measured on 2026-12-25: 212 of 576 files in the `images` bucket have `max-age=3600` (210 under `production/`, 2 under `development/`). Of 492 files with a size in their address, 9 are wrong, all under `production/` and all in use. The small copies of issue #59 already exist.

## Goals / Non-Goals

**Goals:** one safe-to-repeat run that fixes both problems and shows what it would do first.

**Non-Goals:** deleting unused files.

## Decisions

- **Copy each file onto itself with new metadata.** Tested on a throwaway file: the stored lifetime changes and bytes and type stay. It needs `x-upsert`, which supabase-js's `copy` has no option for, so the script sets it as a header on its client. Uploading the bytes again would also work but sends every picture back.
- **Cover the whole bucket, not only `production/`.** The rule is about any stored picture, and files already right are skipped.
- **Read sizes from the file header in plain JavaScript** (JPEG and WebP, the only types stored). `cwebp` is not needed. A JPEG's rotation flag swaps the sides, because browsers show it rotated.
- **Correct only the numbers in the name.** The rest of the address stays recognisable, and the new address has no stale cached copy.
- **Order: copy, update rows, remove the old file.** A stop at any point leaves every record with a working picture, and a second run finishes the job.
- **Put the card copy back after changing `image`.** A trigger clears `card_image` and `face_image` when the picture changes; the copies are still right, so a second update restores them.

## Risks / Trade-offs

- [The CDN keeps the old header until its copy expires] → At most one hour; the script checks the stored value, and a query string shows the new header at once.
- [`curl -sI` never shows the lifetime] → Supabase answers HEAD with `private, no-cache` for every file, including new uploads. Check with a GET: `curl -s -o /dev/null -D - <url>`.
- [Links shared before the rename lose their picture] → Only 9 pictures; sites that already made a preview keep their own copy.

## Migration Plan

Run the script without `run`, read the list, then run it. To undo a rename, copy the file back and restore the row; the script prints both addresses.
