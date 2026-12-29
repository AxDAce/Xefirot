// The project store: one place that keeps the list of clips.
// Any component can read it directly, so we don't have to pass props down.
//
// How a component reads it:
//   const clips = useProjectStore((state) => state.clips)

import { create } from 'zustand'
import type { Clip } from '../engine/clip'
import { redo, saveChange, undo, type History } from '../engine/history'
import { splitClip } from '../engine/splitClip'

// "History &" means: everything that History has, plus the things below.
// So the store also has: past, clips (in the order they play) and future.
type ProjectState = History & {
  // DATA
  // The id of the clip the user clicked, or null if no clip is selected.
  selectedClipId: string | null

  // ACTIONS: the functions that change the data.
  startProject: (duration: number) => void
  splitAt: (time: number) => void
  selectClip: (id: string) => void
  deleteSelectedClip: () => void
  undo: () => void
  redo: () => void
}

export const useProjectStore = create<ProjectState>()((set) => ({
  // Empty at first, because there is no video yet.
  past: [],
  clips: [],
  future: [],
  selectedClipId: null,

  // Starts again with ONE clip that shows the whole video.
  // Example: a 20s video -> one clip from 0 to 20.
  // Length 0 means there is no video, so the list is empty.
  // past and future are emptied too, because they belong to the old video.
  startProject: (duration) => {
    if (duration === 0) {
      set({ past: [], clips: [], future: [], selectedClipId: null })
      return
    }

    // crypto.randomUUID() makes a random id that is different every time.
    // For now there is only one video, so we simply call it "A".
    const wholeVideo: Clip = { id: crypto.randomUUID(), videoId: 'A', start: 0, end: duration }

    // set() saves the new list, and React updates the components that read it.
    set({ past: [], clips: [wholeVideo], future: [], selectedClipId: null })
  },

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

  // One step back, and one step forward. The logic is in engine/history.ts.
  // We remove the selection, because that clip may not exist in the other list.
  undo: () => set((state) => ({ ...undo(state), selectedClipId: null })),
  redo: () => set((state) => ({ ...redo(state), selectedClipId: null })),
}))
