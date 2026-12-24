const FAILED_BOUNDARY = '<!--$!-->'
const FAILED_LATE_BOUNDARY = '$RX("'

export function isFailedRender(html: string): boolean {
  return html.includes(FAILED_BOUNDARY) || html.includes(FAILED_LATE_BOUNDARY)
}
