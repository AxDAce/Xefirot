// A custom hook that keeps the player inside the clips.
//
// Example: 10-20 was deleted, so the clips are 0-10 and 20-40.
//   The video reaches second 10  ->  we jump to second 20.
//   The video reaches second 40  ->  there are no more clips, so we stop.
//
// It also goes to the next FILE. Example: file A ends at 20 and file B starts there.

import { useEffect } from 'react'
import type { Clip } from '../../engine/clip'
import { getTimelineTime } from '../../engine/getTimelineTime'
import { getVideoTime } from '../../engine/getVideoTime'

type SkipOptions = {
  clips: Clip[]
  // The length of the timeline.
  duration: number
  // Gives the time of the long video now, or null if nothing is loaded yet.
  getLongTime: () => number | null
  // Is this time in the file that is playing now? Example: 20 is in B, not in A.
  isInActiveFile: (longTime: number) => boolean
  // Moves the player to a TIMELINE time.
  moveTo: (time: number) => void
  // Stops the player.
  stop: () => void
}

export function useSkipDeletedParts(options: SkipOptions) {
  // There is no [ ] at the end, so this starts again after every render.
  // That way it always uses the newest clips and functions.
  useEffect(() => {
    const { clips, duration, getLongTime, isInActiveFile, moveTo, stop } = options

    const checkTime = () => {
      // Ask the browser to run this again before it draws the next picture on
      // the screen. That is about 60 times every second.
      requestId = requestAnimationFrame(checkTime)

      const longTime = getLongTime()
      if (longTime === null) return

      // Go to timeline time and back again. Inside a clip we get the same time.
      // In a deleted part we get the start of the next clip. Example: 15 -> 10 -> 20
      const timelineTime = getTimelineTime(clips, longTime)
      const correctTime = getVideoTime(clips, timelineTime)

      // Computers make tiny mistakes with decimals, like 19.999999 instead of 20.
      // So we ignore very small differences.
      const isCorrect = Math.abs(correctTime - longTime) < 0.01

      // The end of the timeline: stop, and go back if we went too far.
      if (timelineTime >= duration - 0.001) {
        stop()
        if (!isCorrect) moveTo(duration)
        return
      }

      // We are in a deleted part, or the next clip is in another file.
      if (!isCorrect || !isInActiveFile(correctTime)) moveTo(timelineTime)
    }
    let requestId = requestAnimationFrame(checkTime)

    // Cleanup: stop the old check, because a new one starts.
    return () => cancelAnimationFrame(requestId)
  })
}
