import { useSyncExternalStore } from 'react'
import { recordingOf } from './recordings'
import { rankKoreanVoices } from './voices'

/** ready: có giọng Hàn · missing: máy chưa cài giọng Hàn · unknown: trình duyệt chưa cho biết */
export type SpeechStatus = 'ready' | 'missing' | 'unknown' | 'unsupported'

const synth: SpeechSynthesis | undefined = typeof window === 'undefined' ? undefined : window.speechSynthesis
const listeners = new Set<() => void>()
let status: SpeechStatus = synth ? 'unknown' : 'unsupported'
/** Giọng tiếng Hàn, hay nhất đứng đầu */
let korean: SpeechSynthesisVoice[] = []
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
  korean = rankKoreanVoices(voices)
  setStatus(korean.length > 0 ? 'ready' : 'missing')
}

if (synth) {
  refresh()
  synth.addEventListener?.('voiceschanged', refresh)
}

// Dùng chung một thẻ audio, để bấm nút khác thì tiếng đang phát dừng lại.
let player: HTMLAudioElement | undefined

export function speak(text: string) {
  if (synth && (synth.speaking || synth.pending)) synth.cancel()
  player?.pause()
  const url = recordingOf(text)
  if (!url) return speakWithDevice(text)
  const audio = (player ??= new Audio())
  audio.src = url
  audio.play().catch((e: DOMException) => {
    // AbortError: người dùng đã bấm nút khác. Còn lại (mất mạng...) thì để máy đọc.
    if (e.name !== 'AbortError') speakWithDevice(text)
  })
}

function speakWithDevice(text: string) {
  if (synth) say(synth, text, korean[0])
}

function say(engine: SpeechSynthesis, text: string, voice: SpeechSynthesisVoice | undefined) {
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ko-KR'
  if (voice) u.voice = voice
  u.rate = 0.8
  u.onerror = (e) => {
    if (e.error === 'canceled' || e.error === 'interrupted' || e.error === 'not-allowed') return
    // Giọng tự nhiên của Edge cần mạng. Mất mạng thì đọc bằng giọng có sẵn trong máy.
    const local = korean.find((v) => v.localService)
    if (voice && !voice.localService && local) say(engine, text, local)
    else if (e.error === 'language-unavailable' || e.error === 'voice-unavailable') setStatus('missing')
  }
  current = u
  engine.speak(current)
}

/** Máy đọc được chữ đơn. Từ có file ghi sẵn thì luôn nghe được, xem recordingOf. */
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
