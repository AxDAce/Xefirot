// The main editor page. It has the layout, and it remembers the chosen video.
//
//   +--------------------------------+
//   | top bar                        |
//   +----------------------+---------+
//   | preview              | AI chat |
//   +----------------------+---------+
//   | timeline                       |
//   +--------------------------------+

import { useState } from 'react'
import ChooseVideo from './features/preview/ChooseVideo'
import Preview from './features/preview/Preview'
import { useVideoPlayer } from './features/preview/useVideoPlayer'
import Timeline from './features/timeline/Timeline'

function Editor() {
  // The video the user chose, or null if there is no video yet.
  const [file, setFile] = useState<File | null>(null)

  // The time and play state. It is here because Preview and Timeline both need it.
  const player = useVideoPlayer()

  return (
    // h-screen = as tall as the browser window.
    // flex-col = put the areas one below the other.
    <div className="flex h-screen flex-col bg-zinc-950 text-white">
      <header className="flex h-14 items-center justify-between gap-4 border-b border-zinc-800 px-4">
        <h1 className="shrink-0 font-semibold">AI Video Editor</h1>
        {/* Show the name, size and button only after a video is chosen. */}
        {file && (
          <div className="flex min-w-0 items-center gap-4">
            <p className="truncate text-sm text-zinc-400">
              {/* file.size is in bytes. 1 MB = 1,000,000 bytes. */}
              {file.name} ({(file.size / 1_000_000).toFixed(1)} MB)
            </p>
            <ChooseVideo label="Change video" setFile={setFile} />
          </div>
        )}
      </header>

      {/* The middle row. flex-1 = take all the height that is left.
          min-h-0 = allow it to shrink, so the timeline is never pushed out. */}
      <div className="flex min-h-0 flex-1">
        {/* flex-1 here = take all the width that the chat does not use. */}
        <main className="flex min-w-0 flex-1 items-center justify-center p-4">
          {/* Is there a video? Yes: show it. No: show the button. */}
          {file ? (
            <Preview file={file} player={player} />
          ) : (
            <ChooseVideo label="Choose video" setFile={setFile} />
          )}
        </main>

        {/* w-80 = always 320 pixels wide. */}
        <aside className="w-80 border-l border-zinc-800 p-4">
          <p className="text-zinc-400">AI chat</p>
        </aside>
      </div>

      {/* h-56 = always 224 pixels tall. */}
      <section className="h-56 border-t border-zinc-800 p-4">
        <Timeline player={player} />
      </section>
    </div>
  )
}

export default Editor
