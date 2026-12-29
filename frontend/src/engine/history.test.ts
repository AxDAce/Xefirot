// Tests for undo and redo. Run them with: npm test

import { describe, expect, test } from 'vitest'
import type { Clip } from './clip'
import { redo, saveChange, undo, type History } from './history'

const a: Clip = { id: 'a', videoId: 'A', start: 0, end: 10 }
const b: Clip = { id: 'b', videoId: 'A', start: 10, end: 20 }
const c: Clip = { id: 'c', videoId: 'A', start: 20, end: 30 }

// Start with [a], and then make 3 changes.
const start: History = { past: [], clips: [a], future: [] }
const change1 = saveChange(start, [a, b])
const change2 = saveChange(change1, [a, b, c])
const change3 = saveChange(change2, [a, c])

describe('undo and redo', () => {
  test('3 changes can be undone 3 times', () => {
    // toEqual compares what is inside the lists.
    expect(undo(change3).clips).toEqual([a, b, c])
    expect(undo(undo(change3)).clips).toEqual([a, b])
    expect(undo(undo(undo(change3))).clips).toEqual([a])
  })

  test('redo brings the change back', () => {
    expect(redo(undo(change3))).toEqual(change3)
  })

  test('a new change after undo removes the redo steps', () => {
    const newChange = saveChange(undo(change3), [c])
    expect(newChange.future).toEqual([])
  })

  test('nothing happens when there is nothing to undo or redo', () => {
    expect(undo(start)).toEqual(start)
    expect(redo(start)).toEqual(start)
  })
})
