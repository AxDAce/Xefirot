// A small white bar on one edge of the selected clip.
// The user will drag it to make the clip shorter or longer.
//
//   [|          |]
//    ^ start    ^ end

import type { Edge } from '../../engine/trimClip'

type TrimHandleProps = {
  // Which edge of the clip this handle is on: 'start' (left) or 'end' (right).
  edge: Edge
}

function TrimHandle({ edge }: TrimHandleProps) {
  return (
    // absolute = it sits on top of the clip, and does not change its width.
    // inset-y-0 = as tall as the clip. w-2 = 8 pixels wide.
    // cursor-ew-resize = the mouse becomes a left-right arrow (east-west).
    <div
      className={`absolute inset-y-0 w-2 cursor-ew-resize bg-white ${
        edge === 'start' ? 'left-0' : 'right-0'
      }`}
    />
  )
}

export default TrimHandle
