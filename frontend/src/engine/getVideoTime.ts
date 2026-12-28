import type { Clip } from './clip'

// Changes a timeline time into a time of the original video.
// Example: clips 0-10 and 20-40, timeline time 12 -> 22
export function getVideoTime(clips: Clip[], time: number): number {
  let clipPlace = 0

  for (const clip of clips) {
    const length = clip.end - clip.start

    // 1. If time is less than clipPlace + length, it is inside this clip.
    //    Return the video time (the same maths as cutAt).
    if (time < clipPlace + length) {
      const videoTime = time - clipPlace + clip.start
      return videoTime
    }

    // 2. If not, move clipPlace for the next clip.
    clipPlace += length
  }

  // The time is after the last clip, so return the end of the last clip.
  return clips.at(-1)?.end ?? 0
}
