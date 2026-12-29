import type { Clip } from './clip'

// Which side of the clip the user is dragging.
export type Edge = 'start' | 'end'

// A clip can't be shorter than this (in seconds), so it never disappears.
const MIN_LENGTH = 0.1

// Moves one edge of a clip, to make the clip shorter or longer.
// "time" is a time of the ORIGINAL video, not of the timeline.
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
  videoDuration: number,
): Clip[] {
  return clips.map((clip, index) => {
    // Only one clip changes. All the others stay as they are.
    if (clip.id !== id) return clip

    if (edge === 'start') {
      // The clip can't start before the previous clip ends, or the same seconds
      // would play twice. No previous clip? Then the limit is 0.
      const earliest = clips[index - 1]?.end ?? 0
      const latest = clip.end - MIN_LENGTH

      // Math.min = not later than "latest". Math.max = not before "earliest".
      return { ...clip, start: Math.max(earliest, Math.min(time, latest)) }
    }

    // The same idea for the end. The clip can't end after the next clip starts.
    // No next clip? Then the limit is the end of the video.
    const earliest = clip.start + MIN_LENGTH
    const latest = clips[index + 1]?.start ?? videoDuration
    return { ...clip, end: Math.min(latest, Math.max(time, earliest)) }
  })
}
