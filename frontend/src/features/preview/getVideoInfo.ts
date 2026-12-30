// Finds out how long a video file is (in seconds), and how big its picture is
// (in pixels). Example: { duration: 20, width: 1920, height: 1080 }
//
// The duration is 0 if the browser can't open the file, or if the file doesn't
// say how long it is.

export type VideoInfo = { duration: number; width: number; height: number }

export function getVideoInfo(file: File): Promise<VideoInfo> {
  return new Promise((resolve) => {
    // A <video> that is never put on the page. We use it only to ask questions.
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)

    // Gives the answer, and removes the temporary address of the file.
    const finish = (duration: number) => {
      URL.revokeObjectURL(url)
      // If the file can't be opened, videoWidth and videoHeight are 0.
      resolve({ duration, width: video.videoWidth, height: video.videoHeight })
    }

    // Some files say "Infinity" because they don't know their length. Then we use 0.
    video.onloadedmetadata = () => finish(Number.isFinite(video.duration) ? video.duration : 0)
    video.onerror = () => finish(0)

    // metadata = read only the details of the file, not the whole video.
    video.preload = 'metadata'
    video.src = url
  })
}
