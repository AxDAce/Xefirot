// A custom hook that saves the project by itself, 1 second after the last change.
//
// WHY WAIT? One drag of a trim handle changes the clips about 50 times.
// We want to save only the last one. This trick is called "debounce":
//
//   change .. change .. change .......... 1 second of quiet -> SAVE
//   start     start     start
//   timer     again     again

import { useEffect, useState } from 'react'
import { useProjectStore } from '../store/useProjectStore'
import { saveProject } from './saveProject'

// How long we wait after the last change, in milliseconds. 1000 = 1 second.
const WAIT = 1000

// What the top bar shows. 'nothing' = there was no change yet.
export type SaveState = 'nothing' | 'saving' | 'saved' | 'failed'

export function useAutoSave(): SaveState {
  const [saveState, setSaveState] = useState<SaveState>('nothing')

  useEffect(() => {
    // The number of the timer that is waiting now.
    let timer: number | undefined

    // Saves the project as it is right now.
    async function saveNow() {
      const { videos, clips, shape } = useProjectStore.getState()

      try {
        await saveProject(videos, clips, shape)
        setSaveState('saved')
      } catch (error) {
        // Example: the disk is full. The details are in the console.
        console.error(error)
        setSaveState('failed')
      }
    }

    // subscribe = the store calls our function after EVERY change.
    // It gives us the new data and the data from before the change.
    const stopListening = useProjectStore.subscribe((state, before) => {
      // Did something change that we save? Clicking a clip also changes the store
      // (selectedClipId), but we don't save that.
      const hasChanged =
        state.videos !== before.videos ||
        state.clips !== before.clips ||
        state.shape !== before.shape
      if (!hasChanged) return

      setSaveState('saving')

      // Stop the old timer, and start a new one. So the 1 second starts again.
      window.clearTimeout(timer)
      timer = window.setTimeout(saveNow, WAIT)
    })

    // Cleanup: stop listening when the editor is closed.
    return () => {
      stopListening()
      window.clearTimeout(timer)
    }
  }, [])

  return saveState
}
