import { createLucideIcon } from 'lucide-react'

/** Spotify's circle and three arcs. lucide has no Spotify icon, so this matches its outline style. */
export const SpotifyIcon = createLucideIcon('spotify', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'disc' }],
  ['path', { d: 'M6.5 9c3.8-1.1 7.8-.7 11 1.2', key: 'arc-top' }],
  ['path', { d: 'M7 12.6c3.2-.9 6.5-.5 9.2 1.1', key: 'arc-middle' }],
  ['path', { d: 'M7.5 16c2.6-.7 5.2-.4 7.4.9', key: 'arc-bottom' }],
])
