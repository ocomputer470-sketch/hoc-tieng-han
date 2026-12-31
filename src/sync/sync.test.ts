import { expect, test } from 'vitest'
import { createBrowserStore } from '../progress/browserStore'
import { merge, type Changes, type Shared } from '../progress/merge'
import { letterStatus } from '../progress/status'
import { emptyProgress, type Answer } from '../progress/store'
import { decodeAnswer, decodeWriting, encodeAnswer, encodeWriting } from './codec'
import { emailOf, NAME_PATTERN, nameOf } from './username'
import { startSync, type Cloud, type SyncStatus } from './sync'

const answer = (minute: number, correct = true): Answer => ({
  letterId: 'v-a', mode: 'look', chosenId: correct ? 'v-a' : 'v-o', correct, at: `2026-01-01T00:${String(minute).padStart(2, '0')}:00.000Z`,
})

function device() {
  const items = new Map<string, string>()
  return createBrowserStore(() => ({ getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) }) as unknown as Storage)
}

/** Tài khoản giả, báo cho mọi máy đang nối như Firestore. */
function account(refuse = false) {
  let data: Shared = emptyProgress()
  const pushes: Changes[] = []
  const watchers = new Set<(d: Shared) => void>()
  const cloud: Cloud = {
    watch(onData) {
      watchers.add(onData)
      onData(data)
      return () => void watchers.delete(onData)
    },
    async push(c) {
      pushes.push(c)
      if (refuse) throw new Error('permission-denied')
      data = merge(data, { ...data, ...c.prefs, seen: c.seen, answers: c.answers, writings: c.writings })
      watchers.forEach((w) => w(data))
    },
  }
  return { cloud, pushes }
}
const quiet = () => {}

test('học trên máy này thì máy kia có ngay, theo cả hai chiều', async () => {
  const [pc, phone] = [device(), device()]
  const { cloud } = account()
  await pc.addAnswer(answer(1))
  await pc.setTheme('honey')
  await phone.markSeen('v-o')
  startSync(pc, cloud, quiet)
  startSync(phone, cloud, quiet)
  await phone.addAnswer(answer(2))
  await phone.addWriting({ letterId: 'v-a', mode: 'free', misses: 0, at: answer(3).at })
  for (const d of [pc.read(), phone.read()]) {
    expect(d.answers).toEqual([answer(1), answer(2)])
    expect(d.seen).toEqual(['v-o'])
    expect(d.writings).toHaveLength(1)
    expect(d.theme).toBe('honey')
  }
})

test('học lúc mất mạng rồi nối lại thì gộp đúng thứ tự thời gian', async () => {
  const [pc, phone] = [device(), device()]
  const { cloud } = account()
  for (const m of [1, 2, 5]) await pc.addAnswer(answer(m))
  await phone.addAnswer(answer(4, false))
  startSync(pc, cloud, quiet)
  startSync(phone, cloud, quiet)
  expect(pc.read().answers.map((a) => a.at)).toEqual([1, 2, 4, 5].map((m) => answer(m).at))
  expect(phone.read()).toEqual(pc.read())
  expect(letterStatus(pc.read(), 'v-a')).toBe('learning')
})

test('chỉ gửi phần mới, không gửi lại cái đã có', async () => {
  const pc = device()
  const { cloud, pushes } = account()
  startSync(pc, cloud, quiet)
  await pc.addAnswer(answer(1))
  await pc.addAnswer(answer(2))
  expect(pushes.map((p) => p.answers)).toEqual([[answer(1)], [answer(2)]])
})

test('cách tập (gõ hay viết tay) là của riêng từng máy', async () => {
  const [pc, phone] = [device(), device()]
  const { cloud } = account()
  await pc.setTool('type')
  startSync(pc, cloud, quiet)
  startSync(phone, cloud, quiet)
  expect(phone.read().tool).toBe(null)
})

test('máy chủ từ chối thì báo lỗi và tiến độ vẫn còn trên máy', async () => {
  const pc = device()
  const seen: SyncStatus[] = []
  startSync(pc, account(true).cloud, (s) => seen.push(s))
  await pc.addAnswer(answer(1))
  await Promise.resolve()
  expect(seen).toContain('failed')
  expect(pc.read().answers).toEqual([answer(1)])
})

test('hai người dùng chung một máy thì tiến độ không trộn lẫn', async () => {
  const pc = device()
  await pc.addAnswer(answer(1))
  pc.setOwner('an')
  expect(pc.read().answers).toHaveLength(1)
  pc.setOwner('binh')
  expect(pc.read().answers).toHaveLength(0)
  await pc.addAnswer(answer(2))
  pc.setOwner('an')
  expect(pc.read().answers).toEqual([answer(1)])
})

test('ghi gọn rồi đọc lại không mất gì, dòng hỏng thì bỏ qua', () => {
  for (const a of [answer(1), answer(2, false)]) expect(decodeAnswer(encodeAnswer(a))).toEqual(a)
  const w = { letterId: 'v-a', mode: 'type-free' as const, misses: 2, at: answer(1).at }
  expect(decodeWriting(encodeWriting(w))).toEqual(w)
  expect(decodeAnswer('x')).toBe(null)
  expect(decodeWriting('')).toBe(null)
})

test('quên mật khẩu rồi tạo tài khoản mới thì mang được tiến độ theo, hoặc bắt đầu lại từ đầu', async () => {
  const pc = device()
  await pc.addAnswer(answer(1))
  pc.setOwner('cu')
  pc.setOwner('moi', true)
  expect(pc.read().answers).toEqual([answer(1)])
  const shared = device()
  await shared.addAnswer(answer(1))
  shared.setOwner('ban', false)
  expect(shared.read().answers).toEqual([])
})

test('tên đăng nhập không phân biệt hoa thường và đọc ngược lại được', () => {
  expect(emailOf(' Robellia ')).toBe(emailOf('robellia'))
  expect(nameOf(emailOf('An_24'))).toBe('an_24')
  const ok = (s: string) => new RegExp(`^(?:${NAME_PATTERN})$`, 'v').test(s)
  expect(['an', 'Nguyễn', 'a b c', 'a@b.c', 'x'.repeat(21)].some(ok)).toBe(false)
  expect(['an1', 'be-meo_24'].every(ok)).toBe(true)
})
