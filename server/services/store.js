import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { config } from '../config.js'
import { sanitizeId } from './security.js'
import { supabase } from './supabase.js'
import { compressAudioForWeb, compressVideoForWeb } from './videoProcessor.js'

export const COURSE_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function normalizeLevel(value) {
  const upper = String(value || 'A1')
    .trim()
    .toUpperCase()
  return COURSE_LEVELS.includes(upper) ? upper : 'A1'
}

const VALID_STAGES = new Set([
  'idle',
  'watch_1x',
  'watch_1_5x',
  'watch_2x',
  'watch_2_5x',
  'vocabulary',
  'final_1x',
  'completed',
])

const STARTER_DAY_TITLES = [
  'Yangi boshlanish', 'O‘z ishonchi', 'Tinchlik kuchi', 'Qiyinchilikni qabul qilish',
  'Kichik odatlar', 'Diqqatni jamlash', 'Ichki motivatsiya', 'Sabr san’ati',
  'O‘zgarishga tayyorlik', 'Ijobiy fikrlash', 'Doimiy rivoj', 'Energiya manbai',
  'Qadriyatlarni topish', 'Xavotirni boshqarish', 'Barqaror odatlar', 'O‘z-o‘zini qadrlash',
  'Sog‘lom chegaralar', 'Maqsadga yo‘l', 'Vaqtni boshqarish', 'O‘zgarish sari',
  'Erkin fikrlash', 'Kreativ kuch', 'Moslashuvchanlik', 'Sadoqat',
  'Ichki tinchlik', 'Hislarni anglash', 'Faollik siri', 'Ustunlikni saqlash',
  'Natijaga yetish', 'Yangi davr',
]

const VALID_FONTS = new Set(['serif', 'sans', 'rounded', 'mono'])

function countWords(text) {
  const clean = String(text || '').trim()
  if (!clean) return 0
  return clean.split(/\s+/).filter(Boolean).length
}

function buildStarterReadings() {
  const list = [
    {
      id: 'reading-morning-focus',
      title: 'The Power of Morning Focus',
      summary: 'Ertalabki 15 daqiqa diqqatni jamlash kun davomida qanday natija berishi haqida.',
      level: 'A1',
      defaultFont: 'serif',
      content:
        'Every morning gives you a quiet moment before the busy day begins. When you wake up and avoid checking your phone right away, your mind stays clear and calm.\n\nTry spending just fifteen minutes reading, listening to English, or writing down three small goals. Small daily habits look simple at first, but after thirty days they build strong confidence and lasting clarity.',
      vocabulary: [
        { word: 'Quiet', pronunciation: 'kvayet', translation: 'sokin, tinch', partOfSpeech: 'adj' },
        { word: 'Habit', pronunciation: 'hebit', translation: 'odat', partOfSpeech: 'noun' },
        { word: 'Confidence', pronunciation: 'konfidens', translation: 'o‘ziga ishonch', partOfSpeech: 'noun' },
      ],
    },
    {
      id: 'reading-tiny-steps',
      title: 'Why Tiny Steps Beat Big Promises',
      summary: 'Nima uchun katta rejalardan ko‘ra har kuni qilinadigan kichik qadamlar kuchliroq.',
      level: 'A2',
      defaultFont: 'sans',
      content:
        'Many learners start with huge motivation and promise to study for three hours every single day. After one week, work or tired evenings make that promise hard to keep.\n\nInstead of waiting for perfect energy, choose a step so small that you can do it even on a difficult day. Ten minutes of active reading and five new words daily will bring real fluency faster than one marathon weekend.',
      vocabulary: [
        { word: 'Motivation', pronunciation: 'motiveyshn', translation: 'ilhom, turtki', partOfSpeech: 'noun' },
        { word: 'Fluency', pronunciation: 'fluensi', translation: 'ravon gapirish', partOfSpeech: 'noun' },
        { word: 'Steady', pronunciation: 'stedi', translation: 'barqaror, izchil', partOfSpeech: 'adj' },
      ],
    },
    {
      id: 'reading-deep-memory',
      title: 'How Your Brain Remembers New Words',
      summary: 'Yangi so‘zlarni unutmasdan uzoq muddat xotirada saqlashning ilmiy usuli.',
      level: 'B1',
      defaultFont: 'rounded',
      content:
        'Reading a word inside a meaningful story activates far more of your memory than staring at a dry list. Context gives every word an anchor: you remember the scene, the emotion, and how the phrase sounded.\n\nWhen you pause to read a short passage in your preferred font and revisit the highlighted words the next day, your brain moves them from short-term memory into permanent recall.',
      vocabulary: [
        { word: 'Context', pronunciation: 'kontekst', translation: 'matn mazmuni, kontekst', partOfSpeech: 'noun' },
        { word: 'Anchor', pronunciation: 'enkor', translation: 'tayanch nuqta', partOfSpeech: 'noun' },
        { word: 'Permanent', pronunciation: 'permanent', translation: 'doimiy', partOfSpeech: 'adj' },
      ],
    },
  ]
  return list.map((item) => {
    const wordCount = countWords(item.content)
    return {
      ...item,
      wordCount,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 140)),
      createdAt: new Date().toISOString(),
    }
  })
}

function mapReadingRow(row) {
  const content = String(row.content || '')
  const wordCount = Number(row.word_count || row.wordCount || countWords(content))
  const defaultFont = VALID_FONTS.has(row.default_font || row.defaultFont)
    ? row.default_font || row.defaultFont
    : 'serif'
  return {
    id: String(row.id),
    title: String(row.title || ''),
    summary: String(row.summary || ''),
    level: normalizeLevel(row.level),
    content,
    wordCount,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 140)),
    defaultFont,
    vocabulary: normalizeVocabulary(row.vocabulary_items, row.vocabulary),
    createdAt: row.created_at || row.createdAt || new Date().toISOString(),
  }
}

const MORNING_VOCAB_POOL = [
  [
    { word: 'Resilience', translation: 'qayta tiklanish kuchi', partOfSpeech: 'noun' },
    { word: 'Challenge', translation: 'sinov, qiyinchilik', partOfSpeech: 'noun' },
    { word: 'Focus', translation: 'diqqat, e’tibor', partOfSpeech: 'noun' },
  ],
  [
    { word: 'Confidence', translation: 'o‘ziga ishonch', partOfSpeech: 'noun' },
    { word: 'Habit', translation: 'odat', partOfSpeech: 'noun' },
    { word: 'Clarity', translation: 'aniqlik, ravshanlik', partOfSpeech: 'noun' },
  ],
]

const EVENING_VOCAB_POOL = [
  [
    { word: 'Patience', translation: 'sabr-toqat', partOfSpeech: 'noun' },
    { word: 'Growth', translation: 'o‘sish, rivojlanish', partOfSpeech: 'noun' },
    { word: 'Balance', translation: 'muvozanat', partOfSpeech: 'noun' },
  ],
  [
    { word: 'Gratitude', translation: 'minnatdorlik', partOfSpeech: 'noun' },
    { word: 'Reflect', translation: 'mulohaza yuritmoq', partOfSpeech: 'verb' },
    { word: 'Calm', translation: 'xotirjamlik', partOfSpeech: 'noun' },
  ],
]

