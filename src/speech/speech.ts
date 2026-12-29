import { useSyncExternalStore } from 'react'

/** ready: có giọng Hàn · missing: máy chưa cài giọng Hàn · unknown: trình duyệt chưa cho biết */
export type SpeechStatus = 'ready' | 'missing' | 'unknown' | 'unsupported'

const synth: SpeechSynthesis | undefined = typeof window === 'undefined' ? undefined : window.speechSynthesis
const listeners = new Set<() => void>()
let status: SpeechStatus = synth ? 'unknown' : 'unsupported'
let voice: SpeechSynthesisVoice | undefined
// Giữ tham chiếu, nếu không Chrome có thể dọn mất câu đang đọc.
let current: SpeechSynthesisUtterance | undefined

function setStatus(next: SpeechStatus) {
  if (next === status) return
  status = next
  listeners.forEach((l) => l())
}

function refresh() {
  const voices = synth?.getVoices() ?? []
  if (voices.length === 0) return
  const korean = voices.filter((v) => /^ko([-_]|$)/i.test(v.lang))
  voice = korean.find((v) => v.default) ?? korean[0]
  setStatus(voice ? 'ready' : 'missing')
}

if (synth) {
  refresh()
  synth.addEventListener?.('voiceschanged', refresh)
}

export function speak(text: string) {
  if (!synth) return
  if (synth.speaking || synth.pending) synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ko-KR'
  if (voice) u.voice = voice
  u.rate = 0.8
  u.onerror = (e) => {
    if (e.error === 'language-unavailable' || e.error === 'voice-unavailable') setStatus('missing')
  }
  current = u
  synth.speak(current)
}

export const canHear = (s: SpeechStatus) => s === 'ready' || s === 'unknown'

export function useSpeechStatus(): SpeechStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => status,
  )
}
