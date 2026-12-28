// Tests for getVideoTime. Run them with: npm test

import { describe, expect, test } from 'vitest'
import type { Clip } from './clip'
import { getVideoTime } from './getVideoTime'

// A 40s video where 10-20 was deleted.
//   timeline:  0 ---- 10 ---------- 30
//   video:     0 ---- 10|20 ------- 40
const clips: Clip[] = [
  { id: 'a', videoId: 'A', start: 0, end: 10 },
  { id: 'b', videoId: 'A', start: 20, end: 40 },
]

// describe = a group of tests about the same thing.
describe('getVideoTime', () => {
  // expect(what we got).toBe(what we want). If they are different, the test fails.
  test('gives the same time before the deleted part', () => {
    expect(getVideoTime(clips, 5)).toBe(5)
  })

  test('jumps over the deleted part', () => {
    expect(getVideoTime(clips, 12)).toBe(22)
  })

  test('uses the next clip exactly at the border', () => {
    expect(getVideoTime(clips, 10)).toBe(20)
  })

  test('stops at the end of the last clip', () => {
    expect(getVideoTime(clips, 99)).toBe(40)
  })

  test('gives 0 when there are no clips', () => {
    expect(getVideoTime([], 5)).toBe(0)
  })
})
