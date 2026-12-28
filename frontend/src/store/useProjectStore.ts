// The project store: one place that keeps the list of clips.
// Any component can read it directly, so we don't have to pass props down.
//
// How a component reads it:
//   const clips = useProjectStore((state) => state.clips)

import { create } from 'zustand'
import type { Clip } from '../engine/clip'
import { splitClip } from '../engine/splitClip'

type ProjectState = {
  // DATA: the clips, in the order they play.
  clips: Clip[]
  // The id of the clip the user clicked, or null if no clip is selected.
  selectedClipId: string | null

  // ACTIONS: the functions that change the data.
  startProject: (duration: number) => void
  splitAt: (time: number) => void
  selectClip: (id: string) => void
  deleteSelectedClip: () => void
}

export const useProjectStore = create<ProjectState>()((set) => ({
  // Empty at first, because there is no video yet.
  clips: [],
  selectedClipId: null,

  // Starts again with ONE clip that shows the whole video.
  // Example: a 20s video -> one clip from 0 to 20.
  // Length 0 means there is no video, so the list is empty.
  startProject: (duration) => {
    if (duration === 0) {
      set({ clips: [], selectedClipId: null })
      return
    }

    // crypto.randomUUID() makes a random id that is different every time.
    // For now there is only one video, so we simply call it "A".
    const wholeVideo: Clip = { id: crypto.randomUUID(), videoId: 'A', start: 0, end: duration }

    // set() saves the new list, and React updates the components that read it.
    set({ clips: [wholeVideo], selectedClipId: null })
  },

  // Cuts the clip that is at this time. Example: splitAt(8) cuts at 8 seconds.
  // "state" is the data in the store right now. splitClip makes a new list
  // from the old one, and we save the new list.
  splitAt: (time) => set((state) => ({ clips: splitClip(state.clips, time) })),

  // Remembers which clip the user clicked. Only one clip can be selected.
  selectClip: (id) => set({ selectedClipId: id }),

  // Removes the selected clip from the list. The video file never changes.
  // filter() makes a new list, and keeps only the clips that pass the test.
  // Example: clips a, b, c and b is selected -> a, c
  deleteSelectedClip: () =>
    set((state) => ({
      clips: state.clips.filter((clip) => clip.id !== state.selectedClipId),
      // The selected clip is gone, so now nothing is selected.
      selectedClipId: null,
    })),
}))
