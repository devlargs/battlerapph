# Design

## Context

The head renders the external script and an inline stub that defines `dataLayer` and `gtag`. Page views are sent by hand from an effect (`send_page_view: false`), so anything pushed before the script runs already waits in `dataLayer`.

## Goals / Non-Goals

**Goals:** nothing from Google Tag Manager competes with first paint; no page view is lost for a visitor who stays.

**Non-Goals:** a smaller tag, a different analytics product, or a consent prompt.

## Decisions

- **Insert the script from an effect in our bundle**, not from the inline stub. The host is already in `script-src`, so no nonce is needed, and the timing logic can be unit tested. A `defer` attribute was rejected: the download would still start in the head.
- **`load`, then `requestIdleCallback` with a 2-second timeout.** `load` alone runs the 181 KB script during hydration work on slow phones. The timeout keeps a busy page from postponing it forever. Safari has no `requestIdleCallback`, so it uses a zero-delay timer.
- **When the document is already complete, go straight to the idle step**, since the `load` event will not fire again.
- **The inline stub stays in the head**, so `gtag('js')` and `gtag('config')` are queued before any page view.

## Risks / Trade-offs

- Visitors who leave before the script loads are not counted → accepted in the issue.
- A page with a slow picture has a late `load` → the page views wait and are sent then.
- Navigations after the script has loaded send two page views, on the live site too: ours and one from the property's Enhanced measurement ("Page changes based on browser history events") → not changed by this work; switch that option off in the GA4 data stream.
