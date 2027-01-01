// The database inside the browser. This file only says WHAT we can save.
//
//   database "video-editor"
//     table "projects"   small: the clips, the shape, details of the videos
//     table "files"      big:   the video files

import { Dexie, type Table } from 'dexie'
import type { Clip } from '../engine/clip'
import type { Shape } from '../engine/shape'
import type { Video } from '../engine/video'

// One row in "projects".
export type SavedProject = {
  id: string
  shape: Shape
  clips: Clip[]
  // Omit = the same type, but without "file". The file is in the other table.
  // Example: { id: 'A', start: 0, duration: 20 }
  videos: Omit<Video, 'file'>[]
}

// One row in "files". The id is the same as the id of the video.
export type SavedFile = { id: string; file: File }

// Opens the database. If it doesn't exist yet, the browser creates it.
export const db = new Dexie('video-editor') as Dexie & {
  // Table<SavedFile, string> = the rows are SavedFile, and the key is a string.
  projects: Table<SavedProject, string>
  files: Table<SavedFile, string>
}

// Version 1 of our tables. 'id' is the key: the value we use to find a row.
// We only write the key here, not the other fields like clips or shape.
db.version(1).stores({
  projects: 'id',
  files: 'id',
})
