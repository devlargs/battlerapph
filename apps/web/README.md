Welcome to your new TanStack Start app! 

# Getting Started

To run this application:

```bash
npm install
npm run dev
```

# Building For Production

To build this application for production:

```bash
npm run build
```

## Testing

This project uses [Vitest](https://vitest.dev/) for testing. You can run the tests with:

```bash
npm run test
```

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Uninstall the packages: `npm install @tailwindcss/vite tailwindcss -D`


## Deploy to Railway

Railway builds this app automatically; there is no Dockerfile.

1. Create a service from the `devlargs/battlerapph` repo and set its root directory to `apps/web`
2. In the **Variables** tab, add the entries from `.env.example` with their values
3. Railway runs `npm run build`, then `npm run start` (the server in `.output/`)

Variables are read at build time, so redeploy after changing one.



## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router";
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'My App' },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
})
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from '@tanstack/react-start'

const getServerTime = createServerFn({
  method: 'GET',
}).handler(async () => {
  return new Date().toISOString()
})

// Use in a component
function MyComponent() {
  const [time, setTime] = useState('')
  
  useEffect(() => {
    getServerTime().then(setTime)
  }, [])
  
  return <div>Server time: {time}</div>
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
})
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/people')({
  loader: async () => {
    const response = await fetch('https://swapi.dev/api/people')
    return response.json()
  },
  component: PeopleComponent,
})

function PeopleComponent() {
  const data = Route.useLoaderData()
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  )
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Demo files

Files prefixed with `demo` can be safely deleted. They are there to provide a starting point for you to play around with the features you've installed.

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).

---

# Design system

The entire visual layer resolves to one shared package: **`@battlerapph/tokens`**
(`packages/tokens/src`), which the mobile app uses too. The website imports the
stylesheet generated from it, `@battlerapph/tokens/tokens.css`. Nothing else in
the codebase should carry a raw colour value.

## Swapping the palette

Open `packages/tokens/src/palette.ts`. It has two colour sets — `darkColors`
and `lightColors`; `effects.ts` holds per-theme shadows and gradients and
`scale.ts` the type, spacing, radius and motion scale. After editing, run
`npm run tokens -w @battlerapph/tokens` to regenerate the CSS and the mobile
app's JSON (the tests fail until you do).

To reskin the site, edit the semantic tokens in **both** colour sets (names
below are the CSS variables they become):

| Token | What it paints |
| --- | --- |
| `--bg` · `--bg-inset` | Page ground, and recessed wells (video letterbox, code) |
| `--surface` · `--surface-2` · `--surface-3` | Panels, hover, pressed/selected |
| `--fg` · `--fg-muted` · `--fg-subtle` | Primary / secondary / tertiary text |
| `--line` · `--line-strong` | Hairline rules, and emphasis rules + input borders |
| `--accent` + `-hover` `-fg` `-soft` `-line` | The one signal colour, the brand's electric blue. Active nav, the current lyric line, the primary call to action, the "PH" chip. Keep it to about 5% of any page |
| `--accent-2` + `-fg` `-soft` `-line` | **Steel** — a desaturated neutral, *not* a second hue. Quiet metadata counts only. Keep its chroma below ~0.05 or it starts competing with the signal |
| `--scrim` · `--scrim-flat` | Gradient laid over artwork so display type stays legible |
| `--hatch` · `--mesh` · `--grain-opacity` | Surface textures. Only `--hatch` is still in use (empty states, missing artwork); grain is off |
| `--elev-hot` | Tile hover: a stronger hairline, no shadow |
| `--destructive` · `--success` · `--warn` (+ `-soft`) | Status |
| `--mark-bg` · `--mark-fg` · `--mark-line` | Search-term highlighting |
| `--focus` | Keyboard focus ring |
| `--mc-1` · `--mc-2` · `--mc-3` | Corner colours: blue corner (side A), red corner (side B), third side. Thin bars and dots only, never large fills |
| `--rhyme-*` | The seven rhyme-scheme highlight hues |

Colours are OKLCH — the first number is lightness, so `oklch(69% 0.2 45)` →
`oklch(69% 0.2 210)` swings the accent from orange to blue at identical
lightness, and contrast is preserved.

**Three rules when changing the signal.** Keep it ≥ 4.5:1 against `--bg` in each
block (the light block needs a *darker* signal than the dark block: 45% vs 66%
lightness here); set `--accent-fg` to whichever of near-black / near-white reads
on top of it; and **don't introduce a second brand hue**. Everything that isn't
the signal is the deep blue-black greyscale ramp.

The wordmark is "BATTLE RAP" in Barlow Condensed 800 followed by "PH" in a
filled signal-colour chip, like a broadcast score bug.

Two colour groups are **functional, not brand**, and should survive a reskin
unchanged: `--rhyme-*` (seven hues that must stay mutually distinguishable for
rhyme-scheme highlighting) and `--destructive` / `--success` / `--warn`.

