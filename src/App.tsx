import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import {
  BookOpenText,
  ChevronRight,
  Headphones,
  Languages,
  PenTool,
  Sparkles,
  User,
} from 'lucide-react'
import { LessonPlayer } from './components/podcast/LessonPlayer'
import { translations } from './i18n/translations'
import { BoardPage } from './pages/BoardPage'
import { PodcastsPage } from './pages/PodcastsPage'
import { ProfilePage } from './pages/ProfilePage'
import { ReadingPage } from './pages/ReadingPage'
import { VocabularyPage } from './pages/VocabularyPage'
import {
  authenticateWithGoogle,
  GOOGLE_CLIENT_ID,
  isAdminUser,
  restoreSession,
  signOutSession,
  updatePreferences,
} from './services/authService'
import { listEpisodes } from './services/episodeService'
import { EMPTY_PROGRESS, saveLessonStage } from './services/progressService'
import { listReadings } from './services/readingService'
import type {
  Episode,
  GoogleProfile,
  Language,
  LearnedWord,
  LessonStage,
  ReadingItem,
  UserProgress,
} from './types/models'
import './index.css'

const AdminPage = lazy(() => import('./admin/pages/AdminProductionPage'))
type View = 'podcasts' | 'vocabulary' | 'reading' | 'board' | 'profile' | 'admin'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string
            callback: (response: { credential: string }) => void
          }) => void
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
          disableAutoSelect?: () => void
        }
      }
    }
  }
}

