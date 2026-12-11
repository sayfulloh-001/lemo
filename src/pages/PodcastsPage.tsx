import { useEffect, useMemo, useState } from 'react'
import { GameJourney } from '../components/podcast/GameJourney'
import type { TranslationKeys } from '../i18n/translations'
import type { Episode, UserProgress } from '../types/models'
import { computeEpisodeStates } from '../utils/lessonLock'

export function PodcastsPage({
  progress,
  episodes,
  t,
  onOpenEpisode,
}: {
  progress: UserProgress
  episodes: Episode[]
  t: TranslationKeys
  onOpenEpisode: (episode: Episode) => void
}) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const { states, activeLevel } = useMemo(
    () => computeEpisodeStates(episodes, progress, now, false),
    [episodes, progress, now],
  )

  const levelStates = useMemo(
    () => states.filter((item) => (item.episode.level || 'A1') === activeLevel),
    [states, activeLevel],
  )

  return (
    <div className="page podcasts-page clean-game-page">
      <GameJourney states={levelStates} t={t} onOpen={onOpenEpisode} />
    </div>
  )
}
