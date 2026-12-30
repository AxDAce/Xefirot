// A button that lets the user choose a video from their computer.
// We use it for "Choose video" (preview), "Add video" and "Change video" (top bar).

type ChooseVideoProps = {
  // The text on the button.
  label: string
  // A function we call when the user has chosen a file.
  setFile: (file: File) => void
}

function ChooseVideo({ label, setFile }: ChooseVideoProps) {
  return (
    // The normal file input looks ugly and is hard to style.
    // So we hide it inside a <label> that looks like a button.
    // Clicking a label also clicks the input inside it.
    <label className="shrink-0 cursor-pointer rounded bg-blue-600 px-4 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-white hover:bg-blue-500">
      {label}
      <input
        type="file"
        accept="video/*"
        // sr-only = we can't see it, but the keyboard and screen readers can use it.
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) setFile(file)
          // Empty the input, so choosing the same file again also works.
          event.target.value = ''
        }}
      />
    </label>
  )
}

export default ChooseVideo
