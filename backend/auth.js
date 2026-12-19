const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto')
const derive = require('node:util').promisify(scrypt)
const users = new Map(), sessions = new Map(), attempts = new Map()
const ttl = 2 * 60 * 60 * 1000
const fallback = { salt: randomBytes(16), hash: Buffer.alloc(64) }
const hash = (pass, salt) => derive(pass, salt, 64, {
  N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024
})
let busy = 0
function cleanup() {
  const now = Date.now()
  for (const map of [sessions, attempts]) {
    for (const [key, v] of map) if (v.until <= now) map.delete(key)
  }
}
setInterval(cleanup, 60000).unref()

function session(req) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)pk_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const record = sessions.get(token)
  if (record && record.until > Date.now()) return { token, user: record.user }
  return {}
}

async function auth(req, res, url, body, send) {
  const { token, user } = session(req)
  const fail = (status, error) => send(status, { error })
  function cookie(value, seconds) {
    const secure = process.env.VERCEL === '1' || process.env.COOKIE_SECURE === '1' ? '; Secure' : ''
    res.setHeader('Set-Cookie', 'pk_session=' + value +
      '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + seconds + secure)
  }
  if (url === '/api/auth/session' && req.method === 'GET') {
    return send(200, { user: user || null })
  }
  if (req.method !== 'POST') return fail(405, 'Metode tidak sesuai.')
  if (url === '/api/auth/logout') {
    sessions.delete(token)
    cookie('', 0)
    return send(200, { user: null })
  }
  const signup = url === '/api/auth/register'
  if (!signup && url !== '/api/auth/login') return fail(404, 'Alamat tidak ditemukan.')
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const nama = typeof body?.nama === 'string' ? body.nama.trim() : ''
  const pass = body?.password
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return fail(400, 'Periksa alamat email.')
  if (typeof pass !== 'string' || !pass.trim() || pass.length > 128)
    return fail(400, 'Isi kata sandi hingga 128 karakter.')
  if (signup && (!nama || nama.length > 60 || pass.length < 12))
    return fail(400, 'Isi nama dan gunakan minimal 12 karakter untuk kata sandi.')
  const key = req.ip + ':' + url
  let rate = attempts.get(key)
  if (!rate || rate.until <= Date.now()) {
    rate = { count: 0, until: Date.now() + 60000 }
    attempts.set(key, rate)
  }
  if (++rate.count > 15 || busy >= 2) return fail(429, 'Terlalu banyak percobaan. Coba lagi sebentar.')
  busy++
  try {
    if (signup) {
      const salt = randomBytes(16)
      const digest = await hash(pass, salt)
      if (users.has(email)) return fail(409, 'Email sudah terdaftar. Silakan masuk.')
      users.set(email, { nama, email, salt, hash: digest })
      return send(201, { email })
    }
    const account = users.get(email)
    const stored = account || fallback
    const actual = await hash(pass, stored.salt)
    if (!timingSafeEqual(actual, stored.hash) || !account)
      return fail(401, 'Email atau kata sandi salah.')
    sessions.delete(token)
    const id = randomBytes(32).toString('hex')
    const profile = { nama: account.nama, email }
    sessions.set(id, { user: profile, until: Date.now() + ttl })
    cookie(id, ttl / 1000)
    return send(200, { user: profile })
  } finally {
    busy--
  }
}
module.exports = { auth, session }
