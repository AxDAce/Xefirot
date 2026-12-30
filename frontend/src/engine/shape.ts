// The shape of the finished video.
// 16:9 is wide, like YouTube. 9:16 is tall, like a reel.
export type Shape = '16:9' | '9:16'

// Which shape is the best start for a video of this size?
// Example: 1920 x 1080 -> '16:9', and 1080 x 1920 -> '9:16'
// A square video is not taller than it is wide, so it gives '16:9'.
export function getShape(width: number, height: number): Shape {
  return height > width ? '9:16' : '16:9'
}

// The size of the finished video, in pixels. It is always Full HD (1080p).
// Example: '9:16' -> 1080 wide, 1920 tall
export function getCanvasSize(shape: Shape) {
  return shape === '16:9' ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 }
}
