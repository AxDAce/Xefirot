// Shows the videos on a canvas.
//
//   hidden <video>s  -> open the files, play them and make the sound
//   <canvas>         -> what you see. We draw the picture on it ourselves.

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Video } from '../../engine/video'
import { drawFrame } from '../../render/drawFrame'
import { getOutputSize } from '../../render/getOutputSize'
import { canPlaySound } from './canPlaySound'
import Controls from './Controls'
import HiddenVideo from './HiddenVideo'
import type { VideoPlayer } from './useVideoPlayer'

type PreviewProps = {
  videos: Video[]
  // The time, the play state and the <video> elements. It comes from Editor.tsx.
  player: VideoPlayer
}

function Preview({ videos, player }: PreviewProps) {
  // Take these two out of player. They are refs, so they never change.
  const { elements, activeId } = player

  // useRef gives us the real HTML element, so we can use it in our code.
  // It is null at first, until React puts the element on the page.
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // The message we show if something goes wrong. Empty = no problem.
  const [error, setError] = useState('')

  // false = show a warning that the sound does not work.
  const [soundWorks, setSoundWorks] = useState(true)

  // Checks the sound of all files, every time the list of videos changes.
  useEffect(() => {
    // The check takes a moment. If the list changes before it finishes,
    // the answer is for the OLD list, so we must ignore it.
    let isOldList = false

    // Promise.all = wait for all the answers. Example: [true, false]
    Promise.all(videos.map((video) => canPlaySound(video.file))).then((answers) => {
      // every = are all of them true?
      if (!isOldList) setSoundWorks(answers.every((answer) => answer))
    })

    return () => {
      isOldList = true
    }
  }, [videos])

  // Draws the picture that this video is showing right now.
  // useCallback = keep the same function after every render, so HiddenVideo
  // doesn't have to start again each time.
  const drawPicture = useCallback(
    (videoId: string) => {
      // Only the active video is drawn. The others are waiting.
      if (videoId !== activeId.current) return

      const video = elements.current.get(videoId)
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
    },
    [elements, activeId],
  )

  function showFileError() {
    setError('This file cannot be opened. Please try another video.')
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      {/* One hidden <video> for every file. Only the active one is drawn. */}
      {videos.map((video) => (
        <HiddenVideo
          key={video.id}
          video={video}
          player={player}
          drawPicture={drawPicture}
          onError={showFileError}
        />
      ))}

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
          This browser can't play the sound of one of the videos. Export will not work with it.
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
