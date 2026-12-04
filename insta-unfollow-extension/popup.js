const INSTAGRAM_ORIGIN = 'https://www.instagram.com/'
const STORAGE_KEY = 'lastScanResult'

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

  const scanPhaseEl = document.getElementById('scan-phase')
  const scanCountEl = document.getElementById('scan-count')

  const statFollowersEl = document.getElementById('stat-followers')
  const statFollowingEl = document.getElementById('stat-following')
  const statNotBackEl = document.getElementById('stat-not-back')

  const allViews = [
    loadingView,
    notInstagramView,
    readyView,
    scanningView,
    summaryView,
  ]

  let activeTabId = null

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

  function renderSummary(result) {
    const followersCount = Number(result?.followersCount || 0)
    const followingCount = Number(result?.followingCount || 0)
    const notFollowingBackCount = Array.isArray(result?.notFollowingBack)
      ? result.notFollowingBack.length
      : 0

    statFollowersEl.textContent = followersCount.toLocaleString()
    statFollowingEl.textContent = followingCount.toLocaleString()
    statNotBackEl.textContent = notFollowingBackCount.toLocaleString()
  }

  function startScan() {
    if (activeTabId == null) {
      showError('Could not find the active Instagram tab. Please refresh and try again.')
      showView(readyView)
      return
    }

    clearError()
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
