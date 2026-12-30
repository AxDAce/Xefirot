// A custom hook: our own function that uses React hooks like useState.
// It remembers everything about PLAYING: is it playing, what is the time, how
// long is it. It draws nothing, so it is not a component.
//
// Every file has its own hidden <video>. Only one of them is ACTIVE: it plays,
// and we see its picture. The others wait.
//
//   long video:  0 ------ A ------ 20 ---- B ---- 35
//                      active           waits
//
// Editor.tsx calls it once, and gives the result to Preview and Timeline,
// so both always show the same time.

import { useRef, useState } from 'react'
import { getFileTime } from '../../engine/getFileTime'
import { getTimelineTime } from '../../engine/getTimelineTime'
import { getVideoTime } from '../../engine/getVideoTime'
import { getTotalSeconds } from '../../engine/parts'
import { getVideosLength, type Video } from '../../engine/video'
import { useProjectStore } from '../../store/useProjectStore'
import { useSkipDeletedParts } from './useSkipDeletedParts'

export function useVideoPlayer() {
  const videos = useProjectStore((state) => state.videos)
  const clips = useProjectStore((state) => state.clips)

  // The real <video> elements. HiddenVideo.tsx puts them in here.
  // A Map is a list of pairs. Example: id of A -> <video> of A
  const elements = useRef(new Map<string, HTMLVideoElement>())

  // The id of the active video. A ref, because changing it draws nothing.
  const activeId = useRef<string | null>(null)

  // Does the user want it to play? We need this when we go from file A to
  // file B: A has stopped, but B must continue.
  const shouldPlay = useRef(false)

  // What the Play button shows.
  const [isPlaying, setIsPlaying] = useState(false)

  // The time of the LONG video, in seconds. Example: 22 (= second 2 of B)
  const [videoTime, setVideoTime] = useState(0)

  // The length of all the ORIGINAL videos together. Example: 20s and 15s -> 35
  const videoDuration = getVideosLength(videos)

  // The time and the length on the TIMELINE. This is what the user sees.
  // We calculate them from the clips, so they are correct after every edit.
  // Example: 10-20 was deleted from a 40s video. Video time 22 -> currentTime 12,
  // and duration is 30.
  const currentTime = getTimelineTime(clips, videoTime)
  const duration = getTotalSeconds(clips)

  // Starts from the beginning. Editor calls it after it starts a new project.
  function reset() {
    // getState() gives the newest data. "videos" above is still the old list,
    // because React has not drawn again yet.
    activeId.current = useProjectStore.getState().videos[0]?.id ?? null
    shouldPlay.current = false
    setIsPlaying(false)
    setVideoTime(0)
  }

  function getActiveElement() {
    return elements.current.get(activeId.current ?? '')
  }

  // Where are we in the long video? Example: B starts at 20 and is at second 2 -> 22
  function getLongTime() {
    const video = videos.find((video) => video.id === activeId.current)
    const element = getActiveElement()
    // readyState 0 = the file is not loaded yet.
    if (!video || !element || element.readyState === 0) return null

    // Some files stop a little before the length they told us. So when the file
    // has ended, we use its full length. Example: it stops at 19.98 -> 20
    return video.start + (element.ended ? video.duration : element.currentTime)
  }

  function isInActiveFile(longTime: number) {
    return getFileTime(videos, longTime)?.video.id === activeId.current
  }

  function play(element: HTMLVideoElement) {
    shouldPlay.current = true
    // play() fails if we pause again before it has started. That is no problem.
    element.play().catch(() => {})
  }

  function stop() {
    // Already stopped, so there is nothing to do.
    if (!shouldPlay.current) return
    shouldPlay.current = false
    getActiveElement()?.pause()
    setIsPlaying(false)
  }

  function togglePlay() {
    const element = getActiveElement()
    // Length 0 means there are no clips, so there is nothing to play.
    if (!element || duration === 0) return

    if (shouldPlay.current) {
      stop()
      return
    }

    play(element)
    // At the end of the timeline? Then start again from the beginning.
    if (currentTime >= duration - 0.05) moveTo(0)
  }

  // Moves to another time on the timeline. It can also change the active file.
  // Example: 10-20 was deleted. moveTo(12) shows second 22 of the long video.
  function moveTo(time: number) {
    const longTime = getVideoTime(clips, time)

    // Second 20 belongs to B. But if the timeline ENDS at 20, we want the last
    // picture of A. So at the end, we go back a tiny bit: 19.99
    const isEnd = time >= duration - 0.001
    const place = getFileTime(videos, isEnd ? longTime - 0.01 : longTime)
    const element = elements.current.get(place?.video.id ?? '')
    if (!place || !element) return

    // Another file? Then the old one stops, and the new one becomes active.
    const oldElement = getActiveElement()
    if (oldElement !== element) {
      activeId.current = place.video.id
      oldElement?.pause()
    }

    // This makes the video jump. If B is already waiting at the right place, we
    // don't jump, so it can start faster.
    const isReady = shouldPlay.current && Math.abs(element.currentTime - place.time) < 0.001
    if (!isReady) element.currentTime = Math.max(0, place.time)

    if (shouldPlay.current) play(element)

    // Move the slider immediately, without waiting for the video.
    setVideoTime(longTime)
  }

  // Go over the deleted parts, and from one file to the next.
  useSkipDeletedParts({ clips, duration, getLongTime, isInActiveFile, moveTo, stop })

  // Every <video> calls these functions when something happens to it.
  // We listen only to the active one.
  function getVideoEvents(video: Video) {
    const isActive = () => video.id === activeId.current

    return {
      onPlay: () => {
        if (isActive()) setIsPlaying(true)
      },
      onPause: () => {
        // At the end of a file, the browser pauses it. Then useSkipDeletedParts
        // decides what is next: the next file, or stop.
        const hasEnded = elements.current.get(video.id)?.ended
        if (!isActive() || hasEnded) return
        shouldPlay.current = false
        setIsPlaying(false)
      },
      // Runs about 4 times every second while the video plays.
      onTimeUpdate: () => {
        const longTime = getLongTime()
        if (isActive() && longTime !== null) setVideoTime(longTime)
      },
    }
  }

  return {
    elements,
    activeId,
    isPlaying,
    currentTime,
    duration,
    videoDuration,
    reset,
    togglePlay,
    moveTo,
    getVideoEvents,
  }
}

// The type of the object that the hook returns. TypeScript works it out for us,
// so we don't have to write the same list again.
export type VideoPlayer = ReturnType<typeof useVideoPlayer>
