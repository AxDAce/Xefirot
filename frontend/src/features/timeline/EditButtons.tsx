// The editing buttons above the timeline: Undo, Redo, Split and Delete.

import { useProjectStore } from '../../store/useProjectStore'

type EditButtonsProps = {
  // Where the playhead is, in seconds. Split cuts at this place.
  currentTime: number
}

// All buttons look the same, so we write the classes only once.
// disabled: = how the button looks when it can't be clicked.
const buttonStyle =
  'rounded bg-zinc-800 px-3 py-1 text-xs font-medium enabled:hover:bg-zinc-700 disabled:opacity-40'

function EditButtons({ currentTime }: EditButtonsProps) {
  // Functions from the store. These lines only get them, they don't run them.
  const undo = useProjectStore((state) => state.undo)
  const redo = useProjectStore((state) => state.redo)
  const splitAt = useProjectStore((state) => state.splitAt)
  const deleteSelectedClip = useProjectStore((state) => state.deleteSelectedClip)

  // true if the user has clicked a clip. Without one, there is nothing to delete.
  const hasSelection = useProjectStore((state) => state.selectedClipId !== null)

  // true if there is an old list to go back to, or a list to bring back.
  const canUndo = useProjectStore((state) => state.past.length > 0)
  const canRedo = useProjectStore((state) => state.future.length > 0)

  return (
    <div className="flex gap-2">
      <button onClick={undo} disabled={!canUndo} className={buttonStyle}>
        Undo
      </button>
      <button onClick={redo} disabled={!canRedo} className={buttonStyle}>
        Redo
      </button>
      <button onClick={() => splitAt(currentTime)} className={buttonStyle}>
        Split
      </button>
      <button onClick={deleteSelectedClip} disabled={!hasSelection} className={buttonStyle}>
        Delete
      </button>
    </div>
  )
}

export default EditButtons
