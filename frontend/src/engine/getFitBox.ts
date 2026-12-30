// Finds the size and place of the picture, so all of it fits on the canvas.
// Example: video 200 x 100, canvas 100 x 200 -> { x: 0, y: 75, width: 100, height: 50 }
export function getFitBox(
  videoWidth: number,
  videoHeight: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  // 1. Which scale makes the width fit? And the height? Pick the smaller one.
  const scale = Math.min(canvasWidth/videoWidth, canvasHeight/videoHeight)

  // 2. The new size of the picture.
  const width = videoWidth*scale
  const height = videoHeight*scale

  // 3. The empty space, half on each side. This puts the picture in the middle.
  const x = (canvasWidth - width) / 2
  const y = (canvasHeight - height) / 2

  return { x, y, width, height }
}