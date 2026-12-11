import { useEffect, useState } from 'react'

/**
 * Web-layer screen capture & content leak deterrent.
 * Note: Browser apps cannot block OS-level hardware screenshots natively;
 * when wrapped with Capacitor/Android FLAG_SECURE or iOS PrivacyScreen,
 * this pairs with native OS blocking for full device-level protection.
 */
export function useScreenShield(active: boolean) {
  const [obscured, setObscured] = useState(false)

  useEffect(() => {
    if (!active) return

    const onVisibility = () => {
      if (document.hidden) setObscured(true)
      else setTimeout(() => setObscured(false), 350)
    }

    const onBlur = () => setObscured(true)
    const onFocus = () => setTimeout(() => setObscured(false), 250)

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const isPrintScreen = event.key === 'PrintScreen'
      const isInspect =
        event.key === 'F12' ||
        ((event.ctrlKey || event.metaKey) && event.shiftKey && ['i', 'j', 'c', 's'].includes(key)) ||
        ((event.ctrlKey || event.metaKey) && ['u', 's'].includes(key))

      if (isPrintScreen || isInspect) {
        event.preventDefault()
        setObscured(true)
        if (isPrintScreen && navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText('').catch(() => {})
        }
        setTimeout(() => setObscured(false), 1800)
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', onFocus)
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [active])

  return obscured
}

export function speakWord(word: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = 'en-US'
    utterance.rate = 0.92
    window.speechSynthesis.speak(utterance)
  } catch {
    // Speech synthesis unavailable
  }
}
