// This file draws ONE complete frame: the video picture, then the text on top.
// The order matters: whatever we draw later goes on top.
// The export (exportVideo.ts) and the preview (Preview.tsx) both use it,
// so what you see in the editor is what you get in the MP4.

// The export uses a hidden canvas, and the preview uses a visible one.
// Both have the same drawing tools, so we accept both types.
type DrawingTools = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D

export function drawFrame(
  ctx: DrawingTools,
  picture: CanvasImageSource,
  text: string,
  width: number,
  height: number,
) {
  // Draw the video picture. 0, 0 is the top-left corner.
  // width and height make it fill the canvas, so it covers the previous frame.
  ctx.drawImage(picture, 0, 0, width, height)

  drawText(ctx, text, width, height)
}

// Draws the text on the canvas. Only drawFrame uses it, so it has no "export".
function drawText(
  ctx: DrawingTools,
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
