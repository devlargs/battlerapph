import { createFileRoute } from '@tanstack/react-router'
import { appLinkConfig, assetLinks, jsonFileResponse } from '#/lib/app-links'

export const Route = createFileRoute('/.well-known/assetlinks.json')({
  server: {
    handlers: {
      GET: () => jsonFileResponse(assetLinks(appLinkConfig(process.env))),
    },
  },
})
