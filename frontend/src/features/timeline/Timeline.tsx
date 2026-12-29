// The timeline at the bottom of the editor.
//
//   [======|==========]                    ]
//   ^ block           ^ end of the video   ^ end of the track
//          ^ playhead
//
// The track is the long dark bar. The block is the video, and a longer video
// makes a longer block. The playhead is the line that shows the time now.

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { getPercent } from '../../engine/getPercent'
import { getTimeFromPercent } from '../../engine/getTimeFromPercent'
import { getTrimGap } from '../../engine/getTrimGap'
import { getRulerSeconds, getSmallestZoom } from '../../engine/zoom'
import { useProjectStore } from '../../store/useProjectStore'
import type { VideoPlayer } from '../preview/useVideoPlayer'
import ClipBlock from './ClipBlock'
import EditButtons from './EditButtons'
import Ruler from './Ruler'
import ZoomSlider from './ZoomSlider'

type TimelineProps = {
  // The same player that Preview gets, so both always show the same time.
  player: VideoPlayer
}

function Timeline({ player }: TimelineProps) {
  // The list of clips from the store. When it changes, the timeline is drawn again.
  const clips = useProjectStore((state) => state.clips)
  // The clips from before a trim drag, or null if nobody is dragging a handle.
  const clipsBeforeTrim = useProjectStore((state) => state.clipsBeforeTrim)

  // How many pixels one second takes. Example: 20 -> a 30s video is 600 pixels wide.
  // Only the look changes with this number. The video itself never changes.
  const [pixelsPerSecond, setPixelsPerSecond] = useState(20)

  // The smallest zoom, where the whole video fits. A longer video has a smaller number.
  const [smallestZoom, setSmallestZoom] = useState(20)

  // The real track element. We need it to measure how wide the track is.
  const trackRef = useRef<HTMLDivElement>(null)

  // When the user opens a video, this code sets the zoom for them,
  // so they can see the whole video block without scrolling.
  // After that, the user can change the zoom with the slider.
  // We use the length of the ORIGINAL video, so deleting a clip doesn't change the zoom.
  useEffect(() => {
    const track = trackRef.current
    if (!track || player.videoDuration === 0) return
    // - 16 = the empty space left and right inside the track (p-2 = 8 pixels each).
    const newSmallestZoom = getSmallestZoom(track.clientWidth - 16, player.videoDuration)
    setSmallestZoom(newSmallestZoom)
    setPixelsPerSecond(newSmallestZoom)
  }, [player.videoDuration])

  // Length 0 means there is no video yet, so there is nothing to draw.
  // We check the ORIGINAL video, not the clips. If the user deletes every clip,
  // the timeline must stay on the page, because the Undo button is in it.
  if (player.videoDuration === 0) {
    return <p className="text-zinc-400">Timeline</p>
  }

  // The empty space we show while the user drags a left handle.
  const gap = getTrimGap(clipsBeforeTrim, clips)

  // Is the playhead after the gap? Then add the gap, so the playhead stays where
  // it is during the drag. Example: the time is now 22 and the gap is 3 -> 25
  const isAfterGap = player.currentTime >= gap.place
  const playheadTime = isAfterGap ? player.currentTime + gap.seconds : player.currentTime

  // Where is the playhead? Example: 5s of a 20s video -> 25
  const playheadPercent = getPercent(playheadTime, player.duration)

  // The ruler is always as long as the track, or longer if the user zooms in.
  const rulerSeconds = getRulerSeconds(player.videoDuration, pixelsPerSecond, smallestZoom)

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
    // flex-col = the buttons and zoom slider on top, the track below them.
    <div className="flex flex-col gap-2">
      {/* justify-between = buttons on the left side, zoom on the right side. */}
      <div className="flex items-center justify-between">
        <EditButtons currentTime={player.currentTime} />
        <ZoomSlider zoom={pixelsPerSecond} smallestZoom={smallestZoom} setZoom={setPixelsPerSecond} />
      </div>

      {/* The track: the long dark bar. It is always as wide as the screen allows.
          overflow-x-auto = it can scroll sideways if the video doesn't fit.
          [scrollbar-width:none] = hide the scrollbar. Scrolling still works. */}
      <div
        ref={trackRef}
        className="overflow-x-auto rounded-lg border border-zinc-700 bg-zinc-900 [scrollbar-width:none]"
      >
        {/* p-2 = a little empty space around everything.
            w-max = as wide as the things inside. The ruler is the widest one. */}
        <div className="w-max p-2">
          <Ruler seconds={rulerSeconds} pixelsPerSecond={pixelsPerSecond} />

          {/* This box is exactly as long as the video. Example: 30s x 20 = 600 pixels.
              h-10 = 40 pixels tall. This leaves space for captions, voice and music later.
              relative = the playhead inside measures its position from this box.
              touch-none = on a touch screen, a finger drags the playhead, not the page. */}
          <div
            onPointerDown={startDrag}
            onPointerMove={drag}
            className="relative h-10 cursor-pointer touch-none"
            style={{ width: player.duration * pixelsPerSecond }}
          >
            {/* One block for each clip. flex = put them side by side, in order. */}
            <div className="flex h-full">
              {clips.map((clip) => (
                <ClipBlock
                  key={clip.id}
                  clip={clip}
                  pixelsPerSecond={pixelsPerSecond}
                  videoDuration={player.videoDuration}
                  // Only the clip after the gap is pushed.
                  push={clip.id === gap.clipId ? gap.seconds * pixelsPerSecond : 0}
                />
              ))}
            </div>

            {/* The playhead. absolute = it can sit on top of the block.
                We use style, not a Tailwind class, because the number changes all the time.
                -translate-x-1/2 = the middle of the line is exactly at the right time. */}
            <div
              className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white"
              style={{ left: `${playheadPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Timeline
