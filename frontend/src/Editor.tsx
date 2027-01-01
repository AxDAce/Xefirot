// The main editor page. It has the layout, and the buttons that open videos.
//
//   +--------------------------------+
//   | top bar                        |
//   +----------------------+---------+
//   | preview              | AI chat |
//   +----------------------+---------+
//   | timeline                       |
//   +--------------------------------+

import { useState } from 'react'
import { getShape } from './engine/shape'
import ExportButton from './features/export/ExportButton'
import ChooseVideo from './features/preview/ChooseVideo'
import { getVideoInfo } from './features/preview/getVideoInfo'
import Preview from './features/preview/Preview'
import SaveStatus from './features/preview/SaveStatus'
import ShapeButtons from './features/preview/ShapeButtons'
import { useVideoPlayer } from './features/preview/useVideoPlayer'
import Timeline from './features/timeline/Timeline'
import { useAutoSave } from './storage/useAutoSave'
import { useLoadProject } from './storage/useLoadProject'
import { useProjectStore } from './store/useProjectStore'

function Editor() {
  // The videos of this project. The list is empty if there is no video yet.
  const videos = useProjectStore((state) => state.videos)
  const startProject = useProjectStore((state) => state.startProject)
  const addVideo = useProjectStore((state) => state.addVideo)

  // The message we show if a video can't be added. Empty = no problem.
  const [addError, setAddError] = useState('')

  // The time and play state. It is here because Preview and Timeline both need it.
  const player = useVideoPlayer()

  // Opens the saved project when the page opens, and then starts at second 0.
  useLoadProject(player.reset)

  // Saves the project in the browser, 1 second after the last change.
  // saveState is 'saving', 'saved' or 'failed'. The top bar shows it.
  const saveState = useAutoSave()

  // Runs for "Choose video" and "Change video". It starts a new project.
  // await = wait until the browser has read the length and size of the video.
  async function openVideo(file: File) {
    setAddError('')
    const { duration, width, height } = await getVideoInfo(file)
    // The first video decides the shape. Example: 1080 x 1920 -> '9:16'
    startProject(file, duration, getShape(width, height))
    player.reset()
  }

  // Runs for "Add video". The new video goes to the end of the timeline.
  async function addToEnd(file: File) {
    // We don't need the size here, because the project already has a shape.
    const { duration } = await getVideoInfo(file)
    if (duration === 0) {
      setAddError(`${file.name} cannot be added.`)
      return
    }
    setAddError('')
    addVideo(file, duration)
  }

  // All names together, and the size of all files. file.size is in bytes.
  // Example: "a.mp4 + b.mp4" and 5,000,000 bytes
  const names = videos.map((video) => video.file.name).join(' + ')
  const bytes = videos.reduce((sum, video) => sum + video.file.size, 0)

  return (
    // h-screen = as tall as the browser window.
    // flex-col = put the areas one below the other.
    <div className="flex h-screen flex-col bg-zinc-950 text-white">
      <header className="flex h-14 items-center justify-between gap-4 border-b border-zinc-800 px-4">
        <h1 className="shrink-0 font-semibold">AI Video Editor</h1>
        {/* Show the names, size and buttons only after a video is chosen. */}
        {videos.length > 0 && (
          <div className="flex min-w-0 items-center gap-4">
            <p className="truncate text-sm text-zinc-400">
              {/* 1 MB = 1,000,000 bytes. */}
              {names} ({(bytes / 1_000_000).toFixed(1)} MB)
            </p>
            {addError && <p className="shrink-0 text-sm text-red-400">{addError}</p>}
            <SaveStatus saveState={saveState} />
            <ShapeButtons />
            {/* Only if the first video works. Its length is 0 if it can't be opened. */}
            {player.videoDuration > 0 && <ChooseVideo label="Add video" setFile={addToEnd} />}
            <ChooseVideo label="Change video" setFile={openVideo} />
            <ExportButton />
          </div>
        )}
      </header>

      {/* The middle row. flex-1 = take all the height that is left.
          min-h-0 = allow it to shrink, so the timeline is never pushed out. */}
      <div className="flex min-h-0 flex-1">
        {/* flex-1 here = take all the width that the chat does not use.
            bg-zinc-800 = dark grey, so we can see where the black bars are. */}
        <main className="flex min-w-0 flex-1 items-center justify-center bg-zinc-800 p-4">
          {/* Is there a video? Yes: show it. No: show the button. */}
          {videos.length > 0 ? (
            <Preview videos={videos} player={player} />
          ) : (
            <ChooseVideo label="Choose video" setFile={openVideo} />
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
