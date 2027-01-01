// Reads the saved project from the browser's database.
// It is the opposite of saveProject.ts: it puts the two tables together again.

import type { Video } from '../engine/video'
import { db } from './db'
import { PROJECT_ID } from './saveProject'

// Gives back { videos, clips, shape }, or null if there is no saved project.
export async function loadProject() {
  // 1. Read the small row. It is undefined if nothing was saved yet.
  const project = await db.projects.get(PROJECT_ID)
  if (!project) return null

  // 2. Find the file of every video, and put it back into the video.
  const videos: Video[] = []

  for (const details of project.videos) {
    // Example: details is { id: 'A', start: 0, duration: 20 }
    const saved = await db.files.get(details.id)
    // Without its file we can't show the video, so we can't open the project.
    if (!saved) return null

    // ...details = copy id, start and duration. Then we add the file.
    // Example: { id: 'A', start: 0, duration: 20, file: a.mp4 }
    videos.push({ ...details, file: saved.file })
  }

  return { videos, clips: project.clips, shape: project.shape }
}
