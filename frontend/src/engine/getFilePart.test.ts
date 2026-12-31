// Tests for getFilePart. Run them with: npm test

import { expect, test } from 'vitest'
import type { Clip } from './clip'
import { getFilePart } from './getFilePart'
import type { Video } from './video'

// A is 0-20 in the long video, and B is 20-35.
const a: Video = { id: 'A', file: new File([], 'a.mp4'), start: 0, duration: 20 }
const b: Video = { id: 'B', file: new File([], 'b.mp4'), start: 20, duration: 15 }

test('changes clip times into seconds of the file', () => {
  const clipOfA: Clip = { id: '1', videoId: 'A', start: 4, end: 8 }
  const clipOfB: Clip = { id: '2', videoId: 'B', start: 22, end: 30 }

  // A starts at 0, so nothing changes.
  expect(getFilePart(clipOfA, a)).toEqual({ start: 4, end: 8 })
  expect(getFilePart(clipOfB, b)).toEqual({ start: 2, end: 10 })
})
