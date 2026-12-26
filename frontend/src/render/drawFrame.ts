// This file draws ONE complete frame: the video picture, then the text on top.
// The order matters: whatever we draw later goes on top.
// Used in step 4 of exportVideo.ts, once for every frame.
export function drawFrame(
  ctx: OffscreenCanvasRenderingContext2D,
  picture: CanvasImageSource,
  text: string,
  width: number,
  height: number,
) {
  // Draw the video picture. 0, 0 is the top-left corner.
  // It covers the previous frame completely.
  ctx.drawImage(picture, 0, 0)

  drawText(ctx, text, width, height)
}

// Draws the text on the canvas. Only drawFrame uses it, so it has no "export".
function drawText(
  ctx: OffscreenCanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
) {
  // Text size = 7% of the shorter side. Example: 720 gives 50 pixels.
  const fontSize = Math.round(Math.min(width, height) * 0.07)

  // Choose the style first. Nothing is drawn by these lines.
  ctx.font = `bold ${fontSize}px sans-serif`
  ctx.textAlign = 'center'
  // Outline: how thick, and which colour.
  ctx.lineWidth = fontSize * 0.15
  ctx.strokeStyle = 'black'
  // Colour inside the letters.
  ctx.fillStyle = 'yellow'

  // Now draw: in the middle, and 85% of the way down.
  // First the black outline, then the coloured letters on top.
  ctx.strokeText(text, width / 2, height * 0.85)
  ctx.fillText(text, width / 2, height * 0.85)
}
