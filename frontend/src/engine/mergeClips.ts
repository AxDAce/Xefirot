import type { Clip } from './clip'

// Merge joins a clip with the clip on its RIGHT side. It is the opposite of split.
// Example: 0-8 and 8-20 -> 0-20

// Can we merge this clip with the next one? The Merge button uses this too.
export function canMerge(clips: Clip[], id: string): boolean {
  const index = clips.findIndex((clip) => clip.id === id)
  const left = clips[index]
  const right = clips[index + 1]

  // The clip was not found, or there is no clip on its right side.
  if (!left || !right) return false

  // Both must come from the same video, and nothing can be missing between them.
  // Example: 0-8 and 8-20 -> yes.   0-6 and 8-20 -> no, 6-8 is missing.
  return left.videoId === right.videoId && left.end === right.start
}

// Returns a NEW list and never changes the old one. We need that for undo.
export function mergeClips(clips: Clip[], id: string): Clip[] {
  if (!canMerge(clips, id)) return clips

  const index = clips.findIndex((clip) => clip.id === id)
  const left = clips[index]
  const right = clips[index + 1]

  // Take everything from the left clip, but end where the right clip ends.
  const merged = { ...left, end: right.end }

  // slice(0, index)  = all clips before the two.
  // slice(index + 2) = all clips after the two.
  return [...clips.slice(0, index), merged, ...clips.slice(index + 2)]
}
