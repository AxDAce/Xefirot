// The longest side of the new video, in pixels.
const MAX_SIDE = 1920

// Finds the size of the new video.
// Used in step 2 of exportVideo.ts.
// Example: 3840 x 2160 becomes 1920 x 1080.
export function getOutputSize(width: number, height: number) {
  // How much to shrink. 0.5 means half. It is never more than 1,
  // so small videos are not made bigger.
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))

  // H.264 needs even numbers. Example: 641 becomes 642.
  const toEven = (size: number) => Math.max(2, Math.round((size * scale) / 2) * 2)

  return { width: toEven(width), height: toEven(height) }
}
