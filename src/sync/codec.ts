import type { Answer, Writing } from '../progress/store'

/** Mỗi lần học là một dòng chữ ngắn, để một tài liệu Firestore (tối đa 1 MB) chứa được nhiều. */
export const encodeAnswer = (a: Answer) => [a.at, a.letterId, a.mode, a.chosenId, a.correct ? 1 : 0].join('|')
export const encodeWriting = (w: Writing) => [w.at, w.letterId, w.mode, w.misses].join('|')

export function decodeAnswer(line: string): Answer | null {
  const [at, letterId, mode, chosenId, correct] = line.split('|')
  if (!at || !letterId || !chosenId || (mode !== 'look' && mode !== 'listen')) return null
  return { at, letterId, mode, chosenId, correct: correct === '1' }
}

export function decodeWriting(line: string): Writing | null {
  const [at, letterId, mode, misses] = line.split('|')
  if (!at || !letterId || (mode !== 'trace' && mode !== 'free' && mode !== 'type' && mode !== 'type-free')) return null
  return { at, letterId, mode, misses: Number(misses) || 0 }
}
