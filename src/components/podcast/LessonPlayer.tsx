import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Headphones, Pause, Play, Sparkles, X } from 'lucide-react'
import type { TranslationKeys } from '../../i18n/translations'
import type { Episode, GoogleProfile, LessonStage } from '../../types/models'
import { useScreenShield } from '../../utils/contentProtection'
import {
  extractVimeoId,
  extractYouTubeId,
  loadYouTubeApi,
  type YTPlayerInstance,
} from '../../utils/youtube'

type ActiveStage = Exclude<LessonStage, 'idle' | 'completed'>

const STAGE_ORDER: ActiveStage[] = [
  'watch_1x',
  'watch_1_5x',
  'watch_2x',
  'watch_2_5x',
  'vocabulary',
  'final_1x',
]

function speedForStage(stage: ActiveStage): number {
  switch (stage) {
    case 'watch_1_5x':
      return 1.5
    case 'watch_2x':
      return 2
    case 'watch_2_5x':
      return 2.5
    default:
      return 1
  }
}

function nextStageAfter(stage: ActiveStage): ActiveStage | 'completed' {
  const idx = STAGE_ORDER.indexOf(stage)
  if (idx < 0 || idx === STAGE_ORDER.length - 1) return 'completed'
  return STAGE_ORDER[idx + 1]
}

function forceDisableYouTubeCaptions(player: YTPlayerInstance) {
  try {
    player.setOption?.('captions', 'track', {})
    player.setOption?.('cc', 'track', {})
    player.unloadModule?.('captions')
    player.unloadModule?.('cc')
  } catch {
    // Module may not be loaded yet
  }
}

