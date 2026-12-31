import { expect, test } from 'vitest'
import { REGIONS } from '../content/regions'
import { TALL, WIDE } from './layouts'
import { along, roadsOf } from './path'

test('ID các vùng không trùng nhau', () => {
  expect(new Set(REGIONS.map((r) => r.id)).size).toBe(REGIONS.length)
})

test.each([['ngang', WIDE], ['dọc', TALL]])('bản đồ %s có đủ điểm và đường cho mọi vùng', (_, l) => {
  expect(l.spots).toHaveLength(REGIONS.length)
  expect(l.bends).toHaveLength(REGIONS.length - 1)
  for (const [x, y] of [l.title, ...l.spots, ...l.bends.flat()]) {
    expect(x > 0 && x < l.w && y > 0 && y < l.h).toBe(true)
  }
})

test('đi xuôi hay lùi đều bắt đầu và dừng đúng vùng', () => {
  const roads = roadsOf(WIDE)
  for (const [from, to] of [[0, 1], [0, 6], [6, 0], [4, 2]] as const) {
    expect(along(roads, from, to, 0)).toEqual(WIDE.spots[from])
    expect(along(roads, from, to, 1)).toEqual(WIDE.spots[to])
  }
})
