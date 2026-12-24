import { renderToStaticMarkup } from 'react-dom/server'
import MaintenanceDocument from '#/components/MaintenanceDocument'
import { MAINTENANCE_HEADERS } from '#/lib/maintenance'

export function maintenanceResponse(nonce: string): Response {
  const html = renderToStaticMarkup(<MaintenanceDocument nonce={nonce} />)
  return new Response(`<!DOCTYPE html>${html}`, {
    status: 503,
    headers: MAINTENANCE_HEADERS,
  })
}
