// One video file in the project.
//
// We pretend that all the files are ONE LONG VIDEO. Every video has a place in it.
// Example: A is 20s and B is 15s.
//
//   long video:  0 ------ A ------ 20 ---- B ---- 35
//
//   A = { start: 0,  duration: 20 }
//   B = { start: 20, duration: 15 }
export type Video = {
  id: string
  // The file on the user's computer. We only read it and never change it.
  file: File
  // Where this video starts in the long video, in seconds.
  start: number
  // How long this video is, in seconds.
  duration: number
}

// How long is the long video? Example: 20s and 15s -> 35
export function getVideosLength(videos: Video[]): number {
  return videos.reduce((sum, video) => sum + video.duration, 0)
}
