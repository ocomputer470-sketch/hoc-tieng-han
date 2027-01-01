import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '../content/types'
import type { Theme } from '../theme/themes'
import { emptyProgress, type Answer, type ForgeEvent, type ProgressData, type ProgressStore, type Tool, type Writing } from './store'

interface ProgressApi {
  data: ProgressData
  /** true khi trình duyệt không cho lưu (chế độ ẩn danh, hết chỗ...) */
  saveFailed: boolean
  setLang(lang: Lang): void
  setTheme(theme: Theme): void
  setTool(tool: Tool): void
  markSeen(letterId: string): void
  addAnswer(answer: Answer): void
  addWriting(writing: Writing): void
  addForge(events: ForgeEvent[]): void
}

const Ctx = createContext<ProgressApi | null>(null)

export function ProgressProvider({ store, children }: { store: ProgressStore; children: ReactNode }) {
  const [data, setData] = useState<ProgressData | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    store.load().then(setData, () => {
      setSaveFailed(true)
      setData(emptyProgress())
    })
    return store.subscribe(setData)
  }, [store])

  const actions = useMemo(() => {
    // Cập nhật màn hình ngay, rồi lưu phía sau.
    const update = (fn: (d: ProgressData) => ProgressData, save: () => Promise<void>) => {
      setData((d) => (d ? fn(d) : d))
      save().catch(() => setSaveFailed(true))
    }
    return {
      setLang: (lang: Lang) => update((d) => ({ ...d, lang }), () => store.setLang(lang)),
      setTheme: (theme: Theme) => update((d) => ({ ...d, theme }), () => store.setTheme(theme)),
      setTool: (tool: Tool) => update((d) => ({ ...d, tool }), () => store.setTool(tool)),
      markSeen: (id: string) =>
        update((d) => (d.seen.includes(id) ? d : { ...d, seen: [...d.seen, id] }), () => store.markSeen(id)),
      addAnswer: (a: Answer) => update((d) => ({ ...d, answers: [...d.answers, a] }), () => store.addAnswer(a)),
      addWriting: (w: Writing) => update((d) => ({ ...d, writings: [...d.writings, w] }), () => store.addWriting(w)),
      addForge: (e: ForgeEvent[]) => update((d) => ({ ...d, forge: [...d.forge, ...e] }), () => store.addForge(e)),
    }
  }, [store])

  if (!data) return null
  return <Ctx.Provider value={{ data, saveFailed, ...actions }}>{children}</Ctx.Provider>
}

export function useProgress(): ProgressApi {
  const api = useContext(Ctx)
  if (!api) throw new Error('useProgress phải nằm trong ProgressProvider')
  return api
}
