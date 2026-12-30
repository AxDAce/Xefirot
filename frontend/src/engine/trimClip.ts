import type { Clip } from './clip'
import type { Video } from './video'

// Which side of the clip the user is dragging.
export type Edge = 'start' | 'end'

// A clip can't be shorter than this (in seconds), so it never disappears.
const MIN_LENGTH = 0.1

// Moves one edge of a clip, to make the clip shorter or longer.
// "time" is a time of the LONG video, not of the timeline.
// "video" is the file that this clip comes from.
// It returns a NEW list and never changes the old one. We need that for undo.
//
// Example: clip 0-8, edge 'start', time 2 -> 2-8
// Later:   clip 2-8, edge 'start', time 1 -> 1-8
// Second 1-2 comes back, because the video file still has it.
export function trimClip(
  clips: Clip[],
  id: string,
  edge: Edge,
  time: number,
  video: Video,
): Clip[] {
  return clips.map((clip, index) => {
    // Only one clip changes. All the others stay as they are.
    if (clip.id !== id) return clip

    if (edge === 'start') {
      // There are two walls on the left side, and the clip stops at the first one:
      //   1. the end of the previous clip, or the same seconds would play twice
      //   2. the start of its own video, or it would show another file
      // Math.max takes the wall that is closer. Example: A was trimmed to 0-18,
      // and B starts at 20 -> max(18, 20) = 20
      const previousEnd = clips[index - 1]?.end ?? 0
      const earliest = Math.max(previousEnd, video.start)
      const latest = clip.end - MIN_LENGTH

      // Math.min = not later than "latest". Math.max = not before "earliest".
      return { ...clip, start: Math.max(earliest, Math.min(time, latest)) }
    }

    // The same idea for the end: the start of the next clip, and the end of its
    // own video. No next clip? Infinity means there is no wall there.
    const earliest = clip.start + MIN_LENGTH
    const nextStart = clips[index + 1]?.start ?? Infinity
    const latest = Math.min(nextStart, video.start + video.duration)
    return { ...clip, end: Math.min(latest, Math.max(time, earliest)) }
  })
}
