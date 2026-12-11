import { OAuth2Client } from 'google-auth-library'
import { config } from '../config.js'
import { verifySessionToken } from '../services/security.js'

const googleClient = new OAuth2Client(config.googleClientId)

export async function verifyGoogleCredential(credential) {
  if (!credential) {
    const error = new Error('Google credential talab qilinadi')
    error.status = 400
    throw error
  }
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: config.googleClientId,
  })
  const payload = ticket.getPayload()
  if (!payload?.email || payload.email_verified === false) {
    const error = new Error('Tasdiqlanmagan Google hisob')
    error.status = 401
    throw error
  }
  return {
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    picture: payload.picture || null,
    role: payload.email.toLowerCase() === config.adminEmail ? 'admin' : 'user',
  }
}

function readCookie(cookieHeader, name) {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return null
}

export async function requireAuth(req, res, next) {
  const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, '').trim()
  const cookieToken = readCookie(req.headers.cookie, 'lemo_session')
  const token = bearer || cookieToken
  if (!token) {
    return res.status(401).json({ error: 'Avtorizatsiya talab qilinadi' })
  }

  const sessionUser = verifySessionToken(token)
  if (sessionUser?.email) {
    req.authUser = {
      email: String(sessionUser.email).toLowerCase(),
      name: String(sessionUser.name || ''),
      picture: sessionUser.picture || null,
      role: String(sessionUser.email).toLowerCase() === config.adminEmail ? 'admin' : 'user',
    }
    return next()
  }

  // Allow fresh Google ID token as fallback
  try {
    req.authUser = await verifyGoogleCredential(token)
    return next()
  } catch {
    return res.status(401).json({ error: 'Sessiya tugagan, qayta kiring' })
  }
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (!req.authUser || req.authUser.email.toLowerCase() !== config.adminEmail) {
      return res.status(403).json({ error: 'Admin huquqi faqat Sayfulloh822@gmail.com uchun' })
    }
    return next()
  })
}
