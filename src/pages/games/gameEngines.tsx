import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  Eye,
  Flame,
  Heart,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Timer,
  Volume2,
  X,
} from 'lucide-react'
import type { TranslationKeys } from '../../i18n/translations'
import {
  buildBlitzRound,
  buildChoiceRound,
  buildFillBlankRound,
  buildOddOneRound,
  buildScrambleRound,
  normalizeLetters,
  shuffle,
  speakWord,
  type PracticedWord,
  type WordEntry,
} from './gameUtils'

export type GameFinishFn = (
  score: number,
  total: number,
  bestStreak: number,
  practiced: PracticedWord[],
) => void

/* 1, 2, 9: ChoiceGame (Translation Quiz, Reverse Quiz, Audio Pick) */
export function ChoiceGame({
  pool,
  fallbackPool,
  t,
  mode,
  listenOnly = false,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  mode: 'mixed' | 'en-to-uz' | 'uz-to-en'
  listenOnly?: boolean
  onFinish: GameFinishFn
}) {
  const questions = useMemo(
    () => buildChoiceRound(pool, fallbackPool, mode, 8),
    [pool, fallbackPool, mode],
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
    }, 800)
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

/* 3: MatchGame (Open Two-Column Pair Matching) */
export function MatchGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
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
          const score = Math.max(1, pairs.length - mistakes)
          const practiced: PracticedWord[] = pairs.map((item) => ({
            ...item,
            isCorrect: !missedWordsRef.current.has(item.word),
          }))
          window.setTimeout(() => {
            onFinish(Math.min(score, pairs.length), pairs.length, nextBest, practiced)
          }, 480)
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
                onClick={() => {
                  if (isMatched || wrongPair) return
                  if (selectedRight) {
                    setSelectedLeft(item.word)
                    evaluatePair(item.word, selectedRight)
                  } else {
                    setSelectedLeft((curr) => (curr === item.word ? null : item.word))
                  }
                }}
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
                onClick={() => {
                  if (isMatched || wrongPair) return
                  if (selectedLeft) {
                    setSelectedRight(item.word)
                    evaluatePair(selectedLeft, item.word)
                  } else {
                    setSelectedRight((curr) => (curr === item.word ? null : item.word))
                  }
                }}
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