function splitTranscriptLines(text?: string | null): string[] {
  const clean = (text || '').trim()
  if (!clean) return []
  const byLines = clean
    .split(/\r?\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter(Boolean)
  return byLines
}

export function LessonPlayer({
  episode,
  initialStage,
  user,
  t,
  onStageSync,
  onClose,
}: {
  episode: Episode
  initialStage: LessonStage
  user: GoogleProfile
  t: TranslationKeys
  onStageSync: (episodeId: string, stage: LessonStage) => Promise<void>
  onClose: () => void
}) {
  const startingStage: ActiveStage =
    initialStage !== 'idle' && initialStage !== 'completed' ? initialStage : 'watch_1x'

  const [stage, setStage] = useState<ActiveStage>(startingStage)
  const [countdown, setCountdown] = useState<number | null>(() =>
    startingStage === 'vocabulary' ? null : 5,
  )
  const [playing, setPlaying] = useState(false)
  const [progressPct, setProgressPct] = useState(0)
  const [currentSec, setCurrentSec] = useState(0)
  const [durationSec, setDurationSec] = useState(0)
  const maxTimeSeenRef = useRef(0)
  const [checkedWords, setCheckedWords] = useState<Record<string, boolean>>({})
  const [celebrating, setCelebrating] = useState(false)
  const [savingStage, setSavingStage] = useState(false)
  const [closeWarning, setCloseWarning] = useState(false)
  const [mediaLoadError, setMediaLoadError] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const ytHostRef = useRef<HTMLDivElement | null>(null)
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null)
  const ytReadyRef = useRef(false)
  const pendingPlayRef = useRef(false)
  const vimeoFrameRef = useRef<HTMLIFrameElement | null>(null)
  const activeLineRef = useRef<HTMLParagraphElement | null>(null)
  const obscured = useScreenShield(true)

  const hasAudio = Boolean(episode.audioUrl)
  const youtubeId = useMemo(
    () => (hasAudio ? null : extractYouTubeId(episode.videoUrl)),
    [episode.videoUrl, hasAudio],
  )
  const vimeoId = useMemo(
    () => (hasAudio || youtubeId ? null : extractVimeoId(episode.videoUrl)),
    [episode.videoUrl, hasAudio, youtubeId],
  )
  const hasDirectVideo = Boolean(!hasAudio && episode.videoUrl && !youtubeId && !vimeoId)
  const isGuidedAudioMode = hasAudio || (!youtubeId && !vimeoId && !hasDirectVideo)
  const isMediaStage = stage !== 'vocabulary'
  const currentSpeed = speedForStage(stage)
  const vocabList = episode.vocabulary || []
  const allWordsMemorized =
    vocabList.length === 0 || vocabList.every((item) => Boolean(checkedWords[item.word]))

  const transcriptLines = useMemo(
    () => splitTranscriptLines(episode.transcript),
    [episode.transcript],
  )

  const activeLineIndex = useMemo(() => {
    if (transcriptLines.length === 0) return -1
    if (progressPct <= 0) return 0
    if (progressPct >= 99) return transcriptLines.length - 1
    const totalChars = transcriptLines.reduce((sum, line) => sum + line.length, 0) || 1
    const targetChar = (progressPct / 100) * totalChars
    let acc = 0
    for (let i = 0; i < transcriptLines.length; i += 1) {
      acc += transcriptLines[i].length
      if (acc >= targetChar) return i
    }
    return transcriptLines.length - 1
  }, [transcriptLines, progressPct])

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [activeLineIndex])

  const advanceFromStage = useCallback(async () => {
    if (savingStage) return
    const next = nextStageAfter(stage)
    setSavingStage(true)
    try {
      await onStageSync(episode.id, next)
      if (next === 'completed') {
        setCelebrating(true)
        window.setTimeout(() => {
          onClose()
        }, 1700)
      } else {
        maxTimeSeenRef.current = 0
        setStage(next)
        setProgressPct(0)
        setCurrentSec(0)
        setPlaying(false)
      }
    } finally {
      setSavingStage(false)
    }
  }, [episode.id, onClose, onStageSync, savingStage, stage])

  const advanceRef = useRef(advanceFromStage)
  useEffect(() => {
    advanceRef.current = advanceFromStage
  }, [advanceFromStage])

  const speedRef = useRef(currentSpeed)
  useEffect(() => {
    speedRef.current = currentSpeed
  }, [currentSpeed])

  // 5 -> 4 -> 3 -> 2 -> 1 -> 0 entry countdown before starting audio/lesson
  useEffect(() => {
    if (countdown === null || !isMediaStage || celebrating) return
    if (countdown === 0) {
      const doneTimer = window.setTimeout(() => setCountdown(null), 350)
      return () => window.clearTimeout(doneTimer)
    }
    const tick = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 750)
    return () => window.clearTimeout(tick)
  }, [countdown, isMediaStage, celebrating])

  // Block keyboard seek / speed shortcuts while lesson player is open
  useEffect(() => {
    const blockPlaybackKeys = (event: KeyboardEvent) => {
      const k = event.key.toLowerCase()
      if (
        ['arrowleft', 'arrowright', '>', '<', 'j', 'l'].includes(k) ||
        (/^[0-9]$/.test(k) && document.activeElement?.tagName !== 'INPUT')
      ) {
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', blockPlaybackKeys)
    return () => window.removeEventListener('keydown', blockPlaybackKeys)
  }, [])

  const didSyncInitialRef = useRef(false)

  // Persist initial entry into watch_1x once on mount if coming from idle
  useEffect(() => {
    if (didSyncInitialRef.current || celebrating) return
    didSyncInitialRef.current = true
    if (initialStage === 'idle') {
      void onStageSync(episode.id, 'watch_1x').catch(() => {})
    }
  }, [celebrating, episode.id, initialStage, onStageSync])

  // HTML5 <audio> playback lifecycle with locked speed (1x, 1.5x, 2x, 2.5x) & anti-seek
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !isMediaStage || !hasAudio || countdown !== null || celebrating) return
    audio.playbackRate = currentSpeed
    audio.currentTime = 0
    maxTimeSeenRef.current = 0
    void audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))

    const guardTimer = window.setInterval(() => {
      if (audio.playbackRate !== speedRef.current) {
        audio.playbackRate = speedRef.current
      }
      if (audio.currentTime > maxTimeSeenRef.current + 1.5) {
        audio.currentTime = maxTimeSeenRef.current
      }
    }, 250)

    return () => {
      window.clearInterval(guardTimer)
      audio.pause()
    }
  }, [stage, currentSpeed, isMediaStage, hasAudio, countdown, celebrating])

  // YouTube IFrame Player lifecycle (kept for backwards compatibility with video links)
  useEffect(() => {
    if (!youtubeId || !isMediaStage || celebrating || countdown !== null) return
    let cancelled = false
    let pollTimer: number | undefined
    ytReadyRef.current = false
    pendingPlayRef.current = true

    void loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !ytHostRef.current) return
        setMediaLoadError(false)
        ytHostRef.current.innerHTML = ''
        const target = document.createElement('div')
        ytHostRef.current.appendChild(target)

        const ytSpeed = Math.min(2, speedRef.current)
        const player = new YT.Player(target, {
          videoId: youtubeId,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            cc_load_policy: 0,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return
              ytReadyRef.current = true
              forceDisableYouTubeCaptions(ev.target)
              ev.target.setPlaybackRate(ytSpeed)
              pendingPlayRef.current = false
              ev.target.playVideo()
            },
            onApiChange: (ev) => {
              forceDisableYouTubeCaptions(ev.target)
            },
            onPlaybackRateChange: (ev) => {
              const locked = Math.min(2, speedRef.current)
              if (ev.data !== locked) ev.target.setPlaybackRate(locked)
            },
            onStateChange: (ev) => {
              const locked = Math.min(2, speedRef.current)
              if (ev.data === YT.PlayerState.PLAYING) {
                setPlaying(true)
                forceDisableYouTubeCaptions(ev.target)
                if (ev.target.getPlaybackRate() !== locked) ev.target.setPlaybackRate(locked)
              } else if (ev.data === YT.PlayerState.PAUSED) {
                setPlaying(false)
              } else if (ev.data === YT.PlayerState.ENDED) {
                setPlaying(false)
                void advanceRef.current()
              }
            },
            onError: () => {
              setPlaying(false)
              setMediaLoadError(true)
            },
          },
        })

        ytPlayerRef.current = player
        pollTimer = window.setInterval(() => {
          try {
            const duration = player.getDuration()
            const current = player.getCurrentTime()
            if (duration > 0) {
              if (current > maxTimeSeenRef.current + 2.5) {
                player.seekTo(maxTimeSeenRef.current, true)
              } else if (current > maxTimeSeenRef.current) {
                maxTimeSeenRef.current = current
              }
              setCurrentSec(current)
              setDurationSec(duration)
              setProgressPct(Math.min(100, (current / duration) * 100))
            }
            const locked = Math.min(2, speedRef.current)
            if (player.getPlaybackRate() !== locked) player.setPlaybackRate(locked)
          } catch {
            // Player initializing
          }
        }, 300)
      })
      .catch(() => {
        if (!cancelled) setMediaLoadError(true)
      })

    return () => {
      cancelled = true
      ytReadyRef.current = false
      if (pollTimer) window.clearInterval(pollTimer)
      try {
        ytPlayerRef.current?.destroy()
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null
    }
  }, [youtubeId, isMediaStage, celebrating, stage, countdown])

  // Direct HTML5 <video> lifecycle
  useEffect(() => {
    const video = videoRef.current
    if (!video || !isMediaStage || !hasDirectVideo || countdown !== null || celebrating) return
    video.playbackRate = currentSpeed
    video.currentTime = 0
    maxTimeSeenRef.current = 0
    void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false))

    const guardTimer = window.setInterval(() => {
      if (video.playbackRate !== speedRef.current) video.playbackRate = speedRef.current
      if (video.currentTime > maxTimeSeenRef.current + 1.5) video.currentTime = maxTimeSeenRef.current
    }, 300)
    return () => window.clearInterval(guardTimer)
  }, [stage, currentSpeed, isMediaStage, hasDirectVideo, countdown, celebrating])

  const guidedPausedRef = useRef(false)

  // Guided audio+script timer fallback when admin hasn't uploaded an audio file yet
  useEffect(() => {
    if (!isMediaStage || hasAudio || episode.videoUrl || countdown !== null || celebrating) return
    const wordCount = Math.max(12, (episode.transcript || '').split(/\s+/).filter(Boolean).length)
    const baseDurationMs = Math.min(20000, Math.max(7000, wordCount * 380))
    const durationMs = baseDurationMs / currentSpeed
    const totalSec = Math.max(1, Math.round(durationMs / 1000))
    guidedPausedRef.current = false

    if ('speechSynthesis' in window && episode.transcript) {
      try {
        window.speechSynthesis.cancel()
        const utt = new SpeechSynthesisUtterance(episode.transcript)
        utt.lang = 'en-US'
        utt.rate = Math.min(2, currentSpeed)
        window.speechSynthesis.speak(utt)
      } catch {
        // Speech optional
      }
    }

    let elapsed = 0
    let lastTick = Date.now()
    const interval = window.setInterval(() => {
      const nowTick = Date.now()
      const delta = nowTick - lastTick
      lastTick = nowTick
      if (guidedPausedRef.current) return

      elapsed += delta
      const nextPct = Math.min(100, (elapsed / durationMs) * 100)
      setPlaying(true)
      setDurationSec(totalSec)
      setCurrentSec(Math.floor(elapsed / 1000))
      setProgressPct(nextPct)
      if (nextPct >= 100) {
        window.clearInterval(interval)
        setPlaying(false)
        void advanceRef.current()
      }
    }, 80)

    return () => {
      window.clearInterval(interval)
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [isMediaStage, hasAudio, episode.videoUrl, episode.transcript, countdown, celebrating, stage, currentSpeed])

  const togglePlay = () => {
    if (hasAudio && audioRef.current) {
      const audio = audioRef.current
      audio.playbackRate = currentSpeed
      if (audio.paused) {
        void audio.play().then(() => setPlaying(true)).catch(() => {})
      } else {
        audio.pause()
        setPlaying(false)
      }
      return
    }
    if (youtubeId) {
      if (!ytPlayerRef.current || !ytReadyRef.current) {
        pendingPlayRef.current = true
        return
      }
      ytPlayerRef.current.setPlaybackRate(Math.min(2, currentSpeed))
      if (playing) {
        ytPlayerRef.current.pauseVideo()
        setPlaying(false)
      } else {
        ytPlayerRef.current.playVideo()
        setPlaying(true)
      }
      return
    }
    if (vimeoId && vimeoFrameRef.current?.contentWindow) {
      const win = vimeoFrameRef.current.contentWindow
      win.postMessage(JSON.stringify({ method: 'setPlaybackRate', value: Math.min(2, currentSpeed) }), '*')
      win.postMessage(JSON.stringify({ method: playing ? 'pause' : 'play' }), '*')
      setPlaying((p) => !p)
      return
    }
    if (hasDirectVideo && videoRef.current) {
      const video = videoRef.current
      video.playbackRate = currentSpeed
      if (video.paused) {
        void video.play().then(() => setPlaying(true)).catch(() => {})
      } else {
        video.pause()
        setPlaying(false)
      }
      return
    }
    if (!hasAudio && !episode.videoUrl) {
      const nextPaused = !guidedPausedRef.current
      guidedPausedRef.current = nextPaused
      setPlaying(!nextPaused)
      if ('speechSynthesis' in window) {
        if (nextPaused) window.speechSynthesis.pause()
        else window.speechSynthesis.resume()
      }
    }
  }

  const syncMediaTime = (media: HTMLMediaElement) => {
    if (!media.duration) return
    if (media.playbackRate !== currentSpeed) {
      media.playbackRate = currentSpeed
    }
    if (media.currentTime > maxTimeSeenRef.current) {
      maxTimeSeenRef.current = media.currentTime
    }
    setCurrentSec(Math.floor(media.currentTime))
    setDurationSec(Math.floor(media.duration))
    setProgressPct((media.currentTime / media.duration) * 100)
  }

  const guardSeek = (media: HTMLMediaElement) => {
    if (media.currentTime > maxTimeSeenRef.current + 0.5) {
      media.currentTime = maxTimeSeenRef.current
    }
  }

  const handleAttemptClose = () => {
    if (stage === 'vocabulary' && !closeWarning) {
      setCloseWarning(true)
      return
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    onClose()
  }

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60)
    const secs = Math.floor(s % 60)
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return (
    <div className="modal-backdrop protected-surface" onContextMenu={(e) => e.preventDefault()}>
      <section className={`player-modal ${obscured ? 'shield-obscured' : ''}`}>
        <header>
          <button type="button" className="icon-button" onClick={handleAttemptClose} aria-label="Yopish">
            <X size={19} />
          </button>
          <span className="speed-badge-locked">{currentSpeed}×</span>
        </header>

        {celebrating ? (
          <div className="celebrate-panel">
            <div className="success-icon">
              <Sparkles size={32} />
            </div>
            <h2>{t.lessonCompletedCoin}</h2>
            <p>{episode.title}</p>
          </div>
        ) : countdown !== null && isMediaStage ? (
          <div className="countdown-stage">
            <div className="countdown-ring" key={countdown}>
              <span>{countdown}</span>
            </div>
            <h3>{episode.title}</h3>
            <p>{t.countdownGetReady}</p>
          </div>
        ) : isMediaStage ? (
          <>
            {isGuidedAudioMode ? (
              <div className="audio-reader-shell">
                <div className="audio-header-bar">
                  <div className={`audio-eq ${playing ? 'active' : ''}`} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="audio-title-col">
                    <b>{episode.title}</b>
                    <small>
                      <Headphones size={12} /> {formatSec(currentSec)} / {formatSec(durationSec || episode.duration * 60)}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="audio-play-fab"
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause' : 'Play'}
                  >
                    {playing ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
                  </button>
                </div>

                <div className="video-progress">
                  <i style={{ width: `${progressPct}%` }} />
                </div>

                {hasAudio && (
                  <audio
                    ref={audioRef}
                    src={episode.audioUrl || undefined}
                    preload="auto"
                    onError={() => setMediaLoadError(true)}
                    onLoadedMetadata={(e) => {
                      setMediaLoadError(false)
                      setDurationSec(Math.floor(e.currentTarget.duration || 0))
                    }}
                    onTimeUpdate={(e) => syncMediaTime(e.currentTarget)}
                    onSeeking={(e) => guardSeek(e.currentTarget)}
                    onRateChange={(e) => {
                      if (e.currentTarget.playbackRate !== currentSpeed) {
                        e.currentTarget.playbackRate = currentSpeed
                      }
                    }}
                    onEnded={() => {
                      setPlaying(false)
                      void advanceFromStage()
                    }}
                  />
                )}

                {mediaLoadError ? (
                  <div className="transcript-box empty">
                    <p>Audio faylini yuklab bo‘lmadi.</p>
                  </div>
                ) : transcriptLines.length > 0 ? (
                  <div className="transcript-box" aria-label="Podkast matni">
                    {transcriptLines.map((line, idx) => {
                      const stateClass =
                        idx < activeLineIndex ? 'past' : idx === activeLineIndex ? 'current' : 'upcoming'
                      return (
                        <p
                          key={`${idx}-${line.slice(0, 12)}`}
                          ref={idx === activeLineIndex ? activeLineRef : undefined}
                          className={`transcript-line ${stateClass}`}
                        >
                          {line}
                        </p>
                      )
                    })}
                  </div>
                ) : (
                  <div className="transcript-box empty">
                    <p>{t.audioNoTextHint}</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="video-stage protected-video-box">
                  <div className="video-watermark" aria-hidden="true">
                    {user.email} • LEMO
                  </div>

                  {youtubeId ? (
                    <>
                      <div ref={ytHostRef} className="yt-player-frame" />
                      <div
                        className={`yt-click-shield ${!playing ? 'paused' : ''}`}
                        onClick={togglePlay}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === ' ' && togglePlay()}
                        aria-label={playing ? 'Pause' : 'Play'}
                      />
                    </>
                  ) : vimeoId ? (
                    <>
                      <iframe
                        key={`${vimeoId}-${stage}`}
                        ref={vimeoFrameRef}
                        className="yt-player-frame"
                        src={`https://player.vimeo.com/video/${vimeoId}?api=1&controls=0&title=0&byline=0&portrait=0`}
                        allow="autoplay; encrypted-media"
                        title={episode.title}
                      />
                      <div
                        className="yt-click-shield"
                        onClick={togglePlay}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === ' ' && togglePlay()}
                        aria-label={playing ? 'Pause' : 'Play'}
                      />
                    </>
                  ) : (
                    <video
                      ref={videoRef}
                      src={episode.videoUrl || undefined}
                      playsInline
                      preload="metadata"
                      controlsList="nodownload noremoteplayback"
                      disablePictureInPicture
                      onContextMenu={(e) => e.preventDefault()}
                      onError={() => setMediaLoadError(true)}
                      onLoadedData={() => setMediaLoadError(false)}
                      onTimeUpdate={(e) => syncMediaTime(e.currentTarget)}
                      onSeeking={(e) => guardSeek(e.currentTarget)}
                      onRateChange={(e) => {
                        if (e.currentTarget.playbackRate !== currentSpeed) {
                          e.currentTarget.playbackRate = currentSpeed
                        }
                      }}
                      onEnded={() => {
                        setPlaying(false)
                        void advanceFromStage()
                      }}
                      onClick={togglePlay}
                    />
                  )}

                  {!playing && !mediaLoadError && (
                    <button
                      type="button"
                      className="big-play"
                      onClick={togglePlay}
                      aria-label="Play"
                    >
                      <Play size={26} fill="currentColor" />
                    </button>
                  )}
                </div>

                <div className="player-controls">
                  <div className="video-progress">
                    <i style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="words-panel">
            <span className="eyebrow">{t.vocabBannerTitle}</span>
            <h2>{t.playerStageVocab}</h2>
            <p className="vocab-hint">{t.vocabInstruction}</p>

            {closeWarning && (
              <div className="warning-banner">
                <span>{t.playerMustFinishWarning}</span>
              </div>
            )}

            <div className="lesson-words-list">
              {vocabList.map((item, idx) => {
                const memorized = Boolean(checkedWords[item.word])
                return (
                  <article key={`${item.word}-${idx}`} className={memorized ? 'memorized' : ''}>
                    <div className="word-text-col">
                      <b>{item.word}</b>
                      <span>{item.translation}</span>
                    </div>
                    <div className="word-actions-col">
                      {item.pronunciation ? (
                        <span className="word-pronunciation-pill">[{item.pronunciation}]</span>
                      ) : null}
                      <button
                        type="button"
                        className={`memorize-chip ${memorized ? 'active' : ''}`}
                        onClick={() =>
                          setCheckedWords((prev) => ({
                            ...prev,
                            [item.word]: !prev[item.word],
                          }))
                        }
                      >
                        {memorized ? <Check size={14} /> : null}
                        {memorized ? t.vocabMarkedWord : t.vocabMarkWord}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <button
              type="button"
              className="primary-button"
              disabled={!allWordsMemorized || savingStage}
              onClick={() => void advanceFromStage()}
            >
              {t.vocabAllMemorized}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
