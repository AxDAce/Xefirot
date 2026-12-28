import type { Clip } from './clip'

// Cuts one clip into two at a moment of the timeline.
// It returns a NEW list and never changes the old one. We need that for undo.
//
// Example: a list with one clip 0-20, and time 8
//   -> two clips: 0-8 and 8-20
export function splitClip(clips: Clip[], time: number): Clip[] {
  const newClips: Clip[] = []

  // Where the current clip starts on the TIMELINE. The first one starts at 0.
  let clipPlace = 0

  for (const clip of clips) {
    // Change the timeline time into a time of the original video.
    // Example: the clip shows 10-20 and is first on the timeline (place 0).
    // Time 3 on the timeline is 10 + (3 - 0) = 13 in the original video.
    const cutAt = clip.start + (time - clipPlace)

    if (cutAt > clip.start && cutAt < clip.end) {
      // The cut is inside this clip, so we add two pieces.
      // ...clip = copy everything from the clip, then change only some values.
      newClips.push({ ...clip, end: cutAt })
      // The right piece needs its own id, because no two clips can have the same.
      newClips.push({ ...clip, id: crypto.randomUUID(), start: cutAt })
    } else {
      // The cut is somewhere else, so we keep this clip as it is.
      newClips.push(clip)
    }

    // The next clip starts where this one ends.
    clipPlace += clip.end - clip.start
  }

  return newClips
}
