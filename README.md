# Youtube-Bookmark-Extension
Save timestamps from YouTube videos instantly with this lightweight bookmark extension. Add, play, and delete bookmarks for any video. Bookmarks are stored video-wise, so each YouTube video has its own separate saved timestamps. If the tab is not a YouTube video, the extension automatically detects it.

# YouTube Bookmark Extension

A simple Chrome extension that allows users to save, play, and delete bookmarks for specific YouTube videos.

Each video's bookmarks are stored independently, meaning bookmarks only appear for the video they were created on.

---

## Features

* Save bookmarks at the current video timestamp
* Video-specific bookmark storage
* Instantly jump to saved timestamps
* Delete bookmarks easily
* Detects whether the current tab is a YouTube video
* Lightweight and fast

---

## How It Works

1. Open a YouTube video
2. Click the extension icon
3. Save the current timestamp as a bookmark
4. Reopen the same video anytime to access saved bookmarks

If the current page is not a YouTube video, the extension will display:

```txt
Not a YouTube Video
```

---

## Tech Stack

* JavaScript
* HTML
* CSS
* Chrome Extensions API
* Chrome Storage API

---

## Storage Logic

Bookmarks are stored using the YouTube video ID.

Example:

* Video A → Shows only bookmarks from Video A
* Video B → Shows only bookmarks from Video B

This keeps bookmarks clean and organized per video.

---

## Installation

### Load Extension Manually

1. Download or clone this repository
2. Open Google Chrome
3. Go to:

```txt
chrome://extensions
```

4. Enable **Developer Mode**
5. Click **Load unpacked**
6. Select the project folder

---

## Project Structure

```txt
youtube-bookmark-extension/
│
├── manifest.json
├── popup.html
├── popup.js
├── contentScript.js
├── background.js
├── styles.css
└── assets/
```

---

## Future Improvements

* Edit bookmark names
* Export/import bookmarks
* Search bookmarks
* Sync bookmarks across devices
* Keyboard shortcuts
* Dark mode UI

---

## Use Cases

* Saving lecture timestamps
* Bookmarking coding tutorials
* Revisiting important moments in long videos
* Organizing learning resources

---

## Author

Built by Shaurya Sharma 🚀