export default function App() {
  const [user, setUser] = useState<GoogleProfile | null>(null)
  const [booting, setBooting] = useState(true)
  const [view, setView] = useState<View>('podcasts')
  const [language, setLanguage] = useState<Language>('UZ')
  const [darkMode, setDarkMode] = useState<boolean>(false)
  const [onboardingStep, setOnboardingStep] = useState<number | null>(null)
  const [googleReady, setGoogleReady] = useState(false)
  const [authError, setAuthError] = useState('')

  const [progress, setProgress] = useState<UserProgress>(EMPTY_PROGRESS)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [readings, setReadings] = useState<ReadingItem[]>([])
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null)

  const t = translations[language]

  const loadAppContent = useCallback(async () => {
    const [epList, readingList] = await Promise.all([
      listEpisodes().catch(() => []),
      listReadings().catch(() => []),
    ])
    setEpisodes(epList)
    setReadings(readingList)
  }, [])

  // Load authenticated session, progress, and preferences entirely from the server
  useEffect(() => {
    let active = true
    void (async () => {
      const session = await restoreSession()
      if (!active) return
      if (session) {
        let localRead: string[] = []
        try {
          const raw = localStorage.getItem(`lemo_read_${session.user.email.toLowerCase()}`)
          if (raw) localRead = JSON.parse(raw) as string[]
        } catch {
          // Ignore storage error
        }
        const mergedRead = Array.from(
          new Set([...(session.progress.completedReadings || []), ...localRead]),
        )
        setUser(session.user)
        setProgress({ ...session.progress, completedReadings: mergedRead })
        setLanguage(session.preferences.language)
        setDarkMode(session.preferences.theme === 'dark')
        if (!session.preferences.onboarded) {
          setOnboardingStep(0)
        }
        await loadAppContent()
      }
      if (active) setBooting(false)
    })()
    return () => {
      active = false
    }
  }, [loadAppContent])

  // Keep episodes and gifts synced when admin publishes new videos/gifts
  useEffect(() => {
    if (!user || view === 'admin') return
    const refresh = () => {
      void loadAppContent()
    }
    const onVisibility = () => {
      if (!document.hidden) refresh()
    }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', onVisibility)
    const interval = window.setInterval(refresh, 10_000)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearInterval(interval)
    }
  }, [user, view, loadAppContent])

  // Initialize Google Identity Services
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return

    const initialize = () => {
      if (!window.google) return
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          setAuthError('')
          void authenticateWithGoogle(response.credential)
            .then(async (session) => {
              let localRead: string[] = []
              try {
                const raw = localStorage.getItem(`lemo_read_${session.user.email.toLowerCase()}`)
                if (raw) localRead = JSON.parse(raw) as string[]
              } catch {
                // Ignore storage error
              }
              const mergedRead = Array.from(
                new Set([...(session.progress.completedReadings || []), ...localRead]),
              )
              setUser(session.user)
              setProgress({ ...session.progress, completedReadings: mergedRead })
              setLanguage(session.preferences.language)
              setDarkMode(session.preferences.theme === 'dark')
              await loadAppContent()
              if (!session.preferences.onboarded) {
                setOnboardingStep(0)
              }
            })
            .catch((err) => {
              setAuthError(err instanceof Error ? err.message : 'Google kirishi bajarilmadi')
            })
        },
      })
      setGoogleReady(true)
    }

    if (window.google) {
      initialize()
      return
    }
    const script = document.querySelector<HTMLScriptElement>('script[data-google-gsi]')
    if (!script) return
    script.addEventListener('load', initialize)
    return () => script.removeEventListener('load', initialize)
  }, [loadAppContent])

  // Render Google Sign-In button when unauthenticated
  useEffect(() => {
    if (!googleReady || user || booting) return
    const target = document.getElementById('google-signin-button')
    if (target && window.google) {
      target.innerHTML = ''
      window.google.accounts.id.renderButton(target, {
        type: 'standard',
        theme: darkMode ? 'filled_black' : 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 310,
      })
    }
  }, [googleReady, user, booting, darkMode])

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang)
    if (user) {
      void updatePreferences({ language: nextLang }).catch(() => {})
    }
  }

  const handleToggleDark = () => {
    setDarkMode((prev) => {
      const next = !prev
      if (user) {
        void updatePreferences({ theme: next ? 'dark' : 'light' }).catch(() => {})
      }
      return next
    })
  }

  const finishOnboarding = () => {
    setOnboardingStep(null)
    if (user) {
      void updatePreferences({ onboarded: true }).catch(() => {})
    }
  }

  const handleStageSync = useCallback(async (episodeId: string, stage: LessonStage) => {
    const updated = await saveLessonStage(episodeId, stage)
    setUser(updated.user)
    setProgress(updated.progress)
  }, [])

  const handleOpenEpisode = useCallback(
    async (episode: Episode) => {
      setActiveEpisode(episode)
      try {
        const fresh = await listEpisodes()
        setEpisodes(fresh)
        const updated = fresh.find((item) => item.id === episode.id)
        if (updated) setActiveEpisode(updated)
      } catch {
        // Keep selected episode if refresh fails
      }
    },
    [],
  )

  const handleReadingCompleted = useCallback(
    async (completedReadings: string[], learnedWords?: LearnedWord[]) => {
      const mergedRead = Array.from(
        new Set([...(progress.completedReadings || []), ...completedReadings]),
      )
      setProgress((prev) => ({
        ...prev,
        completedReadings: Array.from(
          new Set([...(prev.completedReadings || []), ...completedReadings]),
        ),
        learnedWords: learnedWords && learnedWords.length > 0 ? learnedWords : prev.learnedWords,
      }))
      if (user) {
        try {
          localStorage.setItem(
            `lemo_read_${user.email.toLowerCase()}`,
            JSON.stringify(mergedRead),
          )
        } catch {
          // Ignore storage error
        }
      }
    },
    [progress.completedReadings, user],
  )

  const handleLogout = async () => {
    await signOutSession()
    window.google?.accounts.id.disableAutoSelect?.()
    setUser(null)
    setProgress(EMPTY_PROGRESS)
    setActiveEpisode(null)
    setOnboardingStep(null)
    setView('podcasts')
  }

  if (booting) {
    return (
      <main className={`loading-screen ${darkMode ? 'dark' : ''}`}>
        <div className="mini-logo">LEMO</div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className={`auth-shell ${darkMode ? 'dark' : ''}`}>
        <div className="auth-art">
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <div className="orb orb-three" />
          <div className="floating-card fc-one">
            <span>30</span>
            <small>{t.daysUnit}</small>
          </div>
          <div className="floating-card fc-two">
            <Headphones size={22} />
            <b>
              08:00 &amp; 20:00
              <br />
              Podcast
            </b>
          </div>
          <div className="headphone-illustration">
            <div className="band" />
            <div className="ear left" />
            <div className="ear right" />
          </div>
        </div>

        <section className="auth-panel">
          <div className="auth-top-row">
            <div className="logo">
              <span className="logo-mark">
                <Headphones size={20} />
              </span>
              <span>{t.appName}</span>
            </div>
            <select
              className="auth-lang-select"
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as Language)}
              aria-label={t.profileLanguage}
            >
              <option value="UZ">UZ</option>
              <option value="RU">RU</option>
              <option value="EN">EN</option>
              <option value="TR">TR</option>
            </select>
          </div>

          <div className="auth-copy">
            <span className="eyebrow">{t.eyebrowJourney}</span>
            <h1>{t.authHeadline}</h1>
            <p>{t.authSubtitle}</p>
          </div>

          <div className="auth-action-box">
            <p className="auth-prompt">{t.authPrompt}</p>
            {authError && <div className="admin-error">{authError}</div>}
            {GOOGLE_CLIENT_ID ? (
              <div id="google-signin-button" className="google-signin-button" />
            ) : (
              <div className="admin-error">{t.authConfigMissing}</div>
            )}
          </div>

          <small className="legal">{t.authLegal}</small>
        </section>
      </main>
    )
  }

  if (onboardingStep !== null) {
    const slides = [
      {
        icon: <Headphones size={38} />,
        title: t.onboardingStep1Title,
        body: t.onboardingStep1Body,
      },
      {
        icon: <Sparkles size={38} />,
        title: t.onboardingStep2Title,
        body: t.onboardingStep2Body,
      },
      {
        icon: <BookOpenText size={38} />,
        title: t.onboardingStep3Title,
        body: t.onboardingStep3Body,
      },
    ]
    const slide = slides[onboardingStep] || slides[0]
    const isLast = onboardingStep >= slides.length - 1

    return (
      <main className={`onboarding ${darkMode ? 'dark' : ''}`}>
        <div className="onboarding-card">
          <div className="welcome-icon">{slide.icon}</div>
          <span className="eyebrow">{t.onboardingTag}</span>
          <h1>{slide.title}</h1>
          <p>{slide.body}</p>
          <div className="steps">
            {slides.map((_, idx) => (
              <span key={idx} className={idx === onboardingStep ? 'active' : ''} />
            ))}
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => (isLast ? finishOnboarding() : setOnboardingStep(onboardingStep + 1))}
          >
            {isLast ? t.onboardingStart : t.onboardingNext} <ChevronRight size={18} />
          </button>
        </div>
      </main>
    )
  }

  if (view === 'admin') {
    if (!isAdminUser(user)) {
      return (
        <main className={`loading-screen ${darkMode ? 'dark' : ''}`}>
          <button type="button" className="primary-button small" onClick={() => setView('profile')}>
            {t.navProfile}
          </button>
        </main>
      )
    }

    return (
      <Suspense fallback={<div className="loading-screen">Admin...</div>}>
        <AdminPage
          onClose={() => {
            setView('podcasts')
            void loadAppContent()
          }}
        />
      </Suspense>
    )
  }

  const initialStageForActive =
    activeEpisode && progress.activeEpisodeId === activeEpisode.id
      ? progress.activeStage
      : 'idle'

  const liveActiveEpisode = activeEpisode
    ? episodes.find((item) => item.id === activeEpisode.id) || activeEpisode
    : null

  return (
    <main className={`app-shell ${darkMode ? 'dark' : ''}`}>
      <aside className="desktop-sidebar">
        <div className="logo">
          <span className="logo-mark">
            <Headphones size={19} />
          </span>
          <span>{t.appName}</span>
        </div>
        <nav>
          <button
            type="button"
            className={view === 'podcasts' ? 'active' : ''}
            onClick={() => setView('podcasts')}
          >
            <Headphones size={19} />
            {t.navPodcasts}
          </button>
          <button
            type="button"
            className={view === 'vocabulary' ? 'active' : ''}
            onClick={() => setView('vocabulary')}
          >
            <Languages size={19} />
            {t.navVocabulary}
          </button>
          <button
            type="button"
            className={view === 'reading' ? 'active' : ''}
            onClick={() => setView('reading')}
          >
            <BookOpenText size={19} />
            {t.navReading}
          </button>
          <button
            type="button"
            className={view === 'board' ? 'active' : ''}
            onClick={() => setView('board')}
          >
            <PenTool size={19} />
            {t.navBoard}
          </button>
          <button
            type="button"
            className={view === 'profile' ? 'active' : ''}
            onClick={() => setView('profile')}
          >
            <User size={19} />
            {t.navProfile}
          </button>
        </nav>
      </aside>

      <section className="content">
        {view === 'podcasts' && (
          <PodcastsPage
            progress={progress}
            episodes={episodes}
            t={t}
            onOpenEpisode={(ep) => void handleOpenEpisode(ep)}
          />
        )}
        {view === 'vocabulary' && (
          <VocabularyPage
            progress={progress}
            user={user}
            t={t}
          />
        )}
        {view === 'reading' && (
          <ReadingPage
            readings={readings}
            progress={progress}
            user={user}
            t={t}
            onReadingCompleted={handleReadingCompleted}
          />
        )}
        {view === 'board' && <BoardPage user={user} t={t} />}
        {view === 'profile' && (
          <ProfilePage
            user={user}
            language={language}
            darkMode={darkMode}
            t={t}
            onLanguageChange={handleLanguageChange}
            onToggleDark={handleToggleDark}
            onOpenGuide={() => setOnboardingStep(0)}
            onAdmin={() => setView('admin')}
            onLogout={() => void handleLogout()}
          />
        )}
      </section>

      <nav className="bottom-nav" aria-label="Asosiy menyu">
        <button
          type="button"
          className={view === 'podcasts' ? 'active' : ''}
          onClick={() => setView('podcasts')}
        >
          <Headphones size={21} />
          <span>{t.navPodcasts}</span>
        </button>
        <button
          type="button"
          className={view === 'vocabulary' ? 'active' : ''}
          onClick={() => setView('vocabulary')}
        >
          <Languages size={21} />
          <span>{t.navVocabulary}</span>
        </button>
        <button
          type="button"
          className={view === 'reading' ? 'active' : ''}
          onClick={() => setView('reading')}
        >
          <BookOpenText size={21} />
          <span>{t.navReading}</span>
        </button>
        <button
          type="button"
          className={view === 'board' ? 'active' : ''}
          onClick={() => setView('board')}
        >
          <PenTool size={21} />
          <span>{t.navBoard}</span>
        </button>
        <button
          type="button"
          className={view === 'profile' ? 'active' : ''}
          onClick={() => setView('profile')}
        >
          <User size={21} />
          <span>{t.navProfile}</span>
        </button>
      </nav>

      {liveActiveEpisode && (
        <LessonPlayer
          key={`${liveActiveEpisode.id}-${liveActiveEpisode.videoUrl || 'no-video'}`}
          episode={liveActiveEpisode}
          initialStage={initialStageForActive}
          user={user}
          t={t}
          onStageSync={handleStageSync}
          onClose={() => setActiveEpisode(null)}
        />
      )}
    </main>
  )
}
