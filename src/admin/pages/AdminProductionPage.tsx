import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BookOpenText,
  Edit3,
  Headphones,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from 'lucide-react'
import { fetchAdminAnalytics } from '../../services/adminService'
import {
  deleteEpisode,
  listEpisodes,
  uploadEpisodeAudio,
  uploadEpisodeVideo,
  upsertEpisode,
} from '../../services/episodeService'
import {
  deleteReading,
  listReadings,
  upsertReading,
} from '../../services/readingService'
import {
  COURSE_LEVELS,
  type AdminAnalytics,
  type CourseLevel,
  type Episode,
  type ReadingFont,
  type ReadingItem,
  type VocabularyItem,
} from '../../types/models'

type AdminTab = 'podcasts' | 'reading' | 'users'

function buildEpisodeId(level: CourseLevel, day: number, period: Episode['period']) {
  return level === 'A1' ? `day-${day}-${period}` : `${level.toLowerCase()}-day-${day}-${period}`
}

export default function AdminProductionPage({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<AdminTab>('podcasts')
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [readings, setReadings] = useState<ReadingItem[]>([])
  const [analytics, setAnalytics] = useState<AdminAnalytics>({
    totalUsers: 0,
    activeToday: 0,
    completedLessons: 0,
    totalEpisodes: 0,
    users: [],
  })

  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<'ALL' | CourseLevel>('ALL')
  const [period, setPeriod] = useState<'all' | 'morning' | 'evening'>('all')
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null)
  const [editingReading, setEditingReading] = useState<Partial<ReadingItem> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reloadAll = useCallback(async () => {
    setError('')
    try {
      const [epList, readingList, statsData] = await Promise.all([
        listEpisodes(),
        listReadings(),
        fetchAdminAnalytics(),
      ])
      setEpisodes(epList)
      setReadings(readingList)
      setAnalytics(statsData)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Admin ma’lumotlarini yuklab bo‘lmadi')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const [epList, readingList, statsData] = await Promise.all([
          listEpisodes(),
          listReadings(),
          fetchAdminAnalytics(),
        ])
        if (!active) return
        setEpisodes(epList)
        setReadings(readingList)
        setAnalytics(statsData)
      } catch (caught) {
        if (!active) return
        setError(caught instanceof Error ? caught.message : 'Admin ma’lumotlarini yuklab bo‘lmadi')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const levelCounts = useMemo(() => {
    const counts = Object.fromEntries(COURSE_LEVELS.map((lvl) => [lvl, 0])) as Record<
      CourseLevel,
      number
    >
    for (const ep of episodes) {
      const lvl = ep.level && COURSE_LEVELS.includes(ep.level) ? ep.level : 'A1'
      counts[lvl] += 1
    }
    return counts
  }, [episodes])

  const filteredEpisodes = useMemo(
    () =>
      episodes.filter((episode) => {
        const epLevel = episode.level || 'A1'
        const matches =
          episode.title.toLowerCase().includes(search.toLowerCase()) ||
          String(episode.day).includes(search) ||
          epLevel.toLowerCase().includes(search.toLowerCase())
        return (
          matches &&
          (levelFilter === 'ALL' || epLevel === levelFilter) &&
          (period === 'all' || episode.period === period)
        )
      }),
    [episodes, search, levelFilter, period],
  )

  const createNewEpisode = () => {
    const targetLevel: CourseLevel = levelFilter === 'ALL' ? 'A1' : levelFilter
    const scoped = episodes.filter((item) => (item.level || 'A1') === targetLevel)
    const maxDay = scoped.reduce((max, item) => Math.max(max, item.day), 0)
    for (let day = 1; day <= maxDay + 1; day += 1) {
      for (const slot of ['morning', 'evening'] as const) {
        if (!scoped.some((item) => item.day === day && item.period === slot)) {
          setEditingEpisode({
            id: buildEpisodeId(targetLevel, day, slot),
            level: targetLevel,
            day,
            period: slot,
            title: `Kun ${day}: ${slot === 'morning' ? 'ertalabki' : 'kechki'} dars`,
            duration: slot === 'morning' ? 18 : 16,
            releaseTime: slot === 'morning' ? '08:00' : '20:00',
            videoUrl: null,
            vocabulary: [],
          })
          return
        }
      }
    }
  }

  const handleSaveEpisode = async (episode: Episode) => {
    setError('')
    try {
      await upsertEpisode(episode)
      setEditingEpisode(null)
      await reloadAll()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Podkast saqlanmadi')
    }
  }

  const handleDeleteEpisode = async (episode: Episode) => {
    if (!window.confirm(`${episode.title} o‘chirilsinmi?`)) return
    setError('')
    try {
      await deleteEpisode(episode.id)
      await reloadAll()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Podkast o‘chirilmadi')
    }
  }

  const handleSaveReading = async (draft: Partial<ReadingItem>) => {
    setError('')
    try {
      await upsertReading(draft)
      setEditingReading(null)
      await reloadAll()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Reading saqlanmadi')
    }
  }

  const handleDeleteReading = async (reading: ReadingItem) => {
    if (!window.confirm(`${reading.title} o‘chirilsinmi?`)) return
    setError('')
    try {
      await deleteReading(reading.id)
      await reloadAll()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Reading o‘chirilmadi')
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <button type="button" className="admin-back" onClick={onClose}>
          <ArrowLeft size={17} /> Saytga qaytish
        </button>
        <div className="admin-logo">
          LEMO <span>ADMIN</span>
        </div>
        <nav>
          <button
            type="button"
            className={tab === 'podcasts' ? 'active' : ''}
            onClick={() => setTab('podcasts')}
          >
            <Headphones size={17} /> Podkastlar
          </button>
          <button
            type="button"
            className={tab === 'reading' ? 'active' : ''}
            onClick={() => setTab('reading')}
          >
            <BookOpenText size={17} /> Reading ({readings.length})
          </button>
          <button
            type="button"
            className={tab === 'users' ? 'active' : ''}
            onClick={() => setTab('users')}
          >
            <Users size={17} /> Foydalanuvchilar
          </button>
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-mobile-tabs">
          <button type="button" className="admin-back-mobile" onClick={onClose}>
            <ArrowLeft size={16} /> Sayt
          </button>
          <button
            type="button"
            className={tab === 'podcasts' ? 'active' : ''}
            onClick={() => setTab('podcasts')}
          >
            Podkastlar
          </button>
          <button
            type="button"
            className={tab === 'reading' ? 'active' : ''}
            onClick={() => setTab('reading')}
          >
            Reading ({readings.length})
          </button>
          <button
            type="button"
            className={tab === 'users' ? 'active' : ''}
            onClick={() => setTab('users')}
          >
            Odamlar ({analytics.totalUsers})
          </button>
        </div>

        <section className="admin-stats">
          <article>
            <span>Ro‘yxatdan o‘tganlar</span>
            <b>{analytics.totalUsers.toLocaleString()}</b>
            <small>Jami foydalanuvchi</small>
          </article>
          <article>
            <span>Bugun kirganlar</span>
            <b>{analytics.activeToday.toLocaleString()}</b>
            <small>Kunlik faollik</small>
          </article>
          <article>
            <span>Jami videolar</span>
            <b>{episodes.length}</b>
            <small>Tugatilgan dars: {analytics.completedLessons}</small>
          </article>
          <article>
            <span>Jami so‘zlar</span>
            <b>{episodes.reduce((sum, ep) => sum + ep.vocabulary.length, 0)}</b>
            <small>Darslardagi lug‘at</small>
          </article>
        </section>

        {error && <div className="admin-error">{error}</div>}

        {loading ? (
          <div className="admin-loading">Yuklanmoqda...</div>
        ) : (
          <>
            {tab === 'podcasts' && (
              <>
                <header className="admin-header">
                  <div>
                    <span>PODKAST BOSHQARUVI</span>
                    <h1>Videolar va So‘zlar ({episodes.length} dars)</h1>
                  </div>
                  <button type="button" className="admin-add" onClick={createNewEpisode}>
                    <Plus size={18} /> Yangi kun / video
                  </button>
                </header>

                <section className="admin-table-card">
                  <div className="admin-level-pills" role="tablist" aria-label="Darajalar">
                    <button
                      type="button"
                      className={levelFilter === 'ALL' ? 'active' : ''}
                      onClick={() => setLevelFilter('ALL')}
                    >
                      Barchasi ({episodes.length})
                    </button>
                    {COURSE_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={levelFilter === lvl ? 'active' : ''}
                        onClick={() => setLevelFilter(lvl)}
                      >
                        {lvl} ({levelCounts[lvl]}/60)
                      </button>
                    ))}
                  </div>

                  <div className="table-toolbar">
                    <label>
                      <Search size={17} />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Kun yoki nom bo‘yicha qidirish..."
                      />
                    </label>
                    <select
                      value={period}
                      onChange={(e) => setPeriod(e.target.value as typeof period)}
                    >
                      <option value="all">Barcha vaqtlar</option>
                      <option value="morning">Ertalab • 08:00</option>
                      <option value="evening">Kechqurun • 20:00</option>
                    </select>
                  </div>

                  <div className="admin-table">
                    <div className="admin-table-head">
                      <span>Bo‘lim</span>
                      <span>Video & So‘zlar</span>
                      <span>Vaqt</span>
                      <span>Holat</span>
                      <span>Amallar</span>
                    </div>
                    {filteredEpisodes.map((episode) => (
                      <div className="admin-table-row" key={episode.id}>
                        <span className="day-level-cell">
                          <em className="level-chip">{episode.level || 'A1'}</em>
                          {episode.day}
                        </span>
                        <span>
                          <b>{episode.title}</b>
                          <small>
                            {episode.period === 'morning' ? 'Ertalabki' : 'Kechki'} •{' '}
                            {episode.vocabulary.length} ta so‘z
                          </small>
                        </span>
                        <span>{episode.releaseTime}</span>
                        <span>
                          <span
                            className={`pill-badge ${
                              episode.audioUrl || episode.videoUrl ? 'ready' : 'pending'
                            }`}
                          >
                            {episode.audioUrl
                              ? episode.transcript
                                ? 'Audio + Matn'
                                : 'Audio bor'
                              : episode.videoUrl
                                ? 'Video bor'
                                : episode.transcript
                                  ? 'Matn bor'
                                  : 'Media yo‘q'}
                          </span>
                        </span>
                        <span className="row-actions">
                          <button
                            type="button"
                            title="Tahrirlash"
                            onClick={() => setEditingEpisode(episode)}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            title="O‘chirish"
                            onClick={() => void handleDeleteEpisode(episode)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {tab === 'reading' && (
              <>
                <header className="admin-header">
                  <div>
                    <span>READING BOSHQARUVI</span>
                    <h1>Reading matnlari ({readings.length})</h1>
                  </div>
                  <button
                    type="button"
                    className="admin-add"
                    onClick={() =>
                      setEditingReading({
                        title: '',
                        summary: '',
                        level: 'A1',
                        defaultFont: 'serif',
                        content: '',
                        vocabulary: [],
                      })
                    }
                  >
                    <Plus size={18} /> Yangi reading
                  </button>
                </header>

                <section className="admin-table-card">
                  {readings.length === 0 ? (
                    <p style={{ color: '#888', fontSize: 13 }}>
                      Hozircha reading matnlari qo‘shilmagan.
                    </p>
                  ) : (
                    <div className="admin-list-stack">
                      {readings.map((item) => (
                        <div className="admin-item-card" key={item.id}>
                          <div>
                            <div className="day-level-cell" style={{ marginBottom: 4 }}>
                              <em className="level-chip">{item.level}</em>
                              <b>{item.title}</b>
                            </div>
                            <small>{item.summary}</small>
                            <p>
                              <strong>{item.wordCount} ta so‘z</strong> • {item.readingMinutes}{' '}
                              daqiqa • shrift: {item.defaultFont || 'serif'} •{' '}
                              {item.vocabulary.length} ta kalit so‘z
                            </p>
                          </div>
                          <div className="row-actions">
                            <button
                              type="button"
                              title="Tahrirlash"
                              onClick={() => setEditingReading(item)}
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              title="O‘chirish"
                              onClick={() => void handleDeleteReading(item)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {tab === 'users' && (
              <>
                <header className="admin-header">
                  <div>
                    <span>FOYDALANUVCHILAR</span>
                    <h1>Ro‘yxatdan o‘tganlar ({analytics.users.length})</h1>
                  </div>
                </header>
                <section className="admin-table-card">
                  <div className="admin-list-stack">
                    {analytics.users.map((u) => (
                      <div className="admin-item-card" key={u.id}>
                        <div className="admin-gift-row">
                          {u.picture ? (
                            <img src={u.picture} alt={u.name} />
                          ) : (
                            <div className="gift-mini-placeholder">{u.name[0]?.toUpperCase()}</div>
                          )}
                          <div>
                            <b>{u.name}</b>
                            <small>{u.email}</small>
                            <p>
                              Kun {u.unlockedDay} • {u.coins} coin • Oxirgi kirish:{' '}
                              {u.lastActiveDate || '—'}
                            </p>
                          </div>
                        </div>
                        <span className="pill-badge ready">{u.role}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {editingEpisode && (
          <EpisodeEditor
            episode={editingEpisode}
            onSave={handleSaveEpisode}
            onCancel={() => setEditingEpisode(null)}
          />
        )}

        {editingReading && (
          <ReadingEditor
            reading={editingReading}
            onSave={handleSaveReading}
            onCancel={() => setEditingReading(null)}
          />
        )}
      </main>
    </div>
  )
}

function ReadingEditor({
  reading,
  onSave,
  onCancel,
}: {
  reading: Partial<ReadingItem>
  onSave: (reading: Partial<ReadingItem>) => Promise<void>
  onCancel: () => void
}) {
  const [title, setTitle] = useState(reading.title || '')
  const [summary, setSummary] = useState(reading.summary || '')
  const [level, setLevel] = useState<CourseLevel>(reading.level || 'A1')
  const [defaultFont, setDefaultFont] = useState<ReadingFont>(reading.defaultFont || 'serif')
  const [content, setContent] = useState(reading.content || '')
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>(reading.vocabulary || [])
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  const wordCount = useMemo(() => {
    const clean = content.trim()
    return clean ? clean.split(/\s+/).filter(Boolean).length : 0
  }, [content])

  const updateWord = (index: number, patch: Partial<VocabularyItem>) => {
    setVocabulary((curr) => curr.map((item, idx) => (idx === index ? { ...item, ...patch } : item)))
  }

  const addWord = () => {
    setVocabulary((curr) => [
      ...curr,
      { word: '', pronunciation: '', translation: '', partOfSpeech: 'word' },
    ])
  }

  const removeWord = (index: number) => {
    setVocabulary((curr) => curr.filter((_, idx) => idx !== index))
  }

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      setErr('Sarlavha va matnni kiriting')
      return
    }
    setSaving(true)
    setErr('')
    try {
      await onSave({
        id: reading.id,
        title: title.trim(),
        summary: summary.trim(),
        level,
        defaultFont,
        content: content.trim(),
        vocabulary: vocabulary.filter((v) => v.word.trim()),
      })
    } catch (caught) {
      setErr(caught instanceof Error ? caught.message : 'Saqlanmadi')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="editor-modal">
        <h2>Reading matni</h2>
        {err && <div className="admin-error">{err}</div>}

        <div className="editor-grid">
          <label>
            Daraja
            <select value={level} onChange={(e) => setLevel(e.target.value as CourseLevel)}>
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>
          <label>
            Asosiy shrift
            <select
              value={defaultFont}
              onChange={(e) => setDefaultFont(e.target.value as ReadingFont)}
            >
              <option value="serif">Kitobcha (Serif)</option>
              <option value="sans">Zamonaviy (Sans)</option>
              <option value="rounded">Yumshoq (Rounded)</option>
              <option value="mono">Fokus (Mono)</option>
            </select>
          </label>
        </div>

        <label>
          Sarlavha
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masalan: The Power of Small Habits"
          />
        </label>

        <label>
          Nima haqida (cardda ko‘rinadi)
          <input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Qisqacha mavzu va mazmuni..."
          />
        </label>

        <label>
          Matn ({wordCount} ta so‘z • ~{Math.max(1, Math.ceil(wordCount / 140))} daqiqa)
          <textarea
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Reading matnini paragraflar bilan kiriting..."
          />
        </label>

        <div className="vocab-editor-box">
          <div className="vocab-editor-head">
            <span>Kalit so‘zlar (matn ichida ajralib turadi)</span>
            <button type="button" className="mini-add-btn" onClick={addWord}>
              <Plus size={14} /> So‘z qo‘shish
            </button>
          </div>
          {vocabulary.map((item, idx) => (
            <div className="vocab-editor-row" key={idx}>
              <input
                placeholder="So‘z"
                value={item.word}
                onChange={(e) => updateWord(idx, { word: e.target.value })}
              />
              <input
                placeholder="O‘qilishi"
                value={item.pronunciation || ''}
                onChange={(e) => updateWord(idx, { pronunciation: e.target.value })}
              />
              <input
                placeholder="Tarjima"
                value={item.translation}
                onChange={(e) => updateWord(idx, { translation: e.target.value })}
              />
              <button type="button" onClick={() => removeWord(idx)} aria-label="O‘chirish">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="editor-actions">
          <button type="button" onClick={onCancel}>
            Bekor qilish
          </button>
          <button
            type="button"
            className="admin-save"
            disabled={saving}
            onClick={() => void handleSave()}
          >
            Saqlash
          </button>
        </div>
      </section>
    </div>
  )
}

function EpisodeEditor({
  episode,
  onSave,
  onCancel,
}: {
  episode: Episode
  onSave: (episode: Episode) => Promise<void>
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Episode>(episode)
  const [uploading, setUploading] = useState(false)
  const [uploadNote, setUploadNote] = useState('')
  const [err, setErr] = useState('')

  const uploadMedia = async (file: File | undefined, kind: 'audio' | 'video') => {
    if (!file) return
    setUploading(true)
    setUploadNote('')
    setErr('')
    try {
      const result =
        kind === 'audio'
          ? await uploadEpisodeAudio(file, draft.id)
          : await uploadEpisodeVideo(file, draft.id)
      setDraft((curr) =>
        kind === 'audio' ? { ...curr, audioUrl: result.url } : { ...curr, videoUrl: result.url },
      )
      if (result.compressed && result.originalBytes && result.compressedBytes) {
        const beforeMb = (result.originalBytes / (1024 * 1024)).toFixed(1)
        const afterMb = (result.compressedBytes / (1024 * 1024)).toFixed(1)
        setUploadNote(`Siqildi: ${beforeMb} MB → ${afterMb} MB`)
      } else {
        setUploadNote(kind === 'audio' ? 'Audio yuklandi' : 'Video yuklandi')
      }
    } catch (caught) {
      setErr(caught instanceof Error ? caught.message : 'Fayl yuklanmadi')
    } finally {
      setUploading(false)
    }
  }

  const updateWord = (index: number, patch: Partial<VocabularyItem>) => {
    setDraft((curr) => ({
      ...curr,
      vocabulary: curr.vocabulary.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    }))
  }

  const addWord = () => {
    setDraft((curr) => ({
      ...curr,
      vocabulary: [
        ...curr.vocabulary,
        { word: '', pronunciation: '', translation: '', partOfSpeech: 'word' },
      ],
    }))
  }

  const removeWord = (index: number) => {
    setDraft((curr) => ({
      ...curr,
      vocabulary: curr.vocabulary.filter((_, idx) => idx !== index),
    }))
  }

  return (
    <div className="modal-backdrop">
      <section className="editor-modal">
        <h2>Video dars ma’lumotlari</h2>
        {err && <div className="admin-error">{err}</div>}
        {uploadNote && <div className="pill-badge ready" style={{ marginBottom: 8 }}>{uploadNote}</div>}

        <div className="editor-grid three">
          <label>
            Daraja (Bo‘lim)
            <select
              value={draft.level || 'A1'}
              onChange={(e) => {
                const level = e.target.value as CourseLevel
                setDraft({
                  ...draft,
                  level,
                  id: buildEpisodeId(level, draft.day, draft.period),
                })
              }}
            >
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>
          <label>
            Kun (1–30+)
            <input
              type="number"
              min="1"
              value={draft.day}
              onChange={(e) => {
                const day = Math.max(1, Number(e.target.value || 1))
                setDraft({
                  ...draft,
                  day,
                  id: buildEpisodeId(draft.level || 'A1', day, draft.period),
                })
              }}
            />
          </label>
          <label>
            Vaqt
            <select
              value={draft.period}
              onChange={(e) => {
                const period = e.target.value as Episode['period']
                setDraft({
                  ...draft,
                  period,
                  releaseTime: period === 'morning' ? '08:00' : '20:00',
                  id: buildEpisodeId(draft.level || 'A1', draft.day, period),
                })
              }}
            >
              <option value="morning">Ertalab • 08:00</option>
              <option value="evening">Kechqurun • 20:00</option>
            </select>
          </label>
        </div>

        <label>
          Sarlavha
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>

        <div className="editor-grid">
          <label>
            Davomiylik (daqiqa)
            <input
              type="number"
              min="1"
              value={draft.duration}
              onChange={(e) => setDraft({ ...draft, duration: Number(e.target.value || 1) })}
            />
          </label>
          <label>
            Audio fayl (MP3 / M4A / OGG)
            <button
              type="button"
              className="upload-button"
              onClick={() => document.getElementById('episode-audio-file')?.click()}
            >
              <Upload size={16} /> {uploading ? 'Yuklanmoqda...' : 'Audio yuklash'}
            </button>
            <input
              id="episode-audio-file"
              type="file"
              accept="audio/*"
              hidden
              onChange={(e) => void uploadMedia(e.target.files?.[0], 'audio')}
            />
          </label>
        </div>

        <label>
          Audio URL (yoki yuklangan fayl)
          <input
            value={draft.audioUrl || ''}
            onChange={(e) => setDraft({ ...draft, audioUrl: e.target.value })}
            placeholder="https://.../lesson.mp3"
          />
        </label>

        <label>
          Podkast matni (foydalanuvchi audioni tinglab shu matnni kuzatadi)
          <textarea
            rows={5}
            value={draft.transcript || ''}
            onChange={(e) => setDraft({ ...draft, transcript: e.target.value })}
            placeholder="Har bir gapni nuqta yoki yangi qator bilan yozing. Masalan:&#10;Hello! Today we talk about daily focus.&#10;Small habits create big results."
          />
        </label>

        <div className="editor-grid">
          <label>
            Video fayl (ixtiyoriy)
            <button
              type="button"
              className="upload-button"
              onClick={() => document.getElementById('episode-video-file')?.click()}
            >
              <Upload size={16} /> {uploading ? 'Yuklanmoqda...' : 'Video tanlash'}
            </button>
            <input
              id="episode-video-file"
              type="file"
              accept="video/*"
              hidden
              onChange={(e) => void uploadMedia(e.target.files?.[0], 'video')}
            />
          </label>
          <label>
            Video URL (ixtiyoriy)
            <input
              value={draft.videoUrl || ''}
              onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value })}
              placeholder="https://... (ixtiyoriy)"
            />
          </label>
        </div>

        <div className="vocab-editor-box">
          <div className="vocab-editor-head">
            <span>So‘zlar (Vocabulary)</span>
            <button type="button" className="mini-add-btn" onClick={addWord}>
              <Plus size={14} /> So‘z qo‘shish
            </button>
          </div>
          {draft.vocabulary.map((item, idx) => (
            <div className="vocab-editor-row" key={idx}>
              <input
                placeholder="So‘z (masalan: Focus)"
                value={item.word}
                onChange={(e) => updateWord(idx, { word: e.target.value })}
              />
              <input
                placeholder="O‘qilishi (masalan: foukas)"
                value={item.pronunciation || ''}
                onChange={(e) => updateWord(idx, { pronunciation: e.target.value })}
              />
              <input
                placeholder="Tarjima (masalan: diqqat)"
                value={item.translation}
                onChange={(e) => updateWord(idx, { translation: e.target.value })}
              />
              <button type="button" onClick={() => removeWord(idx)} aria-label="O‘chirish">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="editor-actions">
          <button type="button" onClick={onCancel}>
            Bekor qilish
          </button>
          <button
            type="button"
            className="admin-save"
            disabled={uploading}
            onClick={() =>
              void onSave({
                ...draft,
                vocabulary: draft.vocabulary.filter((v) => v.word.trim()),
              })
            }
          >
            Saqlash
          </button>
        </div>
      </section>
    </div>
  )
}
