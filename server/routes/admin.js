import { Router } from 'express'
import { requireAdmin } from '../middleware/auth.js'
import { store } from '../services/store.js'

const router = Router()

router.use(requireAdmin)

router.get('/analytics', async (_req, res, next) => {
  try {
    res.json(await store.getAdminAnalytics())
  } catch (err) {
    next(err)
  }
})

router.get('/orders', async (_req, res, next) => {
  try {
    res.json(await store.listGiftOrders())
  } catch (err) {
    next(err)
  }
})

router.patch('/orders/:id', async (req, res, next) => {
  try {
    res.json(await store.updateGiftOrderStatus(req.params.id, req.body.status))
  } catch (err) {
    next(err)
  }
})

export default router
