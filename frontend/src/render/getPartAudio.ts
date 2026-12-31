// This file gets the sound of ONE part of the video.
//
// IN:  the sound track, and a part like { start: 4, end: 6 }
// OUT: one piece of sound that is exactly as long as the part (here 2 seconds).
//      It is always 48000 and stereo, so all the parts fit together in one MP4.
//
// WHAT IS DIGITAL SOUND?
//   A long list of small numbers called "samples".
//   "Sample rate" is how many numbers there are per second, for example 48000.
//   So 2 seconds of sound = 2 x 48000 = 96000 numbers.
//
// WHAT IS A CHANNEL?
//   Mono sound has 1 list. Stereo has 2 lists: left and right.

import { AudioBufferSink, type InputAudioTrack } from 'mediabunny'
import type { Part } from '../engine/parts'
import { CHANNELS, SAMPLE_RATE, toSameSound } from './toSameSound'

// track is null if the video has no sound. Then we give back only silence.
//
// WHY DO WE NEED SILENCE?
//   The MP4 puts every new sound directly after the last one.
//   Example: A (0-5s) has no sound, and then B has music. If we add nothing for
//   A, the music of B starts at 0s and not at 5s. So we add 5s of silence first.
export async function getPartAudio(
  track: InputAudioTrack | null,
  part: Part,
): Promise<AudioBuffer> {
  // Use the same settings as the video. No sound? Then 48000 and stereo.
  const sampleRate = track ? await track.getSampleRate() : SAMPLE_RATE
  const numberOfChannels = track ? await track.getNumberOfChannels() : CHANNELS

  // Make an empty (silent) piece of sound, as long as the part.
  // If the video has no sound somewhere, that place simply stays silent.
  const partAudio = new AudioBuffer({
    length: Math.max(1, Math.round((part.end - part.start) * sampleRate)),
    numberOfChannels,
    sampleRate,
  })

  // There is no sound to copy, so the silent piece is already finished.
  if (!track) return partAudio

  // The original sound comes in many small chunks, like the frames of a video.
  const chunks = new AudioBufferSink(track)

  for await (const chunk of chunks.buffers(part.start, part.end)) {
    // Where does this chunk go inside our part? We count in samples.
    // Example: chunk at 4.5s, part starts at 4s.
    // (4.5 - 4) x 48000 = 24000, so it goes at number 24000.
    const position = Math.round((chunk.timestamp - part.start) * sampleRate)

    // The first chunk can begin a little BEFORE the part. Then position is
    // negative. Example: -100 means "skip the first 100 numbers".
    const skip = Math.max(0, -position)
    const putAt = Math.max(0, position)
    if (skip >= chunk.buffer.length || putAt >= partAudio.length) continue

    // Copy the numbers for every channel (left, then right).
    // If the last chunk is too long, the extra numbers are not copied.
    for (let channel = 0; channel < numberOfChannels; channel++) {
      const samples = chunk.buffer.getChannelData(channel)
      partAudio.copyToChannel(samples.subarray(skip), channel, putAt)
    }
  }

  // Every video can have different sound settings, so make them all the same.
  return toSameSound(partAudio)
}
