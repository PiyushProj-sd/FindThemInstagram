import { useEffect } from 'react'
import { AlertTriangle, HelpCircle, Lock, X } from 'lucide-react'

/**
 * Modal displaying step-by-step instructions for exporting Instagram data as a JSON ZIP.
 */
export default function ExportGuideModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 sm:p-6"
    >
      <div className="glass-card slim-scrollbar relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="glass-card-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-indigo-300">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="export-guide-title"
                className="text-base sm:text-lg font-semibold text-zinc-100"
              >
                How to get your Instagram ZIP
              </h2>
              <p className="text-xs text-zinc-400">
                Takes about a minute in the Instagram app or web
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export guide"
            className="glass-card-subtle inline-flex cursor-pointer items-center justify-center rounded-full p-2 text-zinc-400 transition hover:border-white/20 hover:bg-white/10 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ol className="space-y-3 text-sm text-zinc-300">
          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              1
            </span>
            <p className="pt-0.5 leading-relaxed">
              Open Instagram → Profile → Menu (☰) →{' '}
              <strong className="font-semibold text-zinc-100">
                Accounts Centre
              </strong>
              .
            </p>
          </li>

          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              2
            </span>
            <p className="pt-0.5 leading-relaxed">
              Tap{' '}
              <strong className="font-semibold text-zinc-100">
                Your information and permissions
              </strong>{' '}
              →{' '}
              <strong className="font-semibold text-zinc-100">
                Export your information
              </strong>{' '}
              →{' '}
              <strong className="font-semibold text-zinc-100">
                Create export
              </strong>
              .
            </p>
          </li>

          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              3
            </span>
            <p className="pt-0.5 leading-relaxed">
              Choose your Instagram profile and tap{' '}
              <strong className="font-semibold text-zinc-100">
                Export to device
              </strong>
              .
            </p>
          </li>

          <li className="glass-card-subtle space-y-3 rounded-xl p-3.5">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
                4
              </span>
              <p className="pt-0.5 leading-relaxed">
                Under{' '}
                <strong className="font-semibold text-zinc-100">
                  Customise information
                </strong>
                , set these 3 options exactly:
              </p>
            </div>

            <div className="ml-9 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Important export settings</span>
              </div>
              <ul className="space-y-1 text-xs text-amber-100/90">
                <li>
                  • Information:{' '}
                  <strong className="font-semibold text-white">
                    Followers and following
                  </strong>
                </li>
                <li>
                  • Date range:{' '}
                  <strong className="font-semibold text-white">All time</strong>
                </li>
                <li>
                  • Format:{' '}
                  <strong className="font-semibold text-white">JSON</strong>{' '}
                  (not HTML)
                </li>
              </ul>
            </div>
          </li>

          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              5
            </span>
            <p className="pt-0.5 leading-relaxed">
              Start the export, download the{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-indigo-200">
                .zip
              </code>{' '}
              when Instagram emails you, and drop it straight into this page.
            </p>
          </li>
        </ol>

        <div className="glass-card-subtle flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs text-zinc-400">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>
            Your <code className="text-zinc-300">.zip</code> is processed 100%
            locally in your browser — nothing is ever uploaded.
          </span>
        </div>
      </div>
    </div>
  )
}
