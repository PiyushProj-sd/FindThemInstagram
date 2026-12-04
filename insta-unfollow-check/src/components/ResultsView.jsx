import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  Calendar,
  Download,
  ExternalLink,
  HeartHandshake,
  Search,
  SearchX,
  Sparkles,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

const SORT_OPTIONS = [
  { id: 'oldest', label: 'Oldest Followed' },
  { id: 'newest', label: 'Newest Followed' },
  { id: 'az', label: 'A–Z' },
]

function hasValidTimestamp(timestamp) {
  return typeof timestamp === 'number' && Number.isFinite(timestamp) && timestamp > 0
}

function getTimestampMillis(timestamp) {
  return timestamp > 1e12 ? timestamp : timestamp * 1000
}

function formatFollowDate(timestamp) {
  if (!hasValidTimestamp(timestamp)) {
    return 'Date unavailable'
  }
  const date = new Date(getTimestampMillis(timestamp))
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }
  return dateFormatter.format(date)
}

function getProfileUrl(username) {
  return `https://www.instagram.com/${encodeURIComponent(username)}/`
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function sortAccounts(accounts, sortBy) {
  const list = [...accounts]
  if (sortBy === 'az') {
    return list.sort((a, b) => a.username.localeCompare(b.username))
  }

  return list.sort((a, b) => {
    const aValid = hasValidTimestamp(a.timestamp)
    const bValid = hasValidTimestamp(b.timestamp)

    if (!aValid && !bValid) return a.username.localeCompare(b.username)
    if (!aValid) return 1
    if (!bValid) return -1

    const diff = getTimestampMillis(a.timestamp) - getTimestampMillis(b.timestamp)
    if (diff !== 0) {
      return sortBy === 'oldest' ? diff : -diff
    }
    return a.username.localeCompare(b.username)
  })
}

/**
 * Displays summary stat cards, category tabs, search/sort/CSV toolbar, and a scrollable account list.
 */
export default function ResultsView({ results }) {
  const [activeTab, setActiveTab] = useState('notFollowingBack')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('oldest')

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
      slug: 'not-following-back',
      label: 'Not Following Back',
      count: stats.notFollowingBackCount,
      items: notFollowingBack,
      emptyText: 'Everyone you follow follows you back.',
    },
    {
      id: 'mutuals',
      slug: 'mutuals',
      label: 'Mutuals',
      count: stats.mutualsCount,
      items: mutuals,
      emptyText: 'No mutual accounts found.',
    },
    {
      id: 'fans',
      slug: 'fans',
      label: 'Fans',
      count: stats.fansCount,
      items: fans,
      emptyText: 'No fans found.',
    },
  ]

  const currentTab = tabs.find((tab) => tab.id === activeTab) || tabs[0]
  const activeItems =
    activeTab === 'mutuals'
      ? mutuals
      : activeTab === 'fans'
        ? fans
        : notFollowingBack
  const trimmedQuery = searchQuery.trim().toLowerCase()
  const isFiltered = trimmedQuery.length > 0

  const visibleAccounts = useMemo(() => {
    const filtered = isFiltered
      ? activeItems.filter((account) =>
          account.username.toLowerCase().includes(trimmedQuery)
        )
      : activeItems

    return sortAccounts(filtered, sortBy)
  }, [activeItems, isFiltered, trimmedQuery, sortBy])

  function handleExportCsv() {
    if (visibleAccounts.length === 0) return

    const header = ['username', 'followed_date', 'profile_url'].join(',')
    const rows = visibleAccounts.map((account) =>
      [
        escapeCsvCell(account.username),
        escapeCsvCell(formatFollowDate(account.timestamp)),
        escapeCsvCell(getProfileUrl(account.username)),
      ].join(',')
    )

    const csvContent = [header, ...rows].join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `${currentTab.slug}-instagram.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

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

        <div className="space-y-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="glass-card-subtle flex flex-1 items-center gap-2 rounded-full px-3.5 py-1.5 focus-within:border-indigo-400/50 focus-within:ring-1 focus-within:ring-indigo-400/30">
              <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search username..."
                aria-label="Search username"
                className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="inline-flex cursor-pointer items-center justify-center rounded-full p-0.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Sort accounts"
                className="glass-card-subtle inline-flex items-center gap-1 rounded-full p-1"
              >
                <ArrowUpDown
                  className="ml-2 mr-0.5 h-3 w-3 shrink-0 text-zinc-400"
                  aria-hidden="true"
                />
                {SORT_OPTIONS.map((option) => {
                  const isSelected = sortBy === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSortBy(option.id)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                        isSelected
                          ? 'bg-indigo-500/85 text-white shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={visibleAccounts.length === 0}
                className="glass-card-subtle inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5 text-indigo-300" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {isFiltered && (
            <p className="px-1 text-xs text-zinc-400 tabular-nums">
              Showing {visibleAccounts.length.toLocaleString()} of{' '}
              {currentTab.items.length.toLocaleString()}
            </p>
          )}
        </div>

        {currentTab.items.length === 0 ? (
          <div className="glass-card-subtle flex flex-col items-center justify-center rounded-xl py-12 px-4 text-center">
            <Sparkles className="h-6 w-6 text-zinc-500 mb-2.5" />
            <p className="text-sm text-zinc-400">{currentTab.emptyText}</p>
          </div>
        ) : visibleAccounts.length === 0 ? (
          <div className="glass-card-subtle flex flex-col items-center justify-center rounded-xl py-12 px-4 text-center">
            <SearchX className="h-6 w-6 text-zinc-500 mb-2.5" />
            <p className="text-sm text-zinc-300">
              No usernames match &ldquo;{searchQuery.trim()}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <X className="h-3 w-3" />
              <span>Clear search</span>
            </button>
          </div>
        ) : (
          <ul className="slim-scrollbar max-h-[440px] space-y-2 overflow-y-auto pr-1">
            {visibleAccounts.map((account) => (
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
                  href={getProfileUrl(account.username)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <span>Profile</span>
                  <ExternalLink className="h-3 w-3 text-zinc-400" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
