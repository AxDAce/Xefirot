// Tests for getExportName. Run them with: npm test

import { expect, test } from 'vitest'
import { getExportName } from './getExportName'

test('adds -edited and changes the ending to mp4', () => {
  expect(getExportName('holiday.mov')).toBe('holiday-edited.mp4')
  // Only the last ending is removed.
  expect(getExportName('my.trip.mp4')).toBe('my.trip-edited.mp4')
  // No ending
  expect(getExportName('video')).toBe('video-edited.mp4')
})
