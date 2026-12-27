// The ruler shows times above the timeline, like 0:00, 0:05, 0:10.
// This file decides how many seconds to leave between two numbers.

// The steps we can choose from, in seconds. The last ones are 1, 2, 5, 10,
// 30 and 60 minutes. We use only these, because 0:05 is easier to read than 0:07.
const STEPS = [1, 2, 5, 10, 30, 60, 120, 300, 600, 1800, 3600]

// Two numbers must be at least this many pixels apart, so they never overlap.
const MIN_PIXELS = 60

// Finds the smallest step that leaves enough space between the numbers.
// Example: zoom is 20 pixels per second.
//   1s -> 20 pixels, too close
//   2s -> 40 pixels, too close
//   5s -> 100 pixels, enough space. The answer is 5.
export function getRulerStep(pixelsPerSecond: number): number {
  // find() checks the list from the start, and stops at the first good step.
  const step = STEPS.find((seconds) => seconds * pixelsPerSecond >= MIN_PIXELS)

  // If no step is big enough (a very long video), use the biggest one: 1 hour.
  return step ?? 3600
}
