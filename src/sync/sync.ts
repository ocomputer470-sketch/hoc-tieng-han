import { merge, missing, type Changes, type Shared } from '../progress/merge'
import type { LocalStore } from '../progress/browserStore'

/** offline: chưa nối được mạng. failed: máy chủ từ chối. */
export type SyncStatus = 'syncing' | 'synced' | 'offline' | 'failed'

/** Nơi lưu chung của một tài khoản. */
export interface Cloud {
  /** Gọi `onData` với toàn bộ dữ liệu ngay khi nối được, rồi mỗi khi có thay đổi từ máy khác. */
  watch(onData: (data: Shared) => void, onStatus: (status: SyncStatus) => void): () => void
  push(changes: Changes): Promise<void>
}

/**
 * Giữ cho máy này và tài khoản khớp nhau. Trình duyệt luôn là nơi lưu chính, nên mất mạng vẫn học được:
 * mỗi lần nối lại, web so hai bên rồi gửi phần còn thiếu.
 */
export function startSync(uid: string, store: LocalStore, cloud: Cloud, onStatus: (status: SyncStatus) => void): () => void {
  let remote: Shared | null = null
  let failed = false

  const status = (s: SyncStatus) => onStatus(failed ? 'failed' : s)
  // Thẻ trình duyệt khác vừa đăng xuất thì tiến độ đang hiện không còn là của tài khoản này.
  const mine = () => store.owner() === uid
  const push = () => {
    if (!remote || !mine()) return
    const changes = missing(store.read(), remote)
    if (!changes) return
    // Coi như đã gửi để lần học kế tiếp không gửi lại cùng một phần.
    remote = merge(remote, { ...remote, ...changes.prefs, seen: changes.seen, answers: changes.answers, writings: changes.writings, forge: changes.forge })
    cloud.push(changes).catch(() => {
      failed = true
      onStatus('failed')
    })
  }

  const unwatch = cloud.watch((data) => {
    remote = data
    if (mine()) store.mergeIn(data)
    push()
  }, status)
  const unsubscribe = store.subscribe(push)

  return () => {
    unsubscribe()
    unwatch()
  }
}
