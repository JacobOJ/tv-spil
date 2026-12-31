// Finder Chromecasts på hjemmenettet og åbner spillene på dem. Virker med alt, der har Chromecast og en skærm.
//   node cast.js                 viser dem, der er tændt, og hvad de er i gang med
//   node cast.js "<navn>"        åbner spillene på den
//   node cast.js "<navn>" stop   lukker spillene på den igen
// Siden vises gennem DashCast, en åben modtager-app, som kan vise en almindelig webadresse. Der skal ikke installeres noget.
import dgram from 'node:dgram'
import tls from 'node:tls'
import { HOST, PORT } from './adresse.js'

const APP = '84912283', DASH = 'urn:x-cast:com.madmod.dashcast', NS = 'urn:x-cast:com.google.cast.'

// ---------- find dem (mDNS) ----------
const navn = (b, i) => { // et DNS-navn, evt. med henvisninger bagud. Giver [navn, næste plads]
  const dele = []; let slut = -1, hop = 0
  for (;;) { const n = b[i]; if (n === undefined || hop > 20) throw new Error('mdns'); if (n === 0) { i++; break }
    if (n >= 192) { if (slut < 0) slut = i + 2; i = (n & 63) << 8 | b[i + 1]; hop++; continue }
    dele.push(b.toString('utf8', i + 1, i + 1 + n)); i += 1 + n }
  return [dele.join('.'), slut < 0 ? i : slut]
}
function laes(b, ip) {
  let i = 12, port = 0; const txt = {}
  for (let n = b.readUInt16BE(4); n--;) i = navn(b, i)[1] + 4
  for (let n = b.readUInt16BE(6) + b.readUInt16BE(8) + b.readUInt16BE(10); n--;) {
    let ejer; [ejer, i] = navn(b, i); const type = b.readUInt16BE(i), slut = i + 10 + b.readUInt16BE(i + 8); i += 10
    if (ejer.endsWith('_googlecast._tcp.local')) {
      if (type === 33) port = b.readUInt16BE(i + 4)
      if (type === 16) for (let j = i; j < slut; j += 1 + b[j]) { const s = b.toString('utf8', j + 1, j + 1 + b[j]), k = s.indexOf('='); if (k > 0) txt[s.slice(0, k)] = s.slice(k + 1) }
    }
    i = slut
  }
  // ca er enhedens evner. Bit 1 = har skærm, så højttalere og grupper kommer ikke med.
  return port && txt.id && +txt.ca & 1 ? { id: txt.id, navn: txt.fn || txt.md || 'Chromecast', ip, port } : null
}
const find = (host, ms = 3000) => new Promise(ok => {
  const s = dgram.createSocket('udp4'), set = new Map()
  const q = Buffer.from('000000000001000000000000' + '0b5f676f6f676c6563617374045f746370056c6f63616c00' + '000c8001', 'hex')
  s.on('message', (b, r) => { try { const d = laes(b, r.address); if (d) set.set(d.id, d) } catch {} }); s.on('error', () => {})
  s.bind(0, host, () => { try { s.setMulticastInterface(host) } catch {} for (const t of [0, 500, 1200]) setTimeout(() => s.send(q, 5353, '224.0.0.251', () => {}), t) })
  setTimeout(() => { s.close(); ok([...set.values()].sort((a, b) => a.navn.localeCompare(b.navn, 'da'))) }, ms)
})

