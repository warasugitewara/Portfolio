import { Hono } from 'hono'
import { serveStatic } from '@hono/bun'
import { secureHeaders } from 'hono/secure-headers'
import { readFile } from 'node:fs/promises'
import { env } from 'node:process'
import { createGitHubReposProxy } from './githubReposProxy'
import { createLiveStatus } from './liveStatus'
import type { LiveAnswer } from './src/utils/liveStatus'
import { infrastructure } from './public/data/infrastructure.json'
import { parsePlace, skyAt } from './sky'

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
// (deploy/README.md)。ファイルが無い・古いときは machines が null になり、ページは JSON の記載どおりに表示する。
const liveStatus = createLiveStatus({
  read: () => readFile(env.PORTFOLIO_LIVE_FILE ?? '/run/portfolio-live.json', 'utf-8'),
  listed: infrastructure.nodes.flatMap(({ workloads }) =>
    workloads.flatMap((wl) => ('vmid' in wl ? [wl.vmid] : [])),
  ),
})

// 部屋の昼と夜。日の出と日の入りを計算で求める。場所はこのサーバーの設定だけに置き、外には出さない
const place = parsePlace(env.PORTFOLIO_SKY)
const currentSky = () => skyAt(Date.now(), place)

app.get('/api/live', async (c) => {
  const answer: LiveAnswer = { sky: currentSky(), machines: await liveStatus.get() }
  c.header('Cache-Control', 'no-store')
  return c.json(answer)
})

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

// ビルド時に生成したページ（react-router.config.ts の prerender と揃える）
const PAGES = new Map([
  ['/', './dist/client/index.html'],
  ['/infrastructure', './dist/client/infrastructure/index.html'],
  ['/en', './dist/client/en/index.html'],
  ['/en/infrastructure', './dist/client/en/infrastructure/index.html'],
])

const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path)

// 今の空を <html data-sky> に書いてから返す。開いた瞬間から正しい絵になり、昼夜がちらつかない
const readPage = async (file: string) =>
  (await readFile(file, 'utf-8')).replace('data-sky="night"', `data-sky="${currentSky()}"`)

app.get('/*', async (c, next) => {
  const page = PAGES.get(normalizePath(c.req.path))
  if (!page) return next()
  c.header('Cache-Control', 'no-cache')
  return c.html(await readPage(page))
})

// Static file serving for the client build
app.use('/*', serveStatic({ root: './dist/client' }))

// A missing page (no file extension, outside /assets and /data) still gets the
// SPA fallback so the client can render its 404 page — but with a real 404 status.
const isPageLikePath = (path: string): boolean =>
  !path.startsWith('/assets/') &&
  !path.startsWith('/data/') &&
  !/\.[^/]*$/.test(path)

app.notFound(async (c) => {
  const isRead = c.req.method === 'GET' || c.req.method === 'HEAD'
  if (isRead && isPageLikePath(normalizePath(c.req.path))) {
    return c.html(await readPage('./dist/client/__spa-fallback.html'), 404)
  }
  return c.text('Not Found', 404)
})

// Anubis（同一ホスト）からだけ受ける。LAN から Anubis を迂回して届かないよう loopback に限定
export default {
  port: 3000,
  hostname: '127.0.0.1',
  fetch: app.fetch,
}
