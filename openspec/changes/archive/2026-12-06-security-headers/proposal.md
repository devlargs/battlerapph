# Proposal

## Why

Issue #29: neither the public site nor the admin console sends browser
security headers. Both keep the Supabase session in localStorage, so one
injected script can steal a session, and both can be framed by any site
(clickjacking). A Content-Security-Policy is the safety net under every
`dangerouslySetInnerHTML` in both apps.

## What Changes

- The public site sends `Content-Security-Policy` on every page, with a
  fresh nonce per rendered page: only scripts carrying that nonce, or loaded
  from our own origin, Google Analytics or YouTube, can run. It also blocks
  plugins, `<base>` hijacking, framing by other sites (`frame-ancestors
  'none'`) and network calls to anything other than our origin, Supabase and
  Google Analytics.
- The site's own inline scripts (theme bootstrap, Google Analytics
  bootstrap, the framework's hydration scripts) carry the nonce.
- Every response from the site also sends `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a
  `Permissions-Policy` that turns off camera, microphone and geolocation.
- The admin console's static server sends the same set, with a CSP suited
  to a script-only-from-self SPA (it downloads pasted image links in the
  browser, so it may connect to any https origin).

## Capabilities

### New Capabilities
- `security-headers`: the HTTP security headers the public site and the
  admin console send, and what their Content-Security-Policy allows.

### Modified Capabilities

## Impact

- `apps/web`: route rules (static headers), a global request middleware
  that issues the nonce and the CSP header, the router (passes the nonce),
  the root document's inline scripts.
- `apps/admin`: a `Caddyfile.template` that Railpack uses instead of its
  default (same serving behaviour plus headers).
- No new dependencies or environment variables. The CSP's Supabase origin
  comes from the existing `VITE_SUPABASE_URL`.
