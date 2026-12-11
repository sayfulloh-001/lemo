import type { GiftItem, GiftOrder } from '../types/models'
import { apiClient, resolveMediaUrl } from './api/client'

function normalizeGift(gift: GiftItem): GiftItem {
  return {
    ...gift,
    imageUrl: resolveMediaUrl(gift.imageUrl),
  }
}

export async function listGifts(): Promise<GiftItem[]> {
  const rows = await apiClient.get<GiftItem[]>('/api/gifts')
  return rows.map(normalizeGift)
}

export async function orderGift(
  giftId: string,
  phone: string,
): Promise<{ order: GiftOrder; coins: number }> {
  return apiClient.post<{ order: GiftOrder; coins: number }>('/api/gifts/order', { giftId, phone })
}

export async function upsertGift(gift: Partial<GiftItem>): Promise<GiftItem> {
  const saved = gift.id
    ? await apiClient.put<GiftItem>(`/api/gifts/${encodeURIComponent(gift.id)}`, gift)
    : await apiClient.post<GiftItem>('/api/gifts', gift)
  return normalizeGift(saved)
}

export async function deleteGift(id: string): Promise<void> {
  await apiClient.delete(`/api/gifts/${encodeURIComponent(id)}`)
}

export async function uploadGiftImage(file: File, giftId: string): Promise<string> {
  const form = new FormData()
  form.append('image', file)
  const result = await apiClient.post<{ imageUrl: string }>(
    `/api/gifts/${encodeURIComponent(giftId || 'gift')}/image`,
    form,
  )
  return resolveMediaUrl(result.imageUrl) || result.imageUrl
}
