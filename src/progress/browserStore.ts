import { isTheme } from '../theme/themes'
import { merge, type Shared } from './merge'
import { emptyProgress, type ProgressData, type ProgressStore } from './store'

const KEY = 'hoc-tieng-han:v1'
/** Tài khoản mà tiến độ trên máy này thuộc về */
const OWNER = 'hoc-tieng-han:owner'
/** Bản cũ chưa ghi giờ chọn chủ đề: coi là đã chọn từ rất lâu, nhưng vẫn hơn máy chưa chọn gì. */
const LONG_AGO = '2000-01-01T00:00:00.000Z'

/** Những việc chỉ phần khớp tài khoản cần đến */
export interface LocalStore extends ProgressStore {
  read(): ProgressData
  /** Thêm tiến độ từ máy khác vào máy này */
  mergeIn(theirs: Shared): void
  /**
   * Gắn tiến độ với tài khoản. `carry` là mang tiến độ đang có sang tài khoản đó.
   * Mặc định chỉ mang khi tiến độ chưa thuộc về ai. Không mang thì cất riêng, để không trộn hai người.
   */
  setOwner(uid: string, carry?: boolean): void
}

/** Lưu tiến độ trong localStorage của trình duyệt. */
export function createBrowserStore(storage: () => Storage = () => window.localStorage): LocalStore {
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
    const lang = saved?.lang === 'ko' || saved?.lang === 'en' ? saved.lang : base.lang
    const theme = isTheme(saved?.theme) ? saved.theme : base.theme
    const chosen = lang !== base.lang || theme !== base.theme
    return {
      lang,
      theme,
      prefsAt: typeof saved?.prefsAt === 'string' ? saved.prefsAt : chosen ? LONG_AGO : base.prefsAt,
      tool: saved?.tool === 'type' || saved?.tool === 'hand' ? saved.tool : base.tool,
      seen: Array.isArray(saved?.seen) ? saved.seen : base.seen,
      answers: Array.isArray(saved?.answers) ? saved.answers : base.answers,
      writings: Array.isArray(saved?.writings) ? saved.writings : base.writings,
    }
  }

  // Đọc lại trước mỗi lần ghi để hai tab đang mở không ghi đè lên nhau.
  function change(fn: (d: ProgressData) => ProgressData) {
    const before = read()
    const after = fn(before)
    if (after === before) return
    storage().setItem(KEY, JSON.stringify(after))
    notify()
  }

  const listeners = new Set<(d: ProgressData) => void>()
  const notify = () => listeners.forEach((l) => l(read()))
  const now = () => new Date().toISOString()

  return {
    read,
    mergeIn: (theirs) => change((d) => merge(d, theirs)),
    setOwner(uid, carry) {
      const owner = storage().getItem(OWNER)
      if (owner === uid) return
      if (!(carry ?? !owner)) {
        storage().setItem(`${KEY}:${owner ?? 'guest'}`, JSON.stringify(read()))
        const kept = storage().getItem(`${KEY}:${uid}`)
        storage().setItem(KEY, kept ?? JSON.stringify(emptyProgress()))
      }
      storage().setItem(OWNER, uid)
      notify()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    async load() {
      return read()
    },
    async setLang(lang) {
      change((d) => ({ ...d, lang, prefsAt: now() }))
    },
    async setTheme(theme) {
      change((d) => ({ ...d, theme, prefsAt: now() }))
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
