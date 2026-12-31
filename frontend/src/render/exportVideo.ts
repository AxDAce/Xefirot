// This file makes the new MP4 from all the clips on the timeline.
//
// IN:  the videos, the clips and the shape. They come from the store.
// OUT: a new MP4 (as a Blob, which is a file in the browser's memory)
//
// THE STORY:
//   1. Open the videos.
//   2. Prepare an empty canvas and an empty MP4.
//   3. For every clip: put its sound and pictures into the MP4 (addClip.ts).
//   4. Finish the MP4 and give it back.

import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
} from 'mediabunny'
import type { Clip } from '../engine/clip'
import { getFilePart } from '../engine/getFilePart'
import { getTotalSeconds } from '../engine/parts'
import { getCanvasSize, type Shape } from '../engine/shape'
import type { Video } from '../engine/video'
import { addClip } from './addClip'
import { closeVideos, openVideos } from './openVideos'

// How much data we use for the pictures, in bits per second (12 million).
// With a fixed number, we know how big the MP4 will be.
// Example: 12 million x 60 seconds = 720 million bits. 8 bits = 1 byte -> 90 MB
const PICTURE_BITRATE = 12_000_000

export async function exportVideo(
  videos: Video[],
  clips: Clip[],
  shape: Shape,
  // A function we call with a number from 0 to 100, to show the progress.
  onProgress: (percent: number) => void,
): Promise<Blob> {
  if (clips.length === 0) throw new Error('There are no clips to export.')

  // ---------- STEP 1: OPEN THE VIDEOS ----------

  // Only the videos that still have a clip. If you deleted all clips of B,
  // we don't need to open B.
  const usedVideos = videos.filter((video) => clips.some((clip) => clip.videoId === video.id))
  const openedVideos = await openVideos(usedVideos)

  // "output" will be the new MP4. It is empty until step 2.
  // We create the variable here so that "catch" at the bottom can use it too.
  let output: Output<Mp4OutputFormat, BufferTarget> | undefined

  try {
    // ---------- STEP 2: PREPARE AN EMPTY CANVAS AND AN EMPTY MP4 ----------

    // We draw every picture on this canvas. "Offscreen" = not shown on the page.
    const { width, height } = getCanvasSize(shape)
    const canvas = new OffscreenCanvas(width, height)
    // "ctx" has all the drawing tools, like drawImage and fillText.
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not create a canvas.')

    // "target" is where the MP4 is kept while we make it: in the memory.
    const target = new BufferTarget()
    output = new Output({ format: new Mp4OutputFormat(), target })

    // Connects the canvas to the MP4, like a camera pointing at the paper.
    // 'avc' (also called H.264) is a very common way to make video smaller.
    const pictures = new CanvasSource(canvas, {
      codec: 'avc',
      quality: new Quality({ bitrate: PICTURE_BITRATE }),
    })
    output.addVideoTrack(pictures)

    // The same idea for sound. 'aac' is a very common way to make sound smaller.
    // We always add it, also if no video has sound. Then the MP4 is just silent.
    const sound = new AudioBufferSource({ codec: 'aac', quality: new Quality('high') })
    output.addAudioTrack(sound)

    // The MP4 is now ready to receive pictures and sound.
    await output.start()

    // ---------- STEP 3: ADD EVERY CLIP ----------

    const totalSeconds = getTotalSeconds(clips)

    // Where the next clip starts in the new MP4, in seconds.
    // Example: 0 for the first clip. If that one is 8s long, then 8 for the second.
    let clipPlace = 0

    for (const clip of clips) {
      // Find the video of this clip, and its opened file.
      const video = usedVideos.find((video) => video.id === clip.videoId)
      const opened = openedVideos.get(clip.videoId)
      if (!video || !opened) throw new Error('The video of a clip is missing.')

      await addClip(
        { canvas, ctx, pictures, sound },
        opened,
        getFilePart(clip, video),
        clipPlace,
        // Example: 4 of 16 seconds are done = 25%
        (time) => onProgress(Math.round((time / totalSeconds) * 100)),
      )

      clipPlace += clip.end - clip.start
    }

    // ---------- STEP 4: FINISH THE MP4 ----------

    // Writes the last information. Without this, the MP4 would not play.
    await output.finalize()
    onProgress(100)

    if (!target.buffer) throw new Error('The MP4 file was not created.')
    return new Blob([target.buffer], { type: 'video/mp4' })
  } catch (error) {
    // Something failed, so stop making the MP4, and pass the error on.
    if (output && output.state !== 'finalized') await output.cancel()
    throw error
  } finally {
    // Always close the files, whether it worked or failed.
    closeVideos(openedVideos)
  }
}
