// This file has the maths for cutting a video. It has no React, no canvas
// and no Mediabunny. It only works with numbers, so it is easy to test.

// One piece of the video that we want to KEEP. Times are in seconds.
// Example: { start: 4, end: 6 } means "keep from 4s to 6s".
export type Part = { start: number; end: number }

// Adds up the length of all parts. The 0 at the end is where "sum" starts.
// Example: 0-2 and 4-6 give 2 + 2 = 4 seconds.
export function getTotalSeconds(parts: Part[]): number {
  return parts.reduce((sum, part) => sum + part.end - part.start, 0)
}

// Finds where a moment of the ORIGINAL video goes in the NEW video.
// "partOffset" is how many seconds of the new video are already filled.
// Example: old time 4.5s, part starts at 4s, 2s already filled.
// 2 + (4.5 - 4) = 2.5s
export function getNewTime(oldTime: number, part: Part, partOffset: number): number {
  return partOffset + (oldTime - part.start)
}
