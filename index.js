import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import z from '@deepseek-ai/schemastery'

/** Appearance fields shared by live preferences and saved preset snapshots. */
function appearanceFields() {
  return {
    surface: z.number().step(1).min(60).max(100).default(92),
    textSurface: z.number().step(1).min(60).max(100).default(80),
    blur: z.number().step(1).min(0).max(20).default(2),
    shade: z.number().step(1).min(0).max(70).default(12),
    protection: z.boolean().default(true),
    autoplay: z.boolean().default(true),
    paletteMode: z.union(['default', 'generated', 'manual']).default('default'),
    lightBase: z.string().default('#edf2ee'),
    lightSurface: z.string().default('#ffffff'),
    lightPrimary: z.string().default('#222b26'),
    lightSecondary: z.string().default('#58675e'),
    lightAccent: z.string().default('#386b8c'),
    lightBorder: z.string().default('#223d2f'),
    darkBase: z.string().default('#0d120f'),
    darkSurface: z.string().default('#1a231d'),
    darkPrimary: z.string().default('#e5ece7'),
    darkSecondary: z.string().default('#a0aea4'),
    darkAccent: z.string().default('#8eb9d6'),
    darkBorder: z.string().default('#dcebe0'),
  }
}
const volatileFields = fields => Object.fromEntries(Object.entries(fields).map(([key, schema]) => [key, schema.volatile()]))

/** DSH data home, same precedence as dsh-home-paths minus the configured-path override. */
const DSH_HOME = (process.env.DSH_HOME || '').trim() || path.join(os.homedir(), '.dsh')
/** Fixed directory holding copied user media; survives restarts unlike object URLs. */
const MEDIA_DIR = path.join(DSH_HOME, 'lumina', 'media')
const UPLOAD_PATH = '/lumina-theme/api/media'
const CLEANUP_PATH = '/lumina-theme/api/media/cleanup'
const SERVE_PREFIX = '/lumina-theme/media'
const PRESET_PREFIX = '/lumina-theme/preset'
/** Bundled preset assets shipped with the plugin; never touched by cleanup. */
const ASSETS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')
const PRESET_MIME = { 'daylight.jpg': 'image/jpeg', 'nightcity.jpg': 'image/jpeg', 'kk8t46.mp4': 'video/mp4', 'a3a2ae.mp4': 'video/mp4' }
const EXT_BY_TYPE = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'video/x-matroska': 'mkv',
}
const TYPE_BY_EXT = Object.fromEntries(Object.entries(EXT_BY_TYPE).map(([mime, ext]) => [ext, mime]))
const NAME_RE = /^(image|video)-[0-9a-f-]{36}\.(png|jpg|webp|gif|svg|avif|mp4|webm|mov|mkv)$/
const LIMIT = { image: 32 * 1024 * 1024, video: 512 * 1024 * 1024 }

/** Persisted Lumina preferences exposed to authenticated browser clients. */
export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
  media: z.union(['image', 'video']).default('image').volatile(),
  imageSource: z.string().default('preset:daylight').volatile(),
  videoSource: z.string().default('preset:kk8t46').volatile(),
  ...volatileFields(appearanceFields()),
  presets: z.array(z.object({
    id: z.string().required(),
    name: z.string().required(),
    type: z.union(['image', 'video']).required(),
    source: z.string().required(),
    prefs: z.object(appearanceFields()).required(),
  })).default([]).volatile(),
})

/** Read a request body into a Buffer, rejecting once it exceeds the cap. */
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', chunk => {
      size += chunk.length
      if (size > limit) { req.destroy(); reject(new Error('too-large')); return }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

/** Stream a local file with HTTP Range support so video looping and seeking stay smooth. */
async function serveFile(request, file, mime) {
  const { size } = await fs.promises.stat(file)
  const baseHeaders = { 'Content-Type': mime, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=31536000, immutable' }
  const range = request.headers.get('range')
  const match = range === null ? null : /^bytes=(\d*)-(\d*)$/.exec(range.trim())
  if (match !== null) {
    let start = match[1] === '' ? NaN : parseInt(match[1], 10)
    let end = match[2] === '' ? NaN : parseInt(match[2], 10)
    if (Number.isNaN(start) && !Number.isNaN(end)) { start = Math.max(0, size - end); end = size - 1 }
    else { if (Number.isNaN(start)) start = 0; if (Number.isNaN(end) || end >= size) end = size - 1 }
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), {
      status: 206,
      headers: { ...baseHeaders, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    })
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { headers: { ...baseHeaders, 'Content-Length': String(size) } })
}

