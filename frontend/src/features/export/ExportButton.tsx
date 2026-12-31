// The Export button in the top bar. It makes the MP4 and downloads it.

import { useState } from 'react'
import { getExportName } from '../../engine/getExportName'
import { exportVideo } from '../../render/exportVideo'
import { useProjectStore } from '../../store/useProjectStore'
import { downloadFile } from './downloadFile'

function ExportButton() {
  // Without clips there is nothing to export.
  const hasClips = useProjectStore((state) => state.clips.length > 0)
  
  // How much is done, from 0 to 100. null = we are not exporting right now.
  const [percent, setPercent] = useState<number | null>(null)
  // The message we show if the export fails. Empty = no problem.
  const [error, setError] = useState('')

  const isExporting = percent !== null

  async function handleExport() {
    setError('')
    setPercent(0)

    // Take the project as it is NOW. If the user edits during the export, the
    // store gets a new list, but we keep using this one.
    const { videos, clips, shape } = useProjectStore.getState()

    try {
      // exportVideo calls setPercent again and again, so the number goes up.
      const mp4 = await exportVideo(videos, clips, shape, setPercent)
      downloadFile(mp4, getExportName(videos[0].file.name))
    } catch (error) {
      // Show all the details in the console, and a short message on the page.
      console.error(error)
      setError(error instanceof Error ? error.message : 'Export failed.')
    } finally {
      // It worked or it failed. Now the button can be used again.
      setPercent(null)
    }
  }

  return (
    <>
      {error && <p className="shrink-0 text-sm text-red-400">{error}</p>}
      <button
        onClick={handleExport}
        disabled={!hasClips || isExporting}
        // tabular-nums = all digits have the same width, so the text doesn't shake.
        className="shrink-0 rounded bg-green-700 px-4 py-2 text-sm font-medium tabular-nums hover:bg-green-600 disabled:opacity-50"
      >
        {isExporting ? `Exporting: ${percent}%` : 'Export'}
      </button>
    </>
  )
}

export default ExportButton
