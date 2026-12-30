import { expect, test } from 'vitest'
import { LETTERS } from '../content/letters'
import { compose, keyByCode, keyByJamo, ROWS, toJamo } from './keyboard'

test('đủ 26 phím, không trùng', () => {
  const keys = ROWS.flat()
  expect(new Set(keys.map((k) => k.code)).size).toBe(26)
  expect(new Set(keys.map((k) => k.jamo)).size).toBe(26)
})

test('vài phím mốc nằm đúng chỗ', () => {
  const at = (latin: string) => keyByCode(`Key${latin}`)!.jamo
  expect([...'QWERT'].map(at).join('')).toBe('ㅂㅈㄷㄱㅅ')
  expect([...'ASDFG'].map(at).join('')).toBe('ㅁㄴㅇㄹㅎ')
  expect([...'YUIOP'].map(at).join('')).toBe('ㅛㅕㅑㅐㅔ')
  expect([...'HJKL'].map(at).join('')).toBe('ㅗㅓㅏㅣ')
  expect([...'ZXCVBNM'].map(at).join('')).toBe('ㅋㅌㅊㅍㅠㅜㅡ')
  expect(keyByCode('KeyQ')!.shifted).toBe('ㅃ')
  expect(keyByCode('KeyP')!.shifted).toBe('ㅖ')
  expect(keyByCode('KeyY')!.shifted).toBeUndefined()
})

test.each(LETTERS)('$char: gõ được chữ, âm mẫu $spoken và từ $example.word', (l) => {
  for (const text of [l.char, l.spoken, l.example.word]) {
    const jamo = toJamo(text)
    expect(jamo.every((j) => keyByJamo(j))).toBe(true)
    expect(compose(jamo)).toBe(text)
  }
})

test('phụ âm cuối nhảy sang âm tiết sau khi gõ thêm nguyên âm', () => {
  expect(compose(['ㄹ', 'ㅏ', 'ㅁ'])).toBe('람')
  expect(compose(['ㄹ', 'ㅏ', 'ㅁ', 'ㅕ'])).toBe('라며')
  expect(compose(['ㄹ', 'ㅏ', 'ㅁ', 'ㅕ', 'ㄴ'])).toBe('라면')
  expect(compose(['ㅋ'])).toBe('ㅋ')
  expect(compose([])).toBe('')
})
