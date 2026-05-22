import { getActiveTabURL } from "./utils.js";

// Formats raw seconds into HH:MM:SS for display in the popup
const getTimestamp = (t) => {
  const date = new Date(0);
  date.setSeconds(t);
  return date.toISOString().substring(11, 19);
};

const addNewBookmark = (bookmarksContainer, bookmark) => {
  const newBookmarkElement = document.createElement("div");
  const timestampElement = document.createElement("div");
  const bookmarkTitleElement = document.createElement("div");
  const controlsElement = document.createElement("div");

  // FIX: display the human-readable timestamp as a red pill badge
  timestampElement.textContent = getTimestamp(bookmark.time);
  timestampElement.className = "bookmark-timestamp";

  bookmarkTitleElement.textContent = bookmark.desc;
  bookmarkTitleElement.className = "bookmark-title";

  controlsElement.className = "bookmark-controls";
  setBookmarkAttributes("play", onPlay, controlsElement);
  setBookmarkAttributes("delete", onDelete, controlsElement);

  newBookmarkElement.id = "bookmark-" + bookmark.time;
  newBookmarkElement.className = "bookmark";
  newBookmarkElement.setAttribute("timestamp", bookmark.time);

  newBookmarkElement.appendChild(timestampElement);
  newBookmarkElement.appendChild(bookmarkTitleElement);
  newBookmarkElement.appendChild(controlsElement);
  bookmarksContainer.appendChild(newBookmarkElement);
};

const viewBookmarks = (currentBookmarks = []) => {
  const bookmarksElement = document.getElementById("bookmarks");
  bookmarksElement.innerHTML = "";

  if (currentBookmarks.length > 0) {
    for (const bookmark of currentBookmarks) {
      addNewBookmark(bookmarksElement, bookmark);
    }
  } else {
    bookmarksElement.innerHTML = `
      <div class="empty-state">
        <span>🔖</span>
        No bookmarks yet.<br/>
        Click the bookmark icon in the player to save a timestamp.
      </div>`;
  }
};

const onPlay = async (e) => {
  const bookmarkTime = e.target.parentNode.parentNode.getAttribute("timestamp");
  const activeTab = await getActiveTabURL();

  chrome.tabs.sendMessage(activeTab.id, {
    type: "PLAY",
    value: bookmarkTime,
  });
};

const onDelete = async (e) => {
  const activeTab = await getActiveTabURL();
  const bookmarkTime = e.target.parentNode.parentNode.getAttribute("timestamp");

  // Optimistically remove from DOM immediately for snappy UX
  const bookmarkElementToDelete = document.getElementById("bookmark-" + bookmarkTime);
  if (bookmarkElementToDelete) {
    bookmarkElementToDelete.parentNode.removeChild(bookmarkElementToDelete);
  }

  // Persist the deletion and re-render from source of truth
  chrome.tabs.sendMessage(
    activeTab.id,
    { type: "DELETE", value: bookmarkTime },
    viewBookmarks
  );
};

const setBookmarkAttributes = (src, eventListener, controlParentElement) => {
  const controlElement = document.createElement("img");
  controlElement.src = "assets/" + src + ".png";
  controlElement.title = src;
  controlElement.addEventListener("click", eventListener);
  controlParentElement.appendChild(controlElement);
};

document.addEventListener("DOMContentLoaded", async () => {
  const activeTab = await getActiveTabURL();
  const queryParameters = activeTab.url.split("?")[1];
  const urlParameters = new URLSearchParams(queryParameters);
  const currentVideo = urlParameters.get("v");

  if (activeTab.url.includes("youtube.com/watch") && currentVideo) {
    chrome.storage.sync.get([currentVideo], (data) => {
      const currentVideoBookmarks = data[currentVideo]
        ? JSON.parse(data[currentVideo])
        : [];
      viewBookmarks(currentVideoBookmarks);
    });
  } else {
    const container = document.querySelector(".container");
    container.innerHTML = `
      <header class="header">
        <svg class="header-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 3H7C5.9 3 5 3.9 5 5V21L12 18L19 21V5C19 3.9 18.1 3 17 3Z" fill="#FF0000"/>
        </svg>
        <span class="header-title">YT Bookmarks</span>
      </header>
      <div class="not-youtube">
        <span>📺</span>
        Open a YouTube video to see your bookmarks.
      </div>`;
  }
});
