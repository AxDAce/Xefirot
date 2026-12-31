// Saves a file from the browser's memory into the Downloads folder.
//
// The browser only downloads when a link is clicked. So we make a link that
// nobody sees, and click it with code.
export function downloadFile(file: Blob, name: string) {
  // A temporary address for the file.
  const url = URL.createObjectURL(file)

  const link = document.createElement('a')
  link.href = url
  // download = save it with this name, and don't open it.
  link.download = name
  link.click()

  // Remove the address after 1 minute, so the browser can free the memory.
  // Not immediately, because the download may still be starting.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
