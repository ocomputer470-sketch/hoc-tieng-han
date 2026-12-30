import type { Lang } from '../content/types'
import type { TypeMode } from '../typing/TypingPractice'
import type { WriteMode } from '../writing/grade'
import { DEFAULT_THEME, type Theme } from '../theme/themes'

/** Cách tập chữ: gõ bàn phím hay viết tay */
export type Tool = 'type' | 'hand'
export type QuizMode = 'look' | 'listen'

export interface Answer {
  letterId: string
  mode: QuizMode
  chosenId: string
  correct: boolean
  /** Thời điểm trả lời, dạng ISO */
  at: string
}

/** Một lần viết tay hoặc gõ phím xong cả chữ */
export interface Writing {
  letterId: string
  mode: WriteMode | TypeMode
  /** Số nét phải viết lại, hoặc số phím bấm sai */
  misses: number
  at: string
}

export interface ProgressData {
  lang: Lang
  theme: Theme
  /** null là chưa chọn, web tự đoán theo thiết bị */
  tool: Tool | null
  /** ID các chữ đã mở thẻ */
  seen: string[]
  /** Toàn bộ lịch sử trả lời, để sau này làm phần ôn thông minh */
  answers: Answer[]
  /** Lịch sử tập viết và tập gõ */
  writings: Writing[]
}

/**
 * Lớp trung gian lưu tiến độ. Giao diện chỉ biết đến interface này.
 * Khi chuyển sang database (giai đoạn 6), viết một bản khác rồi đổi ở main.tsx.
 */
export interface ProgressStore {
  load(): Promise<ProgressData>
  setLang(lang: Lang): Promise<void>
  setTheme(theme: Theme): Promise<void>
  setTool(tool: Tool): Promise<void>
  markSeen(letterId: string): Promise<void>
  addAnswer(answer: Answer): Promise<void>
  addWriting(writing: Writing): Promise<void>
}

export const emptyProgress = (): ProgressData => ({ lang: 'vi', theme: DEFAULT_THEME, tool: null, seen: [], answers: [], writings: [] })
