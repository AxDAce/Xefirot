// Finds out how long a video file is, in seconds.
// It returns 0 if the browser can't open the file, or if the file doesn't say
// how long it is.

export function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    // A <video> that is never put on the page. We use it only to ask the length.
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)

    // Gives the answer, and removes the temporary address of the file.
    const finish = (seconds: number) => {
      URL.revokeObjectURL(url)
      resolve(seconds)
    }

    // Some files say "Infinity" because they don't know their length. Then we use 0.
    video.onloadedmetadata = () => finish(Number.isFinite(video.duration) ? video.duration : 0)
    video.onerror = () => finish(0)

    // metadata = read only the details of the file, not the whole video.
    video.preload = 'metadata'
    video.src = url
  })
}
