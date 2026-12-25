# Design

## Context

Route loaders are already split with their components, but `head()` stays in the entry, and so does everything it imports. The router awaits `head()` before it takes over a server-rendered page.

## Goals / Non-Goals

**Goals:** the entry under 140,000 bytes, with every page's title, tags and structured data unchanged.

**Non-Goals:** replacing React, the router or the query library; a limit for other scripts.

## Decisions

- **Loaders return `{ seo, scripts }`; a shared `pageHead()` turns it into tags.** An async `head()` that imports the builders would delay every page's start by a request. The list loaders return this even when they skip fetching, so searches keep their titles. The structured data is passed as finished strings, so it appears twice in the HTML; it compresses well.
- **Auth starts from the client, not from the page.** The website announces each new browser client, and `watchAuth` subscribes then. Sign-in, sign-up and any browser query therefore start the subscription without code of their own. On load it creates the client only for a stored session or `?code=`. It also listens for the session appearing in storage, because a tab without a client cannot hear another tab's sign-in.
- **The storage key is set explicitly**, to the value the library already derives, so existing sessions stay valid and the check cannot drift from it.
- **A client that failed to load is dropped**, so the next attempt can succeed. Before, a failed download lasted until reload.
- **The toast area is mounted only after its code has arrived.** A lazy component that fails to download would break the page. If it fails, the browser's own alert shows the message.
- **The check reads the start manifest in the build output**, which lists the scripts of the root route, so it needs no file-name guess and counts an entry split into several files. It gzips at level 9.
- **The limit stays at 150,000 bytes**, leaving about 10 KB for growth.

## Risks / Trade-offs

- [Structured data twice makes pages larger] → Compare page sizes before and after, and keep the home page's 35 KB data budget.
- [The manifest format is internal to the framework] → The check fails loudly when it finds no root scripts.
- [Google sign-in cannot be completed by a script] → Verify the redirect to Google and that a return address with `?code=` starts the client.
