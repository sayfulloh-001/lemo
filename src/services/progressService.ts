import type { GoogleProfile, LessonStage, UserProgress } from '../types/models'
import { apiClient } from './api/client'

export const EMPTY_PROGRESS: UserProgress = {
  coins: 0,
  unlockedDay: 1,
  completedEpisodes: [],
  completedReadings: [],
  activeEpisodeId: null,
  activeStage: 'idle',
  learnedWords: [],
  testAttempts: {},
}

export async function saveLessonStage(
  episodeId: string,
  stage: LessonStage,
): Promise<{ user: GoogleProfile; progress: UserProgress }> {
  return apiClient.post<{ user: GoogleProfile; progress: UserProgress }>('/api/progress/lesson-stage', {
    episodeId,
    stage,
  })
}
