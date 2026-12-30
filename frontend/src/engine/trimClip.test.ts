// Tests for trimClip. Run them with: npm test

import { describe, expect, test } from 'vitest'
import type { Clip } from './clip'
import { trimClip } from './trimClip'
import type { Video } from './video'

// A 20s video that was split at 8 and at 12.
//   0 ---- a ---- 8 -- b -- 12 ---- c ---- 20
const a: Clip = { id: 'a', videoId: 'A', start: 0, end: 8 }
const b: Clip = { id: 'b', videoId: 'A', start: 8, end: 12 }
const c: Clip = { id: 'c', videoId: 'A', start: 12, end: 20 }
const clips = [a, b, c]

// The file is empty, because we only test the maths.
const file = new File([], 'test.mp4')
const video: Video = { id: 'A', file, start: 0, duration: 20 }

describe('trimClip', () => {
  test('moves the start, and leaves the other clips alone', () => {
    // Drag the start of b to 10. toEqual compares what is inside the lists.
    expect(trimClip(clips, 'b', 'start', 10, video)).toEqual([a, { ...b, start: 10 }, c])
  })

  test('moves the end, and leaves the other clips alone', () => {
    expect(trimClip(clips, 'b', 'end', 11, video)).toEqual([a, { ...b, end: 11 }, c])
  })

  test('stops at the clips next to it', () => {
    // b is between a (ends at 8) and c (starts at 12).
    expect(trimClip(clips, 'b', 'start', 3, video)[1].start).toBe(8)
    expect(trimClip(clips, 'b', 'end', 15, video)[1].end).toBe(12)
  })

  test('stops at the start and the end of the video', () => {
    expect(trimClip(clips, 'a', 'start', -5, video)[0].start).toBe(0)
    expect(trimClip(clips, 'c', 'end', 25, video)[2].end).toBe(20)
  })

  test('keeps at least 0.1 seconds', () => {
    // toBeCloseTo ignores tiny decimal mistakes, like 11.900000001.
    expect(trimClip(clips, 'b', 'start', 19, video)[1].start).toBeCloseTo(11.9)
    expect(trimClip(clips, 'b', 'end', 2, video)[1].end).toBeCloseTo(8.1)
  })

  test('a trimmed clip can be made longer again', () => {
    const shorter = trimClip(clips, 'b', 'start', 10, video)
    const longer = trimClip(shorter, 'b', 'start', 9, video)
    expect(longer[1].start).toBe(9)
  })

  test('does not change the old list', () => {
    // Undo needs the old list, so it must stay the same.
    trimClip(clips, 'b', 'start', 10, video)
    expect(clips[1].start).toBe(8)
  })

  test('a clip can not grow into another video', () => {
    // Video A is 0-20 and video B is 20-35. A was trimmed to 0-18.
    const videoB: Video = { id: 'B', file, start: 20, duration: 15 }
    const clipA: Clip = { id: 'a', videoId: 'A', start: 0, end: 18 }
    const clipB: Clip = { id: 'b', videoId: 'B', start: 22, end: 35 }

    // 18-20 is free, but it belongs to A. So B stops at 20.
    expect(trimClip([clipA, clipB], 'b', 'start', 15, videoB)[1].start).toBe(20)
    // A can grow back to 20, but not to 22, because B's file starts at 20.
    expect(trimClip([clipA, clipB], 'a', 'end', 30, video)[0].end).toBe(20)
  })
})
