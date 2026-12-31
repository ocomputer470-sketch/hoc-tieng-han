import { useSyncExternalStore } from 'react'
import type { LocalStore } from '../progress/browserStore'
import { FIREBASE_CONFIG } from './config'
import { startSync, type SyncStatus } from './sync'
import { nameOf } from './username'

/** Tên đang đăng nhập trên máy này, để lần sau mở web là hiện tên ngay và tự khớp. Bản cũ ghi '1'. */
const FLAG = 'hoc-tieng-han:signed-in'
// Chỉ dùng khi chạy thử với Firebase giả lập trên máy: VITE_EMULATOR=1 npm run dev
const EMULATOR = Boolean(import.meta.env.VITE_EMULATOR)
const CONFIG = EMULATOR ? { apiKey: 'demo', projectId: 'demo-hangul', authDomain: 'localhost' } : FIREBASE_CONFIG

export interface AccountState {
  /** idle: chưa tải phần đăng nhập. ready: bấm đăng nhập được. broken: không tải được. */
  phase: 'idle' | 'loading' | 'ready' | 'broken'
  user: { name: string } | null
  sync: SyncStatus
}

let state: AccountState = { phase: 'idle', user: null, sync: 'syncing' }
let store: LocalStore
/** Lựa chọn khi đăng nhập: có mang tiến độ học lúc chưa đăng nhập vào tài khoản không */
let carry: boolean | undefined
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
    const name = localStorage.getItem(FLAG)
    if (name) {
      set({ user: { name: name === '1' ? '' : name } })
      void loadAccount()
    } else store.clearOwner()
  } catch {
    // Trình duyệt chặn lưu trữ: coi như chưa đăng nhập.
  }
}

/** Tải phần đăng nhập khi cần. */
export async function loadAccount() {
  if (!CONFIG || state.phase === 'loading' || state.phase === 'ready') return
  set({ phase: 'loading' })
  try {
    api = (await import('./firebase')).connect(CONFIG, EMULATOR)
  } catch {
    set({ phase: 'broken', sync: 'offline' })
    return
  }
  let stop = () => {}
  api.onUser((user) => {
    stop()
    stop = () => {}
    if (user) {
      const name = nameOf(user.email)
      set({ phase: 'ready', user: { name }, sync: 'syncing' })
      try {
        localStorage.setItem(FLAG, name)
        store.setOwner(user.uid, carry)
        carry = undefined
        stop = startSync(user.uid, store, api!.cloudOf(user), (sync) => set({ sync }))
      } catch {
        set({ sync: 'failed' })
      }
    } else {
      set({ phase: 'ready', user: null })
      try {
        localStorage.removeItem(FLAG)
        store.clearOwner()
      } catch {
        // Không lưu được thì cũng không có gì để xoá.
      }
    }
  })
}

/** Kết quả một lần bấm trong khung đăng nhập. `other` là lỗi chưa biết trước. */
export type SignInError = 'wrong' | 'taken' | 'weak' | 'name' | 'busy' | 'network' | 'other'

const ERRORS: Record<string, SignInError> = {
  // Firebase cố ý không nói là sai tên hay sai mật khẩu.
  'auth/invalid-credential': 'wrong',
  'auth/wrong-password': 'wrong',
  'auth/user-not-found': 'wrong',
  'auth/email-already-in-use': 'taken',
  'auth/weak-password': 'weak',
  'auth/password-does-not-meet-requirements': 'weak',
  'auth/invalid-email': 'name',
  'auth/too-many-requests': 'busy',
  'auth/network-request-failed': 'network',
}

async function attempt(work: Promise<unknown>): Promise<SignInError | null> {
  try {
    await work
    return null
  } catch (e) {
    return ERRORS[(e as { code?: string }).code ?? ''] ?? 'other'
  }
}

export async function signIn(name: string, password: string, options: { create: boolean; carry: boolean }) {
  carry = options.carry
  const error = await attempt(options.create ? api!.signUp(name, password) : api!.signIn(name, password))
  if (error) carry = undefined
  return error
}
export const signOut = () => api!.signOut()

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useAccount = () => useSyncExternalStore(subscribe, () => state)
