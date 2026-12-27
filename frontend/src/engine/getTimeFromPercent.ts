// Changes a position on the timeline (0 to 100) into a time in seconds.
// Example: 25 on a 20s video -> 5
export function getTimeFromPercent(percent: number, duration: number): number {
  // 1. Keep percent between 0 and 100. Example: 120 -> 100, -10 -> 0
    const clampedPercent = Math.max(0, Math.min(percent, 100))
  // 2. Return the time.
  return (clampedPercent / 100) * duration
}