import { LETTERS } from '../content/letters'
import type { Letter } from '../content/types'
import type { QuizMode } from '../progress/store'

export interface Question {
  letter: Letter
  mode: QuizMode
  options: Letter[]
}

export type QuizStyle = QuizMode | 'mix'
export const QUIZ_LENGTH = 10
const OPTION_COUNT = 4

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

/** Đáp án sai cùng loại với chữ được hỏi, ưu tiên chữ trong phạm vi đang học. */
function pickOptions(letter: Letter, scope: Letter[], random: () => number): Letter[] {
  const usable = (l: Letter) => l.kind === letter.kind && l.id !== letter.id
  const near = shuffle(scope.filter(usable), random)
  const rest = shuffle(LETTERS.filter((l) => usable(l) && !scope.includes(l)), random)
  return shuffle([letter, ...[...near, ...rest].slice(0, OPTION_COUNT - 1)], random)
}

export function makeQuiz(scope: Letter[], style: QuizStyle, length = QUIZ_LENGTH, random = Math.random): Question[] {
  if (scope.length === 0) return []
  const order: Letter[] = []
  while (order.length < length) {
    const round = shuffle(scope, random)
    // Không hỏi cùng một chữ hai câu liền nhau.
    if (round.length > 1 && round[0] === order.at(-1)) round.push(round.shift()!)
    order.push(...round)
  }
  // Kiểu trộn: lần gặp sau của một chữ đổi sang kiểu còn lại.
  const lastMode = new Map<string, QuizMode>()
  return order.slice(0, length).map((letter) => {
    let mode: QuizMode
    if (style === 'mix') {
      const last = lastMode.get(letter.id)
      mode = last ? (last === 'look' ? 'listen' : 'look') : random() < 0.5 ? 'look' : 'listen'
      lastMode.set(letter.id, mode)
    } else mode = style
    return { letter, mode, options: pickOptions(letter, scope, random) }
  })
}
