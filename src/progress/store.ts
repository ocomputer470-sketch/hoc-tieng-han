import type { Lang } from '../content/types'

export type QuizMode = 'look' | 'listen'

export interface Answer {
  letterId: string
  mode: QuizMode
  chosenId: string
  correct: boolean
  /** Thời điểm trả lời, dạng ISO */
  at: string
}

export interface ProgressData {
  lang: Lang
  /** ID các chữ đã mở thẻ */
  seen: string[]
  /** Toàn bộ lịch sử trả lời, để sau này làm phần ôn thông minh */
  answers: Answer[]
}

/**
 * Lớp trung gian lưu tiến độ. Giao diện chỉ biết đến interface này.
 * Khi chuyển sang database (giai đoạn 6), viết một bản khác rồi đổi ở main.tsx.
 */
export interface ProgressStore {
  load(): Promise<ProgressData>
  setLang(lang: Lang): Promise<void>
  markSeen(letterId: string): Promise<void>
  addAnswer(answer: Answer): Promise<void>
}

export const emptyProgress = (): ProgressData => ({ lang: 'vi', seen: [], answers: [] })
