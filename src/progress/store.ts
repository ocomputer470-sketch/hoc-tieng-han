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

/**
 * Một việc ở xưởng rèn. Chỉ thêm, không sửa: số món còn lại tính từ số lần rèn trừ số lần dùng,
 * nên hai máy cùng rèn, cùng dùng lúc mất mạng thì gộp lại vẫn đúng.
 */
export interface ForgeEvent {
  /** recipe: mở công thức · made: rèn xong · fine: nâng cấp đồ thường thành dùng mãi · shiny: bản lấp lánh · used: dùng hết một món */
  kind: (typeof FORGE_KINDS)[number]
  /** ID trong src/forge/items.ts */
  item: string
  at: string
}
export const FORGE_KINDS = ['recipe', 'made', 'fine', 'shiny', 'used'] as const

export interface ProgressData {
  lang: Lang
  theme: Theme
  /** Lần cuối chọn ngôn ngữ hoặc chủ đề, dạng ISO. Rỗng là chưa chọn bao giờ */
  prefsAt: string
  /** null là chưa chọn, web tự đoán theo thiết bị */
  tool: Tool | null
  /** ID các chữ đã mở thẻ */
  seen: string[]
  /** Toàn bộ lịch sử trả lời, để sau này làm phần ôn thông minh */
  answers: Answer[]
  /** Lịch sử tập viết và tập gõ */
  writings: Writing[]
  /** Công thức và món đồ ở xưởng rèn */
  forge: ForgeEvent[]
}

/**
 * Lớp trung gian lưu tiến độ. Giao diện chỉ biết đến interface này.
 * Bản đang dùng lưu trên trình duyệt; đăng nhập thì src/sync giữ cho nó khớp với tài khoản.
 */
export interface ProgressStore {
  load(): Promise<ProgressData>
  setLang(lang: Lang): Promise<void>
  setTheme(theme: Theme): Promise<void>
  setTool(tool: Tool): Promise<void>
  markSeen(letterId: string): Promise<void>
  addAnswer(answer: Answer): Promise<void>
  addWriting(writing: Writing): Promise<void>
  addForge(events: ForgeEvent[]): Promise<void>
  /** Báo dữ liệu mới sau mỗi lần ghi, kể cả khi thay đổi đến từ máy khác */
  subscribe(listener: (data: ProgressData) => void): () => void
}

export const emptyProgress = (): ProgressData => ({ lang: 'vi', theme: DEFAULT_THEME, prefsAt: '', tool: null, seen: [], answers: [], writings: [], forge: [] })
