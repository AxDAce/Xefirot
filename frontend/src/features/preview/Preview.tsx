// Shows the chosen video. For now it only shows the first picture.
//
//   hidden <video>  -> opens the file (later it will also play the sound)
//   <canvas>        -> what you see. We draw the picture on it ourselves.

import { useEffect, useRef, useState } from 'react'
import { drawFrame } from '../../render/drawFrame'
import { getOutputSize } from '../../render/getOutputSize'

function Preview({ file }: { file: File }) {
  // useRef gives us the real HTML elements, so we can use them in our code.
  // They are null at first, until React puts the elements on the page.
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // The message we show if something goes wrong. Empty = no problem.
  const [error, setError] = useState('')

  // This runs when the page first shows Preview, and again when "file" changes.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Make a temporary address for the file, and give it to the video.
    const url = URL.createObjectURL(file)
    video.src = url

    // Cleanup: when the file changes, we don't need the old address any more.
    return () => URL.revokeObjectURL(url)
  }, [file])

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
    canvas.width = width
    canvas.height = height

    // '' = no caption yet.
    drawFrame(ctx, video, '', width, height)
    setError('')
  }

  return (
    <>
      {/* onLoadedData runs when the first picture is ready.
          onError runs when the browser cannot open the file. */}
      <video
        ref={videoRef}
        className="hidden"
        preload="auto"
        onLoadedData={drawPicture}
        onError={() => setError('This file cannot be opened. Please try another video.')}
      />

      {error && <p className="text-red-400">{error}</p>}

      {/* object-contain = fit inside the area without stretching the picture.
          If there is an error, we hide the canvas. */}
      <canvas ref={canvasRef} className={error ? 'hidden' : 'h-full w-full object-contain'} />
    </>
  )
}

export default Preview
