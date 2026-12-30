// Two buttons in the top bar: 16:9 (wide) and 9:16 (tall).
// They change the shape of the finished video. The clips stay the same.

import type { Shape } from '../../engine/shape'
import { useProjectStore } from '../../store/useProjectStore'

// We make one button for each shape in this list.
const SHAPES: Shape[] = ['16:9', '9:16']

function ShapeButtons() {
  const shape = useProjectStore((state) => state.shape)
  const setShape = useProjectStore((state) => state.setShape)

  return (
    <div className="flex shrink-0 gap-1">
      {SHAPES.map((option) => (
        <button
          key={option}
          onClick={() => setShape(option)}
          // Tells screen readers which button is on.
          aria-pressed={option === shape}
          // The chosen shape is light, and the other one is dark.
          className={`rounded px-3 py-2 text-sm font-medium ${
            option === shape ? 'bg-zinc-200 text-zinc-900' : 'bg-zinc-800 hover:bg-zinc-700'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

export default ShapeButtons
