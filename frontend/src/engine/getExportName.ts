// Makes the name of the new MP4 from the name of the first video.
// Example: "holiday.mov" -> "holiday-edited.mp4"
export function getExportName(fileName: string): string {
  // Remove the ending: the last dot, and everything after it.
  // Example: "my.trip.mov" -> "my.trip"
  const name = fileName.replace(/\.[^.]+$/, '')
  return `${name}-edited.mp4`
}
