import { COURSE_LEVELS, type CourseLevel, type Episode, type UserProgress } from '../types/models'

export type EpisodeStatus = 'completed' | 'in_progress' | 'available' | 'time_locked' | 'sequence_locked'

export type EpisodeLockState = {
  episode: Episode
  status: EpisodeStatus
  unlockAt: Date | null
  countdownText: string
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatCountdown(target: Date, now: Date): string {
  const diffMs = Math.max(0, target.getTime() - now.getTime())
  const totalMinutes = Math.ceil(diffMs / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours <= 0) return `${minutes} min`
  return `${hours}s ${minutes}m`
}

export function getEpisodeLevel(episode: Episode): CourseLevel {
  return episode.level && COURSE_LEVELS.includes(episode.level) ? episode.level : 'A1'
}

export function sortEpisodesList(episodes: Episode[]): Episode[] {
  return [...episodes].sort((a, b) => {
    const levelDiff =
      COURSE_LEVELS.indexOf(getEpisodeLevel(a)) - COURSE_LEVELS.indexOf(getEpisodeLevel(b))
    if (levelDiff !== 0) return levelDiff
    if (a.day !== b.day) return a.day - b.day
    if (a.period === b.period) return 0
    return a.period === 'morning' ? -1 : 1
  })
}

export function computeEpisodeStates(
  episodes: Episode[],
  progress: UserProgress,
  now: Date = new Date(),
  isAdminPreview = false,
): {
  states: EpisodeLockState[]
  currentPlayable: EpisodeLockState | null
  pendingTimeLock: EpisodeLockState | null
  activeLevel: CourseLevel
} {
  const sorted = sortEpisodesList(episodes)
  const completedMap = new Map(
    (progress.completedEpisodes || []).map((item) => [item.episodeId, new Date(item.completedAt)]),
  )

  const activeEpisodeValid = Boolean(
    progress.activeEpisodeId &&
      sorted.some((ep) => ep.id === progress.activeEpisodeId) &&
      !completedMap.has(progress.activeEpisodeId),
  )

  const hasActiveUnfinished =
    activeEpisodeValid &&
    progress.activeStage !== 'idle' &&
    progress.activeStage !== 'completed'

  // Find the first episode that has not been completed yet
  const firstUncompletedIndex = sorted.findIndex((ep) => !completedMap.has(ep.id))

  const states: EpisodeLockState[] = sorted.map((episode, index) => {
    if (completedMap.has(episode.id)) {
      return { episode, status: 'completed', unlockAt: null, countdownText: '' }
    }

    if (hasActiveUnfinished) {
      if (episode.id === progress.activeEpisodeId) {
        return { episode, status: 'in_progress', unlockAt: null, countdownText: '' }
      }
      return { episode, status: 'sequence_locked', unlockAt: null, countdownText: '' }
    }

    if (isAdminPreview && index === firstUncompletedIndex) {
      return { episode, status: 'available', unlockAt: null, countdownText: '' }
    }

    if (index !== firstUncompletedIndex) {
      return { episode, status: 'sequence_locked', unlockAt: null, countdownText: '' }
    }

    // Time-gate check for the very next uncompleted episode
    if (index === 0) {
      const todayMorning = new Date(now)
      todayMorning.setHours(8, 0, 0, 0)
      if (now >= todayMorning) {
        return { episode, status: 'available', unlockAt: null, countdownText: '' }
      }
      return {
        episode,
        status: 'time_locked',
        unlockAt: todayMorning,
        countdownText: formatCountdown(todayMorning, now),
      }
    }

    const prevEpisode = sorted[index - 1]
    const prevDoneAt = completedMap.get(prevEpisode.id)
    if (!prevDoneAt) {
      return { episode, status: 'sequence_locked', unlockAt: null, countdownText: '' }
    }

    const doneKey = toLocalDateKey(prevDoneAt)
    const nowKey = toLocalDateKey(now)

    if (episode.period === 'evening') {
      // Opens at 20:00 on the same day morning was finished, or anytime on a subsequent day
      if (nowKey > doneKey) {
        return { episode, status: 'available', unlockAt: null, countdownText: '' }
      }
      const eveningAt = new Date(now)
      eveningAt.setHours(20, 0, 0, 0)
      if (now >= eveningAt) {
        return { episode, status: 'available', unlockAt: null, countdownText: '' }
      }
      return {
        episode,
        status: 'time_locked',
        unlockAt: eveningAt,
        countdownText: formatCountdown(eveningAt, now),
      }
    }

    // Next morning episode: opens next calendar day at 08:00
    if (nowKey > doneKey) {
      const morningAt = new Date(now)
      morningAt.setHours(8, 0, 0, 0)
      if (now >= morningAt) {
        return { episode, status: 'available', unlockAt: null, countdownText: '' }
      }
      return {
        episode,
        status: 'time_locked',
        unlockAt: morningAt,
        countdownText: formatCountdown(morningAt, now),
      }
    }

    const tomorrowMorning = new Date(now)
    tomorrowMorning.setDate(tomorrowMorning.getDate() + 1)
    tomorrowMorning.setHours(8, 0, 0, 0)
    return {
      episode,
      status: 'time_locked',
      unlockAt: tomorrowMorning,
      countdownText: formatCountdown(tomorrowMorning, now),
    }
  })

  const currentPlayable =
    states.find((item) => item.status === 'in_progress' || item.status === 'available') || null
  const pendingTimeLock = states.find((item) => item.status === 'time_locked') || null
  const fallbackEp = sorted[sorted.length - 1]
  const activeEp = currentPlayable?.episode || pendingTimeLock?.episode || fallbackEp
  const activeLevel: CourseLevel = activeEp ? getEpisodeLevel(activeEp) : 'A1'

  return { states, currentPlayable, pendingTimeLock, activeLevel }
}
