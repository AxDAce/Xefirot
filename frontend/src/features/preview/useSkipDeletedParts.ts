// A custom hook that never lets the video stay in a deleted part.
//
// Example: 10-20 was deleted, so the clips are 0-10 and 20-40.
//   The video reaches second 10  ->  we jump to second 20.
//   The video reaches second 40  ->  there are no more clips, so we stop.

import { useEffect, type RefObject } from 'react'
import type { Clip } from '../../engine/clip'
import { getTimelineTime } from '../../engine/getTimelineTime'
import { getVideoTime } from '../../engine/getVideoTime'

export function useSkipDeletedParts(
  videoRef: RefObject<HTMLVideoElement | null>,
  clips: Clip[],
) {
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const checkTime = () => {
      // Ask the browser to run this again before it draws the next picture on
      // the screen. That is about 60 times every second.
      requestId = requestAnimationFrame(checkTime)

      // 0 = the video is not loaded yet, so there is nothing to check.
      if (video.readyState === 0) return

      // Change to timeline time and back again. Inside a clip we get the same time.
      // In a deleted part we get the start of the next clip. Example: 15 -> 10 -> 20
      const correctTime = getVideoTime(clips, getTimelineTime(clips, video.currentTime))

      // Computers make tiny mistakes with decimals, like 19.999999 instead of 20.
      // So we ignore differences smaller than 0.01 seconds.
      if (Math.abs(correctTime - video.currentTime) < 0.01) return

      // The correct time is BEFORE the video time only after the last clip.
      const isAfterLastClip = correctTime < video.currentTime
      if (isAfterLastClip) video.pause()

      video.currentTime = correctTime
    }
    let requestId = requestAnimationFrame(checkTime)

    // Cleanup: when the clips change, stop the old check. A new one starts
    // with the new clips.
    return () => cancelAnimationFrame(requestId)
  }, [videoRef, clips])
}