function buildStarterDb() {
  const episodes = []
  for (let day = 1; day <= 30; day += 1) {
    const title = STARTER_DAY_TITLES[day - 1] || `Kun ${day}`
    const morningVocab = MORNING_VOCAB_POOL[(day - 1) % MORNING_VOCAB_POOL.length]
    const eveningVocab = EVENING_VOCAB_POOL[(day - 1) % EVENING_VOCAB_POOL.length]
    episodes.push({
      id: `day-${day}-morning`,
      level: 'A1',
      day,
      period: 'morning',
      title: `${title}: ertalab`,
      duration: 18,
      releaseTime: '08:00',
      audioUrl: null,
      transcript: `Welcome to Day ${day} morning podcast. Today we practice ${morningVocab.map((v) => v.word).join(', ')}. Stay focused and listen carefully.`,
      videoUrl: null,
      vocabulary: morningVocab,
    })
    episodes.push({
      id: `day-${day}-evening`,
      level: 'A1',
      day,
      period: 'evening',
      title: `${title}: kechqurun`,
      duration: 16,
      releaseTime: '20:00',
      audioUrl: null,
      transcript: `Good evening and welcome to Day ${day}. Take a calm breath and follow along as we learn ${eveningVocab.map((v) => v.word).join(', ')}.`,
      videoUrl: null,
      vocabulary: eveningVocab,
    })
  }

  return {
    users: {},
    dailyVisits: [],
    episodes,
    tests: [
      {
        id: 'test-1',
        day: 1,
        question: '“Resilience” so‘zi nimani anglatadi?',
        options: [
          'Qiyinchilikdan keyin tiklanish kuchi',
          'Tez taslim bo‘lish',
          'Vaqtni behuda sarflash',
        ],
        correctIndex: 0,
      },
      {
        id: 'test-2',
        day: 1,
        question: '“Focus” so‘zining tarjimasi qaysi?',
        options: ['Chalg‘ish', 'Diqqat, e’tibor', 'Shoshilish'],
        correctIndex: 1,
      },
      {
        id: 'test-3',
        day: 2,
        question: '“Patience” nimani bildiradi?',
        options: ['Sabr-toqat', 'G‘azab', 'Qo‘rquv'],
        correctIndex: 0,
      },
    ],
    testAttempts: {},
    gifts: [
      { id: 'gift-1', name: 'Lemo Planner', coins: 15, imageUrl: null },
      { id: 'gift-2', name: 'Coffee Card', coins: 10, imageUrl: null },
      { id: 'gift-3', name: 'Smart Bottle', coins: 25, imageUrl: null },
      { id: 'gift-4', name: 'Sound Buds', coins: 45, imageUrl: null },
    ],
    giftOrders: [],
    readings: buildStarterReadings(),
  }
}

const DB_FILE = path.join(config.dataDir, 'lemo-db.json')
let dbCache = null
let writeQueue = Promise.resolve()

export async function readLocalDb() {
  if (dbCache) return dbCache
  await fs.mkdir(config.dataDir, { recursive: true })
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8')
    dbCache = JSON.parse(raw)
  } catch {
    dbCache = buildStarterDb()
    await fs.writeFile(DB_FILE, JSON.stringify(dbCache, null, 2), 'utf8')
  }
  return dbCache
}

export function writeLocalDb(nextDb) {
  dbCache = nextDb
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(config.dataDir, { recursive: true })
    await fs.writeFile(DB_FILE, JSON.stringify(nextDb, null, 2), 'utf8')
  })
  return writeQueue
}

export function normalizeVocabulary(input, legacyStrings = []) {
  const source = Array.isArray(input) && input.length > 0 ? input : legacyStrings
  if (!Array.isArray(source)) return []
  return source
    .map((item) => {
      if (typeof item === 'string') {
        const trimmed = item.trim()
        if (!trimmed) return null
        const [wordPart, ...rest] = trimmed.split(/[:—-]+/)
        return {
          word: wordPart.trim(),
          translation: rest.join(' ').trim() || 'Yangi so‘z',
          partOfSpeech: 'word',
        }
      }
      if (item && typeof item === 'object' && item.word) {
        return {
          word: String(item.word).trim(),
          pronunciation: String(item.pronunciation || '').trim(),
          translation: String(item.translation || 'Yangi so‘z').trim(),
          partOfSpeech: String(item.partOfSpeech || 'word').trim(),
        }
      }
      return null
    })
    .filter(Boolean)
}

function mapEpisodeRow(row) {
  return {
    id: String(row.id),
    level: normalizeLevel(row.level),
    day: Number(row.day),
    period: row.period === 'evening' ? 'evening' : 'morning',
    title: String(row.title),
    duration: Number(row.duration || 18),
    releaseTime: row.release_time || row.releaseTime || (row.period === 'evening' ? '20:00' : '08:00'),
    audioUrl: row.audio_url || row.audioUrl || null,
    transcript: row.transcript || '',
    videoUrl: row.video_url || row.videoUrl || null,
    vocabulary: normalizeVocabulary(row.vocabulary_items, row.vocabulary),
  }
}

