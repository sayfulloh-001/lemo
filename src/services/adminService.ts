import type { AdminAnalytics } from '../types/models'
import { apiClient } from './api/client'

export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  return apiClient.get<AdminAnalytics>('/api/admin/analytics')
}
