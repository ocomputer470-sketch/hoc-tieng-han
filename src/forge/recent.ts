import { QUIZ_LENGTH } from '../quiz/quiz'

// Chỉ để đề đỡ lặp và để nghỉ giữa chừng, nên giữ riêng trên máy này, không khớp giữa các máy.
const RECENT = 'hoc-tieng-han:recent'
const PAUSED = 'hoc-tieng-han:paused'
const RUNS = 3

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Trình duyệt không cho lưu: web đã báo ở chỗ khác.
  }
}

/** Các câu của 3 lượt gần nhất, câu vừa gặp đứng cuối. */
export const recentAsks = (quiz: string): string[] => read<Record<string, string[][]>>(RECENT)?.[quiz]?.flat() ?? []
export const rememberAsks = (quiz: string, ids: string[]) => {
  const all = read<Record<string, string[][]>>(RECENT) ?? {}
  write(RECENT, { ...all, [quiz]: [...(all[quiz] ?? []), ids].slice(-RUNS) })
}

/** Bài trắc nghiệm đang nghỉ giữa chừng, lưu bằng ID chữ. */
export interface Paused {
  questions: { letter: string; mode: 'look' | 'listen'; options: string[] }[]
  picks: string[]
}
export const pausedQuiz = (): Paused | null => {
  const p = read<Paused>(PAUSED)
  return p && Array.isArray(p.questions) && Array.isArray(p.picks) && p.questions.length <= QUIZ_LENGTH && p.picks.length < p.questions.length ? p : null
}
export const savePaused = (paused: Paused | null) => write(PAUSED, paused)
