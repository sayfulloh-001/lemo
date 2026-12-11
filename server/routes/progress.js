import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { store } from '../services/store.js'

const router = Router()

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

export default router
