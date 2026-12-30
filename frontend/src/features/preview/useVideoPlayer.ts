// A custom hook: our own function that uses React hooks like useState.
// It remembers everything about PLAYING the video: is it playing, what is
// the time, how long is it. It draws nothing, so it is not a component.
//
// Editor.tsx calls it once, and gives the result to Preview and Timeline,
// so both always show the same time.

import { useRef, useState, type SyntheticEvent } from 'react'
import { getTimelineTime } from '../../engine/getTimelineTime'
import { getVideoTime } from '../../engine/getVideoTime'
import { getTotalSeconds } from '../../engine/parts'
import { getVideosLength } from '../../engine/video'
import { useProjectStore } from '../../store/useProjectStore'
import { useSkipDeletedParts } from './useSkipDeletedParts'

export function useVideoPlayer() {
  // The real <video> element. It is null until Preview puts it on the page.
  const videoRef = useRef<HTMLVideoElement>(null)

  const [isPlaying, setIsPlaying] = useState(false)

  // The time of the ORIGINAL video, in seconds. Example: 22
  const [videoTime, setVideoTime] = useState(0)

  const videos = useProjectStore((state) => state.videos)
  const clips = useProjectStore((state) => state.clips)

  // The length of all the ORIGINAL videos together. Example: 20s and 15s -> 35
  const videoDuration = getVideosLength(videos)

  // The time and the length on the TIMELINE. This is what the user sees.
  // We calculate them from the clips, so they are correct after every edit.
  // Example: 10-20 was deleted from a 40s video. Video time 22 -> currentTime 12,
  // and duration is 30.
  const currentTime = getTimelineTime(clips, videoTime)
  const duration = getTotalSeconds(clips)

  // While the video plays, jump over the parts that were deleted.
  useSkipDeletedParts(videoRef, clips)

  function togglePlay() {
    const video = videoRef.current
    // Length 0 means there are no clips, so there is nothing to play.
    if (!video || duration === 0) return

    if (video.paused) {
      // At the end of the timeline? Then start again from the beginning.
      if (currentTime >= duration - 0.05) moveTo(0)
      video.play()
    } else {
      video.pause()
    }
  }

  // Moves to another time on the timeline.
  // Example: 10-20 was deleted. moveTo(12) shows second 22 of the original video.
  function moveTo(time: number) {
    const video = videoRef.current
    if (!video) return

    const newVideoTime = getVideoTime(clips, time)

    // This makes the video jump. The canvas updates by itself,
    // because the video tells Preview that it has a new picture.
    video.currentTime = newVideoTime

    // Move the slider immediately, without waiting for the video.
    setVideoTime(newVideoTime)
  }

  // The <video> calls these functions when something happens to it.
  // Preview puts all of them on the <video> with {...videoEvents}.
  const videoEvents = {
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
    // The old video was removed, for example because the user chose another one.
    onEmptied: () => {
      setIsPlaying(false)
      setVideoTime(0)
    },

    // Runs about 4 times every second while the video plays.
    onTimeUpdate: (event: SyntheticEvent<HTMLVideoElement>) => {
      setVideoTime(event.currentTarget.currentTime)
    },
  }

  return {
    videoRef,
    isPlaying,
    currentTime,
    duration,
    videoDuration,
    togglePlay,
    moveTo,
    videoEvents,
  }
}

// The type of the object that the hook returns. TypeScript works it out for us,
// so we don't have to write the same list again.
export type VideoPlayer = ReturnType<typeof useVideoPlayer>
