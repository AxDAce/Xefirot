// The time numbers above the video block.
//
//   |0:00     |0:05     |0:10
//   [========= video =========]

import { formatTime } from '../../engine/formatTime'
import { getRulerStep } from '../../engine/getRulerStep'

type RulerProps = {
  // How many seconds the ruler shows. It can be longer than the video.
  seconds: number
  pixelsPerSecond: number
}

function Ruler({ seconds, pixelsPerSecond }: RulerProps) {
  // How many seconds between two numbers? Example: zoom 20 -> 5
  const step = getRulerStep(pixelsPerSecond)

  // Make the list of times. Example: step 5, ruler 12s -> [0, 5, 10]
  const times: number[] = []
  for (let time = 0; time <= seconds; time += step) {
    times.push(time)
  }

  return (
    // relative = every number inside measures its position from this box.
    // overflow-hidden = the last number can't stick out on the right side.
    // select-none = dragging the mouse here doesn't select the text.
    <div
      className="relative h-5 overflow-hidden text-xs text-zinc-400 select-none"
      style={{ width: seconds * pixelsPerSecond }}
    >
      {times.map((time) => (
        // border-l = the small line that shows the exact place of this time.
        // Example for left: 5 seconds x 20 = 100 pixels from the start.
        <span
          key={time}
          className="absolute border-l border-zinc-600 pl-1"
          style={{ left: time * pixelsPerSecond }}
        >
          {formatTime(time)}
        </span>
      ))}
    </div>
  )
}

export default Ruler
