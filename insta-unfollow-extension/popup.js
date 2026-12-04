const INSTAGRAM_ORIGIN = 'https://www.instagram.com/'
const STORAGE_KEY = 'lastScanResult'

function formatRelativeTime(timestamp) {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) {
    return 'Last scanned recently'
  }
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (diffSeconds < 60) return 'Last scanned just now'

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `Last scanned ${diffMinutes}m ago`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `Last scanned ${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  return `Last scanned ${diffDays}d ago`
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

document.addEventListener('DOMContentLoaded', async () => {
  const loadingView = document.getElementById('loading-view')
  const notInstagramView = document.getElementById('not-instagram-view')
  const readyView = document.getElementById('ready-view')
  const scanningView = document.getElementById('scanning-view')
  const summaryView = document.getElementById('summary-view')

  const errorBanner = document.getElementById('error-banner')
  const errorMessage = document.getElementById('error-message')

  const openInstagramBtn = document.getElementById('open-instagram-btn')
  const scanBtn = document.getElementById('scan-btn')
  const stopBtn = document.getElementById('stop-btn')
  const rescanBtn = document.getElementById('rescan-btn')
  const exportCsvBtn = document.getElementById('export-csv-btn')

  const scanPhaseEl = document.getElementById('scan-phase')
  const scanCountEl = document.getElementById('scan-count')

  const statFollowersEl = document.getElementById('stat-followers')
  const statFollowingEl = document.getElementById('stat-following')
  const statNotBackEl = document.getElementById('stat-not-back')
  const lastScannedTextEl = document.getElementById('last-scanned-text')

  const searchBox = document.getElementById('search-box')
  const searchInput = document.getElementById('search-input')
  const clearSearchBtn = document.getElementById('clear-search-btn')
  const filterCountEl = document.getElementById('filter-count')
  const resultsListEl = document.getElementById('results-list')
  const emptyAllView = document.getElementById('empty-all-view')
  const emptySearchView = document.getElementById('empty-search-view')
  const emptySearchTextEl = document.getElementById('empty-search-text')
  const emptyClearBtn = document.getElementById('empty-clear-btn')

  const allViews = [
    loadingView,
    notInstagramView,
    readyView,
    scanningView,
    summaryView,
  ]

  let activeTabId = null
  let currentResult = null
  let filteredAccounts = []

  function showView(targetView) {
    for (const view of allViews) {
      view.classList.toggle('hidden', view !== targetView)
    }
  }

  function showError(message) {
    errorMessage.textContent = message
    errorBanner.classList.remove('hidden')
  }

  function clearError() {
    errorMessage.textContent = ''
    errorBanner.classList.add('hidden')
  }

  function renderAccountRows(accounts) {
    resultsListEl.textContent = ''
    const fragment = document.createDocumentFragment()

    for (const account of accounts) {
      const li = document.createElement('li')
      li.className = 'result-row glass-card-subtle'

      const infoDiv = document.createElement('div')
      infoDiv.className = 'result-info'

      const usernameSpan = document.createElement('span')
      usernameSpan.className = 'result-username'
      usernameSpan.textContent = `@${account.username}`
      infoDiv.appendChild(usernameSpan)

      if (account.fullName) {
        const fullNameSpan = document.createElement('span')
        fullNameSpan.className = 'result-fullname'
        fullNameSpan.textContent = account.fullName
        infoDiv.appendChild(fullNameSpan)
      }

      const profileLink = document.createElement('a')
      profileLink.className = 'btn-pill-ghost profile-link'
      profileLink.href = getProfileUrl(account.username)
      profileLink.target = '_blank'
      profileLink.rel = 'noopener noreferrer'
      profileLink.textContent = 'Profile'

      li.appendChild(infoDiv)
      li.appendChild(profileLink)
      fragment.appendChild(li)
    }

    resultsListEl.appendChild(fragment)
  }

  function renderFilteredList() {
    const allNotFollowingBack = Array.isArray(currentResult?.notFollowingBack)
      ? currentResult.notFollowingBack
      : []

    const rawQuery = searchInput.value
    const query = rawQuery.trim().toLowerCase()
    clearSearchBtn.classList.toggle('hidden', rawQuery.length === 0)

    if (allNotFollowingBack.length === 0) {
      filteredAccounts = []
      searchBox.classList.add('hidden')
      filterCountEl.classList.add('hidden')
      resultsListEl.classList.add('hidden')
      emptySearchView.classList.add('hidden')
      emptyAllView.classList.remove('hidden')
      exportCsvBtn.disabled = true
      return
    }

    searchBox.classList.remove('hidden')
    emptyAllView.classList.add('hidden')

    filteredAccounts = query
      ? allNotFollowingBack.filter((account) => {
          const usernameMatch = account.username.toLowerCase().includes(query)
          const fullNameMatch = (account.fullName || '')
            .toLowerCase()
            .includes(query)
          return usernameMatch || fullNameMatch
        })
      : allNotFollowingBack

    if (query) {
      filterCountEl.textContent = `Showing ${filteredAccounts.length.toLocaleString()} of ${allNotFollowingBack.length.toLocaleString()}`
      filterCountEl.classList.remove('hidden')
    } else {
      filterCountEl.textContent = ''
      filterCountEl.classList.add('hidden')
    }

    if (filteredAccounts.length === 0) {
      resultsListEl.classList.add('hidden')
      emptySearchTextEl.textContent = `No accounts matching "${rawQuery.trim()}"`
      emptySearchView.classList.remove('hidden')
      exportCsvBtn.disabled = true
      return
    }

    emptySearchView.classList.add('hidden')
    resultsListEl.classList.remove('hidden')
    exportCsvBtn.disabled = false
    renderAccountRows(filteredAccounts)
  }

  function renderSummary(result) {
    currentResult = result
    const followersCount = Number(result?.followersCount || 0)
    const followingCount = Number(result?.followingCount || 0)
    const notFollowingBackCount = Array.isArray(result?.notFollowingBack)
      ? result.notFollowingBack.length
      : 0

    statFollowersEl.textContent = followersCount.toLocaleString()
    statFollowingEl.textContent = followingCount.toLocaleString()
    statNotBackEl.textContent = notFollowingBackCount.toLocaleString()
    lastScannedTextEl.textContent = formatRelativeTime(result?.scannedAt)

    renderFilteredList()
  }

  function clearSearch() {
    searchInput.value = ''
    renderFilteredList()
    searchInput.focus()
  }

  function exportFilteredCsv() {
    if (filteredAccounts.length === 0) return

    const header = ['username', 'full_name', 'profile_url'].join(',')
    const rows = filteredAccounts.map((account) =>
      [
        escapeCsvCell(account.username),
        escapeCsvCell(account.fullName || ''),
        escapeCsvCell(getProfileUrl(account.username)),
      ].join(',')
    )

    const csvContent = [header, ...rows].join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'not-following-back.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  function startScan() {
    if (activeTabId == null) {
      showError(
        'Could not find the active Instagram tab. Please refresh and try again.'
      )
      showView(readyView)
      return
    }

    clearError()
    searchInput.value = ''
    scanPhaseEl.textContent = 'Scanning followers...'
    scanCountEl.textContent = '0 accounts fetched'
    showView(scanningView)

    chrome.tabs.sendMessage(
      activeTabId,
      { type: 'START_SCAN' },
      (response) => {
        const lastError = chrome.runtime.lastError
        if (lastError) {
          showError(
            'Could not connect to your Instagram tab. Please refresh the Instagram tab and try again.'
          )
          showView(readyView)
          return
        }

        if (response && response.ok === false) {
          showError(response.error || 'A scan is already in progress.')
          showView(readyView)
        }
      }
    )
  }

  openInstagramBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: INSTAGRAM_ORIGIN })
    window.close()
  })

  scanBtn.addEventListener('click', startScan)
  rescanBtn.addEventListener('click', startScan)
  exportCsvBtn.addEventListener('click', exportFilteredCsv)
  searchInput.addEventListener('input', renderFilteredList)
  clearSearchBtn.addEventListener('click', clearSearch)
  emptyClearBtn.addEventListener('click', clearSearch)

  stopBtn.addEventListener('click', () => {
    if (activeTabId != null) {
      chrome.tabs.sendMessage(activeTabId, { type: 'STOP_SCAN' }, () => {
        void chrome.runtime.lastError
      })
    }
    showView(readyView)
  })

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (
      sender?.tab?.id != null &&
      activeTabId != null &&
      sender.tab.id !== activeTabId
    ) {
      return
    }

    if (message?.type === 'SCAN_PROGRESS') {
      scanPhaseEl.textContent =
        message.phase === 'following'
          ? 'Scanning following...'
          : 'Scanning followers...'
      const count = Number(message.count || 0)
      scanCountEl.textContent = `${count.toLocaleString()} accounts fetched`
      return
    }

    if (message?.type === 'SCAN_ERROR') {
      showError(message.error || 'Scan failed. Please try again.')
      showView(readyView)
      return
    }

    if (message?.type === 'SCAN_COMPLETE') {
      const scanRecord = {
        followersCount: Number(message.followersCount || 0),
        followingCount: Number(message.followingCount || 0),
        notFollowingBack: Array.isArray(message.notFollowingBack)
          ? message.notFollowingBack
          : [],
        scannedAt: Date.now(),
      }

      chrome.storage.local.set({ [STORAGE_KEY]: scanRecord }, () => {
        void chrome.runtime.lastError
      })

      clearError()
      searchInput.value = ''
      renderSummary(scanRecord)
      showView(summaryView)
    }
  })

  let isInstagramTab = false
  try {
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    })
    activeTabId = activeTab?.id ?? null
    isInstagramTab = Boolean(activeTab?.url?.startsWith(INSTAGRAM_ORIGIN))
  } catch {
    isInstagramTab = false
  }

  if (!isInstagramTab) {
    showView(notInstagramView)
    return
  }

  try {
    const stored = await chrome.storage.local.get(STORAGE_KEY)
    const saved = stored?.[STORAGE_KEY]
    if (saved && typeof saved.followersCount === 'number') {
      renderSummary(saved)
      showView(summaryView)
      return
    }
  } catch {
    // Fall back to ready state if storage is unavailable.
  }

  showView(readyView)
})
