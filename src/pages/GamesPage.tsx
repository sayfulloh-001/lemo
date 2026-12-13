import { useCallback, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Coins,
  EyeOff,
  Gamepad2,
  Grid2x2,
  Headphones,
  HeartHandshake,
  HelpCircle,
  Keyboard,
  Layers,
  Mic,
  PenLine,
  Puzzle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import { awardGameReward } from '../services/progressService'
import type { Episode, GoogleProfile, UserProgress } from '../types/models'
import {
  BlitzGame,
  ChoiceGame,
  FillBlankGame,
  FlipCardsGame,
  HangmanGame,
  HiddenMemoryGame,
  MarathonGame,
  MatchGame,
  MixedChallengeGame,
  OddOneGame,
  ScrambleGame,
  TypingGame,
} from './games/gameEngines'
import {
  deduplicateWords,
  speakWord,
  type GameCategory,
  type GameModeId,
  type PracticedWord,
  type RoundSummary,
} from './games/gameUtils'

type SavedStats = {
  bestStreak: number
  roundsDone: number
}

export function GamesPage({
  progress,
  episodes,
  user,
  t,
  onCoinsChange,
  onOpenPodcasts,
}: {
  progress: UserProgress
  episodes: Episode[]
  user: GoogleProfile
  t: TranslationKeys
  onCoinsChange: (nextCoins: number) => void
  onOpenPodcasts: () => void
}) {
  const firstName = user.name.split(' ')[0] || 'L'
  const statsKey = `lemo_game_stats_${user.email.toLowerCase()}`

  const learnedPool = useMemo(
    () => deduplicateWords(progress.learnedWords || []),
    [progress.learnedWords],
  )

  const episodePool = useMemo(() => {
    const all = episodes.flatMap((ep) => ep.vocabulary || [])
    return deduplicateWords(all)
  }, [episodes])

  const mergedPool = useMemo(
    () => deduplicateWords([...learnedPool, ...episodePool]),
    [learnedPool, episodePool],
  )

  const [userPickedSource, setUserPickedSource] = useState<'learned' | 'starter' | null>(null)
  const poolSource = userPickedSource ?? (learnedPool.length >= 4 ? 'learned' : 'starter')
  const [category, setCategory] = useState<GameCategory>('all')

  const activePool = poolSource === 'learned' && learnedPool.length >= 4 ? learnedPool : mergedPool
  const canUseLearned = learnedPool.length >= 4
  const usingStarterFallback = learnedPool.length < 4

  const [stats, setStats] = useState<SavedStats>(() => {
    try {
      const raw = localStorage.getItem(statsKey)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedStats>
        return {
          bestStreak: Number(parsed.bestStreak || 0),
          roundsDone: Number(parsed.roundsDone || 0),
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { bestStreak: 0, roundsDone: 0 }
  })

  const [activeGame, setActiveGame] = useState<GameModeId | null>(null)
  const [roundKey, setRoundKey] = useState(0)
  const [summary, setSummary] = useState<RoundSummary | null>(null)

  const recordFinishedRound = useCallback(
    async (
      mode: GameModeId,
      score: number,
      total: number,
      bestStreak: number,
      practiced: PracticedWord[],
    ) => {
      const nextStats: SavedStats = {
        bestStreak: Math.max(stats.bestStreak, bestStreak),
        roundsDone: stats.roundsDone + 1,
      }
      setStats(nextStats)
      try {
        localStorage.setItem(statsKey, JSON.stringify(nextStats))
      } catch {
        // Ignore storage errors
      }

      let coinAwarded = false
      if (total > 0 && score / total >= 0.6) {
        try {
          const res = await awardGameReward(mode, score, total)
          onCoinsChange(res.coins)
          coinAwarded = res.awarded > 0
        } catch {
          // Keep round summary visible even if offline
        }
      }

      setSummary({
        mode,
        score,
        total,
        bestStreak,
        practiced,
        coinAwarded,
      })
    },
    [onCoinsChange, stats.bestStreak, stats.roundsDone, statsKey],
  )

  const startGame = (mode: GameModeId) => {
    setSummary(null)
    setActiveGame(mode)
    setRoundKey((k) => k + 1)
  }

  const exitToHub = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setActiveGame(null)
    setSummary(null)
  }

  const gameCards: Array<{
    id: GameModeId
    title: string
    desc: string
    category: Exclude<GameCategory, 'all'>
    tag: string
    tone: string
    icon: typeof HelpCircle
  }> = [
    {
      id: 'quiz',
      title: t.gamesQuizTitle,
      desc: t.gamesQuizDesc,
      category: 'translation',
      tag: t.gamesCatTranslation,
      tone: 'coral',
      icon: HelpCircle,
    },
    {
      id: 'reverse',
      title: t.gamesReverseTitle,
      desc: t.gamesReverseDesc,
      category: 'translation',
      tag: t.gamesCatTranslation,
      tone: 'indigo',
      icon: ArrowLeftRight,
    },
    {
      id: 'match',
      title: t.gamesMatchTitle,
      desc: t.gamesMatchDesc,
      category: 'memory',
      tag: t.gamesCatMemory,
      tone: 'green',
      icon: Grid2x2,
    },
    {
      id: 'hidden_memory',
      title: t.gamesHiddenMatchTitle,
      desc: t.gamesHiddenMatchDesc,
      category: 'memory',
      tag: t.gamesCatMemory,
      tone: 'teal',
      icon: EyeOff,
    },
    {
      id: 'scramble',
      title: t.gamesScrambleTitle,
      desc: t.gamesScrambleDesc,
      category: 'writing',
      tag: t.gamesCatWriting,
      tone: 'indigo',
      icon: Puzzle,
    },
    {
      id: 'fill_blank',
      title: t.gamesFillBlankTitle,
      desc: t.gamesFillBlankDesc,
      category: 'writing',
      tag: t.gamesCatWriting,
      tone: 'amber',
      icon: PenLine,
    },
    {
      id: 'typing',
      title: t.gamesTypingTitle,
      desc: t.gamesTypingDesc,
      category: 'writing',
      tag: t.gamesCatWriting,
      tone: 'coral',
      icon: Keyboard,
    },
    {
      id: 'dictation',
      title: t.gamesDictationTitle,
      desc: t.gamesDictationDesc,
      category: 'listening',
      tag: t.gamesCatListening,
      tone: 'teal',
      icon: Mic,
    },
    {
      id: 'listen',
      title: t.gamesListenTitle,
      desc: t.gamesListenDesc,
      category: 'listening',
      tag: t.gamesCatListening,
      tone: 'green',
      icon: Headphones,
    },
    {
      id: 'blitz',
      title: t.gamesBlitzTitle,
      desc: t.gamesBlitzDesc,
      category: 'speed',
      tag: t.gamesCatSpeed,
      tone: 'amber',
      icon: Zap,
    },
    {
      id: 'odd_one',
      title: t.gamesOddOneTitle,
      desc: t.gamesOddOneDesc,
      category: 'translation',
      tag: t.gamesCatTranslation,
      tone: 'coral',
      icon: AlertTriangle,
    },
    {
      id: 'hangman',
      title: t.gamesHangmanTitle,
      desc: t.gamesHangmanDesc,
      category: 'writing',
      tag: t.gamesCatWriting,
      tone: 'green',
      icon: HeartHandshake,
    },
    {
      id: 'flip_cards',
      title: t.gamesFlipTitle,
      desc: t.gamesFlipDesc,
      category: 'memory',
      tag: t.gamesCatMemory,
      tone: 'indigo',
      icon: Layers,
    },
    {
      id: 'marathon',
      title: t.gamesMarathonTitle,
      desc: t.gamesMarathonDesc,
      category: 'speed',
      tag: t.gamesCatSpeed,
      tone: 'amber',
      icon: Timer,
    },
    {
      id: 'mixed',
      title: t.gamesMixedTitle,
      desc: t.gamesMixedDesc,
      category: 'speed',
      tag: t.gamesCatSpeed,
      tone: 'teal',
      icon: Sparkles,
    },
  ]

  const filteredCards =
    category === 'all' ? gameCards : gameCards.filter((card) => card.category === category)

  const categories: Array<{ id: GameCategory; label: string }> = [
    { id: 'all', label: t.gamesCatAll },
    { id: 'translation', label: t.gamesCatTranslation },
    { id: 'memory', label: t.gamesCatMemory },
    { id: 'writing', label: t.gamesCatWriting },
    { id: 'speed', label: t.gamesCatSpeed },
    { id: 'listening', label: t.gamesCatListening },
  ]

  const startRandomGame = () => {
    const pool = filteredCards.length > 0 ? filteredCards : gameCards
    const pick = pool[Math.floor(Math.random() * pool.length)]
    if (pick) startGame(pick.id)
  }

  return (
    <div className="page games-page">
      <header className="topbar">
        <div className="mini-logo">LEMO</div>
        <div className="top-actions">
          <span className="coin-button">
            <Coins size={17} />
            <b>{progress.coins}</b>
          </span>
          {user.picture ? (
            <img className="avatar-image" src={user.picture} alt={firstName} />
          ) : (
            <div className="avatar">{firstName[0]?.toUpperCase()}</div>
          )}
        </div>
      </header>

      {!activeGame ? (
        <>
          <div className="page-heading games-heading-row">
            <div>
              <span className="eyebrow">{t.gamesTag}</span>
              <h1>{t.gamesTitle}</h1>
              <p className="games-subtitle">{t.gamesSubtitle}</p>
            </div>
            {activePool.length >= 2 && (
              <button type="button" className="random-game-btn" onClick={startRandomGame}>
                <Shuffle size={16} /> {t.gamesRandomBtn}
              </button>
            )}
          </div>

          <div className="word-stats games-stats-bar">
            <div>
              <b>{learnedPool.length}</b>
              <span>{t.gamesWordsCount}</span>
            </div>
            <div>
              <b>{stats.bestStreak}</b>
              <span>{t.gamesBestStreak}</span>
            </div>
            <div>
              <b>{stats.roundsDone}</b>
              <span>{t.gamesRoundsDone}</span>
            </div>
          </div>

          {canUseLearned ? (
            <div className="games-pool-switch" role="tablist">
              <button
                type="button"
                className={poolSource === 'learned' ? 'active' : ''}
                onClick={() => setUserPickedSource('learned')}
              >
                {t.gamesLearnedPool} ({learnedPool.length})
              </button>
              <button
                type="button"
                className={poolSource === 'starter' ? 'active' : ''}
                onClick={() => setUserPickedSource('starter')}
              >
                {t.gamesStarterPool} ({mergedPool.length})
              </button>
            </div>
          ) : (
            <div className="games-starter-notice">
              <div>
                <b>{t.gamesNeedWordsTitle}</b>
                <p>{t.gamesNeedWordsDesc}</p>
              </div>
              <button type="button" className="secondary-chip-btn" onClick={onOpenPodcasts}>
                {t.gamesGoPodcasts}
              </button>
            </div>
          )}

          <div className="games-cat-pills" role="tablist">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={category === cat.id ? 'active' : ''}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {activePool.length < 2 ? (
            <div className="empty-state-card">
              <Gamepad2 size={34} />
              <p>{t.vocabEmpty}</p>
            </div>
          ) : (
            <section className="games-hub-grid">
              {filteredCards.map((card) => {
                const Icon = card.icon
                return (
                  <button
                    key={card.id}
                    type="button"
                    className={`game-mode-card tone-${card.tone}`}
                    onClick={() => startGame(card.id)}
                  >
                    <div className="game-mode-top">
                      <span className="game-mode-icon">
                        <Icon size={22} />
                      </span>
                      <span className="game-mode-tag">{card.tag}</span>
                    </div>
                    <h3>{card.title}</h3>
                    <p>{card.desc}</p>
                    <span className="game-mode-cta">
                      {t.gamesPlayBtn}
                      {usingStarterFallback ? ` • ${t.gamesStarterPool}` : ''}
                    </span>
                  </button>
                )
              })}
            </section>
          )}
        </>
      ) : summary ? (
        <GameSummaryView
          summary={summary}
          t={t}
          onPlayAgain={() => startGame(summary.mode)}
          onBack={exitToHub}
        />
      ) : (
        <div className="game-stage-shell">
          <div className="game-stage-bar">
            <button type="button" className="game-back-btn" onClick={exitToHub}>
              <ArrowLeft size={17} /> {t.gamesBackHub}
            </button>
            <span className="game-pool-pill">
              {canUseLearned && poolSource === 'learned' ? t.gamesLearnedPool : t.gamesStarterPool}
            </span>
          </div>

          {activeGame === 'quiz' && (
            <ChoiceGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              mode="mixed"
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('quiz', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'reverse' && (
            <ChoiceGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              mode="uz-to-en"
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('reverse', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'listen' && (
            <ChoiceGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              mode="en-to-uz"
              listenOnly
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('listen', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'match' && (
            <MatchGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('match', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'hidden_memory' && (
            <HiddenMemoryGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('hidden_memory', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'scramble' && (
            <ScrambleGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('scramble', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'fill_blank' && (
            <FillBlankGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('fill_blank', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'typing' && (
            <TypingGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('typing', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'dictation' && (
            <TypingGame
              key={roundKey}
              pool={activePool}
              t={t}
              dictationOnly
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('dictation', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'blitz' && (
            <BlitzGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('blitz', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'odd_one' && (
            <OddOneGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('odd_one', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'hangman' && (
            <HangmanGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('hangman', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'flip_cards' && (
            <FlipCardsGame
              key={roundKey}
              pool={activePool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('flip_cards', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'marathon' && (
            <MarathonGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('marathon', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'mixed' && (
            <MixedChallengeGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('mixed', score, total, streak, practiced)
              }
            />
          )}
        </div>
      )}
    </div>
  )
}

function GameSummaryView({
  summary,
  t,
  onPlayAgain,
  onBack,
}: {
  summary: RoundSummary
  t: TranslationKeys
  onPlayAgain: () => void
  onBack: () => void
}) {
  const accuracy = summary.total > 0 ? Math.round((summary.score / summary.total) * 100) : 0
  const good = accuracy >= 60

  return (
    <section className="game-summary-card">
      <div className={`summary-trophy ${good ? 'good' : 'retry'}`}>
        {good ? <Trophy size={32} /> : <Sparkles size={32} />}
      </div>
      <h2>{t.gamesFinishTitle}</h2>
      <p className="summary-desc">{good ? t.gamesFinishGood : t.gamesFinishRetry}</p>

      {summary.coinAwarded && (
        <div className="summary-coin-pill">
          <Coins size={16} /> {t.gamesCoinEarned}
        </div>
      )}

      <div className="summary-metrics">
        <div>
          <b>{accuracy}%</b>
          <span>{t.gamesAccuracyLabel}</span>
        </div>
        <div>
          <b>
            {summary.score}/{summary.total}
          </b>
          <span>{t.gamesScoreLabel}</span>
        </div>
        <div>
          <b>{summary.bestStreak}</b>
          <span>{t.gamesStreakLabel}</span>
        </div>
      </div>

      <div className="summary-review-list">
        <h3>{t.gamesReviewTitle}</h3>
        {summary.practiced.map((item, idx) => (
          <div
            key={`${item.word}-${idx}`}
            className={`summary-word-row ${item.isCorrect ? 'ok' : 'bad'}`}
          >
            <span className="summary-status-dot">
              {item.isCorrect ? <Check size={14} /> : <X size={14} />}
            </span>
            <div className="summary-word-copy">
              <b>{item.word}</b>
              <small>{item.translation}</small>
            </div>
            <button
              type="button"
              className="speak-mini-btn"
              onClick={() => speakWord(item.word)}
              aria-label={t.gamesListenBtn}
            >
              <Volume2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="summary-actions">
        <button type="button" className="primary-button" onClick={onPlayAgain}>
          <RotateCcw size={17} /> {t.gamesPlayAgain}
        </button>
        <button type="button" className="secondary-full-btn" onClick={onBack}>
          {t.gamesOtherGames}
        </button>
      </div>
    </section>
  )
}
