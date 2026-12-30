// This file makes the new MP4.
//
// IN:  a video file, the parts to keep, and the text to show
// OUT: a new MP4 (as a Blob)
//
// THE STORY:
//   1. Open the video.
//   2. Prepare an empty canvas (a blank sheet of paper).
//   3. Prepare an empty MP4 (a blank photo album).
//   4. For every part: put its sound into the MP4. Then for every frame:
//      draw it on the canvas, draw the text on top, and put a copy
//      of the canvas into the MP4.
//   5. Close the MP4 and give it back.
//
// Steps 2 and 3 only PREPARE things. All the drawing happens in step 4.

import {
  ALL_FORMATS,
  AudioBufferSource,
  BlobSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
} from 'mediabunny'
import { getNewTime, getTotalSeconds, getUsableParts, type Part } from '../engine/parts'
import { drawFrame } from './drawFrame'
import { getOutputSize } from './getOutputSize'
import { getPartAudio } from './getPartAudio'

// ExportTest.tsx calls this function when you click Export.
export async function exportVideo(
  file: File,
  parts: Part[],
  text: string,
  // A function we call with a number from 0 to 100, to show the progress.
  onProgress: (percent: number) => void,
): Promise<Blob> {
  // ---------- STEP 1: OPEN THE VIDEO ----------

  // "input" is our file reader. It reads the original and never changes it.
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS })

  // "output" will be the new MP4. It is empty until step 3.
  // We create the variable here so that "catch" at the bottom can use it too.
  let output: Output<Mp4OutputFormat, BufferTarget> | undefined

  try {
    // A video file has separate tracks inside: pictures and sound.
    // Here we take the picture track. It is not a copy of the video,
    // it is an object that lets us read the pictures.
    const track = await input.getPrimaryVideoTrack()
    if (!track) throw new Error('This file has no video.')

    // Can this browser read this type of video?
    if (!(await track.canDecode())) {
      throw new Error('This browser cannot read this video format.')
    }

    // Take the sound track too. Some videos have no sound, and that is fine:
    // then audioTrack is null and we skip everything about sound.
    const audioTrack = await input.getPrimaryAudioTrack()
    if (audioTrack && !(await audioTrack.canDecode())) {
      throw new Error('This browser cannot read the sound of this video.')
    }

    // The time where the video ends, in seconds.
    const videoEnd = await track.computeDuration()

    // Remove anything after the end of the video, then add up the seconds.
    // The maths is in engine/parts.ts.
    const usableParts = getUsableParts(parts, videoEnd)
    const totalSeconds = getTotalSeconds(usableParts)
    if (totalSeconds === 0) throw new Error('The video is too short for these cuts.')

    // ---------- STEP 2: PREPARE AN EMPTY CANVAS ----------

    // Find the size of the new video. Big videos are made smaller.
    const { width, height } = getOutputSize(
      await track.getDisplayWidth(),
      await track.getDisplayHeight(),
    )

    // The blank sheet of paper. "Offscreen" means it is not shown on the page.
    const canvas = new OffscreenCanvas(width, height)

    // "ctx" has all the drawing tools, like drawImage and fillText.
    // '2d' means flat drawing (pictures, text, shapes), not 3D like in games.
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not create a canvas.')


    // ---------- STEP 3: PREPARE AN EMPTY MP4 ----------


    // Nothing is drawn yet. We only get the MP4 ready to receive pictures.

    // "target" is where the MP4 data is kept: in the browser's memory.
    const target = new BufferTarget()

    // The new file: which format it has, and where its data goes.
    output = new Output({ format: new Mp4OutputFormat(), target })

    // This connects the canvas to the MP4, like a camera pointing at the paper.
    // It takes a picture only when we call videoSource.add() in step 4.
    // 'avc' is another name for H.264, a very common way to make video smaller.
    const videoSource = new CanvasSource(canvas, { codec: 'avc', quality: new Quality('high') })

    // Tell the MP4: "your pictures will come from this camera".
    output.addVideoTrack(videoSource)

    // The same idea for sound: "your sound will come from here".
    // 'aac' is a very common way to make sound smaller.
    // "transform" changes every sound to stereo with 48000 samples per second,
    // so it doesn't matter how the original was recorded.
    let audioSource: AudioBufferSource | undefined
    if (audioTrack) {
      audioSource = new AudioBufferSource({
        codec: 'aac',
        quality: new Quality('high'),
        transform: { numberOfChannels: 2, sampleRate: 48000 },
      })
      output.addAudioTrack(audioSource)
    }

    // Setup is finished. The MP4 is now ready to receive pictures and sound.
    await output.start()


    // ---------- STEP 4: ADD THE SOUND AND DRAW EVERY FRAME ----------


    // "frames" gives us pictures from the original video, one by one.
    // fit: 'fill' makes each picture fill our size.
    // poolSize: 2 means it reuses 2 canvases, which saves memory.
    const frames = new CanvasSink(track, { width, height, fit: 'fill', poolSize: 2 })

    // How many seconds of the new video are already used by earlier parts.
    // Example: 0 for the first part, then 2 after we add a 2-second part.
    let partOffset = 0

    // Outer loop: go through the parts, for example 0-2 and then 4-6.
    for (const part of usableParts) {
      // Add the sound of this part. We don't need "newTime" here, because
      // add() always puts the new sound directly after the previous sound.
      if (audioTrack && audioSource) {
        await audioSource.add(await getPartAudio(audioTrack, part))
      }

      // Inner loop: go through every frame of this part.
      // "for await" waits for each frame, because reading it takes time.
      for await (const frame of frames.canvases(part.start, part.end)) {
        // Each frame is shown for a short time, for example 3.98s to 4.02s.
        // If our part starts at 4s, we keep only 4.00s to 4.02s.
        const start = Math.max(frame.timestamp, part.start)
        const end = Math.min(frame.timestamp + frame.duration, part.end)

        // No time left for this frame? Skip it and go to the next one.
        if (end <= start) continue

        // Draw the picture on the canvas, and the text on top of it.
        // The picture already has the size of the canvas, so there are no black bars.
        drawFrame(ctx, { image: frame.canvas, width, height }, text, width, height)

        // Where does this frame go in the NEW video?
        // Example: the frame at 4.5s goes to 2.5s.
        const newTime = getNewTime(start, part, partOffset)

        // Put a copy of the canvas into the MP4.
        // First value: when to show it. Second value: for how long.
        await videoSource.add(newTime, end - start)

        // Example: 2 of 4 seconds done = 50%.
        onProgress(Math.round((newTime / totalSeconds) * 100))
      }

      // This part is done, so the next part starts after it.
      partOffset += part.end - part.start
    }

    // ---------- STEP 5: CLOSE THE MP4 ----------

    // Write the last information the file needs.
    // Without this, the MP4 is incomplete and would not play properly.
    await output.finalize()
    onProgress(100)

    // target.buffer now has the data of the finished MP4.
    if (!target.buffer) throw new Error('The MP4 file was not created.')

    // Put the data in a Blob and give it back to ExportTest.tsx.
    return new Blob([target.buffer], { type: 'video/mp4' })
  } catch (error) {
    // Something failed, so stop making the MP4.
    if (output && output.state !== 'finalized') await output.cancel()

    // Pass the error on, so ExportTest.tsx can show the message.
    throw error
  } finally {
    // Always close the original file, whether it worked or failed.
    input.dispose()
  }
}
