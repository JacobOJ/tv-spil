// Spil på fjernsynet: serverer siderne og sender beskeder mellem tv'et og telefoner/tablets.
// Selve spillet kører på tv'et (public/tv.js). Serveren er kun postbud.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { WebSocketServer } from 'ws'
import QRCode from 'qrcode'

const ROOT = process.env.ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), 'public')
const HOST = process.env.HOST || Object.values(os.networkInterfaces()).flat().find(a => a.family === 'IPv4' && !a.internal)?.address || '127.0.0.1'
const PORT = +(process.env.PORT || 8010)
const URL_PAD = `http://${HOST}:${PORT}/`
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.mp3': 'audio/mpeg', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' }

const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, URL_PAD).pathname)
    if (p === '/qr.svg') {
      const svg = await QRCode.toString(URL_PAD, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' })
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-cache' }); return res.end(svg)
    }
    if (p === '/') p = '/pad.html'
    if (p === '/tv') p = '/tv.html'
    const f = path.normalize(path.join(ROOT, p))
    if (!f.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end() }
    const data = await fs.promises.readFile(f)
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache, no-store' })
    res.end(data)
  } catch { res.writeHead(404); res.end('Findes ikke') }
})

const wss = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024 })
server.on('upgrade', (req, sock, head) => {
  let ok = false
  try { ok = !req.headers.origin || new URL(req.headers.origin).host === req.headers.host } catch {}
  if (!ok) return sock.destroy()
  wss.handleUpgrade(req, sock, head, ws => wss.emit('connection', ws, req))
})

let tv = null
const pads = new Map() // id -> { ws, hello }
const send = (ws, m) => { if (ws && ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)) }

wss.on('connection', (ws, req) => {
  ws.alive = true
  ws.on('pong', () => { ws.alive = true })
  ws.on('error', () => {})
  if (req.url.startsWith('/ws/tv')) {
    if (tv && tv !== ws) send(tv, { t: 'afloest' })
    tv = ws
    for (const [id, p] of pads) send(tv, { ...p.hello, t: 'hello', from: id })
    ws.on('message', d => {
      if (tv !== ws) return
      let m; try { m = JSON.parse(d) } catch { return }
      if (m.t === 'log') return console.log('tv:', String(m.m).slice(0, 500))
      if (m.to) send(pads.get(m.to)?.ws, m)
      else for (const p of pads.values()) send(p.ws, m)
    })
    ws.on('close', () => { if (tv === ws) { tv = null; for (const p of pads.values()) send(p.ws, { t: 'intettv' }) } })
    return
  }
  let id = null
  ws.on('message', d => {
    let m; try { m = JSON.parse(d) } catch { return }
    if (!m || typeof m !== 'object') return
    if (m.t === 'hello') {
      if (typeof m.id !== 'string' || !/^[a-z0-9]{6,20}$/.test(m.id)) return
      id = m.id
      const old = pads.get(id)
      if (old && old.ws !== ws) old.ws.close()
      pads.set(id, { ws, hello: { animal: m.animal } })
      if (!tv) send(ws, { t: 'intettv' })
    }
    if (id) send(tv, { ...m, from: id })
  })
  ws.on('close', () => { if (id && pads.get(id)?.ws === ws) { pads.delete(id); send(tv, { t: 'bye', from: id }) } })
})
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue } ws.alive = false; ws.ping() } }, 5000)

// publicer.sh skriver version.json til sidst. Så ved tv og telefoner, at der er noget nyt.
let ver = ''
const readVer = () => { try { return fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8') } catch { return '' } }
ver = readVer()
setInterval(() => { const v = readVer(); if (v && v !== ver) { ver = v; for (const ws of wss.clients) send(ws, { t: 'ny' }) } }, 2000)

server.listen(PORT, HOST, () => console.log(`Spil på tv: ${URL_PAD}`))
