# FindThemInstagram

Privacy-first tools to see which Instagram accounts don't follow you back — running **100% locally in your browser** with no third-party servers, no tracking, and no account mutations.

---

## 1. Web App (`insta-unfollow-check/`)

A 100% local Meta export analyzer built with **Vite + React + Tailwind CSS**.

- **Works everywhere:** Mobile & desktop browsers, public or private accounts.
- **Zero login required:** Analyzes your official Meta `.zip` export (or raw `followers_*.json` & `following.json` files) directly in memory using `JSZip`.
- **Features:**
  - Drag-and-drop `.zip` or multi-`.json` upload (with a 300 MB guard and Threads/macOS artifact filtering).
  - Instant comparison for **Not Following Back**, **Mutuals**, and **Fans**.
  - Real-time search, date/alphabetical sorting, and RFC-4180 CSV export.
  - Built-in **How do I get my Instagram ZIP?** guide with a direct Meta Accounts Center shortcut.

### Run Locally

```bash
cd insta-unfollow-check
npm install
npm run dev
```

---

## 2. Chrome Extension (`insta-unfollow-extension/`)

An instant **10-second Manifest V3 read-only scanner** (plain HTML/CSS/JS, no build step) for desktop Chrome/Chromium browsers — skip waiting for Meta's export email.

- **Strictly read-only:** Never unfollows or modifies anything on your account.
- **Safe rate limiting:** Paginates `/api/v1/friendships/` with randomized `1500–2500ms` delays between requests, supports instant **Stop** cancellation, and stops immediately on HTTP `429` or `401/403`.
- **Features:** Live scan progress, local `chrome.storage.local` caching, real-time search by username or full name, profile links, and CSV export (`not-following-back.csv`).

### Install (Load Unpacked — 3 Steps)

1. Open **`chrome://extensions`** in Chrome (or download and unzip the latest release from [GitHub Releases](https://github.com/PiyushProj-sd/FindThemInstagram/releases/latest)).
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked** and select the **`insta-unfollow-extension/`** folder.

Then open [instagram.com](https://www.instagram.com/), sign in, click the **Insta Unfollow Check** extension icon, and select **Scan My Account**.
