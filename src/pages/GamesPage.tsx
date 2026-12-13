import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Coins,
  Flame,
  Gamepad2,
  Grid2x2,
  Headphones,
  HelpCircle,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import { awardGameReward } from '../services/progressService'
import type { Episode, GoogleProfile, UserProgress } from '../types/models'

export type GameModeId = 'quiz' | 'match' | 'scramble' | 'blitz' | 'listen'

type WordEntry = {
  word: string
  translation: string
  pronunciation?: string
  partOfSpeech?: string
}

type PracticedWord = WordEntry & { isCorrect: boolean }

type ChoiceQuestion = {
  target: WordEntry
  direction: 'en-to-uz' | 'uz-to-en'
  options: string[]
  correctIndex: number
}

type BlitzQuestion = {
  target: WordEntry
  shownTranslation: string
  isMatch: boolean
}

type ScrambleQuestion = {
  target: WordEntry
  cleanWord: string
  letters: Array<{ id: number; char: string }>
}

type RoundSummary = {
  mode: GameModeId
  score: number
  total: number
  bestStreak: number
  practiced: PracticedWord[]
  coinAwarded: boolean
}

type SavedStats = {
  bestStreak: number
  roundsDone: number
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function speakWord(word: string, rate = 0.95) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(word)
    utt.lang = 'en-US'
    utt.rate = rate
    window.speechSynthesis.speak(utt)
  } catch {
    // Speech synthesis optional
  }
}

function normalizeLetters(word: string): string {
  return word.replace(/[^a-zA-Z]/g, '').toLowerCase()
}

function deduplicateWords(items: WordEntry[]): WordEntry[] {
  const map = new Map<string, WordEntry>()
  for (const item of items) {
    const clean = item.word.trim()
    const trans = item.translation.trim()
    if (!clean || !trans) continue
    const key = clean.toLowerCase()
    if (!map.has(key)) {
      map.set(key, {
        word: clean,
        translation: trans,
        pronunciation: item.pronunciation?.trim(),
        partOfSpeech: item.partOfSpeech?.trim(),
      })
    }
  }
  return Array.from(map.values())
}

function buildChoiceRound(
  pool: WordEntry[],
  fallbackPool: WordEntry[],
  forceEnToUz = false,
  count = 8,
): ChoiceQuestion[] {
  const allDistractors = deduplicateWords([...pool, ...fallbackPool])
  const picked = shuffle(pool)
  const total = Math.min(count, Math.max(pool.length, Math.min(count, pool.length * 2)))
  const questions: ChoiceQuestion[] = []

  for (let i = 0; i < total; i += 1) {
    const target = picked[i % picked.length]
    const direction: 'en-to-uz' | 'uz-to-en' = forceEnToUz
      ? 'en-to-uz'
      : i % 2 === 0
        ? 'en-to-uz'
        : 'uz-to-en'

    const correctText = direction === 'en-to-uz' ? target.translation : target.word
    const wrongCandidates = shuffle(
      allDistractors.filter((item) => {
        const val = direction === 'en-to-uz' ? item.translation : item.word
        return val.toLowerCase() !== correctText.toLowerCase()
      }),
    )

    const wrongTexts: string[] = []
    for (const cand of wrongCandidates) {
      const val = direction === 'en-to-uz' ? cand.translation : cand.word
      if (!wrongTexts.some((w) => w.toLowerCase() === val.toLowerCase())) {
        wrongTexts.push(val)
      }
      if (wrongTexts.length >= 3) break
    }

    const options = shuffle([correctText, ...wrongTexts])
    questions.push({
      target,
      direction,
      options,
      correctIndex: options.indexOf(correctText),
    })
  }
  return questions
}

