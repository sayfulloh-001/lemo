import { Router } from 'express'
import multer from 'multer'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { createRateLimiter } from '../services/security.js'
import { store } from '../services/store.js'

const router = Router()
const orderLimiter = createRateLimiter({ windowMs: 60_000, max: 15 })
const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Faqat rasm fayl yuklash mumkin'))
    }
    return cb(null, true)
  },
})

router.get('/', async (_req, res, next) => {
  try {
    res.json(await store.listGifts())
  } catch (err) {
    next(err)
  }
})

router.post('/order', requireAuth, orderLimiter, async (req, res, next) => {
  try {
    const result = await store.createGiftOrder({
      email: req.authUser.email,
      giftId: req.body.giftId,
      phone: req.body.phone,
    })
    res.status(201).json(result)
  } catch (err) {
    next(err)
  }
})

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertGift(req.body)
    res.status(201).json(saved)
  } catch (err) {
    next(err)
  }
})

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertGift({ ...req.body, id: req.params.id })
    res.json(saved)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await store.deleteGift(req.params.id)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

router.post('/:id/image', requireAdmin, uploadImage.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Rasm fayli tanlanmadi' })
    }
    const imageUrl = await store.saveGiftImage(req.params.id, req.file)
    return res.json({ imageUrl })
  } catch (err) {
    return next(err)
  }
})

export default router
