import { expect, test } from 'vitest'
import { LESSONS, lettersOf } from '../content/lessons'
import { getLetter, LETTERS } from '../content/letters'
import { makeQuiz } from './quiz'

test.each([...LESSONS.map(lettersOf), LETTERS, [getLetter('v-a')]])('đề hợp lệ với mọi phạm vi', (...scope) => {
  for (let run = 0; run < 50; run++) {
    const quiz = makeQuiz(scope, 'mix')
    expect(quiz).toHaveLength(10)
    quiz.forEach((q, i) => {
      expect(new Set(q.options.map((o) => o.id)).size).toBe(4)
      expect(q.options).toContain(q.letter)
      expect(q.options.every((o) => o.kind === q.letter.kind)).toBe(true)
      if (scope.length > 1 && i > 0) expect(q.letter.id).not.toBe(quiz[i - 1]!.letter.id)
    })
  }
})

test('kiểu trộn hỏi mỗi chữ của bài 5 chữ bằng cả hai kiểu', () => {
  const quiz = makeQuiz(lettersOf(LESSONS[0]!), 'mix')
  for (const id of LESSONS[0]!.letterIds)
    expect(quiz.filter((q) => q.letter.id === id).map((q) => q.mode).sort()).toEqual(['listen', 'look'])
})
