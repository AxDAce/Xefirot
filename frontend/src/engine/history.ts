// The logic for undo and redo. We keep the old lists of clips, like photos.
//
//   past     the lists from before.  The newest one is at the end.
//   clips    the list we see now.
//   future   the lists we left with undo.  Redo brings them back.

import type { Clip } from './clip'

export type History = {
  // Clip[] is a list of clips, so Clip[][] is a list of lists.
  past: Clip[][]
  clips: Clip[]
  future: Clip[][]
}

// Call this for every change, like split or delete.
// Example: past [], clips [a]   -> change to [a, b] ->   past [[a]], clips [a, b]
export function saveChange(history: History, newClips: Clip[]): History {
  return {
    // Copy all the old lists, and put the current list at the end.
    past: [...history.past, history.clips],
    clips: newClips,
    // After a new change, the old redo steps don't fit any more.
    future: [],
  }
}

// Goes one step back.
export function undo(history: History): History {
  // at(-1) = the last list. It is undefined if there is nothing to undo.
  const lastList = history.past.at(-1)
  if (!lastList) return history

  return {
    // slice(0, -1) = everything except the last one.
    past: history.past.slice(0, -1),
    clips: lastList,
    // Keep the list we are leaving, so redo can bring it back.
    future: [...history.future, history.clips],
  }
}

// Goes one step forward. It is undo in the other direction.
export function redo(history: History): History {
  const lastList = history.future.at(-1)
  if (!lastList) return history

  return {
    past: [...history.past, history.clips],
    clips: lastList,
    future: history.future.slice(0, -1),
  }
}
