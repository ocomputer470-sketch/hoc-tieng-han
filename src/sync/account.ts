import { useSyncExternalStore } from 'react'
import type { LocalStore } from '../progress/browserStore'
import { FIREBASE_CONFIG } from './config'
import { startSync, type SyncStatus } from './sync'

/** Đánh dấu máy này đang đăng nhập, để lần sau mở web là tự khớp. */
const FLAG = 'hoc-tieng-han:signed-in'
// Chỉ dùng khi chạy thử với Firebase giả lập trên máy: VITE_EMULATOR=1 npm run dev
const EMULATOR = Boolean(import.meta.env.VITE_EMULATOR)
const CONFIG = EMULATOR ? { apiKey: 'demo', projectId: 'demo-hangul', authDomain: 'localhost' } : FIREBASE_CONFIG

export interface AccountState {
  /** idle: chưa tải phần đăng nhập. ready: bấm đăng nhập được. broken: không tải được. */
  phase: 'idle' | 'loading' | 'ready' | 'broken'
  user: { email: string } | null
  sync: SyncStatus
  signInFailed: boolean
}

let state: AccountState = { phase: 'idle', user: null, sync: 'syncing', signInFailed: false }
let store: LocalStore
let api: ReturnType<typeof import('./firebase')['connect']> | null = null
const listeners = new Set<() => void>()

function set(next: Partial<AccountState>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

/** Có cấu hình Firebase thì mới hiện phần đăng nhập. */
export const accountEnabled = CONFIG !== null

export function startAccount(local: LocalStore) {
  store = local
  try {
    if (localStorage.getItem(FLAG)) void loadAccount()
  } catch {
    // Trình duyệt chặn lưu trữ: coi như chưa đăng nhập.
  }
}

/** Tải sẵn phần đăng nhập. Phải xong trước khi bấm nút, vì Safari chặn cửa sổ Google nếu nó mở chậm. */
export async function loadAccount() {
  if (!CONFIG || state.phase === 'loading' || state.phase === 'ready') return
  set({ phase: 'loading' })
  try {
    api = (await import('./firebase')).connect(CONFIG, EMULATOR)
  } catch {
    set({ phase: 'broken' })
    return
  }
  let stop = () => {}
  api.onUser((user) => {
    stop()
    stop = () => {}
    if (user) {
      set({ phase: 'ready', user: { email: user.email ?? '' }, sync: 'syncing', signInFailed: false })
      try {
        localStorage.setItem(FLAG, '1')
        store.setOwner(user.uid)
        stop = startSync(store, api!.cloudOf(user), (sync) => set({ sync }))
      } catch {
        set({ sync: 'failed' })
      }
    } else {
      set({ phase: 'ready', user: null })
      try {
        localStorage.removeItem(FLAG)
      } catch {
        // Không lưu được thì cũng không có gì để xoá.
      }
    }
  })
}

export async function signIn() {
  set({ signInFailed: false })
  try {
    await api!.signIn()
  } catch (e) {
    const code = (e as { code?: string }).code
    // Người học tự đóng cửa sổ Google thì không phải lỗi.
    if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') set({ signInFailed: true })
  }
}

export const signOut = () => api!.signOut()

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useAccount = () => useSyncExternalStore(subscribe, () => state)
