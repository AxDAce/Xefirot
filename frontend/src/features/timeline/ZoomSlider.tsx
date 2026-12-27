// The small slider above the timeline. It makes the video block longer or shorter.
// Like Controls.tsx, it only shows a value and reports changes to its parent.

import { getMaxZoom } from '../../engine/zoom'

type ZoomSliderProps = {
  // Pixels per second. Example: 20
  zoom: number
  // The smallest zoom. Here the whole video fits on the screen.
  smallestZoom: number
  setZoom: (zoom: number) => void
}

function ZoomSlider({ zoom, smallestZoom, setZoom }: ZoomSliderProps) {
  return (
    // self-end = stay on the right side.
    <label className="flex items-center gap-2 self-end text-xs text-zinc-400">
      Zoom
      <input
        type="range"
        min={smallestZoom}
        max={getMaxZoom(smallestZoom)}
        // any = allow every number, like 0.83. Long videos need such small numbers.
        step="any"
        value={zoom}
        // event.target.value is always text, so Number() changes it to a number.
        onChange={(event) => setZoom(Number(event.target.value))}
        className="w-32 accent-blue-600"
      />
    </label>
  )
}

export default ZoomSlider
