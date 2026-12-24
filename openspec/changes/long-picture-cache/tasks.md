# Tasks

## 1. Script

- [ ] 1.1 Add a picture-size reader for JPEG (with rotation) and WebP to `tools`; verify with unit tests in `npm run test`
- [ ] 1.2 Add the `fix:stored-pictures` script; verify the run without `run` lists 212 lifetimes and 9 sizes and changes nothing

## 2. Hosted data

- [ ] 2.1 Run it; verify a second run finds nothing to do, no record points at a missing file, and the 9 records kept their small copies
- [ ] 2.2 Verify with GET requests that every stored picture answers `public, max-age=31536000`

## 3. Docs

- [ ] 3.1 Describe the script in `supabase/CLAUDE.md` and add a changelog line; verify root test and typecheck pass
