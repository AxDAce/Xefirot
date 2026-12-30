// The shape of the finished video.
// 16:9 is wide, like YouTube. 9:16 is tall, like a reel.
export type Shape = '16:9' | '9:16'

// Which shape is the best start for a video of this size?
// Example: 1920 x 1080 -> '16:9', and 1080 x 1920 -> '9:16'
// A square video is not taller than it is wide, so it gives '16:9'.
export function getShape(width: number, height: number): Shape {
  return height > width ? '9:16' : '16:9'
}
