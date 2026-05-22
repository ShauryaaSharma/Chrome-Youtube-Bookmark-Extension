(() => {
  let youtubeLeftControls, youtubePlayer;
  let currentVideo = "";
  let currentVideoBookmarks = [];

  const getTime = (t) => {
    const date = new Date(0);
    date.setSeconds(t);
    return date.toISOString().substring(11, 19);
  };

  // ── Toast notification ───────────────────────────────────────────────────
  const showToast = (timestamp) => {
    // Remove any existing toast so rapid clicks don't stack
    const existing = document.getElementById("yt-bookmark-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "yt-bookmark-toast";
    toast.innerHTML = `
      <span class="yt-bm-toast-icon">🔖</span>
      <span class="yt-bm-toast-text">Bookmark added at <strong>${timestamp}</strong></span>
    `;

    // Inject styles once
    if (!document.getElementById("yt-bookmark-toast-style")) {
      const style = document.createElement("style");
      style.id = "yt-bookmark-toast-style";
      style.textContent = `
        #yt-bookmark-toast {
          position: fixed;
          bottom: 72px;
          left: 50%;
          transform: translateX(-50%) translateY(12px);
          background: rgba(15, 15, 15, 0.92);
          color: #fff;
          border: 1px solid rgba(255,255,255,0.1);
          border-left: 3px solid #ff0000;
          padding: 10px 18px;
          border-radius: 8px;
          font-family: 'Segoe UI', Roboto, Arial, sans-serif;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 9px;
          z-index: 999999;
          backdrop-filter: blur(6px);
          opacity: 0;
          transition: opacity 0.2s ease, transform 0.2s ease;
          pointer-events: none;
        }
        #yt-bookmark-toast.yt-bm-toast-visible {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
        .yt-bm-toast-icon {
          font-size: 15px;
        }
        .yt-bm-toast-text strong {
          color: #ff4e4e;
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(toast);

    // Trigger the slide-up + fade-in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add("yt-bm-toast-visible"));
    });

    // Fade out after 2.2 s then remove
    setTimeout(() => {
      toast.classList.remove("yt-bm-toast-visible");
      toast.addEventListener("transitionend", () => toast.remove(), { once: true });
    }, 2200);
  };
  // ────────────────────────────────────────────────────────────────────────

  const fetchBookmarks = () => {
    return new Promise((resolve) => {
      chrome.storage.sync.get([currentVideo], (obj) => {
        resolve(obj[currentVideo] ? JSON.parse(obj[currentVideo]) : []);
      });
    });
  };

  const addNewBookmarkEventHandler = async () => {
    const currentTime = youtubePlayer.currentTime;
    const timestamp = getTime(currentTime);
    const newBookmark = {
      time: currentTime,
      desc: "Bookmark at " + timestamp,
    };

    currentVideoBookmarks = await fetchBookmarks();

    chrome.storage.sync.set({
      [currentVideo]: JSON.stringify(
        [...currentVideoBookmarks, newBookmark].sort((a, b) => a.time - b.time)
      ),
    });

    // Show the confirmation toast
    showToast(timestamp);
  };

  const newVideoLoaded = async () => {
    const bookmarkBtnExists = document.getElementsByClassName("bookmark-btn")[0];

    currentVideoBookmarks = await fetchBookmarks();

    if (!bookmarkBtnExists) {
      const bookmarkBtn = document.createElement("img");

      bookmarkBtn.src = chrome.runtime.getURL("assets/bookmark.png");
      bookmarkBtn.className = "ytp-button bookmark-btn";
      bookmarkBtn.title = "Click to bookmark current timestamp";

      youtubeLeftControls = document.getElementsByClassName("ytp-left-controls")[0];
      youtubePlayer = document.getElementsByClassName("video-stream")[0];

      if (youtubeLeftControls && youtubePlayer) {
        youtubeLeftControls.appendChild(bookmarkBtn);
        bookmarkBtn.addEventListener("click", addNewBookmarkEventHandler);
      }
    }
  };

  chrome.runtime.onMessage.addListener((obj, sender, response) => {
    const { type, value, videoId } = obj;

    if (type === "NEW") {
      currentVideo = videoId;
      newVideoLoaded();
    } else if (type === "PLAY") {
      youtubePlayer.currentTime = value;
    } else if (type === "DELETE") {
      currentVideoBookmarks = currentVideoBookmarks.filter((b) => b.time != value);
      chrome.storage.sync.set({ [currentVideo]: JSON.stringify(currentVideoBookmarks) });
      response(currentVideoBookmarks);
    }
  });

  const urlParams = new URLSearchParams(window.location.search);
  currentVideo = urlParams.get("v") || "";

  if (currentVideo) {
    newVideoLoaded();
  }
})();
