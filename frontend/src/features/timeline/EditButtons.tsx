// The editing buttons above the timeline: Split and Delete.

import { useProjectStore } from '../../store/useProjectStore'

type EditButtonsProps = {
  // Where the playhead is, in seconds. Split cuts at this place.
  currentTime: number
}

// Both buttons look the same, so we write the classes only once.
// disabled: = how the button looks when it can't be clicked.
const buttonStyle =
  'rounded bg-zinc-800 px-3 py-1 text-xs font-medium enabled:hover:bg-zinc-700 disabled:opacity-40'

function EditButtons({ currentTime }: EditButtonsProps) {
  // Two functions from the store. These lines only get them, they don't run them.
  const splitAt = useProjectStore((state) => state.splitAt)
  const deleteSelectedClip = useProjectStore((state) => state.deleteSelectedClip)

  // true if the user has clicked a clip. Without one, there is nothing to delete.
  const hasSelection = useProjectStore((state) => state.selectedClipId !== null)

  return (
    <div className="flex gap-2">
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
