import { useEffect } from 'react'
import {
  AlertTriangle,
  ExternalLink,
  HelpCircle,
  Lock,
  X,
} from 'lucide-react'

const INSTAGRAM_EXPORT_URL =
  'https://accountscenter.instagram.com/info_and_permissions/dyi/'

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
      <div className="glass-card slim-scrollbar relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:p-7 space-y-5">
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
                Follow these Meta Accounts Center steps to export JSON data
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

        <div className="glass-card-subtle rounded-xl p-4 space-y-2.5 text-center">
          <a
            href={INSTAGRAM_EXPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-500/90 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-950/50 transition hover:bg-indigo-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span>Open Instagram Export Page</span>
            <ExternalLink className="h-4 w-4" />
          </a>
          <p className="text-xs text-zinc-400">
            Works in desktop and mobile browsers (Instagram Lite doesn&apos;t
            support exports).
          </p>
        </div>

        <ol className="space-y-3 text-sm text-zinc-300">
          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              1
            </span>
            <p className="pt-0.5 leading-relaxed">
              Open{' '}
              <strong className="font-semibold text-zinc-100">
                Accounts Center
              </strong>{' '}
              (using the shortcut button above, or Instagram → Profile → Menu ☰
              → Accounts Center → Your information and permissions).
            </p>
          </li>

          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              2
            </span>
            <p className="pt-0.5 leading-relaxed">
              Click{' '}
              <strong className="font-semibold text-zinc-100">
                Export your information
              </strong>{' '}
              →{' '}
              <strong className="font-semibold text-zinc-100">
                Create export
              </strong>{' '}
              <em className="text-zinc-400">
                (or{' '}
                <strong className="font-semibold text-zinc-200">
                  Download your information
                </strong>{' '}
                →{' '}
                <strong className="font-semibold text-zinc-200">
                  Download or transfer information
                </strong>{' '}
                on older app versions)
              </em>
              , select your Instagram profile, and choose{' '}
              <strong className="font-semibold text-zinc-100">
                Export to device
              </strong>{' '}
              /{' '}
              <strong className="font-semibold text-zinc-100">
                Download to device
              </strong>
              .
            </p>
          </li>

          <li className="glass-card-subtle flex items-start gap-3 rounded-xl p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
              3
            </span>
            <p className="pt-0.5 leading-relaxed">
              Open{' '}
              <strong className="font-semibold text-zinc-100">
                Customize information
              </strong>{' '}
              <em className="text-zinc-400">
                (or{' '}
                <strong className="font-semibold text-zinc-200">
                  Some of your information
                </strong>
                )
              </em>
              , tap{' '}
              <strong className="font-semibold text-zinc-100">Clear all</strong>
              , scroll to{' '}
              <strong className="font-semibold text-zinc-100">
                Connections
              </strong>
              , check only{' '}
              <strong className="font-semibold text-zinc-100">
                Followers and following
              </strong>
              , and click{' '}
              <strong className="font-semibold text-zinc-100">Save</strong>.
            </p>
          </li>

          <li className="glass-card-subtle space-y-3 rounded-xl p-3.5">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-300">
                4
              </span>
              <p className="pt-0.5 leading-relaxed">
                Verify these 2 required export settings before continuing:
              </p>
            </div>

            <div className="ml-9 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Required settings</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-amber-100/90">
                <li>
                  •{' '}
                  <strong className="font-semibold text-white">
                    Date range: All time
                  </strong>{' '}
                  (the default &ldquo;Last year&rdquo; misses older followers —
                  &ldquo;All time&rdquo; still only exports your current
                  followers/following)
                </li>
                <li>
                  •{' '}
                  <strong className="font-semibold text-white">
                    Format: JSON
                  </strong>{' '}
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
              Click{' '}
              <strong className="font-semibold text-zinc-100">
                Start export
              </strong>{' '}
              <em className="text-zinc-400">
                (or{' '}
                <strong className="font-semibold text-zinc-200">
                  Create files
                </strong>
                )
              </em>
              .{' '}
              <strong className="font-semibold text-zinc-100">
                Preparing the export may take a while depending on your account
                size
              </strong>{' '}
              (typically a few minutes for smaller accounts, or longer for
              larger ones). Once ready, Meta emails you and a{' '}
              <strong className="font-semibold text-zinc-100">Download</strong>{' '}
              button appears under{' '}
              <strong className="font-semibold text-zinc-100">
                Current activity
              </strong>{' '}
              (available for 4 days) — download the{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-indigo-200">
                .zip
              </code>{' '}
              and drop it straight into this page without unzipping.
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
