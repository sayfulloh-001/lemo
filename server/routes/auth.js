import { Router } from 'express'
import { requireAuth, verifyGoogleCredential } from '../middleware/auth.js'
import { createRateLimiter, signSessionToken } from '../services/security.js'
import { store } from '../services/store.js'

const router = Router()
const authLimiter = createRateLimiter({ windowMs: 60_000, max: 30 })
const COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365

function setSessionCookie(req, res, token) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https'
  res.cookie('lemo_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(isHttps),
    path: '/',
    maxAge: COOKIE_MAX_AGE_MS,
  })
}

router.post('/google', authLimiter, async (req, res, next) => {
  try {
    const verified = await verifyGoogleCredential(req.body.credential)
    const state = await store.upsertUserOnLogin(verified)
    const token = signSessionToken(state.user)
    setSessionCookie(req, res, token)
    res.json(state)
  } catch (err) {
    next(err)
  }
})

router.post('/logout', (_req, res) => {
  res.clearCookie('lemo_session', { path: '/', sameSite: 'lax' })
  res.status(204).end()
})

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const state = await store.getUserState(req.authUser.email)
    res.json(state)
  } catch (err) {
    next(err)
  }
})

router.patch('/preferences', requireAuth, async (req, res, next) => {
  try {
    const preferences = await store.updateUserPreferences(req.authUser.email, req.body || {})
    res.json({ preferences })
  } catch (err) {
    next(err)
  }
})

export default router
