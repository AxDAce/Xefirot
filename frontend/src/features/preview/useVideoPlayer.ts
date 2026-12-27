// A custom hook: our own function that uses React hooks like useState.
// It remembers everything about PLAYING the video: is it playing, what is
// the time, how long is it. It draws nothing, so it is not a component.
//
// Editor.tsx calls it once, and gives the result to Preview.
// Later the Timeline gets the same result, so both show the same time.

import { useRef, useState, type SyntheticEvent } from 'react'
import { useProjectStore } from '../../store/useProjectStore'

export function useVideoPlayer() {
  // The real <video> element. It is null until Preview puts it on the page.
  const videoRef = useRef<HTMLVideoElement>(null)

  const [isPlaying, setIsPlaying] = useState(false)

  // Both are in seconds. Example: currentTime 4.2, duration 85.6.
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  // The function from the store that makes the first clip.
  const startProject = useProjectStore((state) => state.startProject)

  function togglePlay() {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      video.play()
    } else {
      video.pause()
    }
  }

  // Moves the video to another time. Example: moveTo(12) goes to 12 seconds.
  function moveTo(time: number) {
    const video = videoRef.current
    if (!video) return

    // This makes the video jump. The canvas updates by itself,
    // because the video tells Preview that it has a new picture.
    video.currentTime = time

    // Move the slider immediately, without waiting for the video.
    setCurrentTime(time)
  }

  // The <video> calls these functions when something happens to it.
  // Preview puts all of them on the <video> with {...videoEvents}.
  const videoEvents = {
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
    // The old video was removed, for example because the user chose another one.
    onEmptied: () => {
      setIsPlaying(false)
      // Remove the clips of the old video.
      startProject(0)
    },

    // Runs once for every new video, when the browser has read its details.
    // We make the first clip here. Example: a 20s video -> one clip from 0 to 20.
    onLoadedMetadata: (event: SyntheticEvent<HTMLVideoElement>) => {
      const seconds = event.currentTarget.duration
      startProject(Number.isFinite(seconds) ? seconds : 0)
    },

    // Runs when the browser knows how long the video is.
    // Without a video, the length is NaN (not a number), so we use 0.
    onDurationChange: (event: SyntheticEvent<HTMLVideoElement>) => {
      const seconds = event.currentTarget.duration
      setDuration(Number.isFinite(seconds) ? seconds : 0)
    },

    // Runs about 4 times every second while the video plays.
    onTimeUpdate: (event: SyntheticEvent<HTMLVideoElement>) => {
      setCurrentTime(event.currentTarget.currentTime)
    },
  }

  return { videoRef, isPlaying, currentTime, duration, togglePlay, moveTo, videoEvents }
}

// The type of the object that the hook returns. TypeScript works it out for us,
// so we don't have to write the same list again.
export type VideoPlayer = ReturnType<typeof useVideoPlayer>
