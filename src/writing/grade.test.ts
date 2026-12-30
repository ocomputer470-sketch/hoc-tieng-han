import { describe, expect, test } from 'vitest'
import { LETTERS } from '../content/letters'
import { gradeStroke, type WriteMode } from './grade'
import { SPLIT_STROKES, STROKES, type Stroke } from './strokes'

const COUNTS: Record<string, number> = {
  ㅏ: 2, ㅑ: 3, ㅓ: 2, ㅕ: 3, ㅗ: 2, ㅛ: 3, ㅜ: 2, ㅠ: 3, ㅡ: 1, ㅣ: 1,
  ㄱ: 1, ㄴ: 1, ㄷ: 2, ㄹ: 3, ㅁ: 3, ㅂ: 4, ㅅ: 2, ㅇ: 1, ㅈ: 2, ㅊ: 3, ㅋ: 2, ㅌ: 3, ㅍ: 4, ㅎ: 3,
}
const MODES: WriteMode[] = ['trace', 'free']
const get = (id: string) => STROKES[id]!
const move = (s: Stroke, dx: number, dy: number): Stroke => s.map(([x, y]) => [x + dx, y + dy])
const flip = (s: Stroke): Stroke => [...s].reverse()
/** Giả lập tay run: chia nhỏ nét rồi thêm lắc nhẹ. */
const shaky = (s: Stroke): Stroke =>
  s.slice(1).flatMap((b, i) => {
    const a = s[i]!
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)
    return Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n
      return [a[0] + (b[0] - a[0]) * t + 2 * Math.sin(i * 5 + k), a[1] + (b[1] - a[1]) * t + 2 * Math.cos(i * 3 + k * 1.7)] as const
    })
  })
const miss = (id: string, drawn: Stroke, next: number, mode: WriteMode = 'trace') => {
  const g = gradeStroke(drawn, get(id), next, mode)
  return g.ok ? 'ok' : g.miss
}

test.each(LETTERS)('$char có đúng số nét', (l) => {
  expect(get(l.id)).toHaveLength(COUNTS[l.char]!)
})

describe.each(MODES)('chế độ %s', (mode) => {
  test.each(LETTERS)('$char: viết đúng, hơi run và hơi lệch thì vẫn đạt', (l) => {
    for (const strokes of [get(l.id), SPLIT_STROKES[l.id] ?? []])
      strokes.forEach((s, i) => {
        for (const drawn of [s, shaky(s), move(s, 5, -4), move(shaky(s), -4, 4)])
          expect(gradeStroke(drawn, strokes, i, mode)).toEqual({ ok: true })
      })
  })

  test.each(LETTERS)('$char: viết ngược chiều thì báo', (l) => {
    get(l.id).forEach((s, i) => expect(miss(l.id, flip(s), i, mode)).toBe('reversed'))
  })

  test.each(LETTERS)('$char: viết nét sau trước thì báo sai thứ tự', (l) => {
    get(l.id).forEach((_, i) =>
      get(l.id).slice(i + 1).forEach((later) => expect(miss(l.id, later, i, mode)).toBe('order')),
    )
  })
})

test('gợi ý đúng lỗi', () => {
  expect(miss('v-i', [[50, 10], [50, 40]], 0)).toBe('short')
  expect(miss('v-i', [[50, 50], [51, 51]], 0)).toBe('short')
  expect(miss('v-a', [[42, 50], [98, 50]], 1)).toBe('long')
  expect(miss('v-i', move(get('v-i')[0]!, -25, 0), 0)).toBe('left')
  expect(miss('v-i', move(get('v-i')[0]!, 25, 0), 0)).toBe('right')
  expect(miss('v-eu', move(get('v-eu')[0]!, 0, -25), 0)).toBe('high')
  expect(miss('v-eu', move(get('v-eu')[0]!, 0, 25), 0)).toBe('low')
  expect(miss('v-eu', [[20, 20], [80, 80]], 0)).toBe('shape')
  expect(miss('v-eu', [[50, 10], [50, 50]], 0)).toBe('shape')
  expect(miss('c-digeut', [...flip(get('c-digeut')[0]!), ...get('c-digeut')[1]!], 0)).not.toBe('ok')
  expect(miss('v-u', [[12, 36], [88, 36], [50, 36], [50, 78]], 0)).toBe('joined')
})

test('ㄱ phải có góc, ㅡ phải thẳng, ㅇ phải khép kín', () => {
  for (const mode of MODES) {
    expect(miss('c-giyeok', [[22, 22], [76, 82]], 0, mode)).toBe('shape')
    expect(miss('v-eu', [[12, 50], [50, 80], [88, 50]], 0, mode)).toBe('shape')
    expect(miss('c-ieung', get('c-ieung')[0]!.slice(0, 30), 0, mode)).toBe('open')
  }
})

test('ㅇ bắt đầu từ chỗ khác vẫn đạt nếu đúng chiều', () => {
  const o = get('c-ieung')[0]!
  expect(miss('c-ieung', [...o.slice(12), ...o.slice(0, 12)], 0)).toBe('ok')
})
