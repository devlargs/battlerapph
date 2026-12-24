# Tasks

## 1. Database

- [x] 1.1 Migration: thumbnail flag, battle detail, emcees' other battles, sitemap rule and the two speaker corrections, with checks; verify the migration replay passes
- [x] 1.2 `youtube` refresh records the thumbnail flag; verify with a function check
- [x] 1.3 Apply the migration, deploy the function and fill the flag on the hosted project; verify the counts and that `updated_at` did not move

## 2. Shared packages

- [x] 2.1 Thumbnail helper, types, query and query options; verify package tests and typecheck
- [x] 2.2 Speaker kinds in the transcript outline, and emcees no longer taken for the host; verify with tests

## 3. Website

- [x] 3.1 Title, clips, share image, video data, breadcrumbs and `noindex`; verify with tests and over every battle's data
- [x] 3.2 Breadcrumb, speaker labels and "More from <emcee>" on the page; verify in served HTML and at phone and desktop widths

## 4. Finish

- [x] 4.1 Update CLAUDE.md files and changelogs; verify a production build of the three most viewed battles, root tests and typecheck
