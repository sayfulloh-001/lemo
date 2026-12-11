import crypto from 'node:crypto'
import { config } from '../config.js'

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 365 // 1 year until explicit logout

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url')
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8')
}

export function signSessionToken(user) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const now = Math.floor(Date.now() / 1000)
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.email,
      email: user.email,
      name: user.name,
      picture: user.picture || null,
      role: user.role,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    }),
  )
  const signingInput = `${header}.${payload}`
  const signature = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(signingInput)
    .digest('base64url')
  return `${signingInput}.${signature}`
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, payload, signature] = parts
  const expectedSig = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(`${header}.${payload}`)
    .digest('base64url')

  const sigBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(payload))
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return decoded
  } catch {
    return null
  }
}

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
  next()
}

export function createRateLimiter({ windowMs = 60_000, max = 120 } = {}) {
  const hits = new Map()
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown'
    const now = Date.now()
    const record = hits.get(key)
    if (!record || now - record.start > windowMs) {
      hits.set(key, { start: now, count: 1 })
      return next()
    }
    record.count += 1
    if (record.count > max) {
      return res.status(429).json({ error: 'Juda ko‘p so‘rov yuborildi. Biroz kuting.' })
    }
    return next()
  }
}

export function sanitizeId(value) {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
}
