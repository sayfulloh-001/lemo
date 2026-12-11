import { Router } from 'express'
import multer from 'multer'
import { requireAdmin } from '../middleware/auth.js'
import { store } from '../services/store.js'

const router = Router()

const uploadVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('video/')) {
      return cb(new Error('Faqat video fayl yuklash mumkin'))
    }
    return cb(null, true)
  },
})

const uploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('audio/')) {
      return cb(new Error('Faqat audio fayl yuklash mumkin (MP3, M4A, WAV, OGG)'))
    }
    return cb(null, true)
  },
})

router.get('/', async (_req, res, next) => {
  try {
    const episodes = await store.listEpisodes()
    res.json(episodes)
  } catch (err) {
    next(err)
  }
})

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertEpisode(req.body)
    res.status(201).json(saved)
  } catch (err) {
    next(err)
  }
})

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const saved = await store.upsertEpisode({ ...req.body, id: req.params.id })
    res.json(saved)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await store.deleteEpisode(req.params.id)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

router.post('/:id/signed-upload', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.createSignedVideoUpload(req.params.id, req.body?.filename)
    if (!result) return res.status(404).json({ error: 'Direct signed upload mavjud emas' })
    return res.json(result)
  } catch (err) {
    return next(err)
  }
})

router.post('/:id/signed-audio-upload', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.createSignedAudioUpload(req.params.id, req.body?.filename)
    if (!result) return res.status(404).json({ error: 'Direct signed audio upload mavjud emas' })
    return res.json(result)
  } catch (err) {
    return next(err)
  }
})

router.post('/:id/video', requireAdmin, uploadVideo.single('video'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Video fayl tanlanmadi' })
    return res.json(await store.saveEpisodeVideo(req.params.id, req.file))
  } catch (err) {
    return next(err)
  }
})

router.post('/:id/audio', requireAdmin, uploadAudio.single('audio'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Audio fayl tanlanmadi' })
    return res.json(await store.saveEpisodeAudio(req.params.id, req.file))
  } catch (err) {
    return next(err)
  }
})

export default router
