const INSTAGRAM_ORIGIN = 'https://www.instagram.com/'

document.addEventListener('DOMContentLoaded', async () => {
  const loadingView = document.getElementById('loading-view')
  const notInstagramView = document.getElementById('not-instagram-view')
  const readyView = document.getElementById('ready-view')
  const openInstagramBtn = document.getElementById('open-instagram-btn')

  openInstagramBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: INSTAGRAM_ORIGIN })
    window.close()
  })

  let isInstagramTab = false
  try {
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    })
    isInstagramTab = Boolean(activeTab?.url?.startsWith(INSTAGRAM_ORIGIN))
  } catch {
    isInstagramTab = false
  }

  loadingView.classList.add('hidden')
  if (isInstagramTab) {
    readyView.classList.remove('hidden')
  } else {
    notInstagramView.classList.remove('hidden')
  }
})
