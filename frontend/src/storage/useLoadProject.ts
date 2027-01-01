// A custom hook that opens the saved project when the page opens.
// This is why your work is still there after F5.

import { useEffect } from 'react'
import { useProjectStore } from '../store/useProjectStore'
import { loadProject } from './loadProject'

// onOpened = a function we call when the project is in the store.
// Editor gives us player.reset, so the preview shows the first video.
export function useLoadProject(onOpened: () => void) {
  useEffect(() => {
    async function openSaved() {
      // 1. Read the project from the database.
      const project = await loadProject()
      // Nothing is saved yet, so the page stays empty.
      if (!project) return

      // 2. Reading takes a moment. If the user has already chosen a new video,
      // we must not replace it with the old project.
      const { videos, openProject } = useProjectStore.getState()
      if (videos.length > 0) return

      // 3. Put the project into the store, and then tell Editor.
      openProject(project.videos, project.clips, project.shape)
      onOpened()
    }

    // If it fails, the page stays empty and the user can choose a video.
    openSaved().catch(console.error)

    // [] = only once, when the page opens. We don't want to load again later.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])
}
