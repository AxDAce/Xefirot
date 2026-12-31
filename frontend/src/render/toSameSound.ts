// This file gives every sound the same settings: 48000 samples per second, stereo.
//
// WHY?
//   Videos record sound in different ways. Example: A has 48000 and stereo,
//   B has 44100 and mono. The MP4 stops with an error if the settings change
//   in the middle. So we change every sound first, and then they all fit together.

// The settings that every sound in our MP4 has.
export const SAMPLE_RATE = 48000
export const CHANNELS = 2

// Example: 2 seconds, 44100, mono -> 2 seconds, 48000, stereo
// It sounds the same and is just as long. Only the way we store it changes.
export async function toSameSound(sound: AudioBuffer): Promise<AudioBuffer> {
  // It already has the right settings, so there is nothing to do.
  if (sound.sampleRate === SAMPLE_RATE && sound.numberOfChannels === CHANNELS) return sound

  // How many samples will the new sound have? Example: 2s x 48000 = 96000
  const length = Math.max(1, Math.round(sound.duration * SAMPLE_RATE))

  // A tool from the browser. "Offline" means it plays the sound into a new
  // AudioBuffer and not into the speakers, so we hear nothing and it is fast.
  const context = new OfflineAudioContext(CHANNELS, length, SAMPLE_RATE)

  // The player for our sound. connect = send the sound to the new AudioBuffer.
  const player = context.createBufferSource()
  player.buffer = sound
  player.connect(context.destination)
  player.start()

  // Do the work, and give back the new sound. The browser changes the settings
  // for us. Example: mono is copied to the left and the right side.
  return context.startRendering()
}
