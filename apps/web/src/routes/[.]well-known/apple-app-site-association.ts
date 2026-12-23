import { createFileRoute } from '@tanstack/react-router'
import {
  appLinkConfig,
  appleAppSiteAssociation,
  jsonFileResponse,
} from '#/lib/app-links'

export const Route = createFileRoute('/.well-known/apple-app-site-association')({
  server: {
    handlers: {
      GET: () => jsonFileResponse(appleAppSiteAssociation(appLinkConfig(process.env))),
    },
  },
})
