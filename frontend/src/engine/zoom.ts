// The maths for the timeline zoom.
// Zoom = how many pixels one second takes. Example: 20 -> 30s is 600 pixels wide.

// At the smallest zoom, the video fills this much of the track. 0.8 = 80%.
const VIDEO_SHARE = 0.8

// The SMALLEST zoom: the whole video fits on the screen, with empty space after it.
// Example: the track is 1000 pixels wide, and the video is 40s.
// We use 80% of the track: 800 pixels / 40s = 20 pixels per second.
export function getSmallestZoom(trackWidth: number, duration: number): number {
  return (trackWidth * VIDEO_SHARE) / duration
}

// The BIGGEST zoom: 100 pixels per second, which is good for exact cuts.
// A very short video can already need more than 100 to fill the track,
// so we always allow at least 4 times the smallest zoom.
// Examples: smallest 20 -> 100    smallest 200 -> 800
export function getMaxZoom(smallestZoom: number): number {
  return Math.max(100, smallestZoom * 4)
}

// How many seconds the ruler shows. It uses the length of the ORIGINAL video,
// not of the clips, so the ruler stays the same when the user cuts something.
// Example: 40s video, zoom 20, smallest zoom 20 -> 50 seconds (the full track)
export function getRulerSeconds(
  videoDuration: number,
  pixelsPerSecond: number,
  smallestZoom: number,
): number {
  // The width of the track on the screen. Example: 40 x 20 / 0.8 = 1000 pixels
  const trackWidth = (videoDuration * smallestZoom) / VIDEO_SHARE

  // The width of the whole video, with 160 empty pixels after it.
  // When the user zooms in, this is wider than the track.
  const videoWidth = videoDuration * pixelsPerSecond + 160

  // Use the wider one, so the ruler always fills the track.
  return Math.max(trackWidth, videoWidth) / pixelsPerSecond
}
