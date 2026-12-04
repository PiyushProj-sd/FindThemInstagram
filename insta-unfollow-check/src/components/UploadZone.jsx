import { useRef, useState } from 'react'
import { AlertCircle, FileArchive, FileJson, Lock, UploadCloud } from 'lucide-react'

const ACCEPTED_EXTENSIONS = ['.zip', '.json']

function isAcceptedFile(file) {
  const name = file.name.toLowerCase()
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext))
}

/**
 * Drag-and-drop and file-picker upload zone for Instagram export `.zip` or `.json` files.
 */
export default function UploadZone({ onFilesSelected }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function handleIncomingFiles(fileList) {
    const allFiles = Array.from(fileList || [])
    if (allFiles.length === 0) return

    const validFiles = allFiles.filter(isAcceptedFile)
    if (validFiles.length === 0) {
      setErrorMessage('Please choose a .zip archive or one or more .json files.')
      return
    }

    if (validFiles.length < allFiles.length) {
      setErrorMessage('Some unsupported files were skipped. Only .zip and .json files are accepted.')
    } else {
      setErrorMessage('')
    }

    onFilesSelected(validFiles)
  }

  function handleDragEnter(e) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  function handleDragLeave(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    handleIncomingFiles(e.dataTransfer?.files)
  }

  function handleFileInputChange(e) {
    handleIncomingFiles(e.target.files)
    e.target.value = ''
  }

  function openPicker() {
    inputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`glass-card rounded-2xl p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-indigo-400/50 bg-indigo-500/10 ring-2 ring-indigo-400/30 scale-[1.01]'
            : 'hover:border-white/15'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".zip,.json,application/zip,application/json"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
          aria-label="Choose .zip or .json files"
        />

        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl glass-card-subtle text-indigo-300">
          <UploadCloud className="h-7 w-7" />
        </div>

        <h2 className="text-lg font-medium text-zinc-100">
          Drop your Instagram export here
        </h2>
        <p className="mt-1.5 text-sm text-zinc-400">
          Upload your full <span className="text-zinc-200 font-medium">.zip</span> archive or select multiple{' '}
          <span className="text-zinc-200 font-medium">.json</span> files (e.g. followers &amp; following).
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={openPicker}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-500/90 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-950/50 transition hover:bg-indigo-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <FileArchive className="h-4 w-4" />
            <span>Choose .zip or .json files</span>
          </button>
        </div>

        <div className="mt-5 flex items-center justify-center gap-4 text-xs text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <FileArchive className="h-3.5 w-3.5 text-zinc-400" />
            Export .zip
          </span>
          <span aria-hidden="true" className="text-zinc-700">
            •
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileJson className="h-3.5 w-3.5 text-zinc-400" />
            Multiple .json files
          </span>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="glass-card-subtle flex items-center gap-2.5 rounded-xl border-amber-400/20 px-4 py-3 text-xs text-amber-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex justify-center">
        <div className="glass-card-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-zinc-400">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          <span>100% local in your browser — no login, no data uploaded.</span>
        </div>
      </div>
    </div>
  )
}
