import { useRef, useState } from 'react'
import {
  AlertCircle,
  ExternalLink,
  FileArchive,
  FileJson,
  HelpCircle,
  Loader2,
  Puzzle,
  RotateCcw,
  UserMinus,
} from 'lucide-react'
import ExportGuideModal from './components/ExportGuideModal'
import ResultsView from './components/ResultsView'
import UploadZone from './components/UploadZone'
import { compareInstagramLists } from './utils/compareLists'
import { parseInstagramFiles } from './utils/parseInstagramExport'

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  return `${mb.toFixed(2)} MB`
}

function App() {
  const [selectedFiles, setSelectedFiles] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState(null)
  const [isGuideOpen, setIsGuideOpen] = useState(false)
  const parseRequestIdRef = useRef(0)

  async function handleFilesSelected(files) {
    const requestId = ++parseRequestIdRef.current
    setSelectedFiles(files)
    setIsLoading(true)
    setError('')
    setResults(null)

    try {
      const { followers, following } = await parseInstagramFiles(files)
      if (parseRequestIdRef.current !== requestId) return
      setResults(compareInstagramLists(followers, following))
    } catch (err) {
      if (parseRequestIdRef.current !== requestId) return
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while parsing your export.'
      )
    } finally {
      if (parseRequestIdRef.current === requestId) {
        setIsLoading(false)
      }
    }
  }

  function handleReset() {
    parseRequestIdRef.current += 1
    setSelectedFiles([])
    setIsLoading(false)
    setError('')
    setResults(null)
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6">
      <main
        className={`w-full space-y-6 transition-all duration-200 ${
          results ? 'max-w-3xl' : 'max-w-xl'
        }`}
      >
        <header className="flex items-center gap-3.5 px-1">
          <div className="glass-card-subtle flex h-11 w-11 items-center justify-center rounded-xl text-indigo-300">
            <UserMinus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Insta Unfollow Check
            </h1>
            <p className="text-sm text-zinc-400">
              Find accounts that don&apos;t follow you back
            </p>
          </div>
        </header>

        {selectedFiles.length === 0 ? (
          <div className="space-y-4">
            <div className="space-y-3">
              <UploadZone onFilesSelected={handleFilesSelected} />
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="glass-card-subtle inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium text-indigo-300 transition hover:border-white/20 hover:bg-white/10 hover:text-indigo-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>How do I get my Instagram ZIP?</span>
                </button>
              </div>
            </div>

            <aside className="glass-card-subtle rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
                  <Puzzle className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-200">
                    Don&apos;t want to wait for Meta&apos;s email? Get our Chrome
                    Extension for instant 10-second scans on desktop.
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    100% read-only · runs locally in your browser.
                  </p>
                </div>
              </div>

              <a
                href="https://github.com/PiyushProj-sd/FindThemInstagram/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-4 py-2 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/30 hover:border-indigo-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span>Get Chrome Extension</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </aside>
          </div>
        ) : (
          <div className="space-y-4">
            <section className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-medium text-zinc-100">
                    {selectedFiles.length === 1
                      ? 'Selected file'
                      : `${selectedFiles.length} files selected`}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Processed locally in your browser
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <ul className="space-y-2">
                {selectedFiles.map((file, index) => {
                  const isZip = file.name.toLowerCase().endsWith('.zip')
                  const Icon = isZip ? FileArchive : FileJson

                  return (
                    <li
                      key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                      className="glass-card-subtle flex items-center justify-between gap-3 rounded-xl px-4 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-indigo-300" />
                        <span className="truncate text-sm font-medium text-zinc-200">
                          {file.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs tabular-nums text-zinc-400">
                        {formatFileSize(file.size)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>

            {isLoading && (
              <div
                role="status"
                className="glass-card rounded-2xl p-6 flex items-center justify-center gap-3 text-sm text-zinc-300"
              >
                <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
                <span>Parsing Instagram export...</span>
              </div>
            )}

            {!isLoading && error && (
              <div
                role="alert"
                className="glass-card rounded-2xl border-rose-500/25 bg-rose-500/10 p-5 flex items-start gap-3 text-sm text-rose-200"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-rose-100">
                    Unable to parse export
                  </p>
                  <p className="text-xs leading-relaxed text-rose-200/90">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {!isLoading && results && <ResultsView results={results} />}
          </div>
        )}
      </main>

      <ExportGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  )
}

export default App
