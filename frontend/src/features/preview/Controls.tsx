// The controls under the video: play button, slider and time.
//
// This file is like a TV remote. It only shows things and reports clicks.
// It never touches the video. Preview.tsx does the real work.

import { formatTime } from '../../engine/formatTime'

type ControlsProps = {
  // VALUES: what we show on the screen.
  isPlaying: boolean
  // Both are in seconds. Example: currentTime 4.2, duration 85.6.
  currentTime: number
  duration: number

  // FUNCTIONS: what we call when the user does something.
  togglePlay: () => void
  // Example: moveTo(12) means "go to 12 seconds".
  moveTo: (time: number) => void
}

function Controls({ isPlaying, currentTime, duration, togglePlay, moveTo }: ControlsProps) {
  return (
    // flex = put the button, slider and time side by side.
    <div className="flex w-full items-center gap-4">
      <button
        onClick={togglePlay}
        className="rounded bg-blue-600 px-4 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-white hover:bg-blue-500"
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>

      {/* The slider goes from 0 to the length of the video, in steps of 0.1s.
          event.target.value is always text, so Number() changes it to a number. */}
      <input
        type="range"
        aria-label="Video time"
        min={0}
        max={duration}
        step={0.1}
        value={currentTime}
        disabled={duration === 0}
        onChange={(event) => moveTo(Number(event.target.value))}
        className="min-w-0 flex-1 accent-blue-600"
      />

      {/* tabular-nums = all digits have the same width, so the text doesn't shake. */}
      <p className="text-sm text-zinc-400 tabular-nums">
        {formatTime(currentTime)} / {formatTime(duration)}
      </p>
    </div>
  )
}

export default Controls
