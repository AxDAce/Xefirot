// Shows the chosen video on a canvas.
//
//   hidden <video>  -> opens the file, plays it and makes the sound
//   <canvas>        -> what you see. We draw the picture on it ourselves.

import { useEffect, useRef, useState } from 'react'
import { drawFrame } from '../../render/drawFrame'
import { getOutputSize } from '../../render/getOutputSize'
import { canPlaySound } from './canPlaySound'
import Controls from './Controls'
import type { VideoPlayer } from './useVideoPlayer'

type PreviewProps = {
  file: File
  // The time, the play state and the video ref. It comes from Editor.tsx.
  player: VideoPlayer
}

function Preview({ file, player }: PreviewProps) {
  // Take the video ref out of player, so we can write videoRef, not player.videoRef.
  const { videoRef } = player

  // useRef gives us the real HTML element, so we can use it in our code.
  // It is null at first, until React puts the element on the page.
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // The message we show if something goes wrong. Empty = no problem.
  const [error, setError] = useState('')

  // false = show a warning that the sound does not work.
  const [soundWorks, setSoundWorks] = useState(true)

  // This runs when the page first shows Preview, and again when "file" changes.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Make a temporary address for the file, and give it to the video.
    const url = URL.createObjectURL(file)
    video.src = url

    // Cleanup: when the file changes, we don't need the old address any more.
    return () => URL.revokeObjectURL(url)
  }, [file, videoRef])

  // Checks the sound every time a new file is chosen.
  useEffect(() => {
    // The check takes a moment. If the user chooses another file before it
    // finishes, the answer is for the OLD file, so we must ignore it.
    let isOldFile = false

    canPlaySound(file).then((answer) => {
      if (!isOldFile) setSoundWorks(answer)
    })

    return () => {
      isOldFile = true
    }
  }, [file])

  // Keeps the canvas up to date while the video plays.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // requestVideoFrameCallback means: "call my function when the video has
    // a new picture". It calls it only ONCE, so we ask again every time.
    const onNewPicture = () => {
      drawPicture()
      requestId = video.requestVideoFrameCallback(onNewPicture)
    }
    let requestId = video.requestVideoFrameCallback(onNewPicture)

    // Cleanup: stop asking when Preview is removed from the page.
    return () => video.cancelVideoFrameCallback(requestId)
  }, [videoRef]) // videoRef never changes, so this starts only once.

  // Draws the picture that the hidden video is showing right now.
  function drawPicture() {
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!video || !canvas || !ctx) return

    // Width 0 means the browser found no picture that it can show.
    if (video.videoWidth === 0) {
      setError('This browser cannot show the picture of this video.')
      return
    }

    // Use the same size as the export, so both look the same.
    const { width, height } = getOutputSize(video.videoWidth, video.videoHeight)
    // Change the canvas only if the size is different. Doing it for every
    // picture would be extra work, because it also clears the canvas.
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }

    // '' = no caption yet.
    drawFrame(ctx, video, '', width, height)
    setError('')
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      {/* onLoadedData runs when the first picture is ready.
          onError runs when the browser cannot open the file. */}
      <video
        ref={videoRef}
        className="hidden"
        preload="auto"
        onLoadedData={drawPicture}
        // Put onPlay, onPause, onTimeUpdate and the others here.
        {...player.videoEvents}
        onError={() => setError('This file cannot be opened. Please try another video.')}
      />

      {error && <p className="text-red-400">{error}</p>}

      {/* object-contain = fit inside the area without stretching the picture.
          If there is an error, we hide the canvas. */}
      <canvas
        ref={canvasRef}
        className={error ? 'hidden' : 'min-h-0 w-full flex-1 object-contain'}
      />

      {/* Show this only if the video opened, but its sound does not work. */}
      {!error && !soundWorks && (
        <p className="text-sm text-amber-400">
          This browser can't play the sound of this video. Export will not work with it.
        </p>
      )}

      {/* The button, slider and time. If there is an error, we hide them. */}
      {!error && (
        <Controls
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          togglePlay={player.togglePlay}
          moveTo={player.moveTo}
        />
      )}
    </div>
  )
}

export default Preview
