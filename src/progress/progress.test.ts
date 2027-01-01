import { expect, test } from 'vitest'
import { createBrowserStore } from './browserStore'
import { canType, canWrite, letterStatus } from './status'
import type { Answer, Writing } from './store'

function fakeStorage(initial?: string) {
  const items = new Map(initial === undefined ? [] : [['hoc-tieng-han:v1', initial]])
  return { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) } as unknown as Storage
}
const answer = (correct: boolean): Answer => ({ letterId: 'v-a', mode: 'look', chosenId: correct ? 'v-a' : 'v-o', correct, at: '2026-01-01T00:00:00Z' })
const writing = (mode: Writing['mode'], misses: number): Writing => ({ letterId: 'v-a', mode, misses, at: '2026-01-01T00:00:00Z' })

test('lưu rồi mở lại vẫn còn tiến độ', async () => {
  const storage = fakeStorage()
  const store = createBrowserStore(() => storage)
  await store.setLang('ko')
  await store.setTheme('honey')
  await store.setTool('hand')
  await store.markSeen('v-a')
  await store.markSeen('v-a')
  await store.addAnswer(answer(true))
  await store.addWriting(writing('free', 0))
  expect(await createBrowserStore(() => storage).load()).toEqual({ lang: 'ko', theme: 'honey', prefsAt: expect.any(String), tool: 'hand', seen: ['v-a'], answers: [answer(true)], writings: [writing('free', 0)], forge: [] })
})

test('dữ liệu hỏng thì bắt đầu lại thay vì làm sập web', async () => {
  for (const bad of ['{', 'null', '{"lang":"xx","theme":"xx","tool":"xx","seen":1}'])
    expect(await createBrowserStore(() => fakeStorage(bad)).load()).toEqual({ lang: 'vi', theme: 'wood', prefsAt: '', tool: null, seen: [], answers: [], writings: [], forge: [] })
})

test('tiến độ lưu từ bản cũ vẫn giữ nguyên', async () => {
  const old = { lang: 'en', seen: ['v-a'], answers: [answer(true)] }
  expect(await createBrowserStore(() => fakeStorage(JSON.stringify(old))).load()).toEqual({ ...old, theme: 'wood', prefsAt: '2000-01-01T00:00:00.000Z', tool: null, writings: [], forge: [] })
})

test('đúng 3 lần liền là thuộc, sai một lần thì quay lại đang học', () => {
  const data = { lang: 'vi' as const, theme: 'wood' as const, prefsAt: '', tool: null, seen: [], answers: [answer(false), answer(true), answer(true)], writings: [], forge: [] }
  expect(letterStatus({ ...data, answers: [] }, 'v-a')).toBe('new')
  expect(letterStatus(data, 'v-a')).toBe('learning')
  data.answers.push(answer(true))
  expect(letterStatus(data, 'v-a')).toBe('known')
  data.answers.push(answer(false))
  expect(letterStatus(data, 'v-a')).toBe('learning')
})

test('viết được là khi tự viết không sai nét nào', () => {
  const data = { lang: 'vi' as const, theme: 'wood' as const, prefsAt: '', tool: null, seen: [], answers: [], writings: [writing('trace', 0), writing('free', 2)], forge: [] }
  expect(canWrite(data, 'v-a')).toBe(false)
  data.writings.push(writing('free', 0))
  expect(canWrite(data, 'v-a')).toBe(true)
  expect(canWrite(data, 'v-o')).toBe(false)
  expect(canType(data, 'v-a')).toBe(false)
  data.writings.push(writing('type', 0), writing('type-free', 1))
  expect(canType(data, 'v-a')).toBe(false)
  data.writings.push(writing('type-free', 0))
  expect(canType(data, 'v-a')).toBe(true)
})
