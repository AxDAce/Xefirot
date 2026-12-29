// Tests for getTrimGap. Run them with: npm test

import { describe, expect, test } from 'vitest'
import type { Clip } from './clip'
import { getTrimGap } from './getTrimGap'

const a: Clip = { id: 'a', videoId: 'A', start: 0, end: 20 }
const b: Clip = { id: 'b', videoId: 'A', start: 20, end: 40 }

describe('getTrimGap', () => {
  test('finds the gap when the start of b moves right', () => {
    const now = [a, { ...b, start: 23 }]
    expect(getTrimGap([a, b], now)).toEqual({ clipId: 'b', place: 20, seconds: 3 })
  })

  test('gives a minus number when b gets longer', () => {
    // b was 25-40 and is now 23-40, so it is 2 seconds longer.
    const gap = getTrimGap([a, { ...b, start: 25 }], [a, { ...b, start: 23 }])
    expect(gap.seconds).toBe(-2)
  })

  test('the first clip can not move left', () => {
    const gap = getTrimGap([{ ...a, start: 5 }, b], [{ ...a, start: 2 }, b])
    expect(gap.seconds).toBe(0)
  })

  test('there is no gap for the right handle, or without a drag', () => {
    expect(getTrimGap([a, b], [{ ...a, end: 15 }, b]).seconds).toBe(0)
    expect(getTrimGap(null, [a, b]).seconds).toBe(0)
  })
})
