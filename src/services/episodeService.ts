import type { Episode } from '../types/models'
import { apiClient, resolveMediaUrl } from './api/client'

export type UploadMediaResult = {
  url: string
  compressed?: boolean
  originalBytes?: number
  compressedBytes?: number
}

function normalizeEpisode(raw: Episode): Episode {
  return {
    ...raw,
    level: raw.level || 'A1',
    audioUrl: resolveMediaUrl(raw.audioUrl),
    videoUrl: resolveMediaUrl(raw.videoUrl),
    transcript: raw.transcript || '',
    vocabulary: Array.isArray(raw.vocabulary) ? raw.vocabulary : [],
  }
}

export async function listEpisodes(): Promise<Episode[]> {
  const rows = await apiClient.get<Episode[]>('/api/episodes')
  return rows.map(normalizeEpisode)
}

export async function upsertEpisode(episode: Episode): Promise<Episode> {
  const saved = await apiClient.post<Episode>('/api/episodes', episode)
  return normalizeEpisode(saved)
}

export async function deleteEpisode(id: string): Promise<void> {
  await apiClient.delete(`/api/episodes/${encodeURIComponent(id)}`)
}

async function uploadMediaFile(
  file: File,
  episodeId: string,
  kind: 'audio' | 'video',
): Promise<UploadMediaResult> {
  if (file.size > 4 * 1024 * 1024) {
    try {
      const endpoint = kind === 'audio' ? 'signed-audio-upload' : 'signed-upload'
      const signed = await apiClient.post<{ signedUrl: string; publicUrl: string }>(
        `/api/episodes/${encodeURIComponent(episodeId)}/${endpoint}`,
        { filename: file.name },
      )
      const putRes = await fetch(signed.signedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || (kind === 'audio' ? 'audio/mpeg' : 'video/mp4') },
        body: file,
      })
      if (putRes.ok) {
        return { url: signed.publicUrl }
      }
    } catch {
      // Fall back to server upload with compression
    }
  }

  const form = new FormData()
  form.append(kind, file)
  const result = await apiClient.post<{
    audioUrl?: string
    videoUrl?: string
    compressed?: boolean
    originalBytes?: number
    compressedBytes?: number
  }>(`/api/episodes/${encodeURIComponent(episodeId)}/${kind}`, form)

  const rawUrl = kind === 'audio' ? result.audioUrl : result.videoUrl
  return {
    url: resolveMediaUrl(rawUrl) || rawUrl || '',
    compressed: result.compressed,
    originalBytes: result.originalBytes,
    compressedBytes: result.compressedBytes,
  }
}

export function uploadEpisodeAudio(file: File, episodeId: string) {
  return uploadMediaFile(file, episodeId, 'audio')
}

export function uploadEpisodeVideo(file: File, episodeId: string) {
  return uploadMediaFile(file, episodeId, 'video')
}
