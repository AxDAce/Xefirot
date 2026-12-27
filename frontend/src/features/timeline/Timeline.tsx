// The timeline at the bottom of the editor.
//
//   |============|=================|
//   ^ block      ^ playhead        ^ end of the video
//
// The block is the video. The playhead is the line that shows the time now.

import type { PointerEvent } from 'react'
import { getPercent } from '../../engine/getPercent'
import { getTimeFromPercent } from '../../engine/getTimeFromPercent'
import type { VideoPlayer } from '../preview/useVideoPlayer'

type TimelineProps = {
  // The same player that Preview gets, so both always show the same time.
  player: VideoPlayer
}

function Timeline({ player }: TimelineProps) {
  // Length 0 means there is no video yet, so there is nothing to draw.
  if (player.duration === 0) {
    return <p className="text-zinc-400">Timeline</p>
  }

  // Where is the playhead? Example: 5s of a 20s video -> 25
  const playheadPercent = getPercent(player.currentTime, player.duration)

  // Moves the video to the place where the mouse (or finger) is.
  function moveToPointer(event: PointerEvent<HTMLDivElement>) {
    // Where is the timeline on the screen, and how wide is it?
    const box = event.currentTarget.getBoundingClientRect()

    // clientX is measured from the left edge of the page, so we subtract box.left.
    // Example: mouse at 216, timeline starts at 16 -> 200 pixels inside it.
    const pixels = event.clientX - box.left

    // Example: 200 of 800 pixels -> 25
    const percent = getPercent(pixels, box.width)

    // Example: 25 on a 20s video -> 5 seconds
    player.moveTo(getTimeFromPercent(percent, player.duration))
  }

  // Runs once, when the user presses on the timeline.
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    // 0 = the main (left) button. Ignore the right button.
    if (event.button !== 0) return

    // "Capture" = send all pointer events to the timeline until the user lets go,
    // even if the mouse leaves the timeline. The browser ends it for us.
    event.currentTarget.setPointerCapture(event.pointerId)
    moveToPointer(event)
  }

  // Runs every time the pointer moves over the timeline.
  function drag(event: PointerEvent<HTMLDivElement>) {
    // No capture = the button is not pressed, so the mouse is only passing by.
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    moveToPointer(event)
  }

  return (
    // h-12 = 48 pixels tall. This leaves space for captions, voice and music later.
    // relative = the playhead inside measures its position from this box.
    // touch-none = on a touch screen, a finger drags the playhead, not the page.
    <div
      onPointerDown={startDrag}
      onPointerMove={drag}
      className="relative h-12 w-full cursor-pointer touch-none"
    >
      {/* The block. It fills the whole box, so the video always fits the screen. */}
      <div className="h-full rounded bg-blue-900" />

      {/* The playhead. absolute = it can sit on top of the block.
          We use style, not a Tailwind class, because the number changes all the time.
          -translate-x-1/2 = the middle of the line is exactly at the right time. */}
      <div
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white"
        style={{ left: `${playheadPercent}%` }}
      />
    </div>
  )
}

export default Timeline
