// Saves the project in the browser's database.
// The big video files are written only once. The small project row is written
// every time.

import type { Clip } from '../engine/clip'
import type { Shape } from '../engine/shape'
import type { Video } from '../engine/video'
import { db } from './db'

// We save only one project for now, so its id is always the same.
// Because of that, every save replaces the old row.
export const PROJECT_ID = 'current'

export async function saveProject(videos: Video[], clips: Clip[], shape: Shape) {
  // transaction = all or nothing. If one step inside fails, the browser takes
  // back all the steps, so we never have half a project.
  // 'rw' = we want to read and write these two tables.
  await db.transaction('rw', db.projects, db.files, async () => {
    // 1. Which files are saved already? This reads only the ids, not the files.
    // Example: ['A']
    const savedIds = await db.files.toCollection().primaryKeys()

    // 2. Delete the files that this project doesn't use.
    // Example: the user clicked "Change video", so the old file is not needed.
    const unusedIds = savedIds.filter((id) => !videos.some((video) => video.id === id))
    await db.files.bulkDelete(unusedIds)

    // 3. Add the files that are not saved yet.
    // Example: videos are A and B, and A is saved already -> add only B.
    const newVideos = videos.filter((video) => !savedIds.includes(video.id))
    await db.files.bulkAdd(newVideos.map(({ id, file }) => ({ id, file })))

    // 4. Write the small row. We leave out "file", because it is in the other table.
    await db.projects.put({
      id: PROJECT_ID,
      shape,
      clips,
      videos: videos.map(({ id, start, duration }) => ({ id, start, duration })),
    })
  })
}
