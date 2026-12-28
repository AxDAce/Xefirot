// One blue block on the timeline. It shows one clip.

import type { Clip } from '../../engine/clip'
import { useProjectStore } from '../../store/useProjectStore'

type ClipBlockProps = {
  clip: Clip
  pixelsPerSecond: number
}

function ClipBlock({ clip, pixelsPerSecond }: ClipBlockProps) {
  const selectClip = useProjectStore((state) => state.selectClip)

  // Is this the clip that the user clicked? true or false.
  const isSelected = useProjectStore((state) => state.selectedClipId === clip.id)

  // How long is this clip? Example: from 8s to 20s -> 12 seconds
  const seconds = clip.end - clip.start

  return (
    // The border shows where one clip ends and the next one starts.
    // shrink-0 = never make the block smaller than its width.
    // Example for width: 12 seconds x 20 = 240 pixels.
    <div
      // Runs when the user presses on this block. After this, the same press also
      // reaches the timeline box around it, which moves the playhead.
      onPointerDown={() => selectClip(clip.id)}
      // Selected = white border and brighter blue. Not selected = it gets a little
      // brighter when the mouse is over it, so the user knows they can click it.
      className={`h-full shrink-0 rounded ${
        isSelected
          ? 'border-2 border-white bg-blue-600'
          : 'border border-blue-400 bg-blue-800 hover:bg-blue-700'
      }`}
      style={{ width: seconds * pixelsPerSecond }}
    />
  )
}

export default ClipBlock
