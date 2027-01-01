import { expect, test } from 'vitest'
import { createBrowserStore } from '../progress/browserStore'
import { merge, type Changes, type Shared } from '../progress/merge'
import { letterStatus } from '../progress/status'
import { emptyProgress, type Answer } from '../progress/store'
import { decodeAnswer, decodeForge, decodeWriting, encodeAnswer, encodeForge, encodeWriting } from './codec'
import { emailOf, NAME_PATTERN, nameOf } from './username'
import { startSync, type Cloud, type SyncStatus } from './sync'

const answer = (minute: number, correct = true): Answer => ({
  letterId: 'v-a', mode: 'look', chosenId: correct ? 'v-a' : 'v-o', correct, at: `2026-01-01T00:${String(minute).padStart(2, '0')}:00.000Z`,
})

function device() {
  const items = new Map<string, string>()
  return createBrowserStore(() => ({ getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v), removeItem: (k: string) => void items.delete(k) }) as unknown as Storage)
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
      data = merge(data, { ...data, ...c.prefs, seen: c.seen, answers: c.answers, writings: c.writings, forge: c.forge })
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
  pc.setOwner('toi')
  startSync('toi', pc, cloud, quiet)
  phone.setOwner('toi')
  startSync('toi', phone, cloud, quiet)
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
  pc.setOwner('toi')
  startSync('toi', pc, cloud, quiet)
  phone.setOwner('toi')
  startSync('toi', phone, cloud, quiet)
  expect(pc.read().answers.map((a) => a.at)).toEqual([1, 2, 4, 5].map((m) => answer(m).at))
  expect(phone.read()).toEqual(pc.read())
  expect(letterStatus(pc.read(), 'v-a')).toBe('learning')
})

test('chỉ gửi phần mới, không gửi lại cái đã có', async () => {
  const pc = device()
  const { cloud, pushes } = account()
  pc.setOwner('toi')
  startSync('toi', pc, cloud, quiet)
  await pc.addAnswer(answer(1))
  await pc.addAnswer(answer(2))
  expect(pushes.map((p) => p.answers)).toEqual([[answer(1)], [answer(2)]])
})

test('cách tập (gõ hay viết tay) là của riêng từng máy', async () => {
  const [pc, phone] = [device(), device()]
  const { cloud } = account()
  await pc.setTool('type')
  pc.setOwner('toi')
  startSync('toi', pc, cloud, quiet)
  phone.setOwner('toi')
  startSync('toi', phone, cloud, quiet)
  expect(phone.read().tool).toBe(null)
})

test('máy chủ từ chối thì báo lỗi và tiến độ vẫn còn trên máy', async () => {
  const pc = device()
  const seen: SyncStatus[] = []
  pc.setOwner('toi')
  startSync('toi', pc, account(true).cloud, (s) => seen.push(s))
  await pc.addAnswer(answer(1))
  await Promise.resolve()
  expect(seen).toContain('failed')
  expect(pc.read().answers).toEqual([answer(1)])
})

test('đăng xuất thì ẩn tiến độ, đăng nhập lại thì có đủ', async () => {
  const pc = device()
  await pc.setTheme('honey')
  await pc.addAnswer(answer(1))
  pc.setOwner('an')
  await pc.addAnswer(answer(2))
  pc.clearOwner()
  expect(pc.read()).toMatchObject({ seen: [], answers: [], writings: [], theme: 'honey', prefsAt: '' })
  pc.setOwner('binh')
  expect(pc.read().answers).toEqual([])
  pc.clearOwner()
  pc.setOwner('an')
  expect(pc.read().answers).toEqual([answer(1), answer(2)])
})

test('học lúc mất mạng rồi đăng xuất thì phần chưa gửi vẫn lên tài khoản ở lần đăng nhập sau', async () => {
  const pc = device()
  pc.setOwner('toi')
  await pc.addAnswer(answer(1))
  pc.clearOwner()
  const { cloud, pushes } = account()
  pc.setOwner('toi')
  startSync('toi', pc, cloud, quiet)
  expect(pushes[0]!.answers).toEqual([answer(1)])
})

test('học khi chưa đăng nhập: mang vào tài khoản, hoặc để riêng và thấy lại khi đăng xuất', async () => {
  const pc = device()
  pc.setOwner('an')
  await pc.addAnswer(answer(1))
  pc.clearOwner()
  await pc.addAnswer(answer(2))
  pc.setOwner('an', false)
  expect(pc.read().answers).toEqual([answer(1)])
  pc.clearOwner()
  expect(pc.read().answers).toEqual([answer(2)])
  pc.setOwner('an', true)
  expect(pc.read().answers).toEqual([answer(1), answer(2)])
  pc.clearOwner()
  expect(pc.read().answers).toEqual([])
})

test('thẻ khác vừa đăng xuất thì tiến độ của tài khoản không lẫn vào máy, và ngược lại', async () => {
  const [pc, phone] = [device(), device()]
  const { cloud, pushes } = account()
  for (const d of [pc, phone]) {
    d.setOwner('toi')
    startSync('toi', d, cloud, quiet)
  }
  pc.clearOwner()
  await phone.addAnswer(answer(1))
  expect(pc.read().answers).toEqual([])
  await pc.addAnswer(answer(2))
  expect(pushes).toHaveLength(1)
})

test('ghi gọn rồi đọc lại không mất gì, dòng hỏng thì bỏ qua', () => {
  for (const a of [answer(1), answer(2, false)]) expect(decodeAnswer(encodeAnswer(a))).toEqual(a)
  const w = { letterId: 'v-a', mode: 'type-free' as const, misses: 2, at: answer(1).at }
  expect(decodeWriting(encodeWriting(w))).toEqual(w)
  const e = { kind: 'made' as const, item: 'shoes', at: answer(1).at }
  expect(decodeForge(encodeForge(e))).toEqual(e)
  expect(decodeForge('2027|lạ|shoes')).toBe(null)
  expect(decodeAnswer('x')).toBe(null)
  expect(decodeWriting('')).toBe(null)
})

test('tên đăng nhập không phân biệt hoa thường và đọc ngược lại được', () => {
  expect(emailOf(' Robellia ')).toBe(emailOf('robellia'))
  expect(nameOf(emailOf('An_24'))).toBe('an_24')
  const ok = (s: string) => new RegExp(`^(?:${NAME_PATTERN})$`, 'v').test(s)
  expect(['an', 'Nguyễn', 'a b c', 'a@b.c', 'x'.repeat(21)].some(ok)).toBe(false)
  expect(['an1', 'be-meo_24'].every(ok)).toBe(true)
})

test('rèn trên máy này thì máy kia có món đó', async () => {
  const [pc, phone] = [device(), device()]
  const { cloud } = account()
  for (const d of [pc, phone]) {
    d.setOwner('toi')
    startSync('toi', d, cloud, quiet)
  }
  await pc.addForge([{ kind: 'made', item: 'shoes', at: answer(1).at }])
  await phone.addForge([{ kind: 'recipe', item: 'hoe', at: answer(2).at }])
  for (const d of [pc, phone]) expect(d.read().forge.map((e) => e.item)).toEqual(['shoes', 'hoe'])
})
