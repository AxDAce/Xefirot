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

function Editor() {
  // The video the user chose, or null if there is no video yet.
  const [file, setFile] = useState<File | null>(null)

  return (
    // h-screen = as tall as the browser window.
    // flex-col = put the areas one below the other.
    <div className="flex h-screen flex-col bg-zinc-950 text-white">
      <header className="flex h-14 items-center justify-between border-b border-zinc-800 px-4">
        <h1 className="font-semibold">AI Video Editor</h1>
        {/* Show this button only after a video is chosen. */}
        {file && <ChooseVideo label="Change video" setFile={setFile} />}
      </header>

      {/* The middle row. flex-1 = take all the height that is left.
          min-h-0 = allow it to shrink, so the timeline is never pushed out. */}
      <div className="flex min-h-0 flex-1">
        {/* flex-1 here = take all the width that the chat does not use. */}
        <main className="flex min-w-0 flex-1 items-center justify-center p-4">
          {/* Is there a video? Yes: show its details. No: show the button. */}
          {file ? (
            <p className="min-w-0 truncate">
              {/* file.size is in bytes. 1 MB = 1,000,000 bytes. */}
              {file.name} ({(file.size / 1_000_000).toFixed(1)} MB)
            </p>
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
        <p className="text-zinc-400">Timeline</p>
      </section>
    </div>
  )
}

export default Editor
