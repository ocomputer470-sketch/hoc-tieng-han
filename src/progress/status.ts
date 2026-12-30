import type { ProgressData } from './store'

export type LetterStatus = 'new' | 'learning' | 'known'

/** Trả lời đúng liên tiếp bấy nhiêu lần gần nhất thì coi là đã thuộc. */
export const KNOWN_STREAK = 3

export function letterStatus(data: ProgressData, letterId: string): LetterStatus {
  const answers = data.answers.filter((a) => a.letterId === letterId)
  const recent = answers.slice(-KNOWN_STREAK)
  if (recent.length === KNOWN_STREAK && recent.every((a) => a.correct)) return 'known'
  return answers.length > 0 || data.seen.includes(letterId) ? 'learning' : 'new'
}

/** Tự viết trọn chữ mà không sai nét nào, ít nhất một lần. */
export const canWrite = (data: ProgressData, letterId: string) =>
  data.writings.some((w) => w.letterId === letterId && w.mode === 'free' && w.misses === 0)

/** Tự gõ không nhìn gợi ý mà không sai phím nào, ít nhất một lần. */
export const canType = (data: ProgressData, letterId: string) =>
  data.writings.some((w) => w.letterId === letterId && w.mode === 'type-free' && w.misses === 0)
