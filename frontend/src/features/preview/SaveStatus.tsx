// A small text in the top bar: is the project saved in the browser?

import type { SaveState } from '../../storage/useAutoSave'

function SaveStatus({ saveState }: { saveState: SaveState }) {
  // There was no change yet, so we show nothing.
  if (saveState === 'nothing') return null

  if (saveState === 'failed') {
    return <p className="shrink-0 text-sm text-red-400">Not saved. Is your disk full?</p>
  }

  return (
    <p className="shrink-0 text-sm text-zinc-400">
      {saveState === 'saving' ? 'Saving...' : 'Saved'}
    </p>
  )
}

export default SaveStatus
