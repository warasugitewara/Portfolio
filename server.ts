import { Hono } from 'hono'
import { serveStatic } from '@hono/bun'
import { secureHeaders } from 'hono/secure-headers'
import { readFile } from 'node:fs/promises'
import { env } from 'node:process'
import { createGitHubReposProxy } from './githubReposProxy'
import { createLiveStatus } from './liveStatus'
import { infrastructure } from './public/data/infrastructure.json'

export const app = new Hono()

// Baseline security headers (CSP intentionally omitted — external avatars /
// contribution snake and the inline theme-boot script must keep working)
app.use(
  '*',
  secureHeaders({
    xFrameOptions: 'SAMEORIGIN',
    referrerPolicy: 'strict-origin-when-cross-origin',
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
  }),
)

// GitHub repos proxy — validated, single-flight, bounded stale cache.
const githubReposProxy = createGitHubReposProxy()
app.get('/api/github/repos', () => githubReposProxy.get())

// 鯖の今の状態。Proxmox VE には問い合わせず、ホスト側が 1 分ごとに置くファイルを読むだけ
// (deploy/README.md)。ファイルが無い・古いときは 204 を返し、ページは JSON の記載どおりに表示する。
const liveStatus = createLiveStatus({
  read: () => readFile(env.PORTFOLIO_LIVE_FILE ?? '/run/portfolio-live.json', 'utf-8'),
  listed: infrastructure.nodes.flatMap(({ workloads }) =>
    workloads.flatMap((wl) => ('vmid' in wl ? [wl.vmid] : [])),
  ),
})
app.get('/api/live', () => liveStatus.get())

// OG card image — fetched by social crawlers on every link unfurl
app.get('/og-image.png', async (c) => {
  try {
    const fileBuffer = await readFile('./dist/client/og-image.png')
    c.header('Content-Type', 'image/png')
    c.header('Cache-Control', 'public, max-age=86400')
    c.header('Content-Length', fileBuffer.length.toString())
    return c.body(fileBuffer)
  } catch (error) {
    console.error('Error serving og-image.png:', error)
    return c.notFound()
  }
})

// Hashed build assets are content-addressed — cache them forever
app.use('/assets/*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'public, max-age=31536000, immutable')
})

// Cache data JSON for 5 minutes
app.use('/data/*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'public, max-age=300')
})

// API routes must never fall through to the SPA HTML shell.
app.all('/api/*', (c) => c.json({ error: 'not_found' }, 404))

// ページ遷移時に React Router が取りにいくデータ。text として返し、CDN で圧縮されるようにする
app.use('/*', async (c, next) => {
  await next()
  if (c.res.ok && c.req.path.endsWith('.data')) {
    c.header('Content-Type', 'text/x-script; charset=utf-8')
  }
})

// Static file serving for the client build
app.use('/*', serveStatic({ root: './dist/client' }))

// ビルド時に生成したページ（react-router.config.ts の prerender と揃える）
const PAGES = new Map([
  ['/', './dist/client/index.html'],
  ['/infrastructure', './dist/client/infrastructure/index.html'],
  ['/en', './dist/client/en/index.html'],
  ['/en/infrastructure', './dist/client/en/infrastructure/index.html'],
])

// A missing page (no file extension, outside /assets and /data) still gets the
// SPA fallback so the client can render its 404 page — but with a real 404 status.
const isPageLikePath = (path: string): boolean =>
  !path.startsWith('/assets/') &&
  !path.startsWith('/data/') &&
  !/\.[^/]*$/.test(path)

app.notFound(async (c) => {
  const path = c.req.path.length > 1 ? c.req.path.replace(/\/$/, '') : c.req.path
  const isRead = c.req.method === 'GET' || c.req.method === 'HEAD'
  const page = PAGES.get(path)
  if (isRead && page) {
    return c.html(await readFile(page, 'utf-8'))
  }
  if (isRead && isPageLikePath(path)) {
    const html = await readFile('./dist/client/__spa-fallback.html', 'utf-8')
    return c.html(html, 404)
  }
  return c.text('Not Found', 404)
})

// Anubis（同一ホスト）からだけ受ける。LAN から Anubis を迂回して届かないよう loopback に限定
export default {
  port: 3000,
  hostname: '127.0.0.1',
  fetch: app.fetch,
}