/** Names currently referenced by the durable media preferences or saved presets. */
function referencedNames(config) {
  const names = new Set()
  const add = value => {
    if (typeof value === 'string' && value.startsWith('stored:')) {
      const name = value.slice(7)
      if (NAME_RE.test(name)) names.add(name)
    }
  }
  for (const field of ['imageSource', 'videoSource']) add(config?.[field]?.get?.())
  for (const preset of config?.presets?.get?.() ?? []) add(preset?.source)
  return names
}

/** Serve the volatile browser preferences through the Host settings seam and store user media. */
export async function apply(ctx, config) {
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })

  await fs.promises.mkdir(MEDIA_DIR, { recursive: true })

  ctx.inject(['webServer'], scope => {
    const server = scope.get('webServer')
    if (server === undefined) return
    scope.effect(() => server.register({
      kind: 'exact',
      path: UPLOAD_PATH,
      handler: async (req, res) => {
        const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)) }
        if (req.method !== 'POST') { send(405, { error: 'method' }); return }
        const type = new URL(req.url, 'http://localhost').searchParams.get('type')
        if (type !== 'image' && type !== 'video') { send(400, { error: 'type' }); return }
        const mime = String(req.headers['content-type'] || '').split(';')[0].trim()
        const ext = EXT_BY_TYPE[mime]
        if (ext === undefined) { send(415, { error: 'unsupported-type' }); return }
        let bytes
        try { bytes = await readBody(req, LIMIT[type]) } catch { send(413, { error: 'too-large' }); return }
        if (bytes.length === 0) { send(400, { error: 'empty' }); return }
        const name = `${type}-${randomUUID()}.${ext}`
        try { await fs.promises.writeFile(path.join(MEDIA_DIR, name), bytes) } catch { send(500, { error: 'write' }); return }
        send(200, { name, url: `${SERVE_PREFIX}/${name}` })
      },
    }))
    scope.effect(() => server.register({
      kind: 'exact',
      path: CLEANUP_PATH,
      handler: async (req, res) => {
        const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)) }
        if (req.method !== 'POST') { send(405, { error: 'method' }); return }
        const referenced = referencedNames(config)
        let entries
        try { entries = await fs.promises.readdir(MEDIA_DIR) } catch { send(500, { error: 'read' }); return }
        const removed = []
        for (const name of entries) {
          if (!NAME_RE.test(name) || referenced.has(name)) continue
          try { await fs.promises.unlink(path.join(MEDIA_DIR, name)); removed.push(name) } catch { /* a concurrent delete or permission error keeps the file */ }
        }
        send(200, { removed, kept: entries.length - removed.length })
      },
    }))
    scope.effect(() => server.register({
      kind: 'prefix',
      path: SERVE_PREFIX,
      resource: async request => {
        const name = new URL(request.url).pathname.slice(SERVE_PREFIX.length + 1)
        if (!NAME_RE.test(name)) return new Response('not found', { status: 404 })
        const file = path.join(MEDIA_DIR, name)
        if (!path.resolve(file).startsWith(path.resolve(MEDIA_DIR) + path.sep)) return new Response('not found', { status: 404 })
        try { await fs.promises.access(file) } catch { return new Response('not found', { status: 404 }) }
        const ext = name.slice(name.lastIndexOf('.') + 1)
        return serveFile(request, file, TYPE_BY_EXT[ext] || 'application/octet-stream')
      },
    }))
    scope.effect(() => server.register({
      kind: 'prefix',
      path: PRESET_PREFIX,
      resource: async request => {
        const name = new URL(request.url).pathname.slice(PRESET_PREFIX.length + 1)
        const mime = PRESET_MIME[name]
        if (mime === undefined) return new Response('not found', { status: 404 })
        const file = path.join(ASSETS_DIR, name)
        try { await fs.promises.access(file) } catch { return new Response('not found', { status: 404 }) }
        return serveFile(request, file, mime)
      },
    }))
  })
}
