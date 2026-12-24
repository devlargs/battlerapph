# Design

## Context

The transcript reaches the HTML twice: as drawn lines, and as the query cache the router embeds for the browser. The route's loader data also carries the battle's video clips. All three have to go for the page to be light.

## Decisions

- **The server still reads the battle.** It needs the name for the title, and the 404 and 301 answers. After building the frame's few fields the loader removes the battle from the server's query cache, so it is not embedded. In the browser the cache is kept, so moving from the battle page to watch mode stays instant. A lighter SQL function was considered; the page is cached for 15 minutes, so a migration is not worth it.
- **The player mounts only in the browser.** The route renders the frame on the server and while hydrating, then the existing watch component. Running the battle query during the server render would put it back in the embedded cache.
- **One frame for both waits.** The same frame shows on the server and while the lyrics load, on the same grid as the player, so the header and video do not move when the lyrics arrive. It follows the visitor's saved light or dark choice.
- **Watch mode reads only the battle.** It used the battle page's hook, which also loads the event's battles and the emcees' other battles. Those are not shown here, and now they would be extra browser requests.
- **`<main>` lives in the shell's watch branch**, as it does for every other page, so error and not-found states get it too.

## Risks / Trade-offs

- Lyrics appear later on a direct visit → the frame shows the title, the video area and a link to the transcript meanwhile.
- If the browser's request fails → a plain message with "Back to battle" shows, instead of the raw browser error it showed before.
