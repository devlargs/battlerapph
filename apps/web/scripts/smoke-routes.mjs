import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const MAX_REDIRECTS = 5

const alwaysReachable = [
  { path: '/privacy', maxHops: 0, contentType: 'text/html', contains: 'Privacy policy' },
  { path: '/terms', maxHops: 0, contentType: 'text/html', contains: 'Terms &amp; conditions' },
  {
    path: '/.well-known/apple-app-site-association',
    maxHops: 0,
    contentType: 'application/json',
    contains: '"/battles/*"',
  },
  {
    path: '/.well-known/assetlinks.json',
    maxHops: 0,
    contentType: 'application/json',
    contains: 'com.battlerapph.app',
  },
  { path: '/llms.txt', maxHops: 0, contentType: 'text/plain', contains: '# Battle Rap PH' },
]

const maintenanceMode = process.argv.includes('--maintenance')

const browseChecks = [
  { path: '/debug', maxHops: 0, status: 404 },
  { path: '/robots.txt', maxHops: 0, contentType: 'text/plain' },
  { path: '/battles', maxHops: 0 },
  { path: '/battles?page=2', page: '2', maxHops: 0 },
  { path: '/battles?sort=recent', maxHops: 0 },
  { path: '/battles?q=&page=1&sort=highest_viewed&league=&event=', finalUrl: '/battles' },
  { path: '/emcees', maxHops: 0 },
  { path: '/emcees?page=2', page: '2', maxHops: 0 },
  { path: '/emcees?q=&page=1&sort=views_desc', finalUrl: '/emcees' },
  { path: '/emcees?sort=alias_asc', maxHops: 0 },
  { path: '/emcees?letter=a', maxHops: 0 },
  { path: '/events', maxHops: 0 },
  { path: '/events?page=2', page: '2', maxHops: 0 },
  { path: '/events?q=&page=1&sort=date_desc&league=', finalUrl: '/events' },
]

const maintenanceChecks = [
  { path: '/battles', maxHops: 0, status: 503, retryAfter: true, contains: 'Down for maintenance' },
  { path: '/', maxHops: 0, status: 503, retryAfter: true, contains: 'Down for maintenance' },
  { path: '/no-such-page', maxHops: 0, status: 503, retryAfter: true },
  { path: '/robots.txt', maxHops: 0, contentType: 'text/plain' },
]

const checks = [
  ...alwaysReachable,
  ...(maintenanceMode ? maintenanceChecks : browseChecks),
]

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const serverEntry = path.join(appDir, '.output', 'server', 'index.mjs')

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address()
      probe.close(() => resolve(port))
    })
  })
}

async function waitForServer(origin, server) {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`server exited with code ${server.exitCode}`)
    }
    try {
      await fetch(origin, { redirect: 'manual' })
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error('server did not start within 30s')
}

async function follow(origin, startPath) {
  let url = new URL(startPath, origin)
  for (let hops = 0; hops <= MAX_REDIRECTS; hops++) {
    const response = await fetch(url, { redirect: 'manual' })
    const location = response.headers.get('location')
    if (response.status < 300 || response.status >= 400 || !location) {
      return {
        status: response.status,
        url,
        hops,
        contentType: response.headers.get('content-type') ?? '',
        retryAfter: response.headers.get('retry-after'),
        body: await response.text(),
      }
    }
    const next = new URL(location, url)
    if (next.href === url.href) {
      throw new Error(`${startPath} redirects to itself (${response.status})`)
    }
    url = next
  }
  throw new Error(`${startPath} redirected more than ${MAX_REDIRECTS} times`)
}

const port = await freePort()
const origin = `http://127.0.0.1:${port}`
const server = spawn(process.execPath, [serverEntry], {
  cwd: appDir,
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
  stdio: ['ignore', 'ignore', 'inherit'],
})

let failures = 0
try {
  await waitForServer(origin, server)
  for (const check of checks) {
    try {
      const result = await follow(origin, check.path)
      const expectedStatus = check.status ?? 200
      if (result.status !== expectedStatus) {
        throw new Error(`${check.path} ended with status ${result.status}, expected ${expectedStatus}`)
      }
      const head = await fetch(result.url, { method: 'HEAD', redirect: 'manual' })
      if (head.status !== expectedStatus) {
        throw new Error(`HEAD ${check.path} answered ${head.status}, expected ${expectedStatus}`)
      }
      if (check.retryAfter && !result.retryAfter) {
        throw new Error(`${check.path} has no Retry-After header`)
      }
      if (check.page && result.url.searchParams.get('page') !== check.page) {
        throw new Error(`${check.path} lost page=${check.page} (ended at ${result.url.pathname}${result.url.search})`)
      }
      if (check.maxHops !== undefined && result.hops > check.maxHops) {
        throw new Error(`${check.path} redirected ${result.hops} time(s) to ${result.url.pathname}${result.url.search}`)
      }
      if (check.finalUrl && `${result.url.pathname}${result.url.search}` !== check.finalUrl) {
        throw new Error(`${check.path} ended at ${result.url.pathname}${result.url.search}, expected ${check.finalUrl}`)
      }
      if (check.contentType && !result.contentType.includes(check.contentType)) {
        throw new Error(`${check.path} answered ${result.contentType}, expected ${check.contentType}`)
      }
      if (check.contains && !result.body.includes(check.contains)) {
        throw new Error(`${check.path} does not contain ${check.contains}`)
      }
      console.log(`ok   ${check.path} -> ${result.status} after ${result.hops} redirect(s)`)
    } catch (error) {
      failures++
      console.error(`FAIL ${error.message}`)
    }
  }
} finally {
  server.kill()
}

if (failures > 0) {
  console.error(`${failures} route check(s) failed`)
  process.exit(1)
}
