// A small white bar on one edge of the selected clip.
// Drag it to make the clip shorter or longer.
//
//   [|          |]
//    ^ start    ^ end

import { useRef, type PointerEvent } from 'react'
import type { Clip } from '../../engine/clip'
import type { Edge } from '../../engine/trimClip'
import { useProjectStore } from '../../store/useProjectStore'

type TrimHandleProps = {
  clip: Clip
  // Which edge of the clip this handle is on: 'start' (left) or 'end' (right).
  edge: Edge
  pixelsPerSecond: number
  // The length of the ORIGINAL video. The clip can't go past it.
  videoDuration: number
}

function TrimHandle({ clip, edge, pixelsPerSecond, videoDuration }: TrimHandleProps) {
  const startTrim = useProjectStore((state) => state.startTrim)
  const trim = useProjectStore((state) => state.trim)
  const endTrim = useProjectStore((state) => state.endTrim)

  // What we remember when the drag starts: the mouse position (in pixels),
  // and the time of this edge (in seconds). It is a ref and not state,
  // because changing it doesn't need to draw anything.
  const dragStart = useRef({ x: 0, time: 0 })

  // Runs once, when the user presses on the handle.
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    // Don't tell the clip and the timeline behind us about this press.
    // Without this line, the playhead would also move.
    event.stopPropagation()

    // 0 = the main (left) button. Ignore the right button.
    if (event.button !== 0) return

    // Send all pointer events to this handle until the user lets go,
    // even if the mouse leaves it. The handle is only 8 pixels wide.
    event.currentTarget.setPointerCapture(event.pointerId)

    // clip[edge] = clip.start or clip.end. Example: edge 'start', clip 8-12 -> 8
    dragStart.current = { x: event.clientX, time: clip[edge] }

    // The store remembers the clips from before the drag, for undo.
    startTrim()
  }

  // Runs every time the pointer moves over the handle.
  function drag(event: PointerEvent<HTMLDivElement>) {
    // No capture = the button is not pressed, so the mouse is only passing by.
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return

    // How far did the mouse move, and how many seconds is that?
    // Example: 92 pixels, zoom 46 -> 2 seconds. Moving left gives a minus number.
    const pixels = event.clientX - dragStart.current.x
    const seconds = pixels / pixelsPerSecond

    // Example: the edge was at 8, and we moved 2 seconds -> 10
    trim(clip.id, edge, dragStart.current.time + seconds, videoDuration)
  }

  return (
    // absolute = it sits on top of the clip, and does not change its width.
    // inset-y-0 = as tall as the clip. w-2 = 8 pixels wide.
    // cursor-ew-resize = the mouse becomes a left-right arrow (east-west).
    <div
      onPointerDown={startDrag}
      onPointerMove={drag}
      // The capture is lost when the user lets go, so the drag is over.
      onLostPointerCapture={endTrim}
      className={`absolute inset-y-0 w-2 cursor-ew-resize bg-white ${
        edge === 'start' ? 'left-0' : 'right-0'
      }`}
    />
  )
}

export default TrimHandle
