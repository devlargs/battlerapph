import { createFileRoute } from '@tanstack/react-router'

import { facebookFrameResponse } from '#/server/facebook-frame'

export const Route = createFileRoute('/social/facebook')({
  server: {
    handlers: {
      GET: ({ request }) => facebookFrameResponse(request),
    },
  },
})
