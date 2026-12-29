// Tests for trimClip. Run them with: npm test

import { describe, expect, test } from 'vitest'
import type { Clip } from './clip'
import { trimClip } from './trimClip'

// A 20s video that was split at 8 and at 12.
//   0 ---- a ---- 8 -- b -- 12 ---- c ---- 20
const a: Clip = { id: 'a', videoId: 'A', start: 0, end: 8 }
const b: Clip = { id: 'b', videoId: 'A', start: 8, end: 12 }
const c: Clip = { id: 'c', videoId: 'A', start: 12, end: 20 }
const clips = [a, b, c]

describe('trimClip', () => {
  test('moves the start, and leaves the other clips alone', () => {
    // Drag the start of b to 10. toEqual compares what is inside the lists.
    expect(trimClip(clips, 'b', 'start', 10, 20)).toEqual([a, { ...b, start: 10 }, c])
  })

  test('moves the end, and leaves the other clips alone', () => {
    expect(trimClip(clips, 'b', 'end', 11, 20)).toEqual([a, { ...b, end: 11 }, c])
  })

  test('stops at the clips next to it', () => {
    // b is between a (ends at 8) and c (starts at 12).
    expect(trimClip(clips, 'b', 'start', 3, 20)[1].start).toBe(8)
    expect(trimClip(clips, 'b', 'end', 15, 20)[1].end).toBe(12)
  })

  test('stops at the start and the end of the video', () => {
    expect(trimClip(clips, 'a', 'start', -5, 20)[0].start).toBe(0)
    expect(trimClip(clips, 'c', 'end', 25, 20)[2].end).toBe(20)
  })

  test('keeps at least 0.1 seconds', () => {
    // toBeCloseTo ignores tiny decimal mistakes, like 11.900000001.
    expect(trimClip(clips, 'b', 'start', 19, 20)[1].start).toBeCloseTo(11.9)
    expect(trimClip(clips, 'b', 'end', 2, 20)[1].end).toBeCloseTo(8.1)
  })

  test('a trimmed clip can be made longer again', () => {
    const shorter = trimClip(clips, 'b', 'start', 10, 20)
    const longer = trimClip(shorter, 'b', 'start', 9, 20)
    expect(longer[1].start).toBe(9)
  })

  test('does not change the old list', () => {
    // Undo needs the old list, so it must stay the same.
    trimClip(clips, 'b', 'start', 10, 20)
    expect(clips[1].start).toBe(8)
  })
})
