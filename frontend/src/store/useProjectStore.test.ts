// Tests for the store: trim, undo and adding a video. Run them with: npm test

import { beforeEach, expect, test } from 'vitest'
import { useProjectStore } from './useProjectStore'

// getState() reads the store without React.
const store = () => useProjectStore.getState()

// Before every test: a new 20s video, so the tests don't change each other.
// The file is empty, because the store never looks inside it.
const file = new File([], 'test.mp4')
beforeEach(() => store().startProject(file, 20, '9:16'))

test('one drag is one undo step', () => {
  const id = store().clips[0].id

  // One drag calls trim many times.
  store().startTrim()
  store().trim(id, 'start', 1)
  store().trim(id, 'start', 2)
  store().trim(id, 'start', 3)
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

test('a new video goes to the end', () => {
  store().addVideo(file, 15)
  expect(store().videos.map((video) => video.start)).toEqual([0, 20])
  expect(store().clips.map((clip) => [clip.start, clip.end])).toEqual([[0, 20], [20, 35]])
  // The two clips come from different videos.
  expect(store().clips[0].videoId).not.toBe(store().clips[1].videoId)
})

test('adding a video and undo do not change the shape', () => {
  expect(store().shape).toBe('9:16')
  store().addVideo(file, 15)
  expect(store().shape).toBe('9:16')
  store().undo()
  expect(store().shape).toBe('9:16')
})

test('setShape changes the shape, but not the clips or undo', () => {
  const clips = store().clips
  store().setShape('16:9')
  expect(store().shape).toBe('16:9')
  expect(store().clips).toBe(clips)
  expect(store().past.length).toBe(0)
})

test('undo removes the added video from the timeline, and redo brings it back', () => {
  store().addVideo(file, 15)
  store().undo()
  expect(store().clips.length).toBe(1)
  store().redo()
  expect(store().clips.length).toBe(2)
})
