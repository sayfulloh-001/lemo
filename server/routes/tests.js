import { Router } from 'express'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { store } from '../services/store.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    res.json(await store.listTests())
  } catch (err) {
    next(err)
  }
})

router.post('/attempt', requireAuth, async (req, res, next) => {
  try {
    const result = await store.submitTestAttempt({
      email: req.authUser.email,
      testId: req.body.testId,
      selectedIndex: req.body.selectedIndex,
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
})

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertTest(req.body)
    res.status(201).json(saved)
  } catch (err) {
    next(err)
  }
})

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertTest({ ...req.body, id: req.params.id })
    res.json(saved)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await store.deleteTest(req.params.id)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

export default router
