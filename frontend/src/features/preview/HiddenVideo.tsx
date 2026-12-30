// One hidden <video> for one file. It opens the file, plays it and makes the
// sound. We never see it: Preview.tsx draws its picture on the canvas.

import { useEffect, useRef } from 'react'
import type { Video } from '../../engine/video'
import type { VideoPlayer } from './useVideoPlayer'

type HiddenVideoProps = {
  video: Video
  player: VideoPlayer
  // We call this when this video has a new picture.
  drawPicture: (videoId: string) => void
  // We call this if the browser can't open the file.
  onError: () => void
}

function HiddenVideo({ video, player, drawPicture, onError }: HiddenVideoProps) {
  const { elements } = player
  const { id, file } = video
  const ref = useRef<HTMLVideoElement>(null)

  // Opens the file, and tells the player about this <video>.
  useEffect(() => {
    const element = ref.current
    if (!element) return

    // Make a temporary address for the file, and give it to the video.
    const url = URL.createObjectURL(file)
    element.src = url

    const allElements = elements.current
    allElements.set(id, element)

    // Cleanup: this video was removed, so stop it and forget it.
    return () => {
      element.pause()
      allElements.delete(id)
      URL.revokeObjectURL(url)
    }
  }, [id, file, elements])

  // Draws every new picture while the video plays.
  useEffect(() => {
    const element = ref.current
    if (!element) return

    // requestVideoFrameCallback means: "call my function when the video has
    // a new picture". It calls it only ONCE, so we ask again every time.
    const onNewPicture = () => {
      drawPicture(id)
      requestId = element.requestVideoFrameCallback(onNewPicture)
    }
    let requestId = element.requestVideoFrameCallback(onNewPicture)

    // Cleanup: stop asking when this video is removed.
    return () => element.cancelVideoFrameCallback(requestId)
  }, [id, drawPicture])

  return (
    // onLoadedData runs when the first picture is ready.
    // onSeeked runs when the video has jumped to another time.
    <video
      ref={ref}
      className="hidden"
      preload="auto"
      onLoadedData={() => drawPicture(id)}
      onSeeked={() => drawPicture(id)}
      onError={onError}
      // Put onPlay, onPause and onTimeUpdate here.
      {...player.getVideoEvents(video)}
    />
  )
}

export default HiddenVideo