function sortEpisodes(list) {
  return [...list].sort((a, b) => {
    const levelDiff =
      COURSE_LEVELS.indexOf(normalizeLevel(a.level)) -
      COURSE_LEVELS.indexOf(normalizeLevel(b.level))
    if (levelDiff !== 0) return levelDiff
    if (a.day !== b.day) return a.day - b.day
    if (a.period === b.period) return 0
    return a.period === 'morning' ? -1 : 1
  })
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function isSupabaseConnectivityError(err) {
  if (!err) return false
  const msg = String(err.message || err.details || err)
  return (
    msg.includes('fetch failed') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('ETIMEDOUT') ||
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    err.code === '42703'
  )
}

let supabaseRetryAfter = 0

export async function runWithStore(supabaseHandler, localHandler) {
  if (!supabase || Date.now() < supabaseRetryAfter) {
    return localHandler()
  }
  try {
    return await supabaseHandler(supabase)
  } catch (err) {
    if (isSupabaseConnectivityError(err)) {
      supabaseRetryAfter = Date.now() + 60_000
      return localHandler()
    }
    throw err
  }
}

async function ensureSupabaseProfile(sb, { email, name, picture }) {
  const normalizedEmail = email.trim().toLowerCase()
  const role = normalizedEmail === config.adminEmail ? 'admin' : 'user'

  const { data: existing } = await sb
    .from('profiles')
    .select('*')
    .eq('email', normalizedEmail)
    .maybeSingle()

  if (existing) {
    const { data: updated, error } = await sb
      .from('profiles')
      .update({
        full_name: name || existing.full_name,
        avatar_url: picture || existing.avatar_url,
        role,
        last_active_date: todayIsoDate(),
      })
      .eq('id', existing.id)
      .select('*')
      .single()
    if (error) throw error
    return updated
  }

  // Create Supabase Auth user so FK on profiles(id) -> auth.users(id) succeeds
  const { data: createdAuth, error: authError } = await sb.auth.admin.createUser({
    email: normalizedEmail,
    email_confirm: true,
    user_metadata: { full_name: name, avatar_url: picture },
  })

  let userId = createdAuth?.user?.id
  if (authError && !userId) {
    const { data: listed } = await sb.auth.admin.listUsers({ page: 1, perPage: 1000 })
    const found = listed?.users?.find((u) => u.email?.toLowerCase() === normalizedEmail)
    userId = found?.id
  }
  if (!userId) throw authError || new Error('Could not provision auth user')

  const { data: profile, error: upsertError } = await sb
    .from('profiles')
    .upsert({
      id: userId,
      email: normalizedEmail,
      full_name: name || '',
      avatar_url: picture || null,
      role,
      coins: 0,
      unlocked_day: 1,

      active_episode_id: null,
      active_stage: 'idle',
      learned_words: [],
      language: 'UZ',
      theme: 'light',
      onboarded: false,
      last_active_date: todayIsoDate(),
    })
    .select('*')
    .single()
  if (upsertError) throw upsertError
  return profile
}

function computeUnlockedDay(completedEpisodes, episodes) {
  let day = 1
  const completedSet = new Set(completedEpisodes.map((item) => item.episodeId))
  const maxDay = Math.max(30, ...episodes.map((ep) => ep.day))
  while (day <= maxDay) {
    const dayEpisodes = episodes.filter((ep) => ep.day === day)
    if (dayEpisodes.length === 0) break
    const allDone = dayEpisodes.every((ep) => completedSet.has(ep.id))
    if (!allDone) break
    day += 1
  }
  return day
}

export const store = {
  async upsertUserOnLogin({ email, name, picture }) {
    const normalizedEmail = email.trim().toLowerCase()
    const role = normalizedEmail === config.adminEmail ? 'admin' : 'user'
    const today = todayIsoDate()

    return runWithStore(
      async (sb) => {
        const profile = await ensureSupabaseProfile(sb, { email: normalizedEmail, name, picture })
        await sb.from('daily_visits').upsert({ user_id: profile.id, visit_date: today })
        return this.getUserState(normalizedEmail)
      },
      async () => {
        const db = await readLocalDb()
        const existing = db.users[normalizedEmail]
        if (existing) {
          existing.name = name || existing.name
          existing.picture = picture || existing.picture
          existing.role = role
          existing.lastActiveDate = today
        } else {
          db.users[normalizedEmail] = {
            id: crypto.randomUUID(),
            email: normalizedEmail,
            name: name || normalizedEmail.split('@')[0],
            picture: picture || null,
            role,
            coins: 0,
            unlockedDay: 1,

            completedEpisodes: [],
            activeEpisodeId: null,
            activeStage: 'idle',
            learnedWords: [],
            language: 'UZ',
            theme: 'light',
            onboarded: false,
            createdAt: new Date().toISOString(),
            lastActiveDate: today,
          }
        }
        const visitExists = db.dailyVisits.some(
          (v) => v.email === normalizedEmail && v.date === today,
        )
        if (!visitExists) {
          db.dailyVisits.push({ email: normalizedEmail, date: today })
        }
        await writeLocalDb(db)
        return this.getUserState(normalizedEmail)
      },
    )
  },

  async getUserState(email) {
    const normalizedEmail = email.trim().toLowerCase()
    const today = todayIsoDate()

    return runWithStore(
      async (sb) => {
        const { data: profile, error } = await sb
          .from('profiles')
          .select('*')
          .eq('email', normalizedEmail)
          .single()
        if (error) throw error

        await sb.from('daily_visits').upsert({ user_id: profile.id, visit_date: today })
        await sb.from('profiles').update({ last_active_date: today }).eq('id', profile.id)

        const [{ data: progressRows }, { data: attemptRows }] = await Promise.all([
          sb
            .from('lesson_progress')
            .select('episode_id, completed_at, stage')
            .eq('user_id', profile.id),
          sb.from('test_attempts').select('test_id, selected_index, is_correct').eq('user_id', profile.id),
        ])

        const completedEpisodes = (progressRows || [])
          .filter((row) => row.stage === 'completed' || row.completed_at)
          .map((row) => ({
            episodeId: row.episode_id,
            completedAt: row.completed_at,
          }))

        const completedIds = new Set(completedEpisodes.map((item) => item.episodeId))
        const rawActiveId = profile.active_episode_id || null
        const activeCleared = rawActiveId && completedIds.has(rawActiveId)

        return {
          user: {
            id: profile.id,
            email: profile.email,
            name: profile.full_name || profile.email,
            picture: profile.avatar_url || undefined,
            role: profile.email.toLowerCase() === config.adminEmail ? 'admin' : 'user',
          },
          progress: {
            coins: Number(profile.coins || 0),
            unlockedDay: Number(profile.unlocked_day || 1),
            completedEpisodes,
            completedReadings: Array.isArray(profile.completed_readings) ? profile.completed_readings : [],
            activeEpisodeId: activeCleared ? null : rawActiveId,
            activeStage: activeCleared ? 'idle' : profile.active_stage || 'idle',
            learnedWords: Array.isArray(profile.learned_words) ? profile.learned_words : [],
            testAttempts: (attemptRows || []).reduce((acc, row) => {
              acc[row.test_id] = { selectedIndex: row.selected_index, isCorrect: row.is_correct }
              return acc
            }, {}),
          },
          preferences: {
            language: ['UZ', 'RU', 'EN', 'TR'].includes(profile.language) ? profile.language : 'UZ',
            theme: profile.theme === 'dark' ? 'dark' : 'light',
            onboarded: Boolean(profile.onboarded),
          },
        }
      },
      async () => {
        const db = await readLocalDb()
        let user = db.users[normalizedEmail]
        if (!user) {
          user = {
            id: crypto.randomUUID(),
            email: normalizedEmail,
            name: normalizedEmail.split('@')[0],
            picture: null,
            role: normalizedEmail === config.adminEmail ? 'admin' : 'user',
            coins: 0,
            unlockedDay: 1,

            completedEpisodes: [],
            activeEpisodeId: null,
            activeStage: 'idle',
            learnedWords: [],
            language: 'UZ',
            theme: 'light',
            onboarded: false,
            createdAt: new Date().toISOString(),
            lastActiveDate: today,
          }
          db.users[normalizedEmail] = user
        } else {
          user.lastActiveDate = today
        }
        if (!db.dailyVisits.some((v) => v.email === normalizedEmail && v.date === today)) {
          db.dailyVisits.push({ email: normalizedEmail, date: today })
        }
        const completedSet = new Set((user.completedEpisodes || []).map((item) => item.episodeId))
        if (user.activeEpisodeId && completedSet.has(user.activeEpisodeId)) {
          user.activeEpisodeId = null
          user.activeStage = 'idle'
        }
        await writeLocalDb(db)

        return {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            picture: user.picture || undefined,
            role: user.email.toLowerCase() === config.adminEmail ? 'admin' : 'user',
          },
          progress: {
            coins: Number(user.coins || 0),
            unlockedDay: Number(user.unlockedDay || 1),
            completedEpisodes: user.completedEpisodes || [],
            completedReadings: user.completedReadings || [],
            activeEpisodeId: user.activeEpisodeId || null,
            activeStage: user.activeStage || 'idle',
            learnedWords: user.learnedWords || [],
            testAttempts: db.testAttempts[normalizedEmail] || {},
          },
          preferences: {
            language: ['UZ', 'RU', 'EN', 'TR'].includes(user.language) ? user.language : 'UZ',
            theme: user.theme === 'dark' ? 'dark' : 'light',
            onboarded: Boolean(user.onboarded),
          },
        }
      },
    )
  },

  async updateUserPreferences(email, prefs) {
    const normalizedEmail = email.trim().toLowerCase()
    const nextPatch = {}
    if (['UZ', 'RU', 'EN', 'TR'].includes(prefs.language)) {
      nextPatch.language = prefs.language
    }
    if (prefs.theme === 'light' || prefs.theme === 'dark') {
      nextPatch.theme = prefs.theme
    }
    if (typeof prefs.onboarded === 'boolean') {
      nextPatch.onboarded = prefs.onboarded
    }

    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('profiles')
          .update(nextPatch)
          .eq('email', normalizedEmail)
          .select('language, theme, onboarded')
          .single()
        if (error) throw error
        return {
          language: data.language || 'UZ',
          theme: data.theme === 'dark' ? 'dark' : 'light',
          onboarded: Boolean(data.onboarded),
        }
      },
      async () => {
        const db = await readLocalDb()
        const user = db.users[normalizedEmail]
        if (!user) {
          const error = new Error('Foydalanuvchi topilmadi')
          error.status = 404
          throw error
        }
        Object.assign(user, nextPatch)
        await writeLocalDb(db)
        return {
          language: ['UZ', 'RU', 'EN', 'TR'].includes(user.language) ? user.language : 'UZ',
          theme: user.theme === 'dark' ? 'dark' : 'light',
          onboarded: Boolean(user.onboarded),
        }
      },
    )
  },

  async saveLessonStage({ email, episodeId, stage }) {
    if (!VALID_STAGES.has(stage)) {
      const error = new Error('Noto‘g‘ri dars bosqichi')
      error.status = 400
      throw error
    }
    const normalizedEmail = email.trim().toLowerCase()
    const episodes = await this.listEpisodes()
    const episode = episodes.find((item) => item.id === episodeId)
    if (!episode) {
      const error = new Error('Podkast topilmadi')
      error.status = 404
      throw error
    }

    return runWithStore(
      async (sb) => {
        const { data: profile, error: pErr } = await sb
          .from('profiles')
          .select('*')
          .eq('email', normalizedEmail)
          .single()
        if (pErr) throw pErr

        if (stage !== 'completed') {
          const { data: alreadyProg } = await sb
            .from('lesson_progress')
            .select('id')
            .eq('user_id', profile.id)
            .eq('episode_id', episodeId)
            .maybeSingle()
          if (alreadyProg) {
            return this.getUserState(normalizedEmail)
          }
          const { error: uErr } = await sb
            .from('profiles')
            .update({
              active_episode_id: episodeId,
              active_stage: stage,
            })
            .eq('id', profile.id)
          if (uErr) throw uErr
          return this.getUserState(normalizedEmail)
        }

        const { data: existingProg } = await sb
          .from('lesson_progress')
          .select('id')
          .eq('user_id', profile.id)
          .eq('episode_id', episodeId)
          .maybeSingle()

        const now = new Date().toISOString()
        if (!existingProg) {
          await sb.from('lesson_progress').insert({
            user_id: profile.id,
            episode_id: episodeId,
            stage: 'completed',
            completed_at: now,
          })
        }

        const { data: allProg } = await sb
          .from('lesson_progress')
          .select('episode_id, completed_at')
          .eq('user_id', profile.id)

        const completedEpisodes = (allProg || []).map((row) => ({
          episodeId: row.episode_id,
          completedAt: row.completed_at,
        }))

        const existingWords = Array.isArray(profile.learned_words) ? profile.learned_words : []
        const wordMap = new Map(existingWords.map((w) => [String(w.word).toLowerCase(), w]))
        for (const vocab of episode.vocabulary || []) {
          const key = vocab.word.toLowerCase()
          const prevWord = wordMap.get(key)
          if (!prevWord) {
            wordMap.set(key, {
              word: vocab.word,
              pronunciation: vocab.pronunciation || '',
              translation: vocab.translation,
              partOfSpeech: vocab.partOfSpeech || 'word',
              episodeId,
              learnedAt: now,
            })
          } else if (vocab.pronunciation && !prevWord.pronunciation) {
            wordMap.set(key, { ...prevWord, pronunciation: vocab.pronunciation })
          }
        }

        const nextCoins = existingProg ? Number(profile.coins || 0) : Number(profile.coins || 0) + 1
        const nextUnlockedDay = computeUnlockedDay(completedEpisodes, episodes)

        await sb
          .from('profiles')
          .update({
            coins: nextCoins,
            unlocked_day: nextUnlockedDay,
            active_episode_id: null,
            active_stage: 'idle',
            learned_words: Array.from(wordMap.values()),
          })
          .eq('id', profile.id)

        return this.getUserState(normalizedEmail)
      },
      async () => {
        const db = await readLocalDb()
        const user = db.users[normalizedEmail]
        if (!user) {
          const error = new Error('Foydalanuvchi topilmadi')
          error.status = 404
          throw error
        }

        const alreadyDone = user.completedEpisodes.some((item) => item.episodeId === episodeId)

        if (stage !== 'completed') {
          if (alreadyDone) {
            return this.getUserState(normalizedEmail)
          }
          user.activeEpisodeId = episodeId
          user.activeStage = stage
          await writeLocalDb(db)
          return this.getUserState(normalizedEmail)
        }

        const now = new Date().toISOString()
        if (!alreadyDone) {
          user.completedEpisodes.push({ episodeId, completedAt: now })
          user.coins = Number(user.coins || 0) + 1
        }

        const wordMap = new Map((user.learnedWords || []).map((w) => [w.word.toLowerCase(), w]))
        for (const vocab of episode.vocabulary || []) {
          const key = vocab.word.toLowerCase()
          const prevWord = wordMap.get(key)
          if (!prevWord) {
            wordMap.set(key, {
              word: vocab.word,
              pronunciation: vocab.pronunciation || '',
              translation: vocab.translation,
              partOfSpeech: vocab.partOfSpeech || 'word',
              episodeId,
              learnedAt: now,
            })
          } else if (vocab.pronunciation && !prevWord.pronunciation) {
            wordMap.set(key, { ...prevWord, pronunciation: vocab.pronunciation })
          }
        }

        user.learnedWords = Array.from(wordMap.values())
        user.activeEpisodeId = null
        user.activeStage = 'idle'
        user.unlockedDay = computeUnlockedDay(user.completedEpisodes, episodes)
        await writeLocalDb(db)
        return this.getUserState(normalizedEmail)
      },
    )
  },

  async awardGameCoins({ email, score, total }) {
    const normalizedEmail = email.trim().toLowerCase()
    const safeTotal = Math.max(1, Number(total || 1))
    const safeScore = Math.max(0, Math.min(safeTotal, Number(score || 0)))
    const passed = safeScore / safeTotal >= 0.6
    const delta = passed ? 1 : 0

    return runWithStore(
      async (sb) => {
        const { data: profile, error: pErr } = await sb
          .from('profiles')
          .select('id, coins')
          .eq('email', normalizedEmail)
          .single()
        if (pErr) throw pErr

        const currentCoins = Number(profile.coins || 0)
        if (delta === 0) {
          return { coins: currentCoins, awarded: 0 }
        }
        const nextCoins = currentCoins + delta
        const { error: uErr } = await sb
          .from('profiles')
          .update({ coins: nextCoins })
          .eq('id', profile.id)
        if (uErr) throw uErr
        return { coins: nextCoins, awarded: delta }
      },
      async () => {
        const db = await readLocalDb()
        const user = db.users[normalizedEmail]
        if (!user) {
          const error = new Error('Foydalanuvchi topilmadi')
          error.status = 404
          throw error
        }
        const currentCoins = Number(user.coins || 0)
        if (delta === 0) {
          return { coins: currentCoins, awarded: 0 }
        }
        user.coins = currentCoins + delta
        await writeLocalDb(db)
        return { coins: user.coins, awarded: delta }
      },
    )
  },

  async listEpisodes() {
    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('episodes')
          .select('*')
          .eq('is_published', true)
          .order('day', { ascending: true })
          .order('period', { ascending: true })
        if (error) throw error
        return sortEpisodes((data || []).map(mapEpisodeRow))
      },
      async () => {
        const db = await readLocalDb()
        return sortEpisodes((db.episodes || []).map(mapEpisodeRow))
      },
    )
  },

  async upsertEpisode(payload) {
    const level = normalizeLevel(payload.level)
    const day = Number(payload.day)
    const period = payload.period === 'evening' ? 'evening' : 'morning'
    if (!Number.isInteger(day) || day < 1) {
      const error = new Error('Kun raqami 1 dan katta bo‘lishi kerak')
      error.status = 400
      throw error
    }
    const defaultId = level === 'A1' ? `day-${day}-${period}` : `${level.toLowerCase()}-day-${day}-${period}`
    const id = sanitizeId(payload.id) || defaultId
    const releaseTime = period === 'evening' ? '20:00' : '08:00'
    const vocabulary = normalizeVocabulary(payload.vocabulary)
    const item = {
      id,
      level,
      day,
      period,
      title: String(payload.title || `Kun ${day}: ${period === 'morning' ? 'ertalabki' : 'kechki'} dars`).trim(),
      duration: Math.max(1, Number(payload.duration || 18)),
      releaseTime,
      audioUrl: payload.audioUrl ? String(payload.audioUrl).trim() : null,
      transcript: payload.transcript ? String(payload.transcript).trim() : '',
      videoUrl: payload.videoUrl ? String(payload.videoUrl).trim() : null,
      vocabulary,
    }

    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('episodes')
          .upsert({
            id: item.id,
            level: item.level,
            day: item.day,
            period: item.period,
            title: item.title,
            duration: item.duration,
            release_time: item.releaseTime,
            audio_url: item.audioUrl,
            transcript: item.transcript,
            video_url: item.videoUrl,
            vocabulary: item.vocabulary.map((v) => v.word),
            vocabulary_items: item.vocabulary,
            is_published: true,
          })
          .select('*')
          .single()
        if (error) throw error
        return mapEpisodeRow(data)
      },
      async () => {
        const db = await readLocalDb()
        const index = db.episodes.findIndex((row) => row.id === item.id)
        if (index >= 0) db.episodes[index] = item
        else db.episodes.push(item)
        await writeLocalDb(db)
        return mapEpisodeRow(item)
      },
    )
  },

  async deleteEpisode(rawId) {
    const id = sanitizeId(rawId)
    return runWithStore(
      async (sb) => {
        const { error } = await sb.from('episodes').delete().eq('id', id)
        if (error) throw error
      },
      async () => {
        const db = await readLocalDb()
        const index = db.episodes.findIndex((row) => row.id === id)
        if (index < 0) {
          const error = new Error('Podkast topilmadi')
          error.status = 404
          throw error
        }
        db.episodes.splice(index, 1)
        await writeLocalDb(db)
      },
    )
  },

  async saveEpisodeMedia(rawId, file, kind = 'video') {
    const id = sanitizeId(rawId)
    const isAudio = kind === 'audio'
    const processed = isAudio ? await compressAudioForWeb(file) : await compressVideoForWeb(file)
    const bucket = isAudio ? 'lemo-media' : 'lemo-videos'
    const folderName = isAudio ? 'audio' : 'videos'
    const column = isAudio ? 'audio_url' : 'video_url'
    const prop = isAudio ? 'audioUrl' : 'videoUrl'
    const objectPath = `${isAudio ? 'audio' : 'episodes'}/${id}-${Date.now()}.${processed.extension}`

    const publicUrl = await runWithStore(
      async (sb) => {
        const { error: uploadError } = await sb.storage
          .from(bucket)
          .upload(objectPath, processed.buffer, {
            contentType: processed.mimetype,
            cacheControl: '3600',
            upsert: true,
          })
        if (uploadError) throw uploadError

        const { data } = sb.storage.from(bucket).getPublicUrl(objectPath)
        const { error: updateError } = await sb
          .from('episodes')
          .update({ [column]: data.publicUrl })
          .eq('id', id)
        if (updateError) throw updateError
        return data.publicUrl
      },
      async () => {
        const folder = path.join(config.uploadsDir, folderName)
        await fs.mkdir(folder, { recursive: true })
        const fileName = `${id}-${Date.now()}.${processed.extension}`
        await fs.writeFile(path.join(folder, fileName), processed.buffer)
        const localUrl = `/uploads/${folderName}/${fileName}`
        const db = await readLocalDb()
        const episode = db.episodes.find((row) => row.id === id)
        if (episode) {
          episode[prop] = localUrl
          await writeLocalDb(db)
        }
        return localUrl
      },
    )

    return {
      [prop]: publicUrl,
      compressed: processed.compressed,
      originalBytes: processed.originalBytes,
      compressedBytes: processed.compressedBytes,
    }
  },

  saveEpisodeVideo(rawId, file) {
    return this.saveEpisodeMedia(rawId, file, 'video')
  },

  saveEpisodeAudio(rawId, file) {
    return this.saveEpisodeMedia(rawId, file, 'audio')
  },

  async createSignedMediaUpload(rawId, filename, kind = 'video') {
    if (!supabase) return null
    const id = sanitizeId(rawId)
    const isAudio = kind === 'audio'
    const defaultExt = isAudio ? 'mp3' : 'mp4'
    const ext =
      (String(filename || '').split('.').pop() || defaultExt)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || defaultExt
    const bucket = isAudio ? 'lemo-media' : 'lemo-videos'
    const objectPath = `${isAudio ? 'audio' : 'episodes'}/${id}-${Date.now()}.${ext}`

    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUploadUrl(objectPath)
      if (error || !data?.signedUrl) return null
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(objectPath)
      return {
        signedUrl: data.signedUrl,
        publicUrl: pub.publicUrl,
      }
    } catch {
      return null
    }
  },

  createSignedVideoUpload(rawId, filename) {
    return this.createSignedMediaUpload(rawId, filename, 'video')
  },

  createSignedAudioUpload(rawId, filename) {
    return this.createSignedMediaUpload(rawId, filename, 'audio')
  },

  async listTests() {
    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('tests')
          .select('*')
          .eq('is_active', true)
          .order('day', { ascending: true })
          .order('created_at', { ascending: true })
        if (error) throw error
        return (data || []).map((row) => ({
          id: row.id,
          day: Number(row.day),
          question: row.question,
          options: Array.isArray(row.options) ? row.options : [],
          correctIndex: Number(row.correct_index || 0),
        }))
      },
      async () => {
        const db = await readLocalDb()
        return [...(db.tests || [])].sort((a, b) => a.day - b.day)
      },
    )
  },

  async upsertTest(payload) {
    const id = payload.id ? String(payload.id) : null
    const day = Math.max(1, Number(payload.day || 1))
    const question = String(payload.question || '').trim()
    const options = Array.isArray(payload.options)
      ? payload.options.map((opt) => String(opt).trim()).filter(Boolean)
      : []
    const correctIndex = Math.max(0, Math.min(options.length - 1, Number(payload.correctIndex || 0)))
    if (!question || options.length < 2) {
      const error = new Error('Savol va kamida 2 ta javob varianti kiriting')
      error.status = 400
      throw error
    }

    return runWithStore(
      async (sb) => {
        if (id && !id.startsWith('test-')) {
          const { data, error } = await sb
            .from('tests')
            .update({ day, question, options, correct_index: correctIndex })
            .eq('id', id)
            .select('*')
            .single()
          if (error) throw error
          return {
            id: data.id,
            day: Number(data.day),
            question: data.question,
            options: data.options,
            correctIndex: Number(data.correct_index),
          }
        }
        const { data, error } = await sb
          .from('tests')
          .insert({ day, question, options, correct_index: correctIndex, is_active: true })
          .select('*')
          .single()
        if (error) throw error
        return {
          id: data.id,
          day: Number(data.day),
          question: data.question,
          options: data.options,
          correctIndex: Number(data.correct_index),
        }
      },
      async () => {
        const db = await readLocalDb()
        const item = {
          id: id || `test-${crypto.randomUUID().slice(0, 8)}`,
          day,
          question,
          options,
          correctIndex,
        }
        const index = db.tests.findIndex((t) => t.id === item.id)
        if (index >= 0) db.tests[index] = item
        else db.tests.push(item)
        await writeLocalDb(db)
        return item
      },
    )
  },

  async deleteTest(testId) {
    return runWithStore(
      async (sb) => {
        const { error } = await sb.from('tests').delete().eq('id', testId)
        if (error) throw error
      },
      async () => {
        const db = await readLocalDb()
        db.tests = (db.tests || []).filter((t) => t.id !== testId)
        await writeLocalDb(db)
      },
    )
  },

  async submitTestAttempt({ email, testId, selectedIndex }) {
    const normalizedEmail = email.trim().toLowerCase()
    const tests = await this.listTests()
    const test = tests.find((t) => t.id === testId)
    if (!test) {
      const error = new Error('Test topilmadi')
      error.status = 404
      throw error
    }
    const isCorrect = Number(selectedIndex) === test.correctIndex

    return runWithStore(
      async (sb) => {
        const { data: profile, error: pErr } = await sb
          .from('profiles')
          .select('id')
          .eq('email', normalizedEmail)
          .single()
        if (pErr) throw pErr

        await sb.from('test_attempts').upsert(
          {
            user_id: profile.id,
            test_id: testId,
            selected_index: Number(selectedIndex),
            is_correct: isCorrect,
          },
          { onConflict: 'user_id,test_id' },
        )
        return { testId, selectedIndex: Number(selectedIndex), isCorrect, correctIndex: test.correctIndex }
      },
      async () => {
        const db = await readLocalDb()
        if (!db.testAttempts[normalizedEmail]) db.testAttempts[normalizedEmail] = {}
        db.testAttempts[normalizedEmail][testId] = {
          selectedIndex: Number(selectedIndex),
          isCorrect,
        }
        await writeLocalDb(db)
        return { testId, selectedIndex: Number(selectedIndex), isCorrect, correctIndex: test.correctIndex }
      },
    )
  },

  async listReadings() {
    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('readings')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
        if (error) throw error
        return (data || []).map(mapReadingRow)
      },
      async () => {
        const db = await readLocalDb()
        if (!Array.isArray(db.readings) || db.readings.length === 0) {
          db.readings = buildStarterReadings()
          await writeLocalDb(db)
        }
        return (db.readings || []).map(mapReadingRow)
      },
    )
  },

  async upsertReading(payload) {
    const title = String(payload.title || '').trim()
    const summary = String(payload.summary || '').trim()
    const content = String(payload.content || '').trim()
    if (!title || !content) {
      const error = new Error('Reading sarlavhasi va matni kiritilishi shart')
      error.status = 400
      throw error
    }
    const level = normalizeLevel(payload.level)
    const defaultFont = VALID_FONTS.has(payload.defaultFont) ? payload.defaultFont : 'serif'
    const wordCount = countWords(content)
    const vocabulary = normalizeVocabulary(payload.vocabulary)
    const id = sanitizeId(payload.id) || `reading-${crypto.randomUUID().slice(0, 8)}`
    const item = {
      id,
      title,
      summary: summary || content.slice(0, 110),
      level,
      content,
      wordCount,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 140)),
      defaultFont,
      vocabulary,
      createdAt: payload.createdAt || new Date().toISOString(),
    }

    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('readings')
          .upsert({
            id: item.id,
            title: item.title,
            summary: item.summary,
            level: item.level,
            content: item.content,
            word_count: item.wordCount,
            default_font: item.defaultFont,
            vocabulary_items: item.vocabulary,
            is_published: true,
          })
          .select('*')
          .single()
        if (error) throw error
        return mapReadingRow(data)
      },
      async () => {
        const db = await readLocalDb()
        if (!Array.isArray(db.readings)) db.readings = buildStarterReadings()
        const idx = db.readings.findIndex((r) => r.id === item.id)
        if (idx >= 0) db.readings[idx] = item
        else db.readings.unshift(item)
        await writeLocalDb(db)
        return mapReadingRow(item)
      },
    )
  },

  async deleteReading(rawId) {
    const id = sanitizeId(rawId)
    return runWithStore(
      async (sb) => {
        const { error } = await sb.from('readings').delete().eq('id', id)
        if (error) throw error
      },
      async () => {
        const db = await readLocalDb()
        if (!Array.isArray(db.readings)) return
        db.readings = db.readings.filter((r) => r.id !== id)
        await writeLocalDb(db)
      },
    )
  },

  async markReadingComplete({ email, readingId }) {
    const normalizedEmail = email.trim().toLowerCase()
    const readings = await this.listReadings()
    const reading = readings.find((r) => r.id === readingId)
    if (!reading) {
      const error = new Error('Reading topilmadi')
      error.status = 404
      throw error
    }
    const now = new Date().toISOString()

    return runWithStore(
      async (sb) => {
        const { data: profile, error: pErr } = await sb
          .from('profiles')
          .select('*')
          .eq('email', normalizedEmail)
          .single()
        if (pErr) throw pErr

        const prevRead = Array.isArray(profile.completed_readings) ? profile.completed_readings : []
        const nextRead = prevRead.includes(readingId) ? prevRead : [...prevRead, readingId]

        const existingWords = Array.isArray(profile.learned_words) ? profile.learned_words : []
        const wordMap = new Map(existingWords.map((w) => [String(w.word).toLowerCase(), w]))
        for (const vocab of reading.vocabulary || []) {
          const key = vocab.word.toLowerCase()
          if (!wordMap.has(key)) {
            wordMap.set(key, {
              word: vocab.word,
              pronunciation: vocab.pronunciation || '',
              translation: vocab.translation,
              partOfSpeech: vocab.partOfSpeech || 'word',
              episodeId: readingId,
              learnedAt: now,
            })
          }
        }
        const nextWords = Array.from(wordMap.values())

        const { error: uErr } = await sb
          .from('profiles')
          .update({ completed_readings: nextRead, learned_words: nextWords })
          .eq('id', profile.id)

        if (uErr) {
          const msg = String(uErr.message || uErr.details || '')
          const missingCol =
            uErr.code === '42703' ||
            uErr.code === 'PGRST204' ||
            msg.includes('completed_readings')
          if (!missingCol) throw uErr
          const { error: fallbackErr } = await sb
            .from('profiles')
            .update({ learned_words: nextWords })
            .eq('id', profile.id)
          if (fallbackErr) throw fallbackErr
        }

        return {
          completedReadings: nextRead,
          learnedWords: nextWords,
          learnedWordsCount: nextWords.length,
        }
      },
      async () => {
        const db = await readLocalDb()
        let user = db.users[normalizedEmail]
        if (!user) {
          user = {
            id: crypto.randomUUID(),
            email: normalizedEmail,
            name: normalizedEmail.split('@')[0],
            picture: null,
            role: normalizedEmail === config.adminEmail ? 'admin' : 'user',
            coins: 0,
            unlockedDay: 1,
            completedEpisodes: [],
            completedReadings: [],
            activeEpisodeId: null,
            activeStage: 'idle',
            learnedWords: [],
            language: 'UZ',
            theme: 'light',
            onboarded: false,
            createdAt: now,
            lastActiveDate: todayIsoDate(),
          }
          db.users[normalizedEmail] = user
        }
        const prevRead = Array.isArray(user.completedReadings) ? user.completedReadings : []
        if (!prevRead.includes(readingId)) prevRead.push(readingId)
        user.completedReadings = prevRead

        const wordMap = new Map((user.learnedWords || []).map((w) => [w.word.toLowerCase(), w]))
        for (const vocab of reading.vocabulary || []) {
          const key = vocab.word.toLowerCase()
          if (!wordMap.has(key)) {
            wordMap.set(key, {
              word: vocab.word,
              pronunciation: vocab.pronunciation || '',
              translation: vocab.translation,
              partOfSpeech: vocab.partOfSpeech || 'word',
              episodeId: readingId,
              learnedAt: now,
            })
          }
        }
        user.learnedWords = Array.from(wordMap.values())
        await writeLocalDb(db)
        return {
          completedReadings: user.completedReadings,
          learnedWords: user.learnedWords,
          learnedWordsCount: user.learnedWords.length,
        }
      },
    )
  },

  async listGifts() {
    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('gifts')
          .select('id, name, coins, image_url')
          .eq('is_active', true)
          .order('created_at', { ascending: true })
        if (error) throw error
        return (data || []).map((row) => ({
          id: row.id,
          name: row.name,
          coins: Number(row.coins),
          imageUrl: row.image_url || null,
        }))
      },
      async () => {
        const db = await readLocalDb()
        return db.gifts || []
      },
    )
  },

  async upsertGift(payload) {
    const id = payload.id ? String(payload.id) : null
    const name = String(payload.name || '').trim()
    const coins = Math.max(1, Number(payload.coins || 1))
    const imageUrl = payload.imageUrl ? String(payload.imageUrl).trim() : null
    if (!name) {
      const error = new Error('Sovg‘a nomini kiriting')
      error.status = 400
      throw error
    }

    return runWithStore(
      async (sb) => {
        if (id && !id.startsWith('gift-')) {
          const { data, error } = await sb
            .from('gifts')
            .update({ name, coins, image_url: imageUrl })
            .eq('id', id)
            .select('id, name, coins, image_url')
            .single()
          if (error) throw error
          return { id: data.id, name: data.name, coins: Number(data.coins), imageUrl: data.image_url }
        }
        const { data, error } = await sb
          .from('gifts')
          .insert({ name, coins, image_url: imageUrl, is_active: true })
          .select('id, name, coins, image_url')
          .single()
        if (error) throw error
        return { id: data.id, name: data.name, coins: Number(data.coins), imageUrl: data.image_url }
      },
      async () => {
        const db = await readLocalDb()
        const item = {
          id: id || `gift-${crypto.randomUUID().slice(0, 8)}`,
          name,
          coins,
          imageUrl,
        }
        const index = db.gifts.findIndex((g) => g.id === item.id)
        if (index >= 0) db.gifts[index] = item
        else db.gifts.push(item)
        await writeLocalDb(db)
        return item
      },
    )
  },

  async deleteGift(giftId) {
    return runWithStore(
      async (sb) => {
        const { error } = await sb.from('gifts').update({ is_active: false }).eq('id', giftId)
        if (error) throw error
      },
      async () => {
        const db = await readLocalDb()
        db.gifts = (db.gifts || []).filter((g) => g.id !== giftId)
        await writeLocalDb(db)
      },
    )
  },

  async saveGiftImage(giftId, file) {
    const extension = (file.originalname.split('.').pop() || 'png')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'png'
    const safeGiftId = sanitizeId(giftId) || 'gift'
    const objectPath = `gifts/${safeGiftId}-${Date.now()}.${extension}`

    return runWithStore(
      async (sb) => {
        const { error: uploadError } = await sb.storage
          .from('lemo-media')
          .upload(objectPath, file.buffer, {
            contentType: file.mimetype,
            cacheControl: '3600',
            upsert: true,
          })
        if (uploadError) throw uploadError
        const { data } = sb.storage.from('lemo-media').getPublicUrl(objectPath)
        return data.publicUrl
      },
      async () => {
        const folder = path.join(config.uploadsDir, 'gifts')
        await fs.mkdir(folder, { recursive: true })
        const fileName = `${safeGiftId}-${Date.now()}.${extension}`
        await fs.writeFile(path.join(folder, fileName), file.buffer)
        return `/uploads/gifts/${fileName}`
      },
    )
  },

  async createGiftOrder({ email, giftId, phone }) {
    const normalizedEmail = email.trim().toLowerCase()
    const cleanPhone = String(phone || '').trim()
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      const error = new Error('To‘g‘ri telefon raqamini kiriting')
      error.status = 400
      throw error
    }

    const gifts = await this.listGifts()
    const gift = gifts.find((g) => g.id === giftId)
    if (!gift) {
      const error = new Error('Sovg‘a topilmadi')
      error.status = 404
      throw error
    }

    return runWithStore(
      async (sb) => {
        const { data: profile, error: pErr } = await sb
          .from('profiles')
          .select('*')
          .eq('email', normalizedEmail)
          .single()
        if (pErr) throw pErr

        if (Number(profile.coins || 0) < gift.coins) {
          const error = new Error('Coin yetarli emas')
          error.status = 400
          throw error
        }

        const nextCoins = Number(profile.coins) - gift.coins
        const { error: uErr } = await sb
          .from('profiles')
          .update({ coins: nextCoins })
          .eq('id', profile.id)
        if (uErr) throw uErr

        const { data: order, error: oErr } = await sb
          .from('gift_orders')
          .insert({
            user_id: profile.id,
            gift_id: gift.id,
            gift_name: gift.name,
            coins_spent: gift.coins,
            phone: cleanPhone,
            status: 'pending',
          })
          .select('*')
          .single()
        if (oErr) throw oErr

        return { order, coins: nextCoins }
      },
      async () => {
        const db = await readLocalDb()
        const user = db.users[normalizedEmail]
        if (!user) {
          const error = new Error('Foydalanuvchi topilmadi')
          error.status = 404
          throw error
        }
        if (Number(user.coins || 0) < gift.coins) {
          const error = new Error('Coin yetarli emas')
          error.status = 400
          throw error
        }
        user.coins = Number(user.coins) - gift.coins
        const order = {
          id: `order-${crypto.randomUUID().slice(0, 8)}`,
          userEmail: user.email,
          userName: user.name,
          giftId: gift.id,
          giftName: gift.name,
          coinsSpent: gift.coins,
          phone: cleanPhone,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
        db.giftOrders.unshift(order)
        await writeLocalDb(db)
        return { order, coins: user.coins }
      },
    )
  },

  async listGiftOrders() {
    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('gift_orders')
          .select('id, gift_id, gift_name, coins_spent, phone, status, created_at, profiles(email, full_name), gifts(name, coins)')
          .order('created_at', { ascending: false })
        if (error) throw error
        return (data || []).map((row) => ({
          id: row.id,
          userEmail: row.profiles?.email || '',
          userName: row.profiles?.full_name || row.profiles?.email || 'Foydalanuvchi',
          giftId: row.gift_id,
          giftName: row.gift_name || row.gifts?.name || 'Sovg‘a',
          coinsSpent: Number(row.coins_spent || row.gifts?.coins || 0),
          phone: row.phone,
          status: row.status,
          createdAt: row.created_at,
        }))
      },
      async () => {
        const db = await readLocalDb()
        return db.giftOrders || []
      },
    )
  },

  async updateGiftOrderStatus(orderId, status) {
    const allowed = new Set(['pending', 'contacted', 'completed', 'cancelled'])
    if (!allowed.has(status)) {
      const error = new Error('Noto‘g‘ri buyurtma holati')
      error.status = 400
      throw error
    }
    return runWithStore(
      async (sb) => {
        const { data, error } = await sb
          .from('gift_orders')
          .update({ status })
          .eq('id', orderId)
          .select('*')
          .single()
        if (error) throw error
        return data
      },
      async () => {
        const db = await readLocalDb()
        const order = db.giftOrders.find((o) => o.id === orderId)
        if (!order) {
          const error = new Error('Buyurtma topilmadi')
          error.status = 404
          throw error
        }
        order.status = status
        await writeLocalDb(db)
        return order
      },
    )
  },

  async getAdminAnalytics() {
    const today = todayIsoDate()
    return runWithStore(
      async (sb) => {
        const [
          { data: users, error: uErr },
          { count: activeToday },
          { count: completedLessons },
          { count: episodesCount },
          { count: pendingOrders },
        ] = await Promise.all([
          sb
            .from('profiles')
            .select('id, email, full_name, avatar_url, role, coins, unlocked_day, last_active_date, created_at')
            .order('created_at', { ascending: false }),
          sb.from('daily_visits').select('*', { count: 'exact', head: true }).eq('visit_date', today),
          sb.from('lesson_progress').select('*', { count: 'exact', head: true }),
          sb.from('episodes').select('*', { count: 'exact', head: true }),
          sb.from('gift_orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        ])
        if (uErr) throw uErr

        return {
          totalUsers: (users || []).length,
          activeToday: activeToday || 0,
          completedLessons: completedLessons || 0,
          totalEpisodes: episodesCount || 0,
          pendingOrders: pendingOrders || 0,
          users: (users || []).map((u) => ({
            id: u.id,
            email: u.email,
            name: u.full_name || u.email,
            picture: u.avatar_url || null,
            role: u.role,
            coins: Number(u.coins || 0),
            unlockedDay: Number(u.unlocked_day || 1),
            lastActiveDate: u.last_active_date || null,
            createdAt: u.created_at,
          })),
        }
      },
      async () => {
        const db = await readLocalDb()
        const usersList = Object.values(db.users || {})
        const activeToday = (db.dailyVisits || []).filter((v) => v.date === today).length
        const completedLessons = usersList.reduce(
          (sum, u) => sum + (u.completedEpisodes ? u.completedEpisodes.length : 0),
          0,
        )
        const pendingOrders = (db.giftOrders || []).filter((o) => o.status === 'pending').length

        return {
          totalUsers: usersList.length,
          activeToday,
          completedLessons,
          totalEpisodes: (db.episodes || []).length,
          pendingOrders,
          users: usersList
            .map((u) => ({
              id: u.id,
              email: u.email,
              name: u.name,
              picture: u.picture || null,
              role: u.role,
              coins: Number(u.coins || 0),
              unlockedDay: Number(u.unlockedDay || 1),
              lastActiveDate: u.lastActiveDate || null,
              createdAt: u.createdAt,
            }))
            .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
        }
      },
    )
  },
}
