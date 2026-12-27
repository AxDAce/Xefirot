// The time numbers above the video block.
//
//   |0:00     |0:05     |0:10
//   [========= video =========]

import { formatTime } from '../../engine/formatTime'
import { getRulerStep } from '../../engine/getRulerStep'

type RulerProps = {
  // The length of the video in seconds.
  duration: number
  pixelsPerSecond: number
}

function Ruler({ duration, pixelsPerSecond }: RulerProps) {
  // How many seconds between two numbers? Example: zoom 20 -> 5
  const step = getRulerStep(pixelsPerSecond)

  // Make the list of times. Example: step 5, video 12s -> [0, 5, 10]
  const times: number[] = []
  for (let time = 0; time <= duration; time += step) {
    times.push(time)
  }

  return (
    // relative = every number inside measures its position from this box.
    // select-none = dragging the mouse here doesn't select the text.
    <div className="relative h-5 text-xs text-zinc-400 select-none">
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
