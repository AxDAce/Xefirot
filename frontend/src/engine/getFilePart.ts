import type { Clip } from './clip'
import type { Part } from './parts'
import type { Video } from './video'

// Changes the times of a clip into seconds of its own file.
// Example: B starts at 20, and the clip is 22-30 -> { start: 2, end: 10 }
export function getFilePart(clip: Clip, video: Video): Part {
  return { start: clip.start - video.start, end: clip.end - video.start }
}