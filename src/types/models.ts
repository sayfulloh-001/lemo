export const COURSE_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type CourseLevel = (typeof COURSE_LEVELS)[number]

export type Language = 'UZ' | 'RU' | 'EN' | 'TR'

export type GoogleProfile = {
  id?: string
  name: string
  email: string
  picture?: string
  role: 'user' | 'admin'
}

export type VocabularyItem = {
  word: string
  pronunciation?: string
  translation: string
  partOfSpeech?: string
}

export type Episode = {
  id: string
  level?: CourseLevel
  day: number
  period: 'morning' | 'evening'
  title: string
  duration: number
  releaseTime: '08:00' | '20:00'
  audioUrl?: string | null
  transcript?: string | null
  videoUrl?: string | null
  vocabulary: VocabularyItem[]
}

export type LessonStage =
  | 'idle'
  | 'watch_1x'
  | 'watch_1_5x'
  | 'watch_2x'
  | 'watch_2_5x'
  | 'vocabulary'
  | 'final_1x'
  | 'completed'

export type CompletedEpisode = {
  episodeId: string
  completedAt: string
}

export type LearnedWord = {
  word: string
  pronunciation?: string
  translation: string
  partOfSpeech?: string
  episodeId: string
  learnedAt: string
}

export type TestQuestion = {
  id: string
  day: number
  question: string
  options: string[]
  correctIndex: number
}

export type TestAttempt = {
  selectedIndex: number
  isCorrect: boolean
}

export type GiftItem = {
  id: string
  name: string
  coins: number
  imageUrl?: string | null
}

export type GiftOrder = {
  id: string
  userEmail: string
  userName: string
  giftId: string
  giftName: string
  coinsSpent: number
  phone: string
  status: 'pending' | 'contacted' | 'completed' | 'cancelled'
  createdAt: string
}

export type UserProgress = {
  coins: number
  unlockedDay: number
  completedEpisodes: CompletedEpisode[]
  activeEpisodeId: string | null
  activeStage: LessonStage
  learnedWords: LearnedWord[]
  testAttempts: Record<string, TestAttempt>
}

export type AdminUserRow = {
  id: string
  email: string
  name: string
  picture?: string | null
  role: string
  coins: number
  unlockedDay: number
  lastActiveDate?: string | null
  createdAt: string
}

export type AdminAnalytics = {
  totalUsers: number
  activeToday: number
  completedLessons: number
  totalEpisodes: number
  pendingOrders: number
  users: AdminUserRow[]
}

export type UserPreferences = {
  language: Language
  theme: 'light' | 'dark'
  onboarded: boolean
}
