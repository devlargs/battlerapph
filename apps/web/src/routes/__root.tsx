import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  redirect,
  useRouter,
} from '@tanstack/react-router'
import { Toaster } from 'react-hot-toast'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import type { ErrorComponentProps } from '@tanstack/react-router'
import AppShell from '#/components/AppShell'
import { NavigationProgress } from '#/components/NavigationProgress'
import { NotFoundPage, RouteError } from '#/components/RouteFallback'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import appCss from '../styles.css?url'
import { HIDE_RESULTS_ATTRIBUTE } from '#/lib/hide-results'
import { STORAGE } from '#/constants/storage'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  INDEXABLE,
  MAINTENANCE_MODE,
} from '#/config/site'
import { NOT_FOUND_TITLE, notFoundHead } from '#/lib/seo/head-tags'
import { redirectsToMaintenance } from '#/lib/maintenance'
import {
  GoogleAnalyticsPageViews,
  GoogleAnalyticsScripts,
} from '#/components/GoogleAnalytics'

import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

const HEADLINE_FONT_URL = '/fonts/barlow-condensed-700.woff2'

const THEME_BOOTSTRAP = `(function(){try{var s=localStorage.getItem(${JSON.stringify(
  STORAGE.theme,
)});var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`

const HIDE_RESULTS_BOOTSTRAP = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  STORAGE.hideResults,
)})==="true")document.documentElement.setAttribute(${JSON.stringify(HIDE_RESULTS_ATTRIBUTE)},"");}catch(e){}})();`

export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad: ({ location }) => {
    if (redirectsToMaintenance(location.pathname, MAINTENANCE_MODE)) {
      throw redirect({ to: '/maintenance' })
    }
  },
  head: ({ matches }) => {
    const isNotFound = matches.some(
      (match) => match.status === 'notFound' || match._notFound,
    )

    return {
      meta: [
        {
          charSet: 'utf-8',
        },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        {
          title: DEFAULT_TITLE,
        },
        {
          name: 'description',
          content: DEFAULT_DESCRIPTION,
        },
        {
          property: 'og:site_name',
          content: 'Battle Rap PH',
        },
        {
          property: 'og:type',
          content: 'website',
        },
        {
          name: 'twitter:card',
          content: 'summary_large_image',
        },
        {
          name: 'theme-color',
          content: '#0b0f19',
        },
        ...(INDEXABLE ? [] : [{ name: 'robots', content: 'noindex, nofollow' }]),
        ...(isNotFound && INDEXABLE ? notFoundHead().meta : []),
        ...(isNotFound && !INDEXABLE ? [{ title: NOT_FOUND_TITLE }] : []),
      ],
      links: [
        {
          rel: 'preload',
          href: HEADLINE_FONT_URL,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'stylesheet',
          href: appCss,
        },
        {
          rel: 'icon',
          href: '/favicon.ico',
          sizes: 'any',
        },
        {
          rel: 'icon',
          href: '/favicon.svg',
          type: 'image/svg+xml',
        },
        {
          rel: 'apple-touch-icon',
          href: '/logo192.png',
        },
        {
          rel: 'manifest',
          href: '/manifest.json',
        },
        {
          rel: 'preconnect',
          href: 'https://img.youtube.com',
        },
      ],
    }
  },
  shellComponent: RootDocument,
  notFoundComponent: FramedNotFound,
  errorComponent: FramedError,
})

function FramedNotFound() {
  return (
    <AppShell>
      <NotFoundPage />
    </AppShell>
  )
}

function FramedError(props: ErrorComponentProps) {
  return (
    <AppShell>
      <RouteError {...props} />
    </AppShell>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const nonce = useRouter().options.ssr?.nonce

  return (
    <html lang="en" data-theme="dark">
      <head>
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP + HIDE_RESULTS_BOOTSTRAP }}
        />
        <GoogleAnalyticsScripts nonce={nonce} />
        <HeadContent />
      </head>
      <body className="bg-bg text-fg antialiased">
        <NavigationProgress />
        {children}
        <GoogleAnalyticsPageViews />
        <Toaster
          toastOptions={{
            style: {
              background: 'var(--surface)',
              color: 'var(--fg)',
              border: '1px solid var(--line-strong)',
              borderRadius: 'var(--r-xs)',
              fontSize: 'var(--size-sm)',
            },
          }}
        />
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
