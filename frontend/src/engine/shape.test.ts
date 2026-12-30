// Tests for getShape. Run them with: npm test

import { expect, test } from 'vitest'
import { getShape } from './shape'

test('picks the shape that is closest to the video', () => {
  expect(getShape(1920, 1080)).toBe('16:9')
  expect(getShape(1080, 1920)).toBe('9:16')
  // Square
  expect(getShape(1000, 1000)).toBe('16:9')
})
