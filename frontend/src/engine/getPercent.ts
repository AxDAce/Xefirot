// Changes a time into a position on the timeline, from 0 to 100.
// Example: 5s of a 20s video -> 25%
export function getPercent(time: number, duration: number): number {
  // 1. If duration is 0, return 0.
  if (duration === 0) return 0
  // 2. Return the percent.
  return (time / duration) * 100
}