function buildBlitzRound(pool: WordEntry[], fallbackPool: WordEntry[], count = 10): BlitzQuestion[] {
  const allWords = deduplicateWords([...pool, ...fallbackPool])
  const picked = shuffle(pool)
  const total = Math.min(count, Math.max(pool.length, Math.min(count, pool.length * 2)))
  const questions: BlitzQuestion[] = []

  for (let i = 0; i < total; i += 1) {
    const target = picked[i % picked.length]
    const others = allWords.filter(
      (item) => item.translation.toLowerCase() !== target.translation.toLowerCase(),
    )
    const shouldMatch = others.length === 0 ? true : Math.random() >= 0.45
    const wrongItem = others.length > 0 ? others[Math.floor(Math.random() * others.length)] : target
    questions.push({
      target,
      shownTranslation: shouldMatch ? target.translation : wrongItem.translation,
      isMatch: shouldMatch,
    })
  }
  return questions
}

function buildScrambleRound(pool: WordEntry[], count = 6): ScrambleQuestion[] {
  const valid = shuffle(pool).filter((item) => normalizeLetters(item.word).length >= 2)
  const picked = valid.slice(0, Math.min(count, valid.length))
  return picked.map((target) => {
    const cleanWord = normalizeLetters(target.word)
    let chars = cleanWord.split('').map((char, idx) => ({ id: idx, char }))
    if (cleanWord.length > 2) {
      let shuffled = shuffle(chars)
      if (shuffled.map((c) => c.char).join('') === cleanWord) {
        shuffled = [...chars.slice(1), chars[0]]
      }
      chars = shuffled
    }
    return { target, cleanWord, letters: chars }
  })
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
    async (mode: GameModeId, score: number, total: number, bestStreak: number, practiced: PracticedWord[]) => {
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
    tag: string
    tone: string
    icon: typeof HelpCircle
  }> = [
    {
      id: 'quiz',
      title: t.gamesQuizTitle,
      desc: t.gamesQuizDesc,
      tag: t.gamesQuizTag,
      tone: 'coral',
      icon: HelpCircle,
    },
    {
      id: 'match',
      title: t.gamesMatchTitle,
      desc: t.gamesMatchDesc,
      tag: t.gamesMatchTag,
      tone: 'green',
      icon: Grid2x2,
    },
    {
      id: 'scramble',
      title: t.gamesScrambleTitle,
      desc: t.gamesScrambleDesc,
      tag: t.gamesScrambleTag,
      tone: 'indigo',
      icon: Puzzle,
    },
    {
      id: 'blitz',
      title: t.gamesBlitzTitle,
      desc: t.gamesBlitzDesc,
      tag: t.gamesBlitzTag,
      tone: 'amber',
      icon: Zap,
    },
    {
      id: 'listen',
      title: t.gamesListenTitle,
      desc: t.gamesListenDesc,
      tag: t.gamesListenTag,
      tone: 'teal',
      icon: Headphones,
    },
  ]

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
          <div className="page-heading">
            <div>
              <span className="eyebrow">{t.gamesTag}</span>
              <h1>{t.gamesTitle}</h1>
              <p className="games-subtitle">{t.gamesSubtitle}</p>
            </div>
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

          {activePool.length < 2 ? (
            <div className="empty-state-card">
              <Gamepad2 size={34} />
              <p>{t.vocabEmpty}</p>
            </div>
          ) : (
            <section className="games-hub-grid">
              {gameCards.map((card) => {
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
            <QuizGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
              listenOnly={false}
              onFinish={(score, total, streak, practiced) =>
                void recordFinishedRound('quiz', score, total, streak, practiced)
              }
            />
          )}

          {activeGame === 'listen' && (
            <QuizGame
              key={roundKey}
              pool={activePool}
              fallbackPool={mergedPool}
              t={t}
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
        </div>
      )}
    </div>
  )
}

function QuizGame({
  pool,
  fallbackPool,
  t,
  listenOnly,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  listenOnly: boolean
  onFinish: (score: number, total: number, bestStreak: number, practiced: PracticedWord[]) => void
}) {
  const questions = useMemo(
    () => buildChoiceRound(pool, fallbackPool, listenOnly, 8),
    [pool, fallbackPool, listenOnly],
  )
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = questions[index]

  useEffect(() => {
    if (listenOnly && current) {
      speakWord(current.target.word, 0.92)
    }
  }, [listenOnly, current])

  if (!current) return null

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return
    setSelected(optIdx)
    const ok = optIdx === current.correctIndex
    const nextScore = ok ? score + 1 : score
    const nextStreak = ok ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    practicedRef.current = [...practicedRef.current, { ...current.target, isCorrect: ok }]

    window.setTimeout(() => {
      if (index + 1 >= questions.length) {
        onFinish(nextScore, questions.length, nextBest, practicedRef.current)
      } else {
        setSelected(null)
        setIndex((i) => i + 1)
      }
    }, 850)
  }

  const pct = ((index + (selected !== null ? 1 : 0)) / questions.length) * 100

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {index + 1} / {questions.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak}
        </span>
      </div>
      <div className="game-progress-bar">
        <i style={{ width: `${pct}%` }} />
      </div>

      {listenOnly ? (
        <div className="game-listen-hero">
          <p className="game-prompt-label">{t.gamesPromptListenPick}</p>
          <div className="listen-controls-row">
            <button
              type="button"
              className="listen-big-btn"
              onClick={() => speakWord(current.target.word, 0.95)}
            >
              <Volume2 size={24} />
              <span>{t.gamesListenBtn}</span>
            </button>
            <button
              type="button"
              className="listen-slow-btn"
              onClick={() => speakWord(current.target.word, 0.65)}
            >
              {t.gamesSlowBtn}
            </button>
          </div>
          {selected !== null && (
            <div className="listen-reveal-pill">
              <b>{current.target.word}</b>
              {current.target.pronunciation ? <span>[{current.target.pronunciation}]</span> : null}
            </div>
          )}
        </div>
      ) : (
        <div className="game-question-hero">
          <span className="game-dir-badge">
            {current.direction === 'en-to-uz' ? 'EN → UZ' : 'UZ → EN'}
          </span>
          <p className="game-prompt-label">
            {current.direction === 'en-to-uz' ? t.gamesPromptPickTranslation : t.gamesPromptPickWord}
          </p>
          <h2>{current.direction === 'en-to-uz' ? current.target.word : current.target.translation}</h2>
          {current.direction === 'en-to-uz' && (
            <div className="game-word-helpers">
              {current.target.pronunciation ? (
                <span className="word-pronunciation-pill">[{current.target.pronunciation}]</span>
              ) : null}
              <button
                type="button"
                className="speak-mini-btn"
                onClick={() => speakWord(current.target.word)}
                aria-label={t.gamesListenBtn}
              >
                <Volume2 size={15} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="answers">
        {current.options.map((opt, optIdx) => {
          let cls = ''
          if (selected !== null) {
            if (optIdx === current.correctIndex) cls = 'correct'
            else if (optIdx === selected) cls = 'wrong'
          }
          return (
            <button
              key={`${opt}-${optIdx}`}
              type="button"
              className={cls}
              onClick={() => handleSelect(optIdx)}
            >
              <span>{String.fromCharCode(65 + optIdx)}</span>
              <b>{opt}</b>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function MatchGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: (score: number, total: number, bestStreak: number, practiced: PracticedWord[]) => void
}) {
  const pairs = useMemo(() => shuffle(pool).slice(0, Math.min(6, pool.length)), [pool])
  const leftCards = useMemo(() => shuffle(pairs), [pairs])
  const rightCards = useMemo(() => shuffle(pairs), [pairs])

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [selectedRight, setSelectedRight] = useState<string | null>(null)
  const [matchedKeys, setMatchedKeys] = useState<Set<string>>(() => new Set())
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const missedWordsRef = useRef<Set<string>>(new Set())

  const evaluatePair = useCallback(
    (leftWord: string, rightWord: string) => {
      if (leftWord === rightWord) {
        const nextMatched = new Set(matchedKeys)
        nextMatched.add(leftWord)
        const nextStreak = streak + 1
        const nextBest = Math.max(bestStreak, nextStreak)
        setMatchedKeys(nextMatched)
        setStreak(nextStreak)
        setBestStreak(nextBest)
        setSelectedLeft(null)
        setSelectedRight(null)
        speakWord(leftWord)

        if (nextMatched.size >= pairs.length) {
          const totalAttempts = pairs.length + mistakes
          const score = Math.max(1, pairs.length - mistakes)
          const practiced: PracticedWord[] = pairs.map((item) => ({
            ...item,
            isCorrect: !missedWordsRef.current.has(item.word),
          }))
          window.setTimeout(() => {
            onFinish(Math.min(score, totalAttempts), pairs.length, nextBest, practiced)
          }, 500)
        }
      } else {
        missedWordsRef.current.add(leftWord)
        setMistakes((m) => m + 1)
        setStreak(0)
        setWrongPair({ left: leftWord, right: rightWord })
        window.setTimeout(() => {
          setWrongPair(null)
          setSelectedLeft(null)
          setSelectedRight(null)
        }, 550)
      }
    },
    [bestStreak, matchedKeys, mistakes, onFinish, pairs, streak],
  )

  const handleLeftClick = (word: string) => {
    if (matchedKeys.has(word) || wrongPair) return
    if (selectedRight) {
      setSelectedLeft(word)
      evaluatePair(word, selectedRight)
    } else {
      setSelectedLeft((curr) => (curr === word ? null : word))
    }
  }

  const handleRightClick = (word: string) => {
    if (matchedKeys.has(word) || wrongPair) return
    if (selectedLeft) {
      setSelectedRight(word)
      evaluatePair(selectedLeft, word)
    } else {
      setSelectedRight((curr) => (curr === word ? null : word))
    }
  }

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {matchedKeys.size} / {pairs.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak} • {t.gamesMovesLabel}: {matchedKeys.size + mistakes}
        </span>
      </div>
      <div className="game-progress-bar">
        <i style={{ width: `${(matchedKeys.size / Math.max(1, pairs.length)) * 100}%` }} />
      </div>

      <div className="match-columns">
        <div className="match-col">
          {leftCards.map((item) => {
            const isMatched = matchedKeys.has(item.word)
            const isSelected = selectedLeft === item.word
            const isWrong = wrongPair?.left === item.word
            return (
              <button
                key={`L-${item.word}`}
                type="button"
                disabled={isMatched}
                className={`match-card ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}`}
                onClick={() => handleLeftClick(item.word)}
              >
                <b>{item.word}</b>
                {isMatched && <Check size={15} />}
              </button>
            )
          })}
        </div>
        <div className="match-col">
          {rightCards.map((item) => {
            const isMatched = matchedKeys.has(item.word)
            const isSelected = selectedRight === item.word
            const isWrong = wrongPair?.right === item.word
            return (
              <button
                key={`R-${item.word}`}
                type="button"
                disabled={isMatched}
                className={`match-card ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}`}
                onClick={() => handleRightClick(item.word)}
              >
                <span>{item.translation}</span>
                {isMatched && <Check size={15} />}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ScrambleGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: (score: number, total: number, bestStreak: number, practiced: PracticedWord[]) => void
}) {
  const questions = useMemo(() => buildScrambleRound(pool, 6), [pool])
  const [index, setIndex] = useState(0)
  const [pickedIds, setPickedIds] = useState<number[]>([])
  const [resultState, setResultState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [usedHint, setUsedHint] = useState(false)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = questions[index]

  const assembled = useMemo(() => {
    if (!current) return ''
    return pickedIds
      .map((id) => current.letters.find((l) => l.id === id)?.char || '')
      .join('')
  }, [current, pickedIds])

  const submitAnswer = useCallback(() => {
    if (!current || resultState !== 'idle' || pickedIds.length !== current.cleanWord.length) return
    const ok = assembled === current.cleanWord
    setResultState(ok ? 'correct' : 'wrong')
    const countAsWin = ok && !usedHint
    const nextScore = ok ? score + 1 : score
    const nextStreak = countAsWin ? streak + 1 : ok ? streak : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    practicedRef.current = [...practicedRef.current, { ...current.target, isCorrect: ok }]
    if (ok) speakWord(current.target.word)

    window.setTimeout(() => {
      if (index + 1 >= questions.length) {
        onFinish(nextScore, questions.length, nextBest, practicedRef.current)
      } else {
        setIndex((i) => i + 1)
        setPickedIds([])
        setResultState('idle')
        setUsedHint(false)
      }
    }, 1000)
  }, [assembled, bestStreak, current, index, onFinish, pickedIds.length, questions.length, resultState, score, streak, usedHint])

  // Keyboard support for desktop typing
  useEffect(() => {
    if (!current || resultState !== 'idle') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        e.preventDefault()
        setPickedIds((prev) => prev.slice(0, -1))
        return
      }
      if (e.key === 'Enter' && pickedIds.length === current.cleanWord.length) {
        e.preventDefault()
        submitAnswer()
        return
      }
      const ch = e.key.toLowerCase()
      if (/^[a-z]$/.test(ch) && pickedIds.length < current.cleanWord.length) {
        const available = current.letters.find((l) => l.char === ch && !pickedIds.includes(l.id))
        if (available) {
          setPickedIds((prev) => [...prev, available.id])
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [current, pickedIds, resultState, submitAnswer])

  if (!current) return null

  const handleHint = () => {
    if (resultState !== 'idle' || pickedIds.length >= current.cleanWord.length) return
    const nextPos = pickedIds.length
    const neededChar = current.cleanWord[nextPos]
    const matchTile = current.letters.find((l) => l.char === neededChar && !pickedIds.includes(l.id))
    if (matchTile) {
      setUsedHint(true)
      setPickedIds((prev) => [...prev, matchTile.id])
    }
  }

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {index + 1} / {questions.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak}
        </span>
      </div>
      <div className="game-progress-bar">
        <i style={{ width: `${((index + (resultState !== 'idle' ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <div className="game-question-hero">
        <p className="game-prompt-label">{t.gamesPromptBuildWord}</p>
        <h2>{current.target.translation}</h2>
        <div className="game-word-helpers">
          <span className="word-pronunciation-pill">{current.target.partOfSpeech || 'word'}</span>
          <button
            type="button"
            className="speak-mini-btn"
            onClick={() => speakWord(current.target.word)}
            aria-label={t.gamesListenBtn}
          >
            <Volume2 size={15} />
          </button>
        </div>
      </div>

      <div className={`scramble-slots ${resultState}`}>
        {current.cleanWord.split('').map((_, slotIdx) => {
          const tileId = pickedIds[slotIdx]
          const tile = current.letters.find((l) => l.id === tileId)
          return (
            <button
              key={slotIdx}
              type="button"
              className={`scramble-slot ${tile ? 'filled' : ''}`}
              disabled={!tile || resultState !== 'idle'}
              onClick={() =>
                tile && setPickedIds((prev) => prev.filter((id) => id !== tile.id))
              }
            >
              {tile ? tile.char.toUpperCase() : ''}
            </button>
          )
        })}
      </div>

      {resultState === 'wrong' && (
        <div className="scramble-answer-reveal">
          <b>{current.target.word}</b>
        </div>
      )}

      <div className="scramble-bank">
        {current.letters.map((tile) => {
          const isUsed = pickedIds.includes(tile.id)
          return (
            <button
              key={tile.id}
              type="button"
              disabled={isUsed || resultState !== 'idle'}
              className={`scramble-tile ${isUsed ? 'used' : ''}`}
              onClick={() => setPickedIds((prev) => [...prev, tile.id])}
            >
              {tile.char.toUpperCase()}
            </button>
          )
        })}
      </div>

      <div className="scramble-actions">
        <button
          type="button"
          className="scramble-util-btn"
          disabled={resultState !== 'idle' || pickedIds.length === 0}
          onClick={() => setPickedIds([])}
        >
          <RotateCcw size={15} /> {t.gamesClearBtn}
        </button>
        <button
          type="button"
          className="scramble-util-btn"
          disabled={resultState !== 'idle' || pickedIds.length >= current.cleanWord.length}
          onClick={handleHint}
        >
          <Lightbulb size={15} /> {t.gamesHintBtn}
        </button>
        <button
          type="button"
          className="primary-button"
          disabled={resultState !== 'idle' || pickedIds.length !== current.cleanWord.length}
          onClick={submitAnswer}
        >
          {t.gamesCheckBtn}
        </button>
      </div>
    </section>
  )
}

function BlitzGame({
  pool,
  fallbackPool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  onFinish: (score: number, total: number, bestStreak: number, practiced: PracticedWord[]) => void
}) {
  const questions = useMemo(() => buildBlitzRound(pool, fallbackPool, 10), [pool, fallbackPool])
  const [index, setIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(10)
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = questions[index]

  const resolveAnswer = useCallback(
    (userSaysMatch: boolean | null) => {
      if (!current || feedback !== 'idle') return
      const ok = userSaysMatch !== null && userSaysMatch === current.isMatch
      setFeedback(ok ? 'correct' : 'wrong')
      const nextScore = ok ? score + 1 : score
      const nextStreak = ok ? streak + 1 : 0
      const nextBest = Math.max(bestStreak, nextStreak)
      setScore(nextScore)
      setStreak(nextStreak)
      setBestStreak(nextBest)
      practicedRef.current = [...practicedRef.current, { ...current.target, isCorrect: ok }]

      window.setTimeout(() => {
        if (index + 1 >= questions.length) {
          onFinish(nextScore, questions.length, nextBest, practicedRef.current)
        } else {
          setFeedback('idle')
          setTimeLeft(10)
          setIndex((i) => i + 1)
        }
      }, 650)
    },
    [bestStreak, current, feedback, index, onFinish, questions.length, score, streak],
  )

  useEffect(() => {
    if (!current || feedback !== 'idle') return
    const timer = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0)
        resolveAnswer(null)
      } else {
        setTimeLeft((sec) => sec - 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [current, feedback, resolveAnswer, timeLeft])

  if (!current) return null

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {index + 1} / {questions.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak} • {timeLeft}s
        </span>
      </div>
      <div className="game-progress-bar blitz-timer">
        <i style={{ width: `${(timeLeft / 10) * 100}%` }} />
      </div>

      <div className={`blitz-card ${feedback}`}>
        <p className="game-prompt-label">{t.gamesPromptIsCorrect}</p>
        <h2>{current.target.word}</h2>
        <div className="blitz-equals">=</div>
        <h3>{current.shownTranslation}</h3>
        {feedback === 'wrong' && !current.isMatch && (
          <small className="blitz-correction">✓ {current.target.translation}</small>
        )}
      </div>

      <div className="blitz-actions">
        <button
          type="button"
          className="blitz-btn no"
          disabled={feedback !== 'idle'}
          onClick={() => resolveAnswer(false)}
        >
          <X size={20} /> {t.gamesFalseBtn}
        </button>
        <button
          type="button"
          className="blitz-btn yes"
          disabled={feedback !== 'idle'}
          onClick={() => resolveAnswer(true)}
        >
          <Check size={20} /> {t.gamesTrueBtn}
        </button>
      </div>
    </section>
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
          <div key={`${item.word}-${idx}`} className={`summary-word-row ${item.isCorrect ? 'ok' : 'bad'}`}>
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
