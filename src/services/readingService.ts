import type { LearnedWord, ReadingItem } from '../types/models'
import { apiClient } from './api/client'

export async function listReadings(): Promise<ReadingItem[]> {
  return apiClient.get<ReadingItem[]>('/api/readings')
}

export async function upsertReading(reading: Partial<ReadingItem>): Promise<ReadingItem> {
  if (reading.id) {
    return apiClient.put<ReadingItem>(`/api/readings/${encodeURIComponent(reading.id)}`, reading)
  }
  return apiClient.post<ReadingItem>('/api/readings', reading)
}

export async function deleteReading(id: string): Promise<void> {
  return apiClient.delete(`/api/readings/${encodeURIComponent(id)}`)
}

export async function markReadingComplete(id: string): Promise<{
  completedReadings: string[]
  learnedWords?: LearnedWord[]
  learnedWordsCount: number
}> {
  return apiClient.post<{
    completedReadings: string[]
    learnedWords?: LearnedWord[]
    learnedWordsCount: number
  }>(`/api/readings/${encodeURIComponent(id)}/complete`)
}
