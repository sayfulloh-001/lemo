import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { createRateLimiter } from '../services/security.js'
import { store } from '../services/store.js'

const router = Router()
const gameRewardLimiter = createRateLimiter({ windowMs: 60_000, max: 12 })

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const state = await store.getUserState(req.authUser.email)
    res.json(state)
  } catch (err) {
    next(err)
  }
})

router.post('/lesson-stage', requireAuth, async (req, res, next) => {
  try {
    const state = await store.saveLessonStage({
      email: req.authUser.email,
      episodeId: req.body.episodeId,
      stage: req.body.stage,
    })
    res.json(state)
  } catch (err) {
    next(err)
  }
})

router.post('/game-reward', requireAuth, gameRewardLimiter, async (req, res, next) => {
  try {
    const result = await store.awardGameCoins({
      email: req.authUser.email,
      score: req.body?.score,
      total: req.body?.total,
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
})

export default router
