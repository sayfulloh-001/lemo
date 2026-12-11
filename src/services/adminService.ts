import type { AdminAnalytics, GiftOrder } from '../types/models'
import { apiClient } from './api/client'

export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  return apiClient.get<AdminAnalytics>('/api/admin/analytics')
}

export async function fetchGiftOrders(): Promise<GiftOrder[]> {
  return apiClient.get<GiftOrder[]>('/api/admin/orders')
}

export async function updateGiftOrderStatus(orderId: string, status: GiftOrder['status']): Promise<GiftOrder> {
  return apiClient.patch<GiftOrder>(`/api/admin/orders/${encodeURIComponent(orderId)}`, { status })
}
