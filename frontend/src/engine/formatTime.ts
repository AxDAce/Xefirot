// Changes seconds into text that is easy to read.
// Examples: 4 -> "0:04"   85 -> "1:25"   85.7 -> "1:25"   600 -> "10:00"
export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const secondsLeft = Math.floor(seconds % 60)
  return `${minutes}:${secondsLeft.toString().padStart(2, '0')}`
}
