import Maintenance from '#/components/Maintenance'
import { HEADLINE_FONT_URL } from '#/lib/headline-font'
import { THEME_BOOTSTRAP } from '#/lib/theme-bootstrap'
import appCss from '../styles.css?url'

export default function MaintenanceDocument({ nonce }: { nonce: string }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Down for maintenance | Battle Rap PH</title>
        <meta name="theme-color" content="#0b0f19" />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <link rel="preload" href={HEADLINE_FONT_URL} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href={appCss} />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="bg-bg text-fg antialiased">
        <Maintenance />
      </body>
    </html>
  )
}
