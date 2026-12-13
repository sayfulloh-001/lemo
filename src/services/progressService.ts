import type { GoogleProfile, LessonStage, UserProgress } from '../types/models'
import { apiClient } from './api/client'

export const EMPTY_PROGRESS: UserProgress = {
  coins: 0,
  unlockedDay: 1,
  completedEpisodes: [],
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

export async function awardGameReward(
  gameId: string,
  score: number,
  total: number,
): Promise<{ coins: number; awarded: number }> {
  return apiClient.post<{ coins: number; awarded: number }>('/api/progress/game-reward', {
    gameId,
    score,
    total,
  })
}
