// Tests for getFileTime. Run them with: npm test

import { describe, expect, test } from 'vitest'
import { getFileTime } from './getFileTime'
import type { Video } from './video'

// A is 20s and B is 15s. The files are empty, because we only test the maths.
const a: Video = { id: 'A', file: new File([], 'a.mp4'), start: 0, duration: 20 }
const b: Video = { id: 'B', file: new File([], 'b.mp4'), start: 20, duration: 15 }

describe('getFileTime', () => {
  test('finds the right file and the second inside it', () => {
    expect(getFileTime([a, b], 5)).toEqual({ video: a, time: 5 })
    expect(getFileTime([a, b], 22)).toEqual({ video: b, time: 2 })
  })

  test('the border belongs to the next video', () => {
    expect(getFileTime([a, b], 20)).toEqual({ video: b, time: 0 })
  })

  test('the end is the last moment of the last video', () => {
    expect(getFileTime([a, b], 35)).toEqual({ video: b, time: 15 })
    expect(getFileTime([a, b], 99)).toEqual({ video: b, time: 15 })
  })

  test('gives null when there are no videos', () => {
    expect(getFileTime([], 5)).toBe(null)
  })
})
