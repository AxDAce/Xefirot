// One blue block on the timeline. It shows one clip.

import type { Clip } from '../../engine/clip'

type ClipBlockProps = {
  clip: Clip
  pixelsPerSecond: number
}

function ClipBlock({ clip, pixelsPerSecond }: ClipBlockProps) {
  // How long is this clip? Example: from 8s to 20s -> 12 seconds
  const seconds = clip.end - clip.start

  return (
    // The border shows where one clip ends and the next one starts.
    // shrink-0 = never make the block smaller than its width.
    // Example for width: 12 seconds x 20 = 240 pixels.
    <div
      className="h-full shrink-0 rounded border border-blue-400 bg-blue-800"
      style={{ width: seconds * pixelsPerSecond }}
    />
  )
}

export default ClipBlock
