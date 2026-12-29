// Tests for merge. Run them with: npm test

import { describe, expect, test } from 'vitest'
import type { Clip } from './clip'
import { canMerge, mergeClips } from './mergeClips'

// A 20s video that was split at 8 and at 12.
const a: Clip = { id: 'a', videoId: 'A', start: 0, end: 8 }
const b: Clip = { id: 'b', videoId: 'A', start: 8, end: 12 }
const c: Clip = { id: 'c', videoId: 'A', start: 12, end: 20 }

describe('mergeClips', () => {
  test('joins a clip with the one on its right side', () => {
    expect(mergeClips([a, b, c], 'a')).toEqual([{ ...a, end: 12 }, c])
    expect(mergeClips([a, b, c], 'b')).toEqual([a, { ...b, end: 20 }])
  })

  test('does nothing if a part is missing between them', () => {
    const shorter = { ...a, end: 6 }
    expect(mergeClips([shorter, b, c], 'a')).toEqual([shorter, b, c])
  })

  test('knows when merge is not possible', () => {
    // c is the last clip, so there is nothing on its right side.
    expect(canMerge([a, b, c], 'c')).toBe(false)
    // No clip has this id.
    expect(canMerge([a, b, c], 'x')).toBe(false)
    // The clips come from different videos.
    expect(canMerge([a, { ...b, videoId: 'B' }], 'a')).toBe(false)
  })
})
