// Tests for getFitBox. Run them with: npm test

import { describe, expect, test } from 'vitest'
import { getFitBox } from './getFitBox'

describe('getFitBox', () => {
  test('wide video on a tall canvas: black above and below', () => {
    expect(getFitBox(200, 100, 100, 200)).toEqual({ x: 0, y: 75, width: 100, height: 50 })
  })

  test('tall video on a wide canvas: black on the left and right', () => {
    expect(getFitBox(100, 200, 200, 100)).toEqual({ x: 75, y: 0, width: 50, height: 100 })
  })

  test('same shape: the picture fills the canvas, with no black bars', () => {
    // The video is half the size of the canvas, so it becomes 2 times bigger.
    expect(getFitBox(960, 540, 1920, 1080)).toEqual({ x: 0, y: 0, width: 1920, height: 1080 })
  })

  test('real sizes: a YouTube video in a reel', () => {
    const box = getFitBox(1920, 1080, 1080, 1920)
    // toBeCloseTo = almost equal, because decimals can be a tiny bit off.
    expect(box.width).toBeCloseTo(1080)
    expect(box.height).toBeCloseTo(607.5)
    expect(box.y).toBeCloseTo(656.25)
  })
})
