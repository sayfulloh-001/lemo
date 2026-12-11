import { BookOpen, Coins, Languages, LogOut, Moon, Settings, Sun } from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import { isAdminUser } from '../services/authService'
import type { GoogleProfile, Language } from '../types/models'

export function ProfilePage({
  user,
  coins,
  language,
  darkMode,
  t,
  onLanguageChange,
  onToggleDark,
  onOpenGuide,
  onAdmin,
  onLogout,
}: {
  user: GoogleProfile
  coins: number
  language: Language
  darkMode: boolean
  t: TranslationKeys
  onLanguageChange: (lang: Language) => void
  onToggleDark: () => void
  onOpenGuide: () => void
  onAdmin: () => void
  onLogout: () => void
}) {
  const firstLetter = user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase() || 'L'

  return (
    <div className="page">
      <header className="topbar">
        <div className="mini-logo">LEMO</div>
        <span className="coin-button">
          <Coins size={17} />
          <b>{coins}</b>
        </span>
      </header>

      <div className="profile-hero">
        {user.picture ? (
          <img className="profile-avatar-image" src={user.picture} alt={user.name} />
        ) : (
          <div className="profile-avatar">{firstLetter}</div>
        )}
        <h1>{user.name}</h1>
        <p>{user.email}</p>
      </div>

      <section className="settings-list">
        <div className="setting-row">
          <div>
            <Languages size={20} />
            <span>
              <b>{t.profileLanguage}</b>
              <small>UZ / RU / EN / TR</small>
            </span>
          </div>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            aria-label={t.profileLanguage}
          >
            <option value="UZ">O‘zbekcha</option>
            <option value="RU">Русский</option>
            <option value="EN">English</option>
            <option value="TR">Türkçe</option>
          </select>
        </div>

        <button type="button" className="setting-row" onClick={onToggleDark}>
          <div>
            {darkMode ? <Moon size={20} /> : <Sun size={20} />}
            <span>
              <b>{t.profileTheme}</b>
              <small>{darkMode ? t.profileThemeDark : t.profileThemeLight}</small>
            </span>
          </div>
          <span className={`toggle ${darkMode ? 'on' : ''}`}>
            <i />
          </span>
        </button>

        <button type="button" className="setting-row" onClick={onOpenGuide}>
          <div>
            <BookOpen size={20} />
            <span>
              <b>{t.profileGuide}</b>
              <small>Lemo 1× → 2.5× • 08:00 / 20:00</small>
            </span>
          </div>
        </button>

        {isAdminUser(user) && (
          <button type="button" className="setting-row admin-entry" onClick={onAdmin}>
            <div>
              <Settings size={20} />
              <span>
                <b>{t.profileAdmin}</b>
                <small>{user.email}</small>
              </span>
            </div>
          </button>
        )}

        <button type="button" className="setting-row logout" onClick={onLogout}>
          <div>
            <LogOut size={20} />
            <span>
              <b>{t.profileLogout}</b>
            </span>
          </div>
        </button>
      </section>
    </div>
  )
}
