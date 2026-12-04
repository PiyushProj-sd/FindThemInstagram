(() => {
  const IG_APP_ID = '936619743392459'
  const PAGE_SIZE = 50
  const MIN_DELAY_MS = 1500
  const MAX_DELAY_MS = 2500

  let activeController = null

  function sendRuntimeMessage(payload) {
    try {
      const maybePromise = chrome.runtime.sendMessage(payload)
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {})
      }
    } catch {
      // Ignore if popup is closed / no active receiver.
    }
  }

  function getCookieValue(name) {
    const cookies = document.cookie ? document.cookie.split(';') : []
    for (const rawCookie of cookies) {
      const eqIndex = rawCookie.indexOf('=')
      if (eqIndex === -1) continue
      const key = rawCookie.slice(0, eqIndex).trim()
      if (key === name) {
        const val = rawCookie.slice(eqIndex + 1).trim()
        try {
          return decodeURIComponent(val)
        } catch {
          return val
        }
      }
    }
    return ''
  }

  function getViewerIdFromScripts() {
    const scripts = document.querySelectorAll('script')
    for (const script of scripts) {
      if (script.src) continue
      const text = script.textContent || ''
      const match = text.match(/"viewerId"\s*:\s*"(\d+)"/)
      if (match && match[1]) {
        return match[1]
      }
    }
    return ''
  }

  function getAuthContext() {
    const csrfToken = getCookieValue('csrftoken')
    const userId = getCookieValue('ds_user_id') || getViewerIdFromScripts()
    return { csrfToken, userId }
  }

  function randomDelayMs() {
    return (
      MIN_DELAY_MS +
      Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1))
    )
  }

  function sleepWithAbort(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException('Scan aborted', 'AbortError'))
        return
      }

      const onAbort = () => {
        clearTimeout(timerId)
        reject(new DOMException('Scan aborted', 'AbortError'))
      }

      const timerId = setTimeout(() => {
        signal.removeEventListener('abort', onAbort)
        resolve()
      }, ms)

      signal.addEventListener('abort', onAbort, { once: true })
    })
  }

  function createHttpError(status) {
    if (status === 429) {
      return new Error(
        'Instagram rate-limited this scan (HTTP 429). Please wait a few minutes before trying again.'
      )
    }
    if (status === 401 || status === 403) {
      return new Error(
        `Your Instagram session expired or was denied (HTTP ${status}). Please refresh Instagram and log in again.`
      )
    }
    return new Error(
      `Instagram returned an unexpected error (HTTP ${status}). Please try again later.`
    )
  }

  function normalizeUser(user) {
    if (!user || typeof user !== 'object') return null
    const username =
      typeof user.username === 'string' ? user.username.trim().toLowerCase() : ''
    if (!username) return null

    const rawId = user.pk ?? user.id ?? ''
    return {
      id: rawId !== '' ? String(rawId) : '',
      username,
      fullName: typeof user.full_name === 'string' ? user.full_name.trim() : '',
      profilePicUrl:
        typeof user.profile_pic_url === 'string' ? user.profile_pic_url : '',
    }
  }

  async function fetchFriendshipList({ userId, csrfToken, phase, signal }) {
    const usersByUsername = new Map()
    let nextMaxId = null
    let isFirstRequest = true

    while (true) {
      if (signal.aborted) {
        throw new DOMException('Scan aborted', 'AbortError')
      }

      if (!isFirstRequest) {
        await sleepWithAbort(randomDelayMs(), signal)
      }
      isFirstRequest = false

      const params = new URLSearchParams({ count: String(PAGE_SIZE) })
      if (nextMaxId) {
        params.set('max_id', String(nextMaxId))
      }

      const url = `/api/v1/friendships/${encodeURIComponent(
        userId
      )}/${phase}/?${params.toString()}`

      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        signal,
        headers: {
          'x-csrftoken': csrfToken,
          'x-ig-app-id': IG_APP_ID,
          'x-requested-with': 'XMLHttpRequest',
        },
      })

      if (response.status === 429 || response.status === 401 || response.status === 403) {
        throw createHttpError(response.status)
      }

      if (!response.ok) {
        throw createHttpError(response.status)
      }

      let data
      try {
        data = await response.json()
      } catch {
        throw new Error('Could not read Instagram response data.')
      }

      const pageUsers = Array.isArray(data?.users) ? data.users : []
      for (const rawUser of pageUsers) {
        const normalized = normalizeUser(rawUser)
        if (normalized && !usersByUsername.has(normalized.username)) {
          usersByUsername.set(normalized.username, normalized)
        }
      }

      sendRuntimeMessage({
        type: 'SCAN_PROGRESS',
        phase,
        count: usersByUsername.size,
      })

      nextMaxId = data?.next_max_id || null
      if (!nextMaxId) {
        break
      }
    }

    return Array.from(usersByUsername.values())
  }

  async function runScan() {
    if (activeController) {
      return
    }

    const { csrfToken, userId } = getAuthContext()
    if (!userId) {
      sendRuntimeMessage({
        type: 'SCAN_ERROR',
        error: 'Could not detect an active Instagram login. Please log into Instagram first.',
      })
      return
    }

    const controller = new AbortController()
    activeController = controller

    try {
      const followers = await fetchFriendshipList({
        userId,
        csrfToken,
        phase: 'followers',
        signal: controller.signal,
      })

      await sleepWithAbort(randomDelayMs(), controller.signal)

      const following = await fetchFriendshipList({
        userId,
        csrfToken,
        phase: 'following',
        signal: controller.signal,
      })

      const followerUsernames = new Set(followers.map((user) => user.username))
      const notFollowingBack = following.filter(
        (user) => !followerUsernames.has(user.username)
      )

      sendRuntimeMessage({
        type: 'SCAN_COMPLETE',
        followersCount: followers.length,
        followingCount: following.length,
        notFollowingBack,
      })
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) {
        return
      }
      sendRuntimeMessage({
        type: 'SCAN_ERROR',
        error:
          err instanceof Error
            ? err.message
            : 'Scan failed due to an unexpected error.',
      })
    } finally {
      if (activeController === controller) {
        activeController = null
      }
    }
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    const messageType = message?.type || message?.action

    if (messageType === 'START_SCAN') {
      if (activeController) {
        sendResponse({ ok: false, error: 'A scan is already running.' })
        return false
      }
      runScan()
      sendResponse({ ok: true })
      return false
    }

    if (messageType === 'STOP_SCAN') {
      if (activeController) {
        activeController.abort()
        activeController = null
      }
      sendResponse({ ok: true })
      return false
    }

    return false
  })
})()
