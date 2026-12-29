import { expect, test } from 'vitest'
import { LESSONS } from './lessons'
import { LETTERS } from './letters'

test('đủ 10 nguyên âm và 14 phụ âm cơ bản, đúng thứ tự', () => {
  expect(LETTERS.filter((l) => l.kind === 'vowel').map((l) => l.char).join('')).toBe('ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ')
  expect(LETTERS.filter((l) => l.kind === 'consonant').map((l) => l.char).join('')).toBe('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ')
})

test('ID không trùng và mỗi chữ nằm trong đúng một bài', () => {
  expect(new Set(LETTERS.map((l) => l.id)).size).toBe(24)
  expect(LESSONS.flatMap((l) => l.letterIds).sort()).toEqual(LETTERS.map((l) => l.id).sort())
})

test('nhãn âm không trùng trong cùng một loại, nên trắc nghiệm chỉ có một đáp án đúng', () => {
  for (const kind of ['vowel', 'consonant'] as const)
    for (const lang of ['vi', 'ko', 'en'] as const) {
      const sounds = LETTERS.filter((l) => l.kind === kind).map((l) => l.sound[lang])
      expect(new Set(sounds).size).toBe(sounds.length)
    }
})

// Tách âm tiết Hangul để chắc rằng từ ví dụ và âm mẫu thật sự chứa chữ đang học.
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const MEDIALS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const jamo = (word: string) =>
  [...word].flatMap((c) => {
    const n = c.charCodeAt(0) - 0xac00
    return [INITIALS[Math.floor(n / 588)], MEDIALS[Math.floor((n % 588) / 28)]]
  })

test.each(LETTERS)('$char có trong từ ví dụ $example.word và âm mẫu $spoken', (l) => {
  expect(jamo(l.example.word)).toContain(l.char)
  expect(jamo(l.spoken)).toContain(l.char)
})