// ---------- tal med dem (Cast v2: TLS med små protobuf-beskeder) ----------
const varint = n => { const a = []; while (n > 127) { a.push(n & 127 | 128); n >>>= 7 } a.push(n); return Buffer.from(a) }
const felt = (nr, s) => { const b = Buffer.from(s); return Buffer.concat([varint(nr << 3 | 2), varint(b.length), b]) }
const pak = (til, ns, o) => { const b = Buffer.concat([Buffer.from([8, 0]), felt(2, 'sender-0'), felt(3, til), felt(4, ns), Buffer.from([40, 0]), felt(6, JSON.stringify(o))]), l = Buffer.alloc(4); l.writeUInt32BE(b.length); return Buffer.concat([l, b]) }
function pakUd(b) {
  const o = {}; let i = 0; const v = () => { let n = 0, s = 0, c; do { c = b[i++]; n += (c & 127) * 2 ** s; s += 7 } while (c > 127 && i < b.length); return n }
  while (i < b.length) { const k = v(); if ((k & 7) === 2) { const n = v(); o[k >> 3] = b.toString('utf8', i, i + n); i += n } else if ((k & 7) === 0) o[k >> 3] = v(); else break }
  return { ns: o[4], data: JSON.parse(o[6] || '{}') }
}
// opgave: 'status' (hvad kører der?), 'vis' (åbn url) eller 'stop'
const tal = (d, opgave, url) => new Promise((ok, nej) => {
  // Chromecasts har altid et selvsigneret certifikat, og de findes kun på hjemmenettet
  const s = tls.connect({ host: d.ip, port: d.port, rejectUnauthorized: false }); let buf = Buffer.alloc(0), sendt = false
  const slut = (f, svar) => { clearTimeout(ur); s.destroy(); f ? nej(f) : ok(svar) }, ur = setTimeout(() => slut(new Error('svarer ikke')), opgave === 'status' ? 5000 : 25000)
  const send = (til, ns, o) => s.write(pak(til, ns, o))
  s.on('error', slut); s.on('close', () => slut(new Error('forbindelsen lukkede')))
  s.on('secureConnect', () => { send('receiver-0', NS + 'tp.connection', { type: 'CONNECT' }); send('receiver-0', NS + 'receiver', opgave === 'vis' ? { type: 'LAUNCH', appId: APP, requestId: 1 } : { type: 'GET_STATUS', requestId: 1 }) })
  s.on('data', x => {
    buf = Buffer.concat([buf, x])
    while (buf.length >= 4 && buf.length >= 4 + buf.readUInt32BE(0)) {
      const n = buf.readUInt32BE(0); let m; try { m = pakUd(buf.subarray(4, 4 + n)) } catch { m = { data: {} } } buf = buf.subarray(4 + n)
      if (m.data.type === 'PING') send('receiver-0', NS + 'tp.heartbeat', { type: 'PONG' })
      if (m.data.type === 'LAUNCH_ERROR') return slut(new Error('kunne ikke starte: ' + m.data.reason))
      if (m.data.type !== 'RECEIVER_STATUS') continue
      const apps = m.data.status.applications || [], app = apps.find(a => a.appId === APP)
      if (opgave === 'status') { const a = apps.find(a => !a.isIdleScreen); return slut(null, a ? (a.appId === APP ? 'DashCast (måske spillene)' : a.displayName || a.appId) : '') }
      if (opgave === 'stop') { if (sendt || !app) return slut(); sendt = true; send('receiver-0', NS + 'receiver', { type: 'STOP', sessionId: app.sessionId, requestId: 2 }); continue }
      if (app && !sendt && (app.namespaces || []).some(q => q.name === DASH)) { sendt = true
        // force: DashCast går helt over til siden. Ellers vises den i en ramme, og det må en http-side ikke.
        send(app.transportId, NS + 'tp.connection', { type: 'CONNECT' }); send(app.transportId, DASH, { url, force: true, reload: false, reload_time: 0 })
        setTimeout(() => slut(), 3000) }
    }
  })
})

const [valg, stop] = process.argv.slice(2), alle = await find(HOST)
if (!valg) {
  if (!alle.length) console.log('Ingen Chromecasts svarer. Er fjernsynet tændt, og er det på samme netværk?')
  for (const d of alle) console.log(`${d.navn}  (${await tal(d, 'status').then(s => s ? 'i gang med: ' + s : 'ledig', x => x.message)})`)
} else {
  const lav = s => s.toLocaleLowerCase('da'), praecis = alle.filter(d => lav(d.navn) === lav(valg)), d = praecis.length ? praecis : alle.filter(d => lav(d.navn).includes(lav(valg)))
  if (d.length !== 1) { console.log(d.length ? 'Flere passer: ' + d.map(d => d.navn).join(', ') : `Fandt ikke "${valg}". Disse svarer: ${alle.map(d => d.navn).join(', ') || 'ingen'}`); process.exit(1) }
  const url = `http://${HOST}:${PORT}/tv`
  if (stop !== 'stop' && !await fetch(url).then(r => r.ok, () => false)) { console.log(`Serveren svarer ikke på ${url}. Start den først.`); process.exit(1) }
  try { await tal(d[0], stop === 'stop' ? 'stop' : 'vis', url); console.log(stop === 'stop' ? `Lukket på ${d[0].navn}` : `Spillene åbner på ${d[0].navn}`) } catch (x) { console.log(`${d[0].navn}: ${x.message}`); process.exit(1) }
}
