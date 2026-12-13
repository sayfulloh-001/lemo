export type GameModeId =
  | 'quiz'
  | 'reverse'
  | 'match'
  | 'hidden_memory'
  | 'scramble'
  | 'fill_blank'
  | 'typing'
  | 'dictation'
  | 'listen'
  | 'blitz'
  | 'odd_one'
  | 'hangman'
  | 'flip_cards'
  | 'marathon'
  | 'mixed'

export type GameCategory = 'all' | 'translation' | 'memory' | 'writing' | 'speed' | 'listening'

export type WordEntry = {
  word: string
  translation: string
  pronunciation?: string
  partOfSpeech?: string
}

export type PracticedWord = WordEntry & { isCorrect: boolean }

export type RoundSummary = {
  mode: GameModeId
  score: number
  total: number
  bestStreak: number
  practiced: PracticedWord[]
  coinAwarded: boolean
}

export type ChoiceQuestion = {
  target: WordEntry
  direction: 'en-to-uz' | 'uz-to-en'
  options: string[]
  correctIndex: number
}

export type BlitzQuestion = {
  target: WordEntry
  shownTranslation: string
  isMatch: boolean
}

export type ScrambleQuestion = {
  target: WordEntry
  cleanWord: string
  letters: Array<{ id: number; char: string }>
}

export type FillBlankQuestion = {
  target: WordEntry
  cleanWord: string
  hiddenIndices: number[]
  choices: string[]
}

export type OddOneQuestion = {
  pairs: Array<{
    word: string
    translation: string
    entry: WordEntry
    isWrong: boolean
  }>
  wrongIndex: number
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function speakWord(word: string, rate = 0.95) {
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

export function normalizeLetters(word: string): string {
  return word.replace(/[^a-zA-Z]/g, '').toLowerCase()
}

export function deduplicateWords(items: WordEntry[]): WordEntry[] {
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

export function buildChoiceRound(
  pool: WordEntry[],
  fallbackPool: WordEntry[],
  mode: 'mixed' | 'en-to-uz' | 'uz-to-en',
  count = 8,
): ChoiceQuestion[] {
  const allDistractors = deduplicateWords([...pool, ...fallbackPool])
  const picked = shuffle(pool)
  const total = Math.min(count, Math.max(pool.length, Math.min(count, pool.length * 2)))
  const questions: ChoiceQuestion[] = []

  for (let i = 0; i < total; i += 1) {
    const target = picked[i % picked.length]
    const direction: 'en-to-uz' | 'uz-to-en' =
      mode === 'en-to-uz'
        ? 'en-to-uz'
        : mode === 'uz-to-en'
          ? 'uz-to-en'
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

export function buildBlitzRound(
  pool: WordEntry[],
  fallbackPool: WordEntry[],
  count = 10,
): BlitzQuestion[] {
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
    const wrongItem =
      others.length > 0 ? others[Math.floor(Math.random() * others.length)] : target
    questions.push({
      target,
      shownTranslation: shouldMatch ? target.translation : wrongItem.translation,
      isMatch: shouldMatch,
    })
  }
  return questions
}

export function buildScrambleRound(pool: WordEntry[], count = 6): ScrambleQuestion[] {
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

export function buildFillBlankRound(pool: WordEntry[], count = 6): FillBlankQuestion[] {
  const valid = shuffle(pool).filter((item) => normalizeLetters(item.word).length >= 3)
  const picked = valid.slice(0, Math.min(count, valid.length))
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'

  return picked.map((target) => {
    const cleanWord = normalizeLetters(target.word)
    const hideCount = Math.max(1, Math.min(4, Math.floor(cleanWord.length * 0.45)))
    const indices = shuffle(
      Array.from({ length: cleanWord.length }, (_, idx) => idx).filter((idx) => idx > 0),
    )
      .slice(0, hideCount)
      .sort((a, b) => a - b)

    const needed = indices.map((i) => cleanWord[i])
    const uniqueChoices = new Set(needed)
    while (uniqueChoices.size < Math.min(10, needed.length + 5)) {
      uniqueChoices.add(alphabet[Math.floor(Math.random() * alphabet.length)])
    }

    return {
      target,
      cleanWord,
      hiddenIndices: indices,
      choices: shuffle(Array.from(uniqueChoices)),
    }
  })
}

export function buildOddOneRound(
  pool: WordEntry[],
  fallbackPool: WordEntry[],
  count = 6,
): OddOneQuestion[] {
  const all = deduplicateWords([...pool, ...fallbackPool])
  if (all.length < 4) return []
  const picked = shuffle(pool)
  const total = Math.min(count, Math.max(3, pool.length))
  const rounds: OddOneQuestion[] = []

  for (let i = 0; i < total; i += 1) {
    const main = picked[i % picked.length]
    const others = shuffle(
      all.filter((item) => item.word.toLowerCase() !== main.word.toLowerCase()),
    ).slice(0, 3)
    if (others.length < 3) break

    const wrongSource =
      all.find(
        (item) =>
          item.word.toLowerCase() !== main.word.toLowerCase() &&
          item.translation.toLowerCase() !== main.translation.toLowerCase(),
      ) || others[0]

    const rawPairs = [
      { word: main.word, translation: wrongSource.translation, entry: main, isWrong: true },
      ...others.map((o) => ({
        word: o.word,
        translation: o.translation,
        entry: o,
        isWrong: false,
      })),
    ]
    const shuffled = shuffle(rawPairs)
    rounds.push({
      pairs: shuffled,
      wrongIndex: shuffled.findIndex((p) => p.isWrong),
    })
  }
  return rounds
}
