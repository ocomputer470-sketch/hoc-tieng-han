import { isTheme } from '../theme/themes'
import { emptyProgress, type ProgressData, type ProgressStore } from './store'

const KEY = 'hoc-tieng-han:v1'

/** Lưu tiến độ trong localStorage của trình duyệt. */
export function createBrowserStore(storage: () => Storage = () => window.localStorage): ProgressStore {
  function read(): ProgressData {
    const raw = storage().getItem(KEY)
    if (!raw) return emptyProgress()
    let saved: Partial<ProgressData> | null
    try {
      saved = JSON.parse(raw)
    } catch {
      return emptyProgress()
    }
    const base = emptyProgress()
    return {
      lang: saved?.lang === 'ko' || saved?.lang === 'en' ? saved.lang : base.lang,
      theme: isTheme(saved?.theme) ? saved.theme : base.theme,
      tool: saved?.tool === 'type' || saved?.tool === 'hand' ? saved.tool : base.tool,
      seen: Array.isArray(saved?.seen) ? saved.seen : base.seen,
      answers: Array.isArray(saved?.answers) ? saved.answers : base.answers,
      writings: Array.isArray(saved?.writings) ? saved.writings : base.writings,
    }
  }

  // Đọc lại trước mỗi lần ghi để hai tab đang mở không ghi đè lên nhau.
  function change(fn: (d: ProgressData) => ProgressData) {
    storage().setItem(KEY, JSON.stringify(fn(read())))
  }

  return {
    async load() {
      return read()
    },
    async setLang(lang) {
      change((d) => ({ ...d, lang }))
    },
    async setTheme(theme) {
      change((d) => ({ ...d, theme }))
    },
    async setTool(tool) {
      change((d) => ({ ...d, tool }))
    },
    async markSeen(id) {
      change((d) => (d.seen.includes(id) ? d : { ...d, seen: [...d.seen, id] }))
    },
    async addAnswer(answer) {
      change((d) => ({ ...d, answers: [...d.answers, answer] }))
    },
    async addWriting(writing) {
      change((d) => ({ ...d, writings: [...d.writings, writing] }))
    },
  }
}
