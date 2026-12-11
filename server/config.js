import 'dotenv/config'
import crypto from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isVercel = Boolean(process.env.VERCEL)

export const config = {
  port: Number(process.env.PORT || 3001),
  isVercel,
  frontendOrigin: process.env.FRONTEND_URL || 'http://localhost:5173',
  googleClientId: process.env.VITE_GOOGLE_CLIENT_ID || '',
  adminEmail: (process.env.ADMIN_EMAIL || 'sayfulloh822@gmail.com').trim().toLowerCase(),
  sessionSecret:
    process.env.SESSION_SECRET ||
    crypto
      .createHash('sha256')
      .update(process.env.SUPABASE_SERVICE_ROLE_KEY || 'lemo-local-dev-secret-change-in-prod')
      .digest('hex'),
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  dataDir: isVercel ? path.join(os.tmpdir(), 'lemo-data') : path.join(__dirname, 'data'),
  uploadsDir: isVercel ? path.join(os.tmpdir(), 'lemo-uploads') : path.resolve(__dirname, '..', 'uploads'),
}
