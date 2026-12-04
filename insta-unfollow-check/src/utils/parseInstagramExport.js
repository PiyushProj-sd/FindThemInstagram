import JSZip from 'jszip'

const FOLLOWER_FILE_RE = /^(followers_.*|followers)\.json$/i
const FOLLOWING_FILE_RE = /^following\.json$/i

function getBaseName(filePath) {
  const normalized = filePath.replace(/\\/g, '/')
  const parts = normalized.split('/')
  return parts[parts.length - 1] || ''
}

function isMacOsArtifact(filePath) {
  const normalized = filePath.replace(/\\/g, '/')
  return normalized.startsWith('__MACOSX/') || normalized.includes('/__MACOSX/')
}

function extractHandleFromHref(href) {
  if (!href || typeof href !== 'string') return ''

  let pathname = ''
  try {
    const url = new URL(href)
    pathname = url.pathname
  } catch {
    pathname = href.split(/[?#]/)[0] || ''
  }

  const withoutPrefix = pathname.replace(/^\/_u\//i, '/')
  const segments = withoutPrefix.split('/').filter(Boolean)
  return segments[0] || ''
}

function normalizeEntry(entry) {
  if (!entry || typeof entry !== 'object') return null

  const firstItem = Array.isArray(entry.string_list_data)
    ? entry.string_list_data[0]
    : null

  const href =
    typeof firstItem?.href === 'string'
      ? firstItem.href.trim()
      : typeof entry.href === 'string'
        ? entry.href.trim()
        : ''

  const timestamp =
    typeof firstItem?.timestamp === 'number'
      ? firstItem.timestamp
      : typeof entry.timestamp === 'number'
        ? entry.timestamp
        : null

  const rawValue =
    typeof firstItem?.value === 'string' ? firstItem.value.trim() : ''
  const rawTitle = typeof entry.title === 'string' ? entry.title.trim() : ''
  const rawFromHref = extractHandleFromHref(href).trim()

  const rawUsername = rawValue || rawTitle || rawFromHref
  const username = rawUsername.trim().toLowerCase()

  if (!username) return null

  return {
    username,
    href,
    timestamp,
  }
}

function extractEntryList(parsed, fileName) {
  if (Array.isArray(parsed)) {
    return parsed
  }

  if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.relationships_followers)) {
      return parsed.relationships_followers
    }
    if (Array.isArray(parsed.relationships_following)) {
      return parsed.relationships_following
    }
  }

  throw new Error(
    `Unexpected JSON structure in "${fileName}". Expected a list or relationships object.`
  )
}

function parseJsonEntries(text, fileName) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error(`Could not parse "${fileName}" as valid JSON.`)
  }

  const rawEntries = extractEntryList(parsed, fileName)
  return rawEntries.map(normalizeEntry).filter(Boolean)
}

function deduplicateByUsername(entries) {
  const byUsername = new Map()
  for (const entry of entries) {
    if (!byUsername.has(entry.username)) {
      byUsername.set(entry.username, entry)
    }
  }
  return Array.from(byUsername.values())
}

/**
 * Parses Instagram export `.zip` or `.json` File objects and returns deduplicated
 * `{ followers, following }` arrays of `{ username, href, timestamp }`.
 *
 * @param {File[]} files
 * @returns {Promise<{ followers: Array<{username: string, href: string, timestamp: number | null}>, following: Array<{username: string, href: string, timestamp: number | null}> }>}
 */
export async function parseInstagramFiles(files) {
  const fileList = Array.from(files || [])
  if (fileList.length === 0) {
    throw new Error('No files were provided. Please upload a .zip or .json export.')
  }

  const followerEntries = []
  const followingEntries = []
  let foundFollowersFile = false
  let foundFollowingFile = false
  let foundHtmlFiles = false

  for (const file of fileList) {
    const lowerName = file.name.toLowerCase()

    if (lowerName.endsWith('.zip')) {
      let zip
      try {
        zip = await JSZip.loadAsync(file)
      } catch {
        throw new Error(
          `Could not open "${file.name}". Please make sure it is a valid .zip archive.`
        )
      }

      const entries = Object.values(zip.files)
      for (const zipEntry of entries) {
        if (zipEntry.dir || isMacOsArtifact(zipEntry.name)) continue

        const baseName = getBaseName(zipEntry.name)
        if (baseName.startsWith('._')) continue
        const lowerBase = baseName.toLowerCase()

        if (lowerBase.endsWith('.html') || lowerBase.endsWith('.htm')) {
          foundHtmlFiles = true
          continue
        }

        if (FOLLOWER_FILE_RE.test(baseName)) {
          foundFollowersFile = true
          const content = await zipEntry.async('string')
          followerEntries.push(...parseJsonEntries(content, baseName))
        } else if (FOLLOWING_FILE_RE.test(baseName)) {
          foundFollowingFile = true
          const content = await zipEntry.async('string')
          followingEntries.push(...parseJsonEntries(content, baseName))
        }
      }
    } else if (lowerName.endsWith('.json')) {
      const baseName = getBaseName(file.name)
      if (FOLLOWER_FILE_RE.test(baseName)) {
        foundFollowersFile = true
        const content = await file.text()
        followerEntries.push(...parseJsonEntries(content, baseName))
      } else if (FOLLOWING_FILE_RE.test(baseName)) {
        foundFollowingFile = true
        const content = await file.text()
        followingEntries.push(...parseJsonEntries(content, baseName))
      }
    } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
      foundHtmlFiles = true
    }
  }

  if ((!foundFollowersFile || !foundFollowingFile) && foundHtmlFiles) {
    throw new Error(
      'This export contains HTML files instead of JSON. Please request your Instagram data again and choose JSON format.'
    )
  }

  if (!foundFollowersFile && !foundFollowingFile) {
    throw new Error(
      'Could not find followers_*.json or following.json in the selected files. Make sure you uploaded an Instagram JSON export.'
    )
  }

  if (!foundFollowersFile) {
    throw new Error(
      'Missing followers data (followers_*.json). Please include your followers JSON file(s) or upload the full .zip archive.'
    )
  }

  if (!foundFollowingFile) {
    throw new Error(
      'Missing following data (following.json). Please include following.json or upload the full .zip archive.'
    )
  }

  return {
    followers: deduplicateByUsername(followerEntries),
    following: deduplicateByUsername(followingEntries),
  }
}
