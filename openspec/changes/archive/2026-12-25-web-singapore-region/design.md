# Design

## Context

Measured on 2026-12-25 through Railway's Singapore edge, same code on both sites. Uncached pages were compared over the same battles, interleaved.

| | production (`sfo`) | staging (Singapore) |
| --- | --- | --- |
| Cached page, open connection | about 215 ms | about 60 to 80 ms |
| Uncached battle page, median | about 1.0 s | about 0.65 s |

Staging was first slower than production on uncached battles (1.4 s median) and used about ten times its CPU for the same load. A redeploy of the same build fixed it, so the cause was the host it ran on, not the region or the code.

After the move, production measured about 44 ms (median) for a cached page and 579 ms (median of 70) for uncached battle pages, 743 ms at the 90th percentile.

## Goals / Non-Goals

**Goals:** cached first byte under 100 ms from the Philippines, with one replica in Singapore.

**Non-Goals:** moving `admin` (no SEO effect; the same setting can be changed later), Railway's CDN (optional in the issue), and fewer database rounds per page.

## Decisions

- **Singapore, not Sydney**: Railway has no Sydney region, and Singapore is closest to the audience.
- **One replica, moved**: a second replica in `sfo` would split the in-memory page cache for few visitors.

## Risks / Trade-offs

- A slow host can hide the gain → measure after the move, and redeploy if uncached pages are slow while CPU is high.
- Visitors in the Americas get slower pages → accepted, the audience is in the Philippines.
- Rollback: set the region back to `sfo`.
