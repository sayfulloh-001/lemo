import { useEffect, useRef } from 'react'
import { Check, Clock3, LockKeyhole, Moon, Play, Sparkles, Star, Sun, Trophy } from 'lucide-react'
import type { TranslationKeys } from '../../i18n/translations'
import type { Episode } from '../../types/models'
import type { EpisodeLockState } from '../../utils/lessonLock'
import { TrailCharacter, type CharacterVariant } from './TrailCharacters'

type Props = {
  states: EpisodeLockState[]
  t: TranslationKeys
  onOpen: (episode: Episode) => void
}

// Smooth S-curve offsets (%) matching SVG viewBox 0..400 (50% = 200, 1% = 4 units)
const WAVE_OFFSETS = [0, 16, 25, 16, 0, -16, -25, -16]
const COMPANIONS: CharacterVariant[] = ['owl', 'fox', 'bot']

function buildTrailPath(points: Array<{ x: number; y: number }>) {
  return points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`
    const prev = points[idx - 1]
    const midY = (prev.y + pt.y) / 2
    return `${acc} C ${prev.x} ${midY}, ${pt.x} ${midY}, ${pt.x} ${pt.y}`
  }, '')
}

export function GameJourney({ states, t, onOpen }: Props) {
  const activeAnchorRef = useRef<HTMLDivElement | null>(null)
  const stepHeight = 128
  const startY = 120
  const mapHeight = Math.max(480, startY + states.length * stepHeight + 130)

  useEffect(() => {
    activeAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [states.length])

  const coords = states.map((_, idx) => {
    const offsetPct = WAVE_OFFSETS[idx % WAVE_OFFSETS.length]
    const x = 200 + offsetPct * 4
    const y = startY + idx * stepHeight
    return { x, y, offsetPct }
  })

  const pathData = buildTrailPath(coords)
  const activeOrNextIdx = states.findIndex(
    (s) => s.status === 'in_progress' || s.status === 'available' || s.status === 'time_locked',
  )
  const lastCompletedIdx = states.reduce(
    (acc, s, idx) => (s.status === 'completed' ? idx : acc),
    0,
  )
  const progressEndIdx = activeOrNextIdx >= 0 ? activeOrNextIdx : lastCompletedIdx
  const completedPathData =
    progressEndIdx > 0 ? buildTrailPath(coords.slice(0, progressEndIdx + 1)) : ''

  const lastPt = coords[coords.length - 1] || { x: 200, y: 120 }

  return (
    <section className="game-adventure-world" aria-label={t.todayLessons}>
      <div className="game-world-backdrop" aria-hidden="true">
        <span className="sky-cloud sc-1" />
        <span className="sky-cloud sc-2" />
        <span className="sky-cloud sc-3" />
        <span className="sky-cloud sc-4" />
        <span className="sky-cloud sc-5" />
      </div>

      <div className="game-trail-canvas" style={{ height: mapHeight }}>
        <svg
          className="game-trail-svg"
          viewBox={`0 0 400 ${mapHeight}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="lemoTrailProgress" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
          </defs>
          <path
            d={pathData}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d={pathData}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d={pathData}
            fill="none"
            stroke="rgba(148, 163, 184, 0.45)"
            strokeWidth="3.5"
            strokeDasharray="8 12"
            strokeLinecap="round"
          />
          {completedPathData && (
            <path
              d={completedPathData}
              fill="none"
              stroke="url(#lemoTrailProgress)"
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
        </svg>

        {states.map((item, idx) => {
          const { episode, status, countdownText } = item
          const clickable = status === 'available' || status === 'in_progress'
          const isMorning = episode.period === 'morning'
          const { offsetPct, y } = coords[idx]
          const isFocusTarget = clickable || status === 'time_locked'
          const showHero = idx === activeOrNextIdx
          const showCompanion = !showHero && idx > 0 && idx % 4 === 2
          const charVariant: CharacterVariant = showHero
            ? 'hero'
            : COMPANIONS[Math.floor(idx / 4) % COMPANIONS.length]
          const charSideLeft = offsetPct >= 0 ? '15%' : '85%'

          return (
            <div key={episode.id}>
              {(showHero || showCompanion) && (
                <div
                  className={`trail-char-anchor ${showHero ? 'is-hero' : ''}`}
                  style={{ top: y + 6, left: charSideLeft }}
                  aria-hidden="true"
                >
                  <TrailCharacter variant={charVariant} />
                </div>
              )}

              <div
                ref={isFocusTarget ? activeAnchorRef : undefined}
                className="trail-node-anchor"
                style={{
                  top: y,
                  left: `${50 + offsetPct}%`,
                }}
              >
                {clickable && (
                  <div className="active-node-bubble">
                    <Sparkles size={12} />
                    <span>
                      {status === 'in_progress'
                        ? t.resumeLesson
                        : `${episode.day}-${t.dayLabel.toLowerCase()} • ${episode.releaseTime}`}
                    </span>
                  </div>
                )}

                {status === 'time_locked' && (
                  <div className="timelock-node-bubble">
                    <Clock3 size={11} />
                    <span>
                      {episode.releaseTime} • {countdownText}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  className={`island-btn ${status} ${isMorning ? 'morning' : 'evening'}`}
                  disabled={!clickable}
                  onClick={() => clickable && onOpen(episode)}
                  aria-label={`${t.dayLabel} ${episode.day} ${isMorning ? t.morningLabel : t.eveningLabel}`}
                >
                  <span className="island-pedestal">
                    <span className="island-face">
                      {status === 'completed' ? (
                        <>
                          <Check size={24} strokeWidth={3} />
                          <span className="island-star">
                            <Star size={11} fill="currentColor" />
                          </span>
                        </>
                      ) : clickable ? (
                        <>
                          <Play size={24} fill="currentColor" />
                          <span className="island-time-tag">
                            {isMorning ? <Sun size={11} /> : <Moon size={11} />}
                          </span>
                        </>
                      ) : status === 'time_locked' ? (
                        <Clock3 size={22} />
                      ) : (
                        <LockKeyhole size={20} />
                      )}
                    </span>
                  </span>
                  <span className="island-caption">
                    <b>{episode.day}</b>
                    <small>{isMorning ? '08:00' : '20:00'}</small>
                  </span>
                </button>
              </div>
            </div>
          )
        })}

        <div className="trail-finish-anchor" style={{ top: lastPt.y + 92, left: '50%' }}>
          <div className="finish-trophy">
            <Trophy size={28} />
          </div>
        </div>
      </div>
    </section>
  )
}
