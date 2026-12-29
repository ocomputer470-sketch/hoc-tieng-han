import { expect, test } from 'vitest'
import { LETTERS } from '../content/letters'
import { recordingOf } from './recordings'

test('chữ đơn và tên chữ luôn để máy đọc, vì giọng ghi sẵn hay sai ở chữ quá ngắn', () => {
  for (const l of LETTERS) {
    expect(recordingOf(l.spoken)).toBeUndefined()
    expect(recordingOf(l.name)).toBeUndefined()
  }
})

test('từ ví dụ có file ghi sẵn', () => {
  expect(recordingOf('커피')).toBeTruthy()
})
