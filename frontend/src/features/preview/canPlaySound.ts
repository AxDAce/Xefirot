// Checks if this browser can play the sound of a video.
// Some downloaded movies use sound formats that Chrome cannot read (like E-AC-3).
//
// Returns false only if there IS sound, but the browser cannot read it.

import { ALL_FORMATS, BlobSource, Input } from 'mediabunny'

export async function canPlaySound(file: File): Promise<boolean> {
  // Open the file in the same way as exportVideo.ts.
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS })

  try {
    const audioTrack = await input.getPrimaryAudioTrack()

    // No sound track at all. That is normal, so there is nothing to warn about.
    if (!audioTrack) return true

    return await audioTrack.canDecode()
  } catch {
    // The file itself cannot be opened. Preview already shows an error for that.
    return true
  } finally {
    // Always close the file.
    input.dispose()
  }
}
