import { expect, test } from 'vitest'
import { createBrowserStore } from './browserStore'
import { letterStatus } from './status'
import type { Answer } from './store'

function fakeStorage(initial?: string) {
  let value: string | null = initial ?? null
  return { getItem: () => value, setItem: (_: string, v: string) => void (value = v) } as unknown as Storage
}
const answer = (correct: boolean): Answer => ({ letterId: 'v-a', mode: 'look', chosenId: correct ? 'v-a' : 'v-o', correct, at: '2026-01-01T00:00:00Z' })

test('lưu rồi mở lại vẫn còn tiến độ', async () => {
  const storage = fakeStorage()
  const store = createBrowserStore(() => storage)
  await store.setLang('ko')
  await store.markSeen('v-a')
  await store.markSeen('v-a')
  await store.addAnswer(answer(true))
  expect(await createBrowserStore(() => storage).load()).toEqual({ lang: 'ko', seen: ['v-a'], answers: [answer(true)] })
})

test('dữ liệu hỏng thì bắt đầu lại thay vì làm sập web', async () => {
  for (const bad of ['{', 'null', '{"lang":"xx","seen":1}'])
    expect(await createBrowserStore(() => fakeStorage(bad)).load()).toEqual({ lang: 'vi', seen: [], answers: [] })
})

test('đúng 3 lần liền là thuộc, sai một lần thì quay lại đang học', () => {
  const data = { lang: 'vi' as const, seen: [], answers: [answer(false), answer(true), answer(true)] }
  expect(letterStatus({ ...data, answers: [] }, 'v-a')).toBe('new')
  expect(letterStatus(data, 'v-a')).toBe('learning')
  data.answers.push(answer(true))
  expect(letterStatus(data, 'v-a')).toBe('known')
  data.answers.push(answer(false))
  expect(letterStatus(data, 'v-a')).toBe('learning')
})
