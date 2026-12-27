import type { Part } from './parts'

// One piece of a video on the timeline.
// "Part &" means: everything that Part has (start and end), plus the things below.
// Example: { id: "c1", videoId: "A", start: 0, end: 8 }
//   = show video A from 0s to 8s.
export type Clip = Part & {
  // The clip's own name. No two clips have the same id.
  id: string
  // Which video this clip comes from.
  videoId: string
}
