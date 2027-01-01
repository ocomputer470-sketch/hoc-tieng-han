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
  /** Tài khoản mà tiến độ đang hiện thuộc về, null là chưa đăng nhập */
  owner(): string | null
  /**
   * Chuyển sang tiến độ của một tài khoản khi đăng nhập. `carry`: mang luôn tiến độ học lúc chưa đăng nhập vào tài khoản đó.
   * Không mang thì cất riêng, đăng xuất sẽ thấy lại.
   */
  setOwner(uid: string, carry?: boolean): void
  /** Đăng xuất: cất tiến độ của tài khoản đi, kể cả phần chưa kịp gửi, để lần đăng nhập sau gửi tiếp */
  clearOwner(): void
}

/** Lưu tiến độ trong localStorage của trình duyệt. */
export function createBrowserStore(storage: () => Storage = () => window.localStorage): LocalStore {
  const read = () => parse(storage().getItem(KEY))
  const owner = () => storage().getItem(OWNER)
  const stash = (uid: string | null) => `${KEY}:${uid ?? 'guest'}`

  function parse(raw: string | null): ProgressData {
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
      forge: Array.isArray(saved?.forge) ? saved.forge : base.forge,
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
    owner,
    setOwner(uid, carry = true) {
      if (owner() !== uid) {
        const current = read()
        const kept = parse(storage().getItem(stash(uid)))
        const guest = owner() === null
        storage().setItem(stash(owner()), JSON.stringify(guest && carry ? emptyProgress() : current))
        storage().setItem(KEY, JSON.stringify({ ...(guest && carry ? merge(kept, current) : kept), tool: current.tool }))
        storage().setItem(OWNER, uid)
      }
      notify()
    },
    clearOwner() {
      const uid = owner()
      if (uid !== null) {
        const current = read()
        storage().setItem(stash(uid), JSON.stringify(current))
        // Giữ nguyên ngôn ngữ và chủ đề đang nhìn thấy, nhưng không coi đó là lựa chọn mới của người đăng nhập sau.
        const { lang, theme, tool } = current
        storage().setItem(KEY, JSON.stringify({ ...parse(storage().getItem(stash(null))), lang, theme, tool, prefsAt: '' }))
        storage().removeItem(OWNER)
      }
      // Thẻ trình duyệt khác có thể đã đăng xuất trước, thẻ này vẫn phải vẽ lại.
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
    async addForge(events) {
      change((d) => ({ ...d, forge: [...d.forge, ...events] }))
    },
  }
}
