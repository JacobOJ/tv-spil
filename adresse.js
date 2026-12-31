// Serverens adresse på hjemmenettet: fra miljøet, ellers fra .env, ellers finder den selv maskinens adresse.
import fs from 'node:fs'
import os from 'node:os'
let fil = {}; try { fil = Object.fromEntries(fs.readFileSync(new URL('.env', import.meta.url), 'utf8').split('\n').map(l => l.match(/^(HOST|PORT)=(.*)$/)).filter(Boolean).map(m => [m[1], m[2].trim()])) } catch {}
export const HOST = process.env.HOST || fil.HOST || Object.values(os.networkInterfaces()).flat().find(a => a.family === 'IPv4' && !a.internal)?.address || '127.0.0.1'
export const PORT = +(process.env.PORT || fil.PORT || 8010)
