// The maths for the timeline zoom.
// Zoom = how many pixels one second takes. Example: 20 -> 30s is 600 pixels wide.

// The SMALLEST zoom: the whole video fits on the screen, with empty space after it.
// Example: the track is 1000 pixels wide, and the video is 40s.
// We use 80% of the track: 800 pixels / 40s = 20 pixels per second.
export function getSmallestZoom(trackWidth: number, duration: number): number {
  return (trackWidth * 0.8) / duration
}

// The BIGGEST zoom: 100 pixels per second, which is good for exact cuts.
// A very short video can already need more than 100 to fill the track,
// so we always allow at least 4 times the smallest zoom.
// Examples: smallest 20 -> 100    smallest 200 -> 800
export function getMaxZoom(smallestZoom: number): number {
  return Math.max(100, smallestZoom * 4)
}
