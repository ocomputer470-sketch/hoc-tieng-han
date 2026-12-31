import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence, connectAuthEmulator, createUserWithEmailAndPassword, indexedDBLocalPersistence, initializeAuth,
  onAuthStateChanged, signInWithEmailAndPassword, signOut, type User,
} from 'firebase/auth'
import { arrayUnion, collection, connectFirestoreEmulator, doc, getFirestore, onSnapshot, writeBatch, type SnapshotMetadata } from 'firebase/firestore'
import type { Shared } from '../progress/merge'
import { emptyProgress, type Answer, type Writing } from '../progress/store'
import { isTheme } from '../theme/themes'
import { decodeAnswer, decodeWriting, encodeAnswer, encodeWriting } from './codec'
import { emailOf, nameOf } from './username'
import type { Cloud } from './sync'

// File này chỉ được tải khi người học mở phần đăng nhập, để trang chính vẫn nhẹ.

export function connect(config: object, emulator = false) {
  const app = initializeApp(config)
  // Không dùng getAuth: nó kéo theo phần cửa sổ đăng nhập Google mà web không cần.
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
  const db = getFirestore(app)
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }

  /**
   * users/{uid}: tên đăng nhập, ngôn ngữ, chủ đề, các chữ đã mở.
   * users/{uid}/log/{năm-tháng}: lịch sử trả lời và tập viết trong tháng đó.
   * arrayUnion chỉ thêm chứ không ghi đè, nên hai máy học cùng lúc vẫn đủ.
   */
  function cloudOf(user: User): Cloud {
    const profile = doc(db, 'users', user.uid)
    const logs = collection(profile, 'log')
    return {
      watch(onData, onStatus) {
        let head: Pick<Shared, 'lang' | 'theme' | 'prefsAt' | 'seen'> | null = null
        let log: Pick<Shared, 'answers' | 'writings'> | null = null
        const meta: { profile?: SnapshotMetadata; logs?: SnapshotMetadata } = {}

        const report = () => {
          const all = [meta.profile, meta.logs]
          if (all.some((m) => !m)) return
          onStatus(all.some((m) => m!.fromCache) ? 'offline' : all.some((m) => m!.hasPendingWrites) ? 'syncing' : 'synced')
        }
        const emit = () => {
          if (head && log) onData({ ...head, ...log })
        }
        const failed = () => onStatus('failed')

        const stops = [
          onSnapshot(profile, { includeMetadataChanges: true }, (snap) => {
            meta.profile = snap.metadata
            // Khi chưa nối được mạng, bản trống trong bộ nhớ không có nghĩa là tài khoản trống.
            if (!snap.metadata.fromCache || head) {
              const d = snap.data() ?? {}
              const base = emptyProgress()
              head = {
                lang: d.lang === 'ko' || d.lang === 'en' ? d.lang : base.lang,
                theme: isTheme(d.theme) ? d.theme : base.theme,
                prefsAt: typeof d.prefsAt === 'string' ? d.prefsAt : '',
                seen: strings(d.seen),
              }
              emit()
            }
            report()
          }, failed),
          onSnapshot(logs, { includeMetadataChanges: true }, (snap) => {
            meta.logs = snap.metadata
            if (!snap.metadata.fromCache || log) {
              log = {
                answers: snap.docs.flatMap((d) => strings(d.get('answers')).map(decodeAnswer)).filter((x) => x !== null),
                writings: snap.docs.flatMap((d) => strings(d.get('writings')).map(decodeWriting)).filter((x) => x !== null),
              }
              emit()
            }
            report()
          }, failed),
        ]
        return () => stops.forEach((stop) => stop())
      },

      async push({ prefs, seen, answers, writings }) {
        const batch = writeBatch(db)
        batch.set(profile, { name: nameOf(user.email), ...prefs, ...(seen.length && { seen: arrayUnion(...seen) }) }, { merge: true })
        const months = new Map<string, { answers: string[]; writings: string[] }>()
        const month = (x: Answer | Writing) => {
          const id = x.at.slice(0, 7)
          if (!months.has(id)) months.set(id, { answers: [], writings: [] })
          return months.get(id)!
        }
        answers.forEach((a) => month(a).answers.push(encodeAnswer(a)))
        writings.forEach((w) => month(w).writings.push(encodeWriting(w)))
        for (const [id, m] of months)
          batch.set(doc(logs, id), {
            ...(m.answers.length && { answers: arrayUnion(...m.answers) }),
            ...(m.writings.length && { writings: arrayUnion(...m.writings) }),
          }, { merge: true })
        await batch.commit()
      },
    }
  }

  return {
    onUser: (fn: (user: User | null) => void) => onAuthStateChanged(auth, fn),
    signIn: (name: string, password: string) => signInWithEmailAndPassword(auth, emailOf(name), password),
    signUp: (name: string, password: string) => createUserWithEmailAndPassword(auth, emailOf(name), password),
    signOut: () => signOut(auth),
    cloudOf,
  }
}

const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : [])
