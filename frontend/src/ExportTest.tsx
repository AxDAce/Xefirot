// Temporary page for the export test. Delete it when the real editor page exists.
import { useState } from 'react'
import { exportVideo } from './render/exportVideo'

const PARTS = [
  { start: 0, end: 2 },
  { start: 4, end: 6 },
]

function ExportTest() {
  const [file, setFile] = useState<File | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [message, setMessage] = useState('Choose a video of at least 6 seconds.')

  async function handleExport() {
    if (!file) return
    setIsExporting(true)
    const startedAt = performance.now()

    try {
      const mp4 = await exportVideo(file, PARTS, 'Export test', (percent) =>
        setMessage(`Exporting: ${percent}%`),
      )
      download(mp4)
      const seconds = ((performance.now() - startedAt) / 1000).toFixed(1)
      setMessage(`Done in ${seconds}s. Check your Downloads folder.`)
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Export failed.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-zinc-950 text-white">
      <h1 className="text-3xl font-bold">Export test</h1>
      <input
        type="file"
        accept="video/*"
        aria-label="Choose a video"
        disabled={isExporting}
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        className="rounded border border-zinc-700 p-3"
      />
      <button
        onClick={handleExport}
        disabled={!file || isExporting}
        className="rounded bg-blue-600 px-6 py-2 font-medium hover:bg-blue-500 disabled:opacity-40"
      >
        Export
      </button>
      <p>{message}</p>
    </main>
  )
}

function download(blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'export-test.mp4'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export default ExportTest
