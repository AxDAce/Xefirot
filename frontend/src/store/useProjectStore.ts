// The project store: one place that keeps the list of clips.
// Any component can read it directly, so we don't have to pass props down.
//
// How a component reads it:
//   const clips = useProjectStore((state) => state.clips)

import { create } from 'zustand'
import type { Clip } from '../engine/clip'
import { redo, saveChange, undo, type History } from '../engine/history'
import { canMerge, mergeClips } from '../engine/mergeClips'
import type { Shape } from '../engine/shape'
import { splitClip } from '../engine/splitClip'
import { trimClip, type Edge } from '../engine/trimClip'
import { getVideosLength, type Video } from '../engine/video'

// "History &" means: everything that History has, plus the things below.
// So the store also has: past, clips (in the order they play) and future.
type ProjectState = History & {
  // DATA
  // The video files of this project, in the order the user added them.
  videos: Video[]
  // The shape of the finished video: '16:9' or '9:16'. Undo doesn't change it.
  shape: Shape
  // The id of the clip the user clicked, or null if no clip is selected.
  selectedClipId: string | null
  // The clips from before the user started to drag a trim handle.
  // null = nobody is dragging a handle right now.
  clipsBeforeTrim: Clip[] | null

  // ACTIONS: the functions that change the data.
  startProject: (file: File, duration: number, shape: Shape) => void
  openProject: (videos: Video[], clips: Clip[], shape: Shape) => void
  addVideo: (file: File, duration: number) => void
  setShape: (shape: Shape) => void
  splitAt: (time: number) => void
  selectClip: (id: string) => void
  deleteSelectedClip: () => void
  mergeSelectedClip: () => void
  startTrim: () => void
  trim: (id: string, edge: Edge, time: number) => void
  endTrim: () => void
  undo: () => void
  redo: () => void
}

// Makes one clip that shows a whole video.
// crypto.randomUUID() makes a random id that is different every time.
// Example: a video that starts at 20 and is 15s long -> clip 20-35
function makeClip(video: Video): Clip {
  return {
    id: crypto.randomUUID(),
    videoId: video.id,
    start: video.start,
    end: video.start + video.duration,
  }
}

export const useProjectStore = create<ProjectState>()((set) => ({
  // Empty at first, because there is no video yet.
  videos: [],
  shape: '16:9',
  past: [],
  clips: [],
  future: [],
  selectedClipId: null,
  clipsBeforeTrim: null,

  // Starts a new project with ONE video and ONE clip that shows all of it.
  // Example: a 20s video -> one clip from 0 to 20.
  // past and future are emptied too, because they belong to the old project.
  startProject: (file, duration, shape) => {
    const video: Video = { id: crypto.randomUUID(), file, start: 0, duration }

    set({
      videos: [video],
      shape,
      past: [],
      // Length 0 means the browser can't read the video, so there is no clip.
      clips: duration === 0 ? [] : [makeClip(video)],
      future: [],
      selectedClipId: null,
      clipsBeforeTrim: null,
    })
  },

  // Opens a saved project: puts its data into the store.
  openProject: (videos, clips, shape) =>
    set({
      videos: videos,
      shape: shape,
      past: [],
      clips: clips,
      future: [],
      selectedClipId: null,
      clipsBeforeTrim: null,
    }),

  // Puts another video at the end of the timeline.
  // Example: there is a 20s video, and we add a 15s video.
  //   The new video starts at 20, and its clip is 20-35.
  addVideo: (file, duration) =>
    set((state) => {
      const start = getVideosLength(state.videos)
      const video: Video = { id: crypto.randomUUID(), file, start, duration }

      return {
        // saveChange = undo can remove the new clip again. The file stays in
        // videos, because redo needs it.
        ...saveChange(state, [...state.clips, makeClip(video)]),
        videos: [...state.videos, video],
      }
    }),

  // Changes the shape of the finished video. Example: setShape('9:16')
  // We don't use saveChange, because undo is only for the clips.
  setShape: (shape) => set({ shape }),

  // Cuts the clip that is at this time. Example: splitAt(8) cuts at 8 seconds.
  // "state" is the data in the store right now. splitClip makes a new list
  // from the old one. saveChange keeps the old list for undo.
  splitAt: (time) =>
    set((state) => {
      const newClips = splitClip(state.clips, time)

      // Same number of clips = nothing was cut, so there is nothing to undo.
      if (newClips.length === state.clips.length) return state

      return saveChange(state, newClips)
    }),

  // Remembers which clip the user clicked. Only one clip can be selected.
  selectClip: (id) => set({ selectedClipId: id }),

  // Removes the selected clip from the list. The video file never changes.
  // filter() makes a new list, and keeps only the clips that pass the test.
  // Example: clips a, b, c and b is selected -> a, c
  deleteSelectedClip: () =>
    set((state) => {
      // Nothing is selected, so there is nothing to delete.
      if (state.selectedClipId === null) return state

      const newClips = state.clips.filter((clip) => clip.id !== state.selectedClipId)

      // ...saveChange() = take past, clips and future from it.
      // The selected clip is gone, so now nothing is selected.
      return { ...saveChange(state, newClips), selectedClipId: null }
    }),

  // Joins the selected clip with the clip on its right side.
  // Example: 0-8 (selected) and 8-20 -> 0-20
  mergeSelectedClip: () =>
    set((state) => {
      const id = state.selectedClipId
      // Nothing is selected, or merge is not possible.
      if (id === null || !canMerge(state.clips, id)) return state

      // The new clip keeps the id of the left one, so it stays selected.
      return saveChange(state, mergeClips(state.clips, id))
    }),

  // One drag of a trim handle has 3 parts:
  //   press    startTrim   remember the clips from before the drag
  //   move     trim        runs many times, saves nothing for undo
  //   let go   endTrim     saves ONE undo step for the whole drag
  startTrim: () => set((state) => ({ clipsBeforeTrim: state.clips })),

  // Example: trim('b', 'start', 10) -> clip b now starts at 10.
  trim: (id, edge, time) =>
    set((state) => {
      // The drag was stopped, for example by an undo.
      if (state.clipsBeforeTrim === null) return state

      // Find the clip, and then the video it comes from. trimClip needs the video,
      // because the clip can't become longer than its own file.
      const clip = state.clips.find((clip) => clip.id === id)
      const video = state.videos.find((video) => video.id === clip?.videoId)
      if (!video) return state

      return { clips: trimClip(state.clips, id, edge, time, video) }
    }),

  endTrim: () =>
    set((state) => {
      const before = state.clipsBeforeTrim
      if (before === null) return state

      // Is any clip different now? If the user only clicked the handle,
      // nothing changed, so there is nothing to undo.
      const hasChanged = state.clips.some(
        (clip, index) => clip.start !== before[index]?.start || clip.end !== before[index]?.end,
      )
      if (!hasChanged) return { clipsBeforeTrim: null }

      // saveChange puts "clips" into past. We want the list from BEFORE the drag
      // there, so we give it that list as the old one.
      return { ...saveChange({ ...state, clips: before }, state.clips), clipsBeforeTrim: null }
    }),

  // One step back, and one step forward. The logic is in engine/history.ts.
  // We remove the selection, because that clip may not exist in the other list.
  undo: () => set((state) => ({ ...undo(state), selectedClipId: null, clipsBeforeTrim: null })),
  redo: () => set((state) => ({ ...redo(state), selectedClipId: null, clipsBeforeTrim: null })),
}))
