import type { Clip } from './clip'

// Changes a time of the original video into a timeline time.
// It is the opposite of getVideoTime.
// Example: clips 0-10 and 20-40, video time 22 -> 12
export function getTimelineTime(clips: Clip[], videoTime: number): number {
  // Where the current clip starts on the timeline. The first one starts at 0.
  let clipPlace = 0

  for (const clip of clips) {
    if (videoTime < clip.end) {
      // How far into this clip are we? Example: 22 - 20 = 2 seconds.
      // If this part was deleted, the number is below 0. Example: 15 - 20 = -5.
      // Then Math.max gives 0, so we use the start of this clip.
      const secondsIntoClip = Math.max(0, videoTime - clip.start)
      return clipPlace + secondsIntoClip
    }

    // Not in this clip, so go to the next one. It starts where this one ends.
    clipPlace += clip.end - clip.start
  }

  // The time is after the last clip. clipPlace is now the length of the whole
  // timeline, so this is the end. Example: clips 0-10 and 20-40 -> 30
  return clipPlace
}
