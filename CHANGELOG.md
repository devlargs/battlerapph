# Changelog

Changes that span the whole repository rather than one app. Each app and
`supabase/` keep their own `CHANGELOG.md`.

## [Unreleased]

- feat: a script makes the small copies for pictures saved before; it leaves pictures hosted on other sites alone unless asked
- misc: one shared set of helpers for dates, times, video links and labels, ready for the website, the admin console and the coming mobile app
- misc: set up OpenSpec so planned changes are written down and reviewed before they are built
- misc: wrote down how the website, admin console and database behave today, as a baseline for future changes
- misc: planned five follow-up fixes: the featured battle follows Philippine time, old links keep working after a rename, stricter checks on judges, credit only for admins, and removal of two unused parts of the database
- fix: the one-time copy from the old database no longer stops partway when it reaches links between records
- fix: the one-time copy from the old database now also moves people's profile pictures
- fix: the one-time copy from the old database keeps going when the new database is briefly slow
