// Tests for trim and undo in the store. Run them with: npm test

import { beforeEach, expect, test } from 'vitest'
import { useProjectStore } from './useProjectStore'

// getState() reads the store without React.
const store = () => useProjectStore.getState()

// Before every test: a new 20s video, so the tests don't change each other.
beforeEach(() => store().startProject(20))

test('one drag is one undo step', () => {
  const id = store().clips[0].id

  // One drag calls trim many times.
  store().startTrim()
  store().trim(id, 'start', 1, 20)
  store().trim(id, 'start', 2, 20)
  store().trim(id, 'start', 3, 20)
  store().endTrim()
  expect(store().clips[0].start).toBe(3)

  // One undo goes back to the beginning of the drag, and one redo brings it back.
  store().undo()
  expect(store().clips[0].start).toBe(0)
  store().redo()
  expect(store().clips[0].start).toBe(3)
})

test('a click on a handle without moving it adds no undo step', () => {
  store().startTrim()
  store().endTrim()
  expect(store().past.length).toBe(0)
})
