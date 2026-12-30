// This file draws ONE complete frame, in this order:
//   1. black everywhere   2. the video picture   3. the text
// The order matters: whatever we draw later goes on top.
// The export (exportVideo.ts) and the preview (Preview.tsx) both use it,
// so what you see in the editor is what you get in the MP4.

import { getFitBox } from '../engine/getFitBox'

// The export uses a hidden canvas, and the preview uses a visible one.
// Both have the same drawing tools, so we accept both types.
type DrawingTools = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D

// One picture of the video, and its real size in pixels.
type Picture = { image: CanvasImageSource; width: number; height: number }

// width and height are the size of the CANVAS, not of the picture.
export function drawFrame(
  ctx: DrawingTools,
  picture: Picture,
  text: string,
  width: number,
  height: number,
) {
  // Paint everything black. This removes the previous frame, and the places
  // that the picture doesn't cover stay black. Those are the black bars.
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, width, height)

  // Where does the picture go, and how big is it?
  // Example: a 1920 x 1080 picture on a 1080 x 1920 canvas
  //   -> { x: 0, y: 656, width: 1080, height: 608 } (rounded)
  const box = getFitBox(picture.width, picture.height, width, height)
  ctx.drawImage(picture.image, box.x, box.y, box.width, box.height)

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
