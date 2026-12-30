import type { Video } from './video'

// Finds the file, and the second inside that file, for a time of the long video.
//
//   long video:  0 ------ A ------ 20 ---- B ---- 35
//
// Example: 22 -> video B, second 2
export function getFileTime(videos: Video[], time: number): { video: Video; time: number } | null {
  for (const video of videos) {
    // Is the time before the end of this video? Then it is the right one.
    // We use < and not <=, so second 20 belongs to B and not to A.
    if (time < video.start + video.duration) {
      // How far into this file are we? Example: 22 - 20 = 2
      return { video, time: time - video.start }
    }
  }

  // The time is at the end of the last video, so show its last moment.
  // Example: 35 -> video B, second 15
  const last = videos.at(-1)
  // No last video means the list is empty.
  return last ? { video: last, time: last.duration } : null
}
