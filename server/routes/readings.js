import { Router } from 'express'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { store } from '../services/store.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    res.json(await store.listReadings())
  } catch (err) {
    next(err)
  }
})

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertReading(req.body || {})
    res.status(201).json(saved)
  } catch (err) {
    next(err)
  }
})

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertReading({ ...(req.body || {}), id: req.params.id })
    res.json(saved)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await store.deleteReading(req.params.id)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

router.post('/:id/complete', requireAuth, async (req, res, next) => {
  try {
    const result = await store.markReadingComplete({
      email: req.authUser.email,
      readingId: req.params.id,
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
})

export default router
