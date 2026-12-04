import { useState } from 'react'
import {
  Calendar,
  ExternalLink,
  HeartHandshake,
  Sparkles,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

function formatFollowDate(timestamp) {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp) || timestamp <= 0) {
    return 'Date unavailable'
  }
  const millis = timestamp > 1e12 ? timestamp : timestamp * 1000
  const date = new Date(millis)
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }
  return dateFormatter.format(date)
}

/**
 * Displays summary stat cards, category tabs, and a scrollable account list.
 */
export default function ResultsView({ results }) {
  const [activeTab, setActiveTab] = useState('notFollowingBack')

  const { notFollowingBack, mutuals, fans, stats } = results

  const statCards = [
    {
      label: 'Followers',
      value: stats.followersCount,
      icon: Users,
      accent: 'text-indigo-300',
    },
    {
      label: 'Following',
      value: stats.followingCount,
      icon: UserCheck,
      accent: 'text-sky-300',
    },
    {
      label: 'Not Following Back',
      value: stats.notFollowingBackCount,
      icon: UserMinus,
      accent: 'text-rose-300',
    },
    {
      label: 'Mutuals',
      value: stats.mutualsCount,
      icon: HeartHandshake,
      accent: 'text-emerald-300',
    },
  ]

  const tabs = [
    {
      id: 'notFollowingBack',
      label: 'Not Following Back',
      count: stats.notFollowingBackCount,
      items: notFollowingBack,
      emptyText: 'Everyone you follow follows you back.',
    },
    {
      id: 'mutuals',
      label: 'Mutuals',
      count: stats.mutualsCount,
      items: mutuals,
      emptyText: 'No mutual accounts found.',
    },
    {
      id: 'fans',
      label: 'Fans',
      count: stats.fansCount,
      items: fans,
      emptyText: 'No fans found.',
    },
  ]

  const currentTab = tabs.find((tab) => tab.id === activeTab) || tabs[0]

  return (
    <div className="space-y-4">
      <section
        aria-label="Summary statistics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Icon className={`h-3.5 w-3.5 shrink-0 ${card.accent}`} />
                <span className="truncate">{card.label}</span>
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-100">
                {card.value.toLocaleString()}
              </p>
            </div>
          )
        })}
      </section>

      <section className="glass-card rounded-2xl p-5 space-y-4">
        <div
          role="tablist"
          aria-label="Account categories"
          className="flex flex-wrap items-center gap-2"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'bg-indigo-500/90 text-white shadow-md shadow-indigo-950/40'
                    : 'glass-card-subtle text-zinc-300 hover:border-white/15 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  {tab.count.toLocaleString()}
                </span>
              </button>
            )
          })}
        </div>

        {currentTab.items.length === 0 ? (
          <div className="glass-card-subtle flex flex-col items-center justify-center rounded-xl py-12 px-4 text-center">
            <Sparkles className="h-6 w-6 text-zinc-500 mb-2.5" />
            <p className="text-sm text-zinc-400">{currentTab.emptyText}</p>
          </div>
        ) : (
          <ul className="slim-scrollbar max-h-[440px] space-y-2 overflow-y-auto pr-1">
            {currentTab.items.map((account) => {
              const profileUrl = `https://www.instagram.com/${encodeURIComponent(
                account.username
              )}/`

              return (
                <li
                  key={account.username}
                  className="glass-card-subtle flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition hover:border-white/15"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      @{account.username}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <Calendar className="h-3 w-3 shrink-0 text-zinc-500" />
                      <span>{formatFollowDate(account.timestamp)}</span>
                    </p>
                  </div>

                  <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <span>Profile</span>
                    <ExternalLink className="h-3 w-3 text-zinc-400" />
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
