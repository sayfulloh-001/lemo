import cors from 'cors'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import adminRoutes from './routes/admin.js'
import authRoutes from './routes/auth.js'
import episodeRoutes from './routes/episodes.js'
import giftRoutes from './routes/gifts.js'
import progressRoutes from './routes/progress.js'
import readingRoutes from './routes/readings.js'
import testRoutes from './routes/tests.js'
import { createRateLimiter, securityHeaders } from './services/security.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')

const app = express()

if (!config.isVercel) {
  fs.mkdirSync(config.uploadsDir, { recursive: true })
}

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(securityHeaders)
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
)
app.use(createRateLimiter({ windowMs: 60_000, max: 300 }))
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))

if (!config.isVercel) {
  app.use('/uploads', express.static(config.uploadsDir))
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'lemo-api' }))

app.use('/api/auth', authRoutes)
app.use('/api/episodes', episodeRoutes)
app.use('/api/tests', testRoutes)
app.use('/api/gifts', giftRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/readings', readingRoutes)
app.use('/api/admin', adminRoutes)

if (!config.isVercel && fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
} else if (!config.isVercel) {
  app.get('/', (_req, res) => res.json({ status: 'ok', service: 'lemo-api' }))
}

app.use((error, _req, res, _next) => {
  console.error('[Lemo API Error]', error.message)
  const status = Number(error.status || 500)
  res.status(status).json({
    error: status >= 500 ? 'Serverda ichki xatolik yuz berdi' : error.message,
  })
})

if (!config.isVercel) {
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Lemo server listening on http://localhost:${config.port}`)
  })
}

export default app
