import type { Clip } from './clip'

// The empty space we show while the user drags the LEFT handle of a clip.
//
//   before:  [---- a ----][--- b ---]
//   now:     [---- a ----]    [- b -]
//                         ^^^^ the gap
export type TrimGap = {
  // The clip that comes after the gap, or null if there is no gap.
  clipId: string | null
  // Where the gap begins on the timeline, in seconds.
  place: number
  // How long the gap is. A minus number means the clip was made longer,
  // so it covers a part of the clip before it.
  seconds: number
}

const NO_GAP: TrimGap = { clipId: null, place: 0, seconds: 0 }

// Compares the clips from before the drag with the clips now.
// Example: a is 0-20. b was 20-40 and is now 23-40
//   -> the gap begins at 20 and is 3 seconds long.
export function getTrimGap(clipsBeforeTrim: Clip[] | null, clips: Clip[]): TrimGap {
  // null = nobody is dragging a handle.
  if (!clipsBeforeTrim) return NO_GAP

  // Where the current clip starts on the timeline.
  let clipPlace = 0

  for (const [index, clip] of clips.entries()) {
    const oldStart = clipsBeforeTrim[index]?.start ?? clip.start

    // This is the clip whose start was moved.
    if (clip.start !== oldStart) {
      const seconds = clip.start - oldStart
      // The first clip has no space on its left side, so it can't move left.
      if (index === 0 && seconds < 0) return NO_GAP
      return { clipId: clip.id, place: clipPlace, seconds }
    }

    clipPlace += clip.end - clip.start
  }

  // No start was moved. For example, the user drags the right handle.
  return NO_GAP
}
