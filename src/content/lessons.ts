import { getLetter } from './letters'
import type { Lesson, Letter } from './types'

export const LESSONS: Lesson[] = [
  { id: 'v1', kind: 'vowel', index: 1, letterIds: ['v-a', 'v-ya', 'v-eo', 'v-yeo', 'v-o'] },
  { id: 'v2', kind: 'vowel', index: 2, letterIds: ['v-yo', 'v-u', 'v-yu', 'v-eu', 'v-i'] },
  { id: 'c1', kind: 'consonant', index: 1, letterIds: ['c-giyeok', 'c-nieun', 'c-digeut', 'c-rieul', 'c-mieum'] },
  { id: 'c2', kind: 'consonant', index: 2, letterIds: ['c-bieup', 'c-siot', 'c-ieung', 'c-jieut', 'c-chieut'] },
  { id: 'c3', kind: 'consonant', index: 3, letterIds: ['c-kieuk', 'c-tieut', 'c-pieup', 'c-hieut'] },
]

export const lettersOf = (lesson: Lesson): Letter[] => lesson.letterIds.map(getLetter)
