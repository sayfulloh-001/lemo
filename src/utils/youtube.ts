export function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null
  const trimmed = url.trim()
  try {
    const parsed = new URL(trimmed)
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      return id || null
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        return parsed.searchParams.get('v')
      }
      const parts = parsed.pathname.split('/').filter(Boolean)
      if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
        return parts[1]
      }
    }
  } catch {
    return null
  }
  return null
}

export function extractVimeoId(url?: string | null): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url.trim())
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const parts = parsed.pathname.split('/').filter(Boolean)
      const numeric = [...parts].reverse().find((seg) => /^\d+$/.test(seg))
      return numeric || null
    }
  } catch {
    return null
  }
  return null
}

export type YTPlayerInstance = {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  setPlaybackRate: (rate: number) => void
  getPlaybackRate: () => number
  getCurrentTime: () => number
  getDuration: () => number
  unloadModule?: (moduleName: string) => void
  setOption?: (module: string, option: string, value: unknown) => void
  destroy: () => void
}

type YTGlobal = {
  Player: new (
    el: HTMLElement | string,
    options: {
      videoId: string
      host?: string
      width?: string | number
      height?: string | number
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void
        onPlaybackRateChange?: (event: { data: number; target: YTPlayerInstance }) => void
        onApiChange?: (event: { target: YTPlayerInstance }) => void
        onError?: (event: { data: number }) => void
      }
    },
  ) => YTPlayerInstance
  PlayerState: {
    ENDED: number
    PLAYING: number
    PAUSED: number
  }
}

declare global {
  interface Window {
    YT?: YTGlobal
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytPromise: Promise<YTGlobal> | null = null

export function loadYouTubeApi(): Promise<YTGlobal> {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytPromise) return ytPromise

  ytPromise = new Promise<YTGlobal>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.()
      if (window.YT?.Player) resolve(window.YT)
    }

    // Fallback poll in case iframe_api script already finished before callback bound
    const poll = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(poll)
        resolve(window.YT)
      }
    }, 150)

    const timeout = window.setTimeout(() => {
      window.clearInterval(poll)
      if (!window.YT?.Player) {
        ytPromise = null
        reject(new Error('YouTube pleyer yuklanmadi'))
      }
    }, 15000)

    const origResolve = resolve
    resolve = (yt) => {
      window.clearInterval(poll)
      window.clearTimeout(timeout)
      origResolve(yt)
    }

    if (!document.querySelector('script[data-yt-iframe-api]')) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.setAttribute('data-yt-iframe-api', '1')
      document.head.appendChild(script)
    }
  })

  return ytPromise
}
