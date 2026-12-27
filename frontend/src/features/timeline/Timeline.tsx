// The timeline at the bottom of the editor.
//
//   |============|=================|
//   ^ block      ^ playhead        ^ end of the video
//
// The block is the video. The playhead is the line that shows the time now.

import { getPercent } from '../../engine/getPercent'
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

  return (
    // h-12 = 48 pixels tall. This leaves space for captions, voice and music later.
    // relative = the playhead inside measures its position from this box.
    <div className="relative h-12 w-full">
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
