import { execFile } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

async function resolveFfmpegPath() {
  try {
    const installer = await import('@ffmpeg-installer/ffmpeg')
    const p = installer.default?.path || installer.path
    if (p) {
      await fs.access(p)
      return p
    }
  } catch {
    // Fallback below
  }
  try {
    const mod = await import('ffmpeg-static')
    if (mod.default) {
      await fs.access(mod.default)
      return mod.default
    }
  } catch {
    // No ffmpeg binary available
  }
  return null
}

async function transcodeBuffer({ file, targetExt, targetMime, buildArgs }) {
  const originalExt =
    (file.originalname.split('.').pop() || targetExt)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || targetExt

  const fallback = {
    buffer: file.buffer,
    mimetype: file.mimetype || targetMime,
    extension: originalExt,
    compressed: false,
    originalBytes: file.buffer.length,
    compressedBytes: file.buffer.length,
  }

  const ffmpegPath = await resolveFfmpegPath()
  if (!ffmpegPath) return fallback

  const token = crypto.randomUUID()
  const inputPath = path.join(os.tmpdir(), `lemo-in-${token}.${originalExt}`)
  const outputPath = path.join(os.tmpdir(), `lemo-out-${token}.${targetExt}`)

  try {
    await fs.writeFile(inputPath, file.buffer)
    await execFileAsync(ffmpegPath, buildArgs(inputPath, outputPath), {
      timeout: 1000 * 60 * 5,
      maxBuffer: 10 * 1024 * 1024,
    })

    const outBuffer = await fs.readFile(outputPath)
    if (outBuffer.length > 0 && (outBuffer.length < file.buffer.length || originalExt !== targetExt)) {
      return {
        buffer: outBuffer,
        mimetype: targetMime,
        extension: targetExt,
        compressed: true,
        originalBytes: file.buffer.length,
        compressedBytes: outBuffer.length,
      }
    }
    return fallback
  } catch (err) {
    console.warn('[Lemo Media] Siqish amalga oshmadi, asl fayl saqlandi:', err.message)
    return fallback
  } finally {
    await fs.rm(inputPath, { force: true }).catch(() => {})
    await fs.rm(outputPath, { force: true }).catch(() => {})
  }
}

/**
 * Compresses uploaded video into a lightweight, web-ready 480p H.264 MP4 with +faststart.
 */
export function compressVideoForWeb(file) {
  return transcodeBuffer({
    file,
    targetExt: 'mp4',
    targetMime: 'video/mp4',
    buildArgs: (inputPath, outputPath) => [
      '-y',
      '-i',
      inputPath,
      '-vf',
      "scale='min(854,iw)':-2",
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '28',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      '-ac',
      '2',
      '-movflags',
      '+faststart',
      outputPath,
    ],
  })
}

/**
 * Compresses uploaded audio into a lightweight 96kbps mono/stereo MP3 for instant mobile streaming.
 */
export function compressAudioForWeb(file) {
  return transcodeBuffer({
    file,
    targetExt: 'mp3',
    targetMime: 'audio/mpeg',
    buildArgs: (inputPath, outputPath) => [
      '-y',
      '-i',
      inputPath,
      '-vn',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '96k',
      '-ar',
      '44100',
      outputPath,
    ],
  })
}
