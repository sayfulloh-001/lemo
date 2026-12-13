import { useMemo, useState } from 'react'
import { Check, Coins, Search } from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import type { GoogleProfile, UserProgress } from '../types/models'

export function VocabularyPage({
  progress,
  user,
  t,
  onOpenReading,
}: {
  progress: UserProgress
  user: GoogleProfile
  t: TranslationKeys
  onOpenReading: () => void
}) {
  const [query, setQuery] = useState('')
  const firstName = user.name.split(' ')[0] || 'L'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return progress.learnedWords
    return progress.learnedWords.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q),
    )
  }, [progress.learnedWords, query])

  return (
    <div className="page">
      <header className="topbar">
        <div className="mini-logo">LEMO</div>
        <div className="top-actions">
          <button type="button" className="coin-button" onClick={onOpenReading}>
            <Coins size={17} />
            <b>{progress.coins}</b>
          </button>
          {user.picture ? (
            <img className="avatar-image" src={user.picture} alt={firstName} />
          ) : (
            <div className="avatar">{firstName[0]?.toUpperCase()}</div>
          )}
        </div>
      </header>

      <div className="page-heading">
        <div>
          <span className="eyebrow">{t.vocabTag}</span>
          <h1>{t.vocabTitle}</h1>
        </div>
      </div>

      <div className="word-stats">
        <div>
          <b>{progress.learnedWords.length}</b>
          <span>{t.vocabTotalWords}</span>
        </div>
        <div>
          <b>{progress.completedEpisodes.length}</b>
          <span>{t.vocabMemorized}</span>
        </div>
        <div>
          <b>{progress.coins}</b>
          <span>{t.vocabLessonsDone}</span>
        </div>
      </div>

      <label className="market-search" style={{ marginTop: 16 }}>
        <Search size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.vocabSearch}
        />
      </label>

      {filtered.length === 0 ? (
        <div className="empty-state-card">
          <p>{t.vocabEmpty}</p>
        </div>
      ) : (
        <section className="word-list">
          {filtered.map((item) => (
            <article key={`${item.word}-${item.episodeId}`}>
              <div className="word-save saved" aria-hidden="true">
                <Check size={17} />
              </div>
              <div>
                <span>{item.partOfSpeech || 'word'}</span>
                <h3>{item.word}</h3>
                <p>{item.translation}</p>
              </div>
              {item.pronunciation ? (
                <span className="word-pronunciation-pill">[{item.pronunciation}]</span>
              ) : null}
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
