// This file puts ONE clip into the new MP4: first its sound, then its pictures.
// exportVideo.ts calls it once for every clip on the timeline.
//
// Example: the clip is 2-10 of b.mp4, and the new MP4 already has 8 seconds.
//   The sound of 2-10 goes to 8-16 in the MP4, and so do the pictures.

import { CanvasSink, type AudioBufferSource, type CanvasSource } from 'mediabunny'
import { getNewTime, type Part } from '../engine/parts'
import { drawFrame } from './drawFrame'
import { getPartAudio } from './getPartAudio'
import type { OpenedVideo } from './openVideos'

// The new MP4, and the tools to put things into it. All clips share the same one.
export type NewVideo = {
  // We draw every picture on this canvas first. It has the size of the MP4.
  canvas: OffscreenCanvas
  ctx: OffscreenCanvasRenderingContext2D
  // add() on this one puts a copy of the canvas into the MP4.
  pictures: CanvasSource
  // add() on this one puts sound into the MP4, after the last sound.
  sound: AudioBufferSource
}

export async function addClip(
  newVideo: NewVideo,
  // The file of this clip. openVideos.ts opened it.
  opened: OpenedVideo,
  // Which seconds of the FILE we want. Example: { start: 2, end: 10 }
  part: Part,
  // Where the clip starts in the new MP4, in seconds. Example: 8
  clipPlace: number,
  // We call this after every picture, with the time in the new MP4.
  onTime: (time: number) => void,
) {
  const { canvas, ctx, pictures, sound } = newVideo

  // 1. THE SOUND. If the video has none, getPartAudio gives us silence.
  await sound.add(await getPartAudio(opened.audioTrack, part))

  // 2. THE PICTURES. "frames" gives them to us one by one, in their real size.
  // poolSize: 2 means it reuses 2 canvases, which saves memory.
  const frames = new CanvasSink(opened.videoTrack, { poolSize: 2 })

  // "for await" waits for each frame, because reading it takes time.
  for await (const frame of frames.canvases(part.start, part.end)) {
    // Each frame is shown for a short time, for example 1.98s to 2.02s.
    // If our part starts at 2s, we keep only 2.00s to 2.02s.
    const start = Math.max(frame.timestamp, part.start)
    const end = Math.min(frame.timestamp + frame.duration, part.end)

    // No time left for this frame? Skip it and go to the next one.
    if (end <= start) continue

    // Draw the picture on our canvas. drawFrame adds black bars if needed.
    // '' = no caption yet.
    const image = frame.canvas
    const picture = { image, width: image.width, height: image.height }
    drawFrame(ctx, picture, '', canvas.width, canvas.height)

    // Where does this frame go in the NEW video?
    // Example: second 5 of the file goes to 8 + (5 - 2) = 11.
    const newTime = getNewTime(start, part, clipPlace)

    // First value: when to show it. Second value: for how long.
    await pictures.add(newTime, end - start)
    onTime(newTime)
  }
}
