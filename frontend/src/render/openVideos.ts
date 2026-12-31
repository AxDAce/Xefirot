// This file opens the videos of the project, so the export can read them.
//
// IN:  the list of videos, for example [A, B]
// OUT: a Map (a list of pairs):  id of A -> opened A,  id of B -> opened B
//
// Every file is opened only ONCE, even if the timeline has 10 clips of it.
// A clip finds its own file like this: openedVideos.get(clip.videoId)

import {
  ALL_FORMATS,
  BlobSource,
  Input,
  type InputAudioTrack,
  type InputVideoTrack,
} from 'mediabunny'
import type { Video } from '../engine/video'

export type OpenedVideo = {
  // The file reader. We need it at the end, to close the file.
  input: Input
  // Lets us read the pictures.
  videoTrack: InputVideoTrack
  // Lets us read the sound. null = this video has no sound.
  audioTrack: InputAudioTrack | null
}

export async function openVideos(videos: Video[]): Promise<Map<string, OpenedVideo>> {
  const openedVideos = new Map<string, OpenedVideo>()

  try {
    for (const video of videos) {
      openedVideos.set(video.id, await openVideo(video.file))
    }
    return openedVideos
  } catch (error) {
    // Example: A opened, but B failed. Then we must still close A.
    closeVideos(openedVideos)
    // Pass the error on, so the page can show the message.
    throw error
  }
}

// Closes all the files. The export calls this at the end, also if it failed.
export function closeVideos(openedVideos: Map<string, OpenedVideo>) {
  for (const { input } of openedVideos.values()) input.dispose()
}

// Opens ONE file. Only openVideos uses it, so it has no "export".
// The messages have the file name, so the user knows which video is the problem.
async function openVideo(file: File): Promise<OpenedVideo> {
  // This reads the file and never changes it.
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS })

  try {
    // Is it a video file that we know, like MP4?
    if (!(await input.canRead())) throw new Error(`${file.name} cannot be opened.`)

    const videoTrack = await input.getPrimaryVideoTrack()
    if (!videoTrack) throw new Error(`${file.name} has no picture.`)
    // canDecode = can this browser read this type of picture?
    if (!(await videoTrack.canDecode())) {
      throw new Error(`This browser cannot read the picture of ${file.name}.`)
    }

    // No sound is fine. But if there IS sound, we must be able to read it.
    const audioTrack = await input.getPrimaryAudioTrack()
    if (audioTrack && !(await audioTrack.canDecode())) {
      throw new Error(`This browser cannot read the sound of ${file.name}.`)
    }

    return { input, videoTrack, audioTrack }
  } catch (error) {
    // This file has a problem, so close it before we pass the error on.
    input.dispose()
    throw error
  }
}