Type (`--face-*`, `--size-*`), spacing (`--space-*`, 4pt), radius (`--r-*`) and
motion (`--dur-*`, `--curve-*`) live further down the same file. `--size-2xs`
(12px) is the floor — nothing smaller should ship.

`src/styles.css` maps every raw token onto a Tailwind utility in one
`@theme inline` block, so `bg-surface`, `text-fg-muted`, `border-line`,
`text-accent` etc. all follow the active theme with no rebuild.

## Theming

The active theme is `data-theme="dark" | "light"` on `<html>`.

- `src/hooks/use-theme.ts` owns the preference (`system` | `light` | `dark`),
  persisted to `localStorage` under `STORAGE.theme`. `system` follows
  `prefers-color-scheme` and falls back to **dark**.
- `src/components/ThemeToggle.tsx` is the control in the nav; the account
  settings page has the explicit three-way picker.
- `routes/__root.tsx` inlines a small bootstrap script in `<head>` that stamps
  `data-theme` before first paint, so there is no flash of the wrong theme.

Two escape hatches force a token set onto a subtree regardless of the document
theme: `.keep-dark` (always-dark surfaces like the video player) and
`.brp-theme-dark` / `.brp-theme-light` (the watch sidebar, which keeps its own
independent light/dark toggle).

## Conventions

- Type is three families: Barlow Condensed (`font-display`, uppercase) for
  names, matchups, page titles, section heads, buttons and scores; Barlow
  (`font-sans`, the regular-width sibling) for body text and lyrics; JetBrains
  Mono (`font-mono`, `.label`, `.tnum`) for metadata, timestamps and counts. Headings are never italic.
- `.section-head` is a 3px foreground rule over a display-caps heading, with an
  optional "See all" link on the right.
- **Wiki links.** Every emcee, event, league or venue name that has a page is a
  link. Use `.wiki` for inline links (quiet underline, accent on hover). For a
  whole-card or whole-row hit target, put `.stretched` on the primary link and
  `over-stretched` on every other link inside, so links are never nested.
- `.strap` is a broadcast lower-third chip (foreground fill); `.strap-accent`
  is the signal-colour version, for one marker per page at most. `.score` sets
  display-face tabular numbers. `.fixture` is a dense hoverable row for
  schedule-like lists (battle history, event cards, leaderboards).
- `.label` is the single uppercase micro-type style. `.tnum` gives tabular
  figures for any stat, count or duration.
- **Spacing has three tiers**, all from the `--space-*` scale and written as
  `gap-(--space-lg)`-style utilities so the step is visible in the code:
  *inside a component* `--space-2xs`–`--space-sm` (a name and its face, a meta line);
  *between components* `--space-md`–`--space-xl` (rows, cards, a header and its toolbar);
  *between page sections* `--space-2xl`–`--space-3xl`. A gap from the wrong tier
  is the bug; never use the same gap at every level. The battles page is the
  reference implementation.
- `.shell` is the page gutter; `.rows` gives a hairline-separated list.
- **`.tile` is the card primitive** used by every browse grid (Battles, Emcees,
  Events, Locations, and the homepage bands). Structure is
  `li.tile > div.tile-art > img` + a body `div`; make the whole card one hit
  target by putting `after:absolute after:inset-0` on the `Link` inside the
  heading. Anything else that must stay clickable inside the tile needs
  `relative z-10`. `.tile-art` sets its own aspect ratio per grid — 16/9 for
  video, 3/4 for portraits, 16/10 for venues. Add `.scrim` to `.tile-art` when
  type sits on top of the image.
- `.tag` is the corner chip on artwork; `.stat-figure` is the oversized display
  numeral in the homepage stat band.
- **Imagery is shown as-is.** `.tile-art` applies no colour grading — artwork
  renders in its original colour, and only scales slightly on hover. (An earlier
  duotone treatment was removed; don't reintroduce a tint filter here.) Where
  type sits on top of a photo, add `.scrim` for legibility rather than filtering
  the image.
- **`.reveal` / `.reveal-up`** are scroll-driven reveals built on the native
  `animation-timeline: view()` — no library, no observer. Both are wrapped in
  `@supports` and `prefers-reduced-motion: no-preference`, and neither sets a
  default `opacity: 0`, so a browser without scroll timelines shows the finished
  state rather than a blank page. Never add `opacity: 0` to their base rule.
  The current design does not use them; content should not fade in on scroll.
- **`.bento` + `.span-2` / `.span-2-tall`** give a band one item that outweighs
  its neighbours. Spans only apply at ≥900px — asymmetry at phone width is noise.
- `ui/Waveform.tsx` is the house mark. Bar heights come from a deterministic
  hash of a seed string (never `Math.random`), so SSR and client agree and a
  given battle always draws the same shape.
- `.grain`, `.mesh` and `.hatch` are the surface textures. They render as
  pointer-events-none overlays, so they never intercept a click — but `.grain`
  and `.mesh` create a stacking context, so content inside needs `relative z-[1]`.
- Radius is near-zero by design.
