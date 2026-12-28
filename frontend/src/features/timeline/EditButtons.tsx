// The editing buttons above the timeline. For now there is only Split.

import { useProjectStore } from '../../store/useProjectStore'

type EditButtonsProps = {
  // Where the playhead is, in seconds. We cut at this place.
  currentTime: number
}

function EditButtons({ currentTime }: EditButtonsProps) {
  // The function from the store that cuts a clip.
  const splitAt = useProjectStore((state) => state.splitAt)

  return (
    <button
      onClick={() => splitAt(currentTime)}
      className="rounded bg-zinc-800 px-3 py-1 text-xs font-medium hover:bg-zinc-700"
    >
      Split
    </button>
  )
}

export default EditButtons
