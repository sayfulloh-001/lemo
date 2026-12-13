import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BookOpenText,
  Check,
  Clock3,
  Coins,
  FileText,
  Search,
  Sparkles,
  Square,
  Type,
  Volume2,
} from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import { markReadingComplete } from '../services/readingService'
import type {
  CourseLevel,
  GoogleProfile,
  LearnedWord,
  ReadingFont,
  ReadingItem,
  UserProgress,
  VocabularyItem,
} from '../types/models'

import { COURSE_LEVELS } from '../types/models'

function speakText(text: string, rate = 0.94) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(text)
    utt.lang = 'en-US'
    utt.rate = rate
    window.speechSynthesis.speak(utt)
  } catch {
    // Speech synthesis optional
  }
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function ReadingPage({
  readings,
  progress,
  user,
  t,
  onReadingCompleted,
}: {
  readings: ReadingItem[]
  progress: UserProgress
  user: GoogleProfile
  t: TranslationKeys
  onReadingCompleted: (completedReadings: string[], learnedWords?: LearnedWord[]) => Promise<void>
}) {
  const firstName = user.name.split(' ')[0] || 'L'
  const [query, setQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState<'ALL' | CourseLevel>('ALL')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [fontStyle, setFontStyle] = useState<ReadingFont>('serif')
  const [fontSize, setFontSize] = useState<number>(18)
  const [speaking, setSpeaking] = useState(false)
  const [activeWordTip, setActiveWordTip] = useState<VocabularyItem | null>(null)
  const [savingDone, setSavingDone] = useState(false)
  const [saveError, setSaveError] = useState('')

  const completedSet = useMemo(
    () => new Set(progress.completedReadings || []),
    [progress.completedReadings],
  )

  const activeReading = useMemo(
    () => readings.find((r) => r.id === activeId) || null,
    [readings, activeId],
  )

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  const filteredReadings = useMemo(() => {
    const q = query.trim().toLowerCase()
    return readings.filter((item) => {
      const matchesLevel = levelFilter === 'ALL' || item.level === levelFilter
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      return matchesLevel && matchesQuery
    })
  }, [readings, query, levelFilter])

  const openReading = (item: ReadingItem) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
    setActiveWordTip(null)
    setSaveError('')
    setFontStyle(item.defaultFont || 'serif')
    setActiveId(item.id)
  }

  const closeReading = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
    setActiveWordTip(null)
    setActiveId(null)
  }

  const toggleListen = () => {
    if (!activeReading) return
    if (speaking) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
        const utt = new SpeechSynthesisUtterance(`${activeReading.title}. ${activeReading.content}`)
        utt.lang = 'en-US'
        utt.rate = 0.92
        utt.onend = () => setSpeaking(false)
        utt.onerror = () => setSpeaking(false)
        setSpeaking(true)
        window.speechSynthesis.speak(utt)
      } catch {
        setSpeaking(false)
      }
    }
  }

  const handleMarkDone = async () => {
    if (!activeReading || savingDone) return
    setSavingDone(true)
    setSaveError('')
    try {
      const res = await markReadingComplete(activeReading.id)
      await onReadingCompleted(res.completedReadings, res.learnedWords)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Saqlab bo‘lmadi')
    } finally {
      setSavingDone(false)
    }
  }

  const fonts: Array<{ id: ReadingFont; label: string }> = [
    { id: 'serif', label: t.readingFontSerif },
    { id: 'sans', label: t.readingFontSans },
    { id: 'rounded', label: t.readingFontRounded },
    { id: 'mono', label: t.readingFontMono },
  ]

  return (
    <div className="page reading-page">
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

      {!activeReading ? (
        <>
          <div className="page-heading">
            <div>
              <span className="eyebrow">{t.readingTag}</span>
              <h1>{t.readingTitle}</h1>
              <p className="reading-subtitle">{t.readingSubtitle}</p>
            </div>
          </div>

          <div className="word-stats">
            <div>
              <b>{readings.length}</b>
              <span>{t.readingTotalCount}</span>
            </div>
            <div>
              <b>{completedSet.size}</b>
              <span>{t.readingReadCount}</span>
            </div>
            <div>
              <b>{progress.learnedWords.length}</b>
              <span>{t.readingSavedWordsCount}</span>
            </div>
          </div>

          <label className="market-search" style={{ marginTop: 16 }}>
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.readingSearch}
            />
          </label>

          <div className="reading-level-pills" role="tablist">
            <button
              type="button"
              className={levelFilter === 'ALL' ? 'active' : ''}
              onClick={() => setLevelFilter('ALL')}
            >
              {t.readingAllLevels} ({readings.length})
            </button>
            {COURSE_LEVELS.map((lvl) => {
              const count = readings.filter((r) => r.level === lvl).length
              if (count === 0) return null
              return (
                <button
                  key={lvl}
                  type="button"
                  className={levelFilter === lvl ? 'active' : ''}
                  onClick={() => setLevelFilter(lvl)}
                >
                  {lvl} ({count})
                </button>
              )
            })}
          </div>

          {filteredReadings.length === 0 ? (
            <div className="empty-state-card">
              <BookOpenText size={34} />
              <p>{t.readingEmpty}</p>
            </div>
          ) : (
            <section className="reading-card-grid">
              {filteredReadings.map((item) => {
                const isRead = completedSet.has(item.id)
                return (
                  <article
                    key={item.id}
                    className={`reading-card ${isRead ? 'is-read' : ''}`}
                    onClick={() => openReading(item)}
                  >
                    <div className="reading-card-top">
                      <span className="reading-level-badge">{item.level}</span>
                      {isRead ? (
                        <span className="reading-read-pill">
                          <Check size={12} /> {t.readingReadBadge}
                        </span>
                      ) : (
                        <span className="reading-font-tag">
                          <Type size={12} /> {item.defaultFont || 'serif'}
                        </span>
                      )}
                    </div>

                    <h3 className={`font-preview-${item.defaultFont || 'serif'}`}>{item.title}</h3>
                    <p className="reading-card-summary">{item.summary}</p>

                    <div className="reading-card-meta">
                      <span>
                        <FileText size={13} /> {item.wordCount} {t.readingWordsUnit}
                      </span>
                      <span>
                        <Clock3 size={13} /> {item.readingMinutes} {t.readingMinUnit}
                      </span>
                      {item.vocabulary.length > 0 && (
                        <span>
                          <Sparkles size={13} /> {item.vocabulary.length} {t.readingKeyWordsUnit}
                        </span>
                      )}
                    </div>

                    <button type="button" className="reading-open-cta">
                      {t.readingOpenBtn} →
                    </button>
                  </article>
                )
              })}
            </section>
          )}
        </>
      ) : (
        <article className="reader-shell">
          <div className="reader-top-bar">
            <button type="button" className="game-back-btn" onClick={closeReading}>
              <ArrowLeft size={16} /> {t.readingBackBtn}
            </button>
            <div className="reader-audio-actions">
              <button
                type="button"
                className={`reader-listen-btn ${speaking ? 'active' : ''}`}
                onClick={toggleListen}
              >
                {speaking ? <Square size={14} /> : <Volume2 size={16} />}
                <span>{speaking ? t.readingStopBtn : t.readingListenBtn}</span>
              </button>
            </div>
          </div>

          <div className="reader-typography-bar">
            <div className="reader-font-pills" role="group" aria-label={t.readingFontLabel}>
              {fonts.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`font-opt-${f.id} ${fontStyle === f.id ? 'active' : ''}`}
                  onClick={() => setFontStyle(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="reader-size-controls">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(15, s - 1))}
                aria-label="Smaller font"
              >
                A-
              </button>
              <span>{fontSize}px</span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                aria-label="Larger font"
              >
                A+
              </button>
            </div>
          </div>

          <section className={`reader-paper font-style-${fontStyle}`}>
            <div className="reader-paper-meta">
              <span className="reading-level-badge">{activeReading.level}</span>
              <span>
                {activeReading.wordCount} {t.readingWordsUnit}
              </span>
              <span>
                • {activeReading.readingMinutes} {t.readingMinUnit}
              </span>
            </div>

            <h1>{activeReading.title}</h1>
            {activeReading.summary && <p className="reader-lead">{activeReading.summary}</p>}

            {activeWordTip && (
              <div className="reader-word-popover">
                <div>
                  <b>{activeWordTip.word}</b>
                  {activeWordTip.pronunciation ? (
                    <span className="word-pronunciation-pill">[{activeWordTip.pronunciation}]</span>
                  ) : null}
                  <p>{activeWordTip.translation}</p>
                </div>
                <button
                  type="button"
                  className="speak-mini-btn"
                  onClick={() => speakText(activeWordTip.word)}
                  aria-label="Speak word"
                >
                  <Volume2 size={15} />
                </button>
              </div>
            )}

            <div className="reader-body" style={{ fontSize: `${fontSize}px` }}>
              {activeReading.content
                .split(/\n{2,}|\r?\n/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((paragraph, pIdx) => (
                  <p key={pIdx}>
                    <HighlightedParagraph
                      text={paragraph}
                      vocab={activeReading.vocabulary}
                      onSelectWord={(item) => {
                        setActiveWordTip(item)
                        speakText(item.word)
                      }}
                    />
                  </p>
                ))}
            </div>
          </section>

          {activeReading.vocabulary.length > 0 && (
            <section className="reader-vocab-section">
              <h3>{t.readingKeyVocabTitle}</h3>
              <div className="reader-vocab-grid">
                {activeReading.vocabulary.map((item, idx) => (
                  <article key={`${item.word}-${idx}`} className="reader-vocab-card">
                    <div>
                      <b>{item.word}</b>
                      {item.pronunciation ? (
                        <span className="word-pronunciation-pill">[{item.pronunciation}]</span>
                      ) : null}
                      <p>{item.translation}</p>
                    </div>
                    <button
                      type="button"
                      className="speak-mini-btn"
                      onClick={() => speakText(item.word)}
                      aria-label={item.word}
                    >
                      <Volume2 size={15} />
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          <div className="reader-footer-cta">
            {saveError && <div className="admin-error">{saveError}</div>}
            <button
              type="button"
              className={`primary-button ${completedSet.has(activeReading.id) ? 'is-completed' : ''}`}
              disabled={savingDone || completedSet.has(activeReading.id)}
              onClick={() => void handleMarkDone()}
            >
              <Check size={18} />
              {savingDone
                ? '...'
                : completedSet.has(activeReading.id)
                  ? t.readingDoneLabel
                  : t.readingMarkDoneBtn}
            </button>
          </div>
        </article>
      )}
    </div>
  )
}

function HighlightedParagraph({
  text,
  vocab,
  onSelectWord,
}: {
  text: string
  vocab: VocabularyItem[]
  onSelectWord: (item: VocabularyItem) => void
}) {
  if (!vocab || vocab.length === 0) return <>{text}</>

  const validVocab = vocab.filter((v) => v.word.trim().length > 1)
  if (validVocab.length === 0) return <>{text}</>

  const vocabMap = new Map(validVocab.map((v) => [v.word.trim().toLowerCase(), v]))
  const pattern = new RegExp(
    `\\b(${validVocab.map((v) => escapeRegExp(v.word.trim())).join('|')})\\b`,
    'gi',
  )
  const parts = text.split(pattern)

  return (
    <>
      {parts.map((part, idx) => {
        const match = vocabMap.get(part.toLowerCase())
        if (!match) return <Fragment key={idx}>{part}</Fragment>
        return (
          <button
            key={idx}
            type="button"
            className="reader-highlight-word"
            onClick={() => onSelectWord(match)}
            title={match.translation}
          >
            {part}
          </button>
        )
      })}
    </>
  )
}