/* 4: HiddenMemoryGame (Face-down Memory Cards) */
export function HiddenMemoryGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const pairs = useMemo(() => shuffle(pool).slice(0, Math.min(6, pool.length)), [pool])
  const cards = useMemo(() => {
    const raw = pairs.flatMap((entry) => [
      { id: `en-${entry.word}`, key: entry.word, text: entry.word, kind: 'en' as const, entry },
      {
        id: `uz-${entry.word}`,
        key: entry.word,
        text: entry.translation,
        kind: 'uz' as const,
        entry,
      },
    ])
    return shuffle(raw)
  }, [pairs])

  const [flippedIds, setFlippedIds] = useState<string[]>([])
  const [matchedKeys, setMatchedKeys] = useState<Set<string>>(() => new Set())
  const [moves, setMoves] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [locked, setLocked] = useState(false)
  const missedRef = useRef<Set<string>>(new Set())

  const handleCardTap = (cardId: string) => {
    if (locked || flippedIds.includes(cardId)) return
    const card = cards.find((c) => c.id === cardId)
    if (!card || matchedKeys.has(card.key)) return

    if (flippedIds.length === 0) {
      setFlippedIds([cardId])
      return
    }

    const firstCard = cards.find((c) => c.id === flippedIds[0])
    if (!firstCard) return
    const nextFlipped = [firstCard.id, cardId]
    setFlippedIds(nextFlipped)
    const nextMoves = moves + 1
    setMoves(nextMoves)

    if (firstCard.key === card.key) {
      const nextMatched = new Set(matchedKeys)
      nextMatched.add(card.key)
      const nextStreak = streak + 1
      const nextBest = Math.max(bestStreak, nextStreak)
      setMatchedKeys(nextMatched)
      setStreak(nextStreak)
      setBestStreak(nextBest)
      setFlippedIds([])
      speakWord(card.key)

      if (nextMatched.size >= pairs.length) {
        const practiced = pairs.map((entry) => ({
          ...entry,
          isCorrect: !missedRef.current.has(entry.word),
        }))
        const mistakes = Math.max(0, nextMoves - pairs.length)
        const score = Math.max(1, pairs.length - Math.floor(mistakes / 2))
        window.setTimeout(() => {
          onFinish(Math.min(pairs.length, score), pairs.length, nextBest, practiced)
        }, 550)
      }
    } else {
      missedRef.current.add(firstCard.key)
      missedRef.current.add(card.key)
      setStreak(0)
      setLocked(true)
      window.setTimeout(() => {
        setFlippedIds([])
        setLocked(false)
      }, 750)
    }
  }

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {matchedKeys.size} / {pairs.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak} • {t.gamesMovesLabel}: {moves}
        </span>
      </div>
      <div className="game-progress-bar">
        <i style={{ width: `${(matchedKeys.size / Math.max(1, pairs.length)) * 100}%` }} />
      </div>

      <div className="memory-grid">
        {cards.map((card) => {
          const isMatched = matchedKeys.has(card.key)
          const isOpen = isMatched || flippedIds.includes(card.id)
          return (
            <button
              key={card.id}
              type="button"
              className={`memory-tile ${isOpen ? 'open' : ''} ${isMatched ? 'matched' : ''} ${card.kind}`}
              onClick={() => handleCardTap(card.id)}
            >
              {isOpen ? (
                <>
                  <small>{card.kind === 'en' ? 'EN' : 'UZ'}</small>
                  <b>{card.text}</b>
                </>
              ) : (
                <HelpCircle size={22} />
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

/* 5: ScrambleGame (Letter Tiles Assembly) */
export function ScrambleGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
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
    }, 950)
  }, [
    assembled,
    bestStreak,
    current,
    index,
    onFinish,
    pickedIds.length,
    questions.length,
    resultState,
    score,
    streak,
    usedHint,
  ])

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
        <i
          style={{
            width: `${((index + (resultState !== 'idle' ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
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
              onClick={() => tile && setPickedIds((prev) => prev.filter((id) => id !== tile.id))}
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
          onClick={() => {
            const neededChar = current.cleanWord[pickedIds.length]
            const matchTile = current.letters.find(
              (l) => l.char === neededChar && !pickedIds.includes(l.id),
            )
            if (matchTile) {
              setUsedHint(true)
              setPickedIds((prev) => [...prev, matchTile.id])
            }
          }}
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

/* 6: FillBlankGame (Missing Letters) */
export function FillBlankGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const questions = useMemo(() => buildFillBlankRound(pool, 6), [pool])
  const [index, setIndex] = useState(0)
  const [filled, setFilled] = useState<string[]>([])
  const [resultState, setResultState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = questions[index]

  const pickLetter = useCallback(
    (char: string) => {
      if (!current || resultState !== 'idle') return
      if (filled.length >= current.hiddenIndices.length) return
      const nextFilled = [...filled, char]
      setFilled(nextFilled)

      if (nextFilled.length === current.hiddenIndices.length) {
        const expected = current.hiddenIndices.map((idx) => current.cleanWord[idx]).join('')
        const ok = nextFilled.join('') === expected
        setResultState(ok ? 'correct' : 'wrong')
        const nextScore = ok ? score + 1 : score
        const nextStreak = ok ? streak + 1 : 0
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
            setFilled([])
            setResultState('idle')
          }
        }, 900)
      }
    },
    [bestStreak, current, filled, index, onFinish, questions.length, resultState, score, streak],
  )

  if (!current) return null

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
        <i
          style={{
            width: `${((index + (resultState !== 'idle' ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
      </div>

      <div className="game-question-hero">
        <p className="game-prompt-label">{t.gamesPromptFillBlank}</p>
        <h2>{current.target.translation}</h2>
        <div className="game-word-helpers">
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
        {current.cleanWord.split('').map((ch, idx) => {
          const hiddenPos = current.hiddenIndices.indexOf(idx)
          if (hiddenPos === -1) {
            return (
              <span key={idx} className="scramble-slot fixed">
                {ch.toUpperCase()}
              </span>
            )
          }
          const userChar = filled[hiddenPos]
          return (
            <button
              key={idx}
              type="button"
              className={`scramble-slot ${userChar ? 'filled' : ''}`}
              disabled={!userChar || resultState !== 'idle'}
              onClick={() => setFilled((prev) => prev.filter((_, pIdx) => pIdx !== hiddenPos))}
            >
              {userChar ? userChar.toUpperCase() : ''}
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
        {current.choices.map((ch, cIdx) => (
          <button
            key={`${ch}-${cIdx}`}
            type="button"
            className="scramble-tile"
            disabled={resultState !== 'idle'}
            onClick={() => pickLetter(ch)}
          >
            {ch.toUpperCase()}
          </button>
        ))}
      </div>
    </section>
  )
}

/* 7 & 8: TypingGame (Type the Word & Audio Dictation) */
export function TypingGame({
  pool,
  t,
  dictationOnly = false,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  dictationOnly?: boolean
  onFinish: GameFinishFn
}) {
  const questions = useMemo(() => shuffle(pool).slice(0, Math.min(7, pool.length)), [pool])
  const [index, setIndex] = useState(0)
  const [inputValue, setInputValue] = useState('')
  const [resultState, setResultState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = questions[index]

  useEffect(() => {
    if (dictationOnly && current) {
      speakWord(current.word, 0.9)
    }
  }, [dictationOnly, current])

  if (!current) return null

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (resultState !== 'idle' || !inputValue.trim()) return
    const ok = normalizeLetters(inputValue) === normalizeLetters(current.word)
    setResultState(ok ? 'correct' : 'wrong')
    const nextScore = ok ? score + 1 : score
    const nextStreak = ok ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    practicedRef.current = [...practicedRef.current, { ...current, isCorrect: ok }]

    window.setTimeout(() => {
      if (index + 1 >= questions.length) {
        onFinish(nextScore, questions.length, nextBest, practicedRef.current)
      } else {
        setIndex((i) => i + 1)
        setInputValue('')
        setResultState('idle')
      }
    }, 950)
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
        <i
          style={{
            width: `${((index + (resultState !== 'idle' ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
      </div>

      {dictationOnly ? (
        <div className="game-listen-hero">
          <p className="game-prompt-label">{t.gamesPromptDictation}</p>
          <div className="listen-controls-row">
            <button
              type="button"
              className="listen-big-btn"
              onClick={() => speakWord(current.word, 0.92)}
            >
              <Volume2 size={24} />
              <span>{t.gamesListenBtn}</span>
            </button>
            <button
              type="button"
              className="listen-slow-btn"
              onClick={() => speakWord(current.word, 0.65)}
            >
              {t.gamesSlowBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="game-question-hero">
          <p className="game-prompt-label">{t.gamesPromptTypeWord}</p>
          <h2>{current.translation}</h2>
          <div className="game-word-helpers">
            <span className="word-pronunciation-pill">
              {current.partOfSpeech || 'word'} • {normalizeLetters(current.word).length} harf
            </span>
          </div>
        </div>
      )}

      <form className="typing-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className={`typing-input ${resultState}`}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t.gamesTypePlaceholder}
          disabled={resultState !== 'idle'}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
        />
        {resultState !== 'idle' && (
          <div className={`typing-reveal ${resultState}`}>
            <b>{current.word}</b>
            <span>{current.translation}</span>
          </div>
        )}
        <button
          type="submit"
          className="primary-button"
          disabled={resultState !== 'idle' || !inputValue.trim()}
        >
          {t.gamesCheckBtn}
        </button>
      </form>
    </section>
  )
}

/* 10: BlitzGame (10s True / False) */
export function BlitzGame({
  pool,
  fallbackPool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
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

/* 11: OddOneGame (Spot the 1 Wrong Translation Pair) */
export function OddOneGame({
  pool,
  fallbackPool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const questions = useMemo(() => buildOddOneRound(pool, fallbackPool, 6), [pool, fallbackPool])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = questions[index]
  if (!current) return null

  const handlePick = (idx: number) => {
    if (selected !== null) return
    setSelected(idx)
    const ok = idx === current.wrongIndex
    const nextScore = ok ? score + 1 : score
    const nextStreak = ok ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    const wrongEntry = current.pairs[current.wrongIndex].entry
    practicedRef.current = [...practicedRef.current, { ...wrongEntry, isCorrect: ok }]

    window.setTimeout(() => {
      if (index + 1 >= questions.length) {
        onFinish(nextScore, questions.length, nextBest, practicedRef.current)
      } else {
        setSelected(null)
        setIndex((i) => i + 1)
      }
    }, 900)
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
        <i
          style={{
            width: `${((index + (selected !== null ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
      </div>

      <div className="game-question-hero">
        <p className="game-prompt-label">{t.gamesPromptOddOne}</p>
      </div>

      <div className="odd-one-list">
        {current.pairs.map((pair, idx) => {
          let cls = ''
          if (selected !== null) {
            if (idx === current.wrongIndex) cls = 'correct'
            else if (idx === selected) cls = 'wrong'
          }
          return (
            <button
              key={`${pair.word}-${idx}`}
              type="button"
              className={`odd-one-row ${cls}`}
              onClick={() => handlePick(idx)}
            >
              <b>{pair.word}</b>
              <span>→</span>
              <em>{pair.translation}</em>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/* 12: HangmanGame (Word Rescue with 6 Lives) */
export function HangmanGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const words = useMemo(
    () => shuffle(pool).filter((w) => normalizeLetters(w.word).length >= 2).slice(0, 5),
    [pool],
  )
  const [index, setIndex] = useState(0)
  const [guessed, setGuessed] = useState<Set<string>>(() => new Set())
  const [wrongCount, setWrongCount] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [roundOutcome, setRoundOutcome] = useState<'playing' | 'won' | 'lost'>('playing')
  const practicedRef = useRef<PracticedWord[]>([])

  const maxLives = 6
  const current = words[index]
  const targetClean = current ? normalizeLetters(current.word) : ''

  const advance = useCallback(
    (nextScore: number, nextBest: number) => {
      window.setTimeout(() => {
        if (index + 1 >= words.length) {
          onFinish(nextScore, words.length, nextBest, practicedRef.current)
        } else {
          setIndex((i) => i + 1)
          setGuessed(new Set())
          setWrongCount(0)
          setRoundOutcome('playing')
        }
      }, 900)
    },
    [index, onFinish, words.length],
  )

  const guessLetter = useCallback(
    (letter: string) => {
      if (!current || roundOutcome !== 'playing' || guessed.has(letter)) return
      const nextGuessed = new Set(guessed)
      nextGuessed.add(letter)
      setGuessed(nextGuessed)

      if (targetClean.includes(letter)) {
        const allRevealed = targetClean.split('').every((ch) => nextGuessed.has(ch))
        if (allRevealed) {
          setRoundOutcome('won')
          const nextScore = score + 1
          const nextStreak = streak + 1
          const nextBest = Math.max(bestStreak, nextStreak)
          setScore(nextScore)
          setStreak(nextStreak)
          setBestStreak(nextBest)
          practicedRef.current = [...practicedRef.current, { ...current, isCorrect: true }]
          speakWord(current.word)
          advance(nextScore, nextBest)
        }
      } else {
        const nextWrong = wrongCount + 1
        setWrongCount(nextWrong)
        if (nextWrong >= maxLives) {
          setRoundOutcome('lost')
          setStreak(0)
          practicedRef.current = [...practicedRef.current, { ...current, isCorrect: false }]
          advance(score, bestStreak)
        }
      }
    },
    [advance, bestStreak, current, guessed, roundOutcome, score, streak, targetClean, wrongCount],
  )

  if (!current) return null

  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {index + 1} / {words.length}
        </span>
        <span className="hangman-lives" aria-label={t.gamesLivesLabel}>
          {Array.from({ length: maxLives }, (_, i) => (
            <Heart
              key={i}
              size={15}
              className={i < maxLives - wrongCount ? 'alive' : 'dead'}
              fill={i < maxLives - wrongCount ? 'currentColor' : 'none'}
            />
          ))}
        </span>
      </div>

      <div className="game-question-hero">
        <p className="game-prompt-label">{t.gamesPromptHangman}</p>
        <h2>{current.translation}</h2>
      </div>

      <div className={`scramble-slots ${roundOutcome === 'won' ? 'correct' : roundOutcome === 'lost' ? 'wrong' : ''}`}>
        {targetClean.split('').map((ch, idx) => {
          const visible = roundOutcome === 'lost' || guessed.has(ch)
          return (
            <span key={idx} className={`scramble-slot ${visible ? 'filled' : ''}`}>
              {visible ? ch.toUpperCase() : ''}
            </span>
          )
        })}
      </div>

      <div className="hangman-keyboard">
        {alphabet.map((letter) => {
          const isPicked = guessed.has(letter)
          const isHit = isPicked && targetClean.includes(letter)
          const isMiss = isPicked && !targetClean.includes(letter)
          return (
            <button
              key={letter}
              type="button"
              disabled={isPicked || roundOutcome !== 'playing'}
              className={`kb-key ${isHit ? 'hit' : ''} ${isMiss ? 'miss' : ''}`}
              onClick={() => guessLetter(letter)}
            >
              {letter.toUpperCase()}
            </button>
          )
        })}
      </div>
    </section>
  )
}

/* 13: FlipCardsGame (Self-check Flashcards) */
export function FlipCardsGame({
  pool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const cards = useMemo(() => shuffle(pool).slice(0, Math.min(8, pool.length)), [pool])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = cards[index]
  if (!current) return null

  const markCard = (knew: boolean) => {
    const nextScore = knew ? score + 1 : score
    const nextStreak = knew ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    practicedRef.current = [...practicedRef.current, { ...current, isCorrect: knew }]

    if (index + 1 >= cards.length) {
      onFinish(nextScore, cards.length, nextBest, practicedRef.current)
    } else {
      setFlipped(false)
      setIndex((i) => i + 1)
    }
  }

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {index + 1} / {cards.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak}
        </span>
      </div>
      <div className="game-progress-bar">
        <i style={{ width: `${(index / cards.length) * 100}%` }} />
      </div>

      <p className="game-prompt-label" style={{ textAlign: 'center' }}>
        {t.gamesPromptFlip}
      </p>

      <div
        className={`flashcard-box ${flipped ? 'flipped' : ''}`}
        onClick={() => {
          setFlipped((f) => !f)
          if (!flipped) speakWord(current.word)
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === ' ' && setFlipped((f) => !f)}
      >
        <span className="game-dir-badge">{flipped ? 'UZ' : 'EN'}</span>
        <h2>{flipped ? current.translation : current.word}</h2>
        {!flipped && current.pronunciation ? (
          <span className="word-pronunciation-pill">[{current.pronunciation}]</span>
        ) : null}
        {flipped && <small className="flashcard-word-echo">{current.word}</small>}
      </div>

      {!flipped ? (
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setFlipped(true)
            speakWord(current.word)
          }}
        >
          <Eye size={18} /> {t.gamesFlipRevealBtn}
        </button>
      ) : (
        <div className="blitz-actions">
          <button type="button" className="blitz-btn no" onClick={() => markCard(false)}>
            <RotateCcw size={18} /> {t.gamesStudyAgainBtn}
          </button>
          <button type="button" className="blitz-btn yes" onClick={() => markCard(true)}>
            <Check size={18} /> {t.gamesKnewItBtn}
          </button>
        </div>
      )}
    </section>
  )
}

/* 14: MarathonGame (45-second Time Attack) */
export function MarathonGame({
  pool,
  fallbackPool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const questions = useMemo(
    () => buildChoiceRound(pool, fallbackPool, 'mixed', 30),
    [pool, fallbackPool],
  )
  const [index, setIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(45)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [answeredCount, setAnsweredCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])
  const finishedRef = useRef(false)

  const triggerFinish = useCallback(
    (finalScore: number, finalTotal: number, finalBest: number) => {
      if (finishedRef.current) return
      finishedRef.current = true
      onFinish(finalScore, Math.max(1, finalTotal), finalBest, practicedRef.current)
    },
    [onFinish],
  )

  useEffect(() => {
    if (finishedRef.current) return
    const timer = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0)
        triggerFinish(score, answeredCount, bestStreak)
      } else {
        setTimeLeft((sec) => sec - 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [answeredCount, bestStreak, score, timeLeft, triggerFinish])

  const current = questions[index % questions.length]
  if (!current) return null

  const handleSelect = (optIdx: number) => {
    if (selected !== null || finishedRef.current) return
    setSelected(optIdx)
    const ok = optIdx === current.correctIndex
    const nextScore = ok ? score + 1 : score
    const nextAnswered = answeredCount + 1
    const nextStreak = ok ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setAnsweredCount(nextAnswered)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    practicedRef.current = [...practicedRef.current, { ...current.target, isCorrect: ok }]

    window.setTimeout(() => {
      if (finishedRef.current) return
      setSelected(null)
      setIndex((i) => i + 1)
    }, 320)
  }

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span className="marathon-timer-pill">
          <Timer size={15} /> {timeLeft}s
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak} • {score}/{answeredCount}
        </span>
      </div>
      <div className="game-progress-bar blitz-timer">
        <i style={{ width: `${(timeLeft / 45) * 100}%` }} />
      </div>

      <div className="game-question-hero">
        <p className="game-prompt-label">{t.gamesPromptMarathon}</p>
        <h2>{current.direction === 'en-to-uz' ? current.target.word : current.target.translation}</h2>
      </div>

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

/* 15: MixedChallengeGame (Rotates Quiz + Blitz + Audio + Odd-One in 1 Round) */
export function MixedChallengeGame({
  pool,
  fallbackPool,
  t,
  onFinish,
}: {
  pool: WordEntry[]
  fallbackPool: WordEntry[]
  t: TranslationKeys
  onFinish: GameFinishFn
}) {
  const choiceItems = useMemo(
    () => buildChoiceRound(pool, fallbackPool, 'mixed', 3),
    [pool, fallbackPool],
  )
  const audioItems = useMemo(
    () => buildChoiceRound(pool, fallbackPool, 'en-to-uz', 2),
    [pool, fallbackPool],
  )
  const blitzItems = useMemo(
    () => buildBlitzRound(pool, fallbackPool, 3),
    [pool, fallbackPool],
  )

  type MixStep =
    | { kind: 'choice'; q: (typeof choiceItems)[number]; audio: boolean }
    | { kind: 'blitz'; q: (typeof blitzItems)[number] }

  const steps = useMemo<MixStep[]>(() => {
    const out: MixStep[] = []
    const maxLen = Math.max(choiceItems.length, blitzItems.length, audioItems.length)
    for (let i = 0; i < maxLen; i += 1) {
      if (choiceItems[i]) out.push({ kind: 'choice', q: choiceItems[i], audio: false })
      if (blitzItems[i]) out.push({ kind: 'blitz', q: blitzItems[i] })
      if (audioItems[i]) out.push({ kind: 'choice', q: audioItems[i], audio: true })
    }
    return out.slice(0, 8)
  }, [audioItems, blitzItems, choiceItems])

  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [blitzFeedback, setBlitzFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const practicedRef = useRef<PracticedWord[]>([])

  const current = steps[index]

  useEffect(() => {
    if (current?.kind === 'choice' && current.audio) {
      speakWord(current.q.target.word, 0.92)
    }
  }, [current])

  if (!current) return null

  const advanceStep = (entry: WordEntry, ok: boolean) => {
    const nextScore = ok ? score + 1 : score
    const nextStreak = ok ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    setScore(nextScore)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    practicedRef.current = [...practicedRef.current, { ...entry, isCorrect: ok }]

    window.setTimeout(() => {
      if (index + 1 >= steps.length) {
        onFinish(nextScore, steps.length, nextBest, practicedRef.current)
      } else {
        setSelected(null)
        setBlitzFeedback('idle')
        setIndex((i) => i + 1)
      }
    }, 750)
  }

  return (
    <section className="game-board-card">
      <div className="game-hud">
        <span>
          {index + 1} / {steps.length}
        </span>
        <span className="game-streak-pill">
          <Flame size={14} /> {streak}
        </span>
      </div>
      <div className="game-progress-bar">
        <i style={{ width: `${(index / steps.length) * 100}%` }} />
      </div>

      {current.kind === 'choice' ? (
        <>
          {current.audio ? (
            <div className="game-listen-hero">
              <p className="game-prompt-label">{t.gamesPromptListenPick}</p>
              <div className="listen-controls-row">
                <button
                  type="button"
                  className="listen-big-btn"
                  onClick={() => speakWord(current.q.target.word)}
                >
                  <Volume2 size={22} /> {t.gamesListenBtn}
                </button>
              </div>
            </div>
          ) : (
            <div className="game-question-hero">
              <span className="game-dir-badge">
                {current.q.direction === 'en-to-uz' ? 'EN → UZ' : 'UZ → EN'}
              </span>
              <p className="game-prompt-label">
                {current.q.direction === 'en-to-uz'
                  ? t.gamesPromptPickTranslation
                  : t.gamesPromptPickWord}
              </p>
              <h2>
                {current.q.direction === 'en-to-uz'
                  ? current.q.target.word
                  : current.q.target.translation}
              </h2>
            </div>
          )}

          <div className="answers">
            {current.q.options.map((opt, optIdx) => {
              let cls = ''
              if (selected !== null) {
                if (optIdx === current.q.correctIndex) cls = 'correct'
                else if (optIdx === selected) cls = 'wrong'
              }
              return (
                <button
                  key={`${opt}-${optIdx}`}
                  type="button"
                  className={cls}
                  onClick={() => {
                    if (selected !== null) return
                    setSelected(optIdx)
                    advanceStep(current.q.target, optIdx === current.q.correctIndex)
                  }}
                >
                  <span>{String.fromCharCode(65 + optIdx)}</span>
                  <b>{opt}</b>
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <>
          <div className={`blitz-card ${blitzFeedback}`}>
            <p className="game-prompt-label">{t.gamesPromptIsCorrect}</p>
            <h2>{current.q.target.word}</h2>
            <div className="blitz-equals">=</div>
            <h3>{current.q.shownTranslation}</h3>
          </div>
          <div className="blitz-actions">
            <button
              type="button"
              className="blitz-btn no"
              disabled={blitzFeedback !== 'idle'}
              onClick={() => {
                const ok = !current.q.isMatch
                setBlitzFeedback(ok ? 'correct' : 'wrong')
                advanceStep(current.q.target, ok)
              }}
            >
              <X size={20} /> {t.gamesFalseBtn}
            </button>
            <button
              type="button"
              className="blitz-btn yes"
              disabled={blitzFeedback !== 'idle'}
              onClick={() => {
                const ok = current.q.isMatch
                setBlitzFeedback(ok ? 'correct' : 'wrong')
                advanceStep(current.q.target, ok)
              }}
            >
              <Check size={20} /> {t.gamesTrueBtn}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
