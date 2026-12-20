/* ==========================================================================
   RAMAYANA (2026) - STUDIO CINEMA MAX OTT ENGINE
   Multi-Page Switching, High-Resolution Carousel, Player & Touch Seeking
   ========================================================================== */

// ==========================================================================
// SANDFLIX ADVANCED AD-SHIELD & LINK NEUTRALIZER (Strict Ad Protection)
// ==========================================================================
(function() {
  // Override window.open globally to prevent popup ad screens
  if (!window._adShieldActive) {
    window._adShieldActive = true;
    const _origOpen = window.open;
    window.open = function(url, target, features) {
      console.warn('[Sandflix AdShield] Blocked popup window.open attempt:', url);
      return null;
    };

    // Unlink all ad anchors
    window.unlinkAdElements = function() {
      const adKeywords = [
        'ad.', 'ads.', 'adserver', 'doubleclick', 'googleadservices', 'histats', 
        'propellerads', 'adsterra', 'popads', 'popcash', 'exoclick', 'clickadu',
        'hilltopads', 'juicyads', 'trafficjunky', 'betting', 'casino', 'redirect',
        'syndication', 'gussiessmutchy', 'outbrain', 'taboola', 'asb.html', 'popunder'
      ];
      try {
        const anchors = document.querySelectorAll('a[href]');
        anchors.forEach(a => {
          const href = (a.getAttribute('href') || '').toLowerCase();
          if (href && !href.startsWith('javascript:') && href !== '#') {
            if (adKeywords.some(k => href.includes(k))) {
              a.setAttribute('data-original-href', href);
              a.setAttribute('href', 'javascript:void(0);');
              a.removeAttribute('target');
              a.setAttribute('data-ad-blocked', 'true');
              a.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                return false;
              }, true);
            }
          }
        });
      } catch(e) {}
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', window.unlinkAdElements);
    } else {
      window.unlinkAdElements();
    }
  }
})();

// ==========================================================================
// UNIFIED HISTORY & DEVICE BACK NAVIGATION ENGINE (Mobile / Tablet / Desktop)
// ==========================================================================

function pushAppState(stateObj, url) {
  try {
    if (window.history && window.history.pushState) {
      window.history.pushState(stateObj, '', url || window.location.href);
    }
  } catch (e) {
    try {
      if (url && url.startsWith('#')) {
        window.location.hash = url;
      }
    } catch (err) {}
  }
}

function replaceAppState(stateObj, url) {
  try {
    if (window.history && window.history.replaceState) {
      window.history.replaceState(stateObj, '', url || window.location.href);
    }
  } catch (e) {}
}

function getCurrentActivePage() {
  const activeView = document.querySelector('.page-view.active');
  if (!activeView) return 'home';
  if (activeView.id === 'movies-view') return 'movies';
  if (activeView.id === 'shows-view') return 'shows';
  if (activeView.id === 'anime-view') return 'anime';
  if (activeView.id === 'gallery-view') return 'gallery';
  if (activeView.id === 'search-view') return 'search';
  return 'home';
}

// Global Page Switcher Function
function switchPage(pageKey, fromHistory) {
  if (pageKey === 'watch') {
    openNetflixBlackPlayer('act1');
    return;
  }
  if (pageKey === 'trailer') {
    openNetflixBlackPlayer('trailer');
    return;
  }
  const pageMap = {
    'home': 'home-view',
    'movies': 'movies-view',
    'shows': 'shows-view',
    'anime': 'anime-view',
    'scanner': 'scanner-view',
    'ai-talk': 'ai-talk-view',
    'gallery': 'gallery-view',
    'search': 'search-view'
  };

  const targetId = pageMap[pageKey] || 'home-view';

  // Pause trailer video if leaving trailer page
  const trailerVideo = document.getElementById('trailerVideo');
  if (trailerVideo && pageKey !== 'trailer' && !trailerVideo.paused) {
    try { trailerVideo.pause(); } catch(e){}
  }

  // Toggle active view
  document.querySelectorAll('.page-view').forEach(view => {
    view.classList.remove('active');
  });

  const activeView = document.getElementById(targetId);
  const homeBbVideo = document.getElementById('homeBillboardVideo');
  const moviesBbVideo = document.getElementById('moviesBillboardVideo');

  if (pageKey === 'home') {
    if (typeof initHomeBillboard === 'function') initHomeBillboard();
    if (moviesBbVideo && !moviesBbVideo.paused) moviesBbVideo.pause();
  } else if (pageKey === 'movies') {
    if (typeof window.renderMoviesPageRows === 'function') window.renderMoviesPageRows();
    if (typeof initMoviesBillboard === 'function') initMoviesBillboard();
    if (homeBbVideo && !homeBbVideo.paused) homeBbVideo.pause();
  } else if (pageKey === 'search') {
    if (homeBbVideo && !homeBbVideo.paused) homeBbVideo.pause();
    if (moviesBbVideo && !moviesBbVideo.paused) moviesBbVideo.pause();
    const dWidget = document.getElementById('netflixSearchWidget');
    if (dWidget) dWidget.classList.add('open');
    const dInput = document.getElementById('desktopSearchInput');
    if (dInput && window.innerWidth > 768) {
      setTimeout(() => dInput.focus(), 80);
    }
    if (typeof applyDesktopSearchFilter === 'function') applyDesktopSearchFilter();
    if (typeof applyMobileSearchFilter === 'function') applyMobileSearchFilter();
  } else if (pageKey === 'gallery' || pageKey === 'ai-talk') {
    if (homeBbVideo && !homeBbVideo.paused) homeBbVideo.pause();
    if (moviesBbVideo && !moviesBbVideo.paused) moviesBbVideo.pause();
    if (typeof window.ensureSandifyDataLoaded === 'function') window.ensureSandifyDataLoaded();
  } else {
    if (homeBbVideo && !homeBbVideo.paused) homeBbVideo.pause();
    if (moviesBbVideo && !moviesBbVideo.paused) moviesBbVideo.pause();
  }
  if (activeView) {
    activeView.classList.add('active');
  }

  // Update desktop navigation tabs
  document.querySelectorAll('.tab-link').forEach(tab => {
    if (tab.getAttribute('data-target') === targetId) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Update mobile bottom navigation bar items (Home stays active when browsing Movies or TV Shows)
  const mobTargetId = (targetId === 'movies-view' || targetId === 'shows-view') ? 'home-view' : targetId;
  document.querySelectorAll('.mobile-nav-item').forEach(item => {
    if (item.getAttribute('data-target') === mobTargetId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Scroll to top of the page smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Reset Sandify Tracks to Home view when navigating to gallery via navbar/tabs
  if (pageKey === 'gallery' && !fromHistory && typeof switchSandifyTab === 'function') {
    switchSandifyTab('home', true);
  }

  // Update URL hash & push state if not from history popstate
  if (!fromHistory) {
    const currentState = window.history.state;
    if (!currentState || currentState.page !== pageKey || currentState.type !== 'page') {
      pushAppState({ type: 'page', page: pageKey }, `#${pageKey}`);
    }
  }
}
window.switchPage = switchPage;

// Universal Back Button Handler for Movies, Shows, Music, Audiobooks & Podcasts
function handlePageBack(fallbackTarget) {
  // If browser history has a previous page in this session, use history.back()
  if (window.history && window.history.length > 1) {
    window.history.back();
    return;
  }
  // Otherwise switch to designated fallback
  if (fallbackTarget === 'home') {
    switchPage('home');
  } else if (fallbackTarget === 'gallery-home') {
    switchPage('gallery');
    if (typeof switchSandifyTab === 'function') {
      switchSandifyTab('home');
    }
  } else {
    switchPage('home');
  }
}
window.handlePageBack = handlePageBack;

// Act Switcher Engine (Act 1: 01:30:07 | Act 2: 01:30:16)
const ACT_CONFIG = {
  act1: {
    title: 'Part 1: Act 1 (The Divine Beginning)',
    duration: '01:30:07',
    startOffset: 3.0,
    cloudUrl: 'https://github.com/86parm-hub/ramayana/releases/download/v1.0/Ramayana.Part1.Act1.mp4#t=3',
    localUrl: 'Ramayana.Part1.Act1.mp4'
  },
  act2: {
    title: 'Part 1: Act 2 (The Forest Exile & Awakening)',
    duration: '01:30:16',
    startOffset: 0,
    cloudUrl: 'https://github.com/86parm-hub/ramayana/releases/download/v1.0/Ramayana.Part1.Act2.mp4',
    localUrl: 'Ramayana.Part1.Act2.mp4'
  }
};

let activeActKey = 'act1';

// Outro Card Handlers
window.closeOutroCard = function () {
  const card = document.getElementById('theaterOutroCard');
  if (card) card.classList.remove('active');
};

window.handleOutroNext = function () {
  window.closeOutroCard();
  if (activeActKey === 'act1') {
    window.selectAct('act2');
  } else {
    window.selectAct('act1');
  }
};

window.handleOutroReplay = function () {
  window.closeOutroCard();
  const video = document.getElementById('videoPlayer');
  if (video) {
    const isLocal = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const offset = (!isLocal && activeActKey === 'act1') ? 3.0 : 0;
    video.currentTime = offset;
    video.play().catch(e => console.log('Replay deferred:', e));
  }
};

window.selectAct = function (actKey) {
  activeActKey = 'act1';
  if (typeof openNetflixBlackPlayer === 'function') {
    openNetflixBlackPlayer('act1');
  }
};

// Global Quick Stream Trigger
function startCinemaStream() {
  openNetflixBlackPlayer('act1');
}
window.startCinemaStream = startCinemaStream;

// Section Switch Helper
function scrollToChapters() {
  switchPage('home');
}

// Global Trilogy Data for Coming Soon Modal
const trilogyData = {
  2: {
    part: "PART TWO",
    year: "Diwali 2028",
    title: "RAMAYANA: PART TWO",
    subtitle: "The Divine Quest & The Exile",
    timeline: "COMING SOON 2028",
    statusBadge: "IN PRE-PRODUCTION • RELEASING 2028",
    description: "Witness the monumental saga continue. Lord Rama, Mata Sita, and Lakshmana journey deep into Panchavati. From the fateful deception of the Golden Deer to the supreme devotion of Lord Hanuman in Kishkindha, the stage is set for the epic crossing of the southern ocean.",
    cast: "Ranbir Kapoor (Lord Rama) • Sai Pallavi (Mata Sita) • Yash (Ravana) • Sunny Deol (Lord Hanuman) • Directed by Nitesh Tiwari",
    image: "assets/images/feature_banner_hd.jpg"
  },
  3: {
    part: "PART THREE",
    year: "Diwali 2029",
    title: "RAMAYANA: PART THREE",
    subtitle: "The Dharma Yuddha & Grand Coronation",
    timeline: "COMING SOON 2029",
    statusBadge: "IN CONCEPT & VFX • RELEASING 2029",
    description: "The grand cinematic climax. The architectural miracle of Ram Setu across the vast ocean, the fierce cosmic clash between the Vanara Sena and the legions of Lanka, the historic destruction of Dashanana Ravana, and the celestial coronation of Lord Rama in Ayodhya.",
    cast: "Ranbir Kapoor (Lord Rama) • Yash (Ravana) • Sai Pallavi (Mata Sita) • Sunny Deol (Lord Hanuman) • Music by A.R. Rahman & Hans Zimmer",
    image: "assets/images/movie_poster_hd.jpg"
  }
};

let currentModalPart = 2;

function openComingSoonModal(partNum, fromHistory) {
  const modal = document.getElementById('comingSoonModal');
  if (!modal) return;

  currentModalPart = partNum;
  const data = trilogyData[partNum] || trilogyData[2];

  const badgeEl = document.getElementById('modalPartBadge');
  const titleEl = document.getElementById('modalPartTitle');
  const subEl = document.getElementById('modalPartSubtitle');
  const descEl = document.getElementById('modalPartDesc');
  const castEl = document.getElementById('modalPartCast');
  const statusEl = document.getElementById('modalPartStatus');
  const yearEl = document.getElementById('modalReleaseYear');
  const imgEl = document.getElementById('modalBannerImg');
  const notifyTextEl = document.getElementById('notifyBtnText');

  if (badgeEl) {
    badgeEl.textContent = data.timeline;
    if (partNum === 3) {
      badgeEl.className = 'modal-status-badge saffron';
    } else {
      badgeEl.className = 'modal-status-badge';
    }
  }
  if (titleEl) titleEl.textContent = data.title;
  if (subEl) subEl.textContent = data.subtitle;
  if (descEl) descEl.textContent = data.description;
  if (castEl) castEl.textContent = data.cast;
  if (statusEl) statusEl.textContent = data.statusBadge;
  if (yearEl) yearEl.textContent = data.year;
  if (imgEl) imgEl.src = data.image;
  if (notifyTextEl) notifyTextEl.textContent = `Get Notified for Part ${partNum} Release`;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  if (!fromHistory) {
    const curPage = getCurrentActivePage();
    pushAppState({ type: 'coming-soon', partNum: partNum, prevPage: curPage }, '#coming-soon');
  }
}

function closeComingSoonModal(fromHistory) {
  if (!fromHistory && window.history && window.history.state && window.history.state.type === 'coming-soon') {
    window.history.back();
    return;
  }

  const modal = document.getElementById('comingSoonModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (!fromHistory && window.location.hash === '#coming-soon') {
    const prevPage = (window.history.state && window.history.state.prevPage) || getCurrentActivePage();
    replaceAppState({ type: 'page', page: prevPage }, '#' + prevPage);
  }
}
window.openComingSoonModal = openComingSoonModal;
window.closeComingSoonModal = closeComingSoonModal;

function notifyMeAlert() {
  const btn = document.getElementById('modalNotifyBtn');
  const txt = document.getElementById('notifyBtnText');
  if (btn && txt) {
    btn.classList.add('success');
    txt.textContent = `✓ Watchlist Added! Notified for Part ${currentModalPart} (${currentModalPart === 2 ? '2028' : '2029'})`;
    setTimeout(() => {
      txt.textContent = `Get Notified for Part ${currentModalPart} Release`;
      btn.classList.remove('success');
      closeComingSoonModal();
    }, 1800);
  }
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeComingSoonModal();
  }
});

// Hero Carousel cleaned (replaced by Netflix Billboard)

// DOM Ready Handlers
document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const video = document.getElementById('videoPlayer');
  const videoChassis = document.getElementById('videoChassis');
  const screenAmbientGlow = document.getElementById('screenAmbientGlow');
  const centerPlayVeil = document.getElementById('centerPlayVeil');
  const centerPlayOrb = document.getElementById('centerPlayOrb');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const btnRewind10 = document.getElementById('btnRewind10');
  const btnForward10 = document.getElementById('btnForward10');
  const btnSoundToggle = document.getElementById('btnSoundToggle');
  const volSlider = document.getElementById('volSlider');
  const txtCurrentTime = document.getElementById('txtCurrentTime');
  const txtDurationTime = document.getElementById('txtDurationTime');
  const scrubberBar = document.getElementById('scrubberBar');
  const scrubPlayedFill = document.getElementById('scrubPlayedFill');
  const scrubHoverFill = document.getElementById('scrubHoverFill');
  const scrubBufferFill = document.getElementById('scrubBufferFill');
  const scrubTooltip = document.getElementById('scrubTooltip');
  const btnPlaybackRate = document.getElementById('btnPlaybackRate');
  const speedPanel = document.getElementById('speedPanel');
  const speedChoices = document.querySelectorAll('.speed-choice');
  const btnPiP = document.getElementById('btnPiP');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const streamSpinnerVeil = document.getElementById('streamSpinnerVeil');
  const offlineFileModal = document.getElementById('offlineFileModal');
  const localFileInput = document.getElementById('localFileInput');
  const fileNote = document.getElementById('fileNote');

  let controlsHideTimer = null;
  let isDraggingScrub = false;

  // Permanent Official GitHub CDN Stream Endpoints (100% Autonomous, No PC Needed)
  const CLOUD_STREAM_URL = 'https://github.com/86parm-hub/ramayana/releases/download/v1.0/Ramayana.Part1.Act1.mp4';
  const LOCAL_STREAM_URL = 'Ramayana.Part1.Act1.mp4';

  const isLocal = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  function getStartOffset() {
    return (!isLocal && activeActKey === 'act1') ? 3.0 : 0;
  }

  video.src = isLocal ? LOCAL_STREAM_URL : CLOUD_STREAM_URL;
  video.poster = 'assets/images/movie_cover_hd.jpg';
  video.load();

  // Auto carousel interval removed (Billboard is active)

  // Time Formatter
  function formatTime(sec) {
    if (isNaN(sec) || sec === Infinity) return '00:00:00';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  // Play / Pause Logic
  function togglePlay() {
    if (video.paused || video.ended) {
      streamSpinnerVeil.classList.add('active');
      const offset = getStartOffset();
      if (offset > 0 && video.currentTime < offset) {
        video.currentTime = offset;
      }
      video.play().then(() => {
        if (offset > 0 && video.currentTime < offset) {
          video.currentTime = offset;
        }
        videoChassis.classList.add('is-playing');
        if (offlineFileModal) offlineFileModal.classList.remove('visible');
        streamSpinnerVeil.classList.remove('active');
        resetHideTimer();
      }).catch(err => {
        streamSpinnerVeil.classList.remove('active');
        console.warn('Playback error / User interaction needed:', err);
      });
    } else {
      video.pause();
      videoChassis.classList.remove('is-playing');
      streamSpinnerVeil.classList.remove('active');
      showControls();
    }
  }

  function syncPlayUI() {
    if (video.paused) {
      videoChassis.classList.remove('is-playing');
      showControls();
    } else {
      videoChassis.classList.add('is-playing');
      resetHideTimer();
    }
  }

  video.addEventListener('play', () => {
    syncPlayUI();
    const offset = getStartOffset();
    if (offset > 0 && video.currentTime < offset) {
      video.currentTime = offset;
    }
  });
  video.addEventListener('pause', syncPlayUI);
  centerPlayOrb.addEventListener('click', togglePlay);
  btnPlayPause.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);

  // Rewind & Fast Forward 10s
  btnRewind10.addEventListener('click', () => {
    const offset = getStartOffset();
    video.currentTime = Math.max(offset, video.currentTime - 10);
    resetHideTimer();
  });

  btnForward10.addEventListener('click', () => {
    video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
    resetHideTimer();
  });

  // Sound Controls
  function applyVolume(vol) {
    video.volume = vol;
    video.muted = (vol === 0);
    volSlider.value = vol;
    if (video.muted || vol === 0) {
      videoChassis.classList.add('is-muted');
    } else {
      videoChassis.classList.remove('is-muted');
    }
  }

  btnSoundToggle.addEventListener('click', () => {
    video.muted = !video.muted;
    if (video.muted) {
      videoChassis.classList.add('is-muted');
    } else {
      videoChassis.classList.remove('is-muted');
      if (video.volume === 0) video.volume = 0.5;
      volSlider.value = video.volume;
    }
    resetHideTimer();
  });

  volSlider.addEventListener('input', (e) => {
    applyVolume(parseFloat(e.target.value));
  });

  // Time & Buffer Tracking
  video.addEventListener('timeupdate', () => {
    const offset = getStartOffset();
    if (offset > 0 && video.currentTime < (offset - 0.1) && !video.paused) {
      video.currentTime = offset;
    }
    const curTime = Math.max(0, (video.currentTime || 0) - offset);
    const durTime = Math.max(0, (video.duration || 0) - offset);
    if (!isDraggingScrub) {
      txtCurrentTime.textContent = formatTime(curTime);
      if (durTime > 0) {
        const pct = Math.min(100, Math.max(0, (curTime / durTime) * 100));
        scrubPlayedFill.style.width = `${pct}%`;
      }
    }
    updateBufferDisplay();
  });

  video.addEventListener('loadedmetadata', () => {
    const offset = getStartOffset();
    const durTime = Math.max(0, (video.duration || 0) - offset);
    txtDurationTime.textContent = formatTime(durTime);
    offlineFileModal.classList.remove('visible');
    if (offset > 0 && video.currentTime < offset) {
      video.currentTime = offset;
    }
  });

  video.addEventListener('durationchange', () => {
    const offset = getStartOffset();
    const durTime = Math.max(0, (video.duration || 0) - offset);
    txtDurationTime.textContent = formatTime(durTime);
  });

  function updateBufferDisplay() {
    const offset = getStartOffset();
    const durTime = Math.max(0, (video.duration || 0) - offset);
    if (video.buffered.length > 0 && durTime > 0) {
      const rawEnd = video.buffered.end(video.buffered.length - 1);
      const end = Math.max(0, rawEnd - offset);
      const pct = Math.min(100, (end / durTime) * 100);
      scrubBufferFill.style.width = `${pct}%`;
    }
  }
  video.addEventListener('progress', updateBufferDisplay);

  // Netflix Spinner on buffer, seek & Stream Resilience
  video.addEventListener('waiting', () => {
    streamSpinnerVeil.classList.add('active');
  });
  video.addEventListener('seeking', () => {
    streamSpinnerVeil.classList.add('active');
  });
  video.addEventListener('seeked', () => {
    streamSpinnerVeil.classList.remove('active');
  });
  video.addEventListener('canplay', () => {
    streamSpinnerVeil.classList.remove('active');
    if (offlineFileModal) offlineFileModal.classList.remove('visible');
  });
  video.addEventListener('playing', () => {
    streamSpinnerVeil.classList.remove('active');
    if (offlineFileModal) offlineFileModal.classList.remove('visible');
  });
  video.addEventListener('error', (e) => {
    console.warn('Video stream error/check:', e);
    streamSpinnerVeil.classList.remove('active');
  });

  // Trailer Player Netflix Spinner Wiring
  const trailerVideo = document.getElementById('trailerVideo');
  const trailerSpinnerVeil = document.getElementById('trailerSpinnerVeil');
  if (trailerVideo && trailerSpinnerVeil) {
    trailerVideo.addEventListener('waiting', () => trailerSpinnerVeil.classList.add('active'));
    trailerVideo.addEventListener('seeking', () => trailerSpinnerVeil.classList.add('active'));
    trailerVideo.addEventListener('seeked', () => trailerSpinnerVeil.classList.remove('active'));
    trailerVideo.addEventListener('playing', () => trailerSpinnerVeil.classList.remove('active'));
    trailerVideo.addEventListener('canplay', () => trailerSpinnerVeil.classList.remove('active'));
    trailerVideo.addEventListener('error', () => trailerSpinnerVeil.classList.remove('active'));
  }

  // Cinematic Ending: AI SYNDICAT Outro Branding Card
  video.addEventListener('ended', () => {
    const outroCard = document.getElementById('theaterOutroCard');
    const title = document.getElementById('outroTitle');
    const sub = document.getElementById('outroSubtitle');
    const nextBtnTxt = document.getElementById('btnOutroNextText');

    if (outroCard) {
      if (activeActKey === 'act1') {
        if (title) title.textContent = "RAMAYANA: PART ONE";
        if (sub) sub.textContent = "Act 1: The Divine Beginning Complete • Ready for Act 2!";
        if (nextBtnTxt) nextBtnTxt.textContent = "Play Act 2 Now (Forest Exile)";
      } else {
        if (title) title.textContent = "RAMAYANA: PART ONE (COMPLETE)";
        if (sub) sub.textContent = "Part 1 Complete • Part 2 Coming Soon (Diwali 2028)";
        if (nextBtnTxt) nextBtnTxt.textContent = "Replay Full Movie (Act 1)";
      }
      outroCard.classList.add('active');
    }
  });

  // Seeking Logic (Smooth for Touch & Mouse)
  function seekToX(clientX) {
    const rect = scrubberBar.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    scrubPlayedFill.style.width = `${pos * 100}%`;
    const offset = getStartOffset();
    const durTime = Math.max(0, (video.duration || 0) - offset);
    if (durTime > 0) {
      video.currentTime = offset + (pos * durTime);
      txtCurrentTime.textContent = formatTime(pos * durTime);
    }
  }

  scrubberBar.addEventListener('mousedown', (e) => {
    isDraggingScrub = true;
    seekToX(e.clientX);
  });

  window.addEventListener('mousemove', (e) => {
    if (isDraggingScrub) seekToX(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    if (isDraggingScrub) isDraggingScrub = false;
  });

  // Mobile Touch Seeking
  scrubberBar.addEventListener('touchstart', (e) => {
    isDraggingScrub = true;
    if (e.touches && e.touches[0]) seekToX(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (isDraggingScrub && e.touches && e.touches[0]) seekToX(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchend', () => {
    if (isDraggingScrub) isDraggingScrub = false;
  });

  // Scrubber Hover Tooltip
  scrubberBar.addEventListener('mousemove', (e) => {
    const rect = scrubberBar.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    scrubHoverFill.style.width = `${pos * 100}%`;
    scrubTooltip.style.left = `${pos * 100}%`;
    const offset = getStartOffset();
    const durTime = Math.max(0, (video.duration || 0) - offset);
    if (durTime > 0) {
      scrubTooltip.textContent = formatTime(pos * durTime);
    }
  });

  // Playback Rate
  btnPlaybackRate.addEventListener('click', (e) => {
    e.stopPropagation();
    speedPanel.classList.toggle('show');
  });

  document.addEventListener('click', () => {
    speedPanel.classList.remove('show');
  });

  speedChoices.forEach(choice => {
    choice.addEventListener('click', (e) => {
      e.stopPropagation();
      const rate = parseFloat(choice.getAttribute('data-rate'));
      video.playbackRate = rate;
      btnPlaybackRate.textContent = (rate === 1 ? '1.0x' : `${rate}x`);
      speedChoices.forEach(c => c.classList.remove('active'));
      choice.classList.add('active');
      speedPanel.classList.remove('show');
    });
  });

  // Picture in Picture
  btnPiP.addEventListener('click', async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch (e) {
      console.warn('PiP restricted:', e);
    }
  });

  // Fullscreen
  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      if (videoChassis.requestFullscreen) {
        videoChassis.requestFullscreen();
      } else if (videoChassis.webkitRequestFullscreen) {
        videoChassis.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  });

  // Auto Hide Controls
  function showControls() {
    videoChassis.classList.remove('hide-controls');
    clearTimeout(controlsHideTimer);
  }

  function resetHideTimer() {
    showControls();
    if (!video.paused) {
      controlsHideTimer = setTimeout(() => {
        videoChassis.classList.add('hide-controls');
      }, 2800);
    }
  }

  videoChassis.addEventListener('mousemove', resetHideTimer);
  videoChassis.addEventListener('touchstart', resetHideTimer, { passive: true });
  videoChassis.addEventListener('mouseleave', () => {
    if (!video.paused) videoChassis.classList.add('hide-controls');
  });

  // Ambient Glow & Lights Out
  window.toggleCinemaAmbient = function () {
    screenAmbientGlow.classList.toggle('hidden');
    const glowBtn = document.getElementById('theaterGlowBtn');
    const status = glowBtn.querySelector('.toggle-status');
    if (screenAmbientGlow.classList.contains('hidden')) {
      status.textContent = 'OFF';
      status.style.background = '#64748b';
    } else {
      status.textContent = 'ON';
      status.style.background = 'var(--gold-pri)';
    }
  };

  window.toggleLightsOut = function () {
    document.body.classList.toggle('lights-out');
    const btn = document.getElementById('theaterLightsBtn');
    if (document.body.classList.contains('lights-out')) {
      btn.style.background = 'var(--gold-pri)';
      btn.style.color = '#000';
    } else {
      btn.style.background = '';
      btn.style.color = '';
    }
  };

  // Keyboard Shortcuts (Space, Left, Right, Up, Down, M, F, P, 0-9)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.key.toLowerCase()) {
      case ' ':
      case 'k':
        e.preventDefault();
        togglePlay();
        break;
      case 'arrowleft':
      case 'j':
        e.preventDefault();
        video.currentTime = Math.max(getStartOffset(), video.currentTime - 10);
        resetHideTimer();
        break;
      case 'arrowright':
      case 'l':
        e.preventDefault();
        video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
        resetHideTimer();
        break;
      case 'arrowup':
        e.preventDefault();
        applyVolume(Math.min(1, video.volume + 0.05));
        resetHideTimer();
        break;
      case 'arrowdown':
        e.preventDefault();
        applyVolume(Math.max(0, video.volume - 0.05));
        resetHideTimer();
        break;
      case 'm':
        e.preventDefault();
        btnSoundToggle.click();
        break;
      case 'f':
        e.preventDefault();
        btnFullscreen.click();
        break;
      case 'p':
        e.preventDefault();
        btnPiP.click();
        break;
      default:
        if (e.key >= '0' && e.key <= '9' && video.duration) {
          e.preventDefault();
          const pct = parseInt(e.key) / 10;
          const offset = getStartOffset();
          const durTime = Math.max(0, (video.duration || 0) - offset);
          video.currentTime = offset + (pct * durTime);
          resetHideTimer();
        }
        break;
    }
  });

  // Local File Selector
  function handleChosenFile(file) {
    if (!file) return;
    streamSpinnerVeil.classList.remove('active');
    offlineFileModal.classList.remove('visible');
    const blobURL = URL.createObjectURL(file);
    video.src = blobURL;
    video.load();
    fileNote.textContent = `Streaming file: ${file.name} (${(file.size / (1024 * 1024 * 1024)).toFixed(2)} GB)`;
    switchPage('watch');
    setTimeout(() => {
      video.play().then(() => {
        videoChassis.classList.add('is-playing');
        resetHideTimer();
      }).catch(err => {
        console.warn('Playback error:', err);
      });
    }, 200);
  }

  if (localFileInput) {
    localFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleChosenFile(e.target.files[0]);
    });
  }

  // Drag and drop into chassis
  videoChassis.addEventListener('dragover', (e) => {
    e.preventDefault();
    videoChassis.style.outline = '2px dashed var(--gold-pri)';
  });
  videoChassis.addEventListener('dragleave', (e) => {
    e.preventDefault();
    videoChassis.style.outline = 'none';
  });
  videoChassis.addEventListener('drop', (e) => {
    e.preventDefault();
    videoChassis.style.outline = 'none';
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleChosenFile(e.dataTransfer.files[0]);
    }
  });

  // Initialize Dedicated Movie Trailer Player
  initTrailerPlayer();

  // URL Hash & Query Routing on page load (SafeLine-sanitized)
  const hash = window.location.hash.replace('#', '');
  const searchParams = (() => { try { return new URLSearchParams(window.location.search || ''); } catch (_) { return null; } })();
  const cleanStr = (v, maxLen) => (window.SandflixSecurity && typeof window.SandflixSecurity.sanitizeText === 'function')
    ? window.SandflixSecurity.sanitizeText(v, maxLen)
    : String(v || '').replace(/[<>]/g, '').trim().slice(0, maxLen || 120);
  const qPage = searchParams ? cleanStr(searchParams.get('page'), 24).toLowerCase() : null;
  const qQuery = searchParams ? cleanStr(searchParams.get('q'), 100) : null;
  const rawPlay = searchParams ? cleanStr(searchParams.get('play'), 80) : null;
  const qPlay = rawPlay ? rawPlay.replace(/[^a-z0-9_-]/gi, '') : null;
  const qOpen = searchParams ? cleanStr(searchParams.get('open'), 32).toLowerCase() : null;
  const targetRoute = (hash && ['home', 'movies', 'shows', 'anime', 'trailer', 'watch', 'gallery', 'search'].includes(hash))
    ? hash
    : (qPage && ['home', 'movies', 'shows', 'anime', 'trailer', 'watch', 'gallery', 'search'].includes(qPage) ? qPage : null);

  if (targetRoute) {
    switchPage(targetRoute);
  }
  if (qQuery) {
    switchPage('search');
    setTimeout(() => {
      if (typeof handleDesktopSearchInput === 'function') handleDesktopSearchInput(qQuery);
      if (typeof handleMobileSearchInput === 'function') handleMobileSearchInput(qQuery);
      const dInp = document.getElementById('nSearchInput');
      const mInp = document.getElementById('mobileSearchInput');
      if (dInp) dInp.value = qQuery;
      if (mInp) mInp.value = qQuery;
    }, 260);
  } else if (qPlay) {
    setTimeout(() => {
      if (typeof openMovieDetailsModal === 'function') openMovieDetailsModal(qPlay);
      else if (typeof playSandflixCatalogItem === 'function') playSandflixCatalogItem(qPlay);
    }, 320);
  } else if (qOpen === 'watchparty') {
    setTimeout(() => {
      if (typeof launchSandflixWatchParty === 'function') launchSandflixWatchParty();
      else if (typeof openWatchPartyHub === 'function') openWatchPartyHub();
    }, 320);
  }
});

/* ==========================================================================
   DEDICATED MOVIE TRAILER ENGINE
   ========================================================================== */
function initTrailerPlayer() {
  const video = document.getElementById('trailerVideo');
  const playOverlay = document.getElementById('trailerPlayOverlay');
  const playIcon = document.getElementById('trailerPlayIcon');
  const pauseIcon = document.getElementById('trailerPauseIcon');
  const muteBtn = document.getElementById('trailerMuteBtn');
  const volIcon = document.getElementById('trailerVolIcon');
  const timeDisplay = document.getElementById('trailerTimeDisplay');
  const scrubTrack = document.getElementById('trailerScrubTrack');
  const scrubFill = document.getElementById('trailerScrubFill');
  const scrubLoaded = document.getElementById('trailerScrubLoaded');
  const chassis = document.getElementById('trailerChassis');
  if (!video) return;

  window.toggleTrailerPlayback = function () {
    if (video.paused || video.ended) {
      video.play().catch(e => console.log('Autoplay prevented', e));
    } else {
      video.pause();
    }
  };

  window.toggleTrailerMute = function () {
    video.muted = !video.muted;
    if (volIcon) {
      if (video.muted) {
        volIcon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
      } else {
        volIcon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>';
      }
    }
  };

  window.toggleTrailerFullscreen = function () {
    if (!document.fullscreenElement) {
      if (chassis && chassis.requestFullscreen) {
        chassis.requestFullscreen();
      } else if (video.requestFullscreen) {
        video.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  };

  window.seekTrailer = function (timeInSec, cardEl) {
    if (video) {
      video.currentTime = timeInSec;
      video.play().catch(() => { });
      if (cardEl) {
        document.querySelectorAll('.trailer-cut-card').forEach(c => c.classList.remove('active'));
        cardEl.classList.add('active');
      }
    }
  };

  video.addEventListener('play', () => {
    if (playOverlay) playOverlay.classList.add('hidden');
    if (playIcon) playIcon.style.display = 'none';
    if (pauseIcon) pauseIcon.style.display = 'block';
  });

  video.addEventListener('pause', () => {
    if (playOverlay) playOverlay.classList.remove('hidden');
    if (playIcon) playIcon.style.display = 'block';
    if (pauseIcon) pauseIcon.style.display = 'none';
  });

  video.addEventListener('ended', () => {
    if (playOverlay) playOverlay.classList.remove('hidden');
    if (playIcon) playIcon.style.display = 'block';
    if (pauseIcon) pauseIcon.style.display = 'none';
  });

  video.addEventListener('timeupdate', () => {
    const cur = video.currentTime || 0;
    const dur = video.duration || 241;
    const pct = (cur / dur) * 100;
    if (scrubFill) scrubFill.style.width = `${pct}%`;
    if (timeDisplay) {
      const curStr = formatTimeSecTrailer(cur);
      const durStr = formatTimeSecTrailer(dur);
      timeDisplay.textContent = `${curStr} / ${durStr}`;
    }
  });

  video.addEventListener('progress', () => {
    if (video.buffered.length > 0 && scrubLoaded) {
      const bufferedEnd = video.buffered.end(video.buffered.length - 1);
      const dur = video.duration || 241;
      scrubLoaded.style.width = `${(bufferedEnd / dur) * 100}%`;
    }
  });

  if (scrubTrack) {
    scrubTrack.addEventListener('click', (e) => {
      const rect = scrubTrack.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      const dur = video.duration || 241;
      video.currentTime = Math.max(0, Math.min(dur, pos * dur));
    });
  }
}

function formatTimeSecTrailer(sec) {
  if (isNaN(sec) || !isFinite(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
}


/* ==========================================================================
   RAMAYANA OFFICIAL ORIGINAL MOTION PICTURE SOUNDTRACK (OST) AUDIO ENGINE
   Composed by A.R. Rahman & Hans Zimmer
   ========================================================================== */

const OST_TRACKS = [
  {
    id: 1,
    num: "01",
    title: "Dharthi Hai Ambar",
    subtitle: "Ramayana Introduction Theme & Chants",
    tag: "TITLE THEME",
    artist: "A.R. Rahman × Hans Zimmer",
    duration: "01:13",
    durationSec: 73,
    src: "audio/01_dharthi_hai_ambar_intro.m4a",
    banner: "assets/images/tracks/track_01.jpg",
    desc: "Celestial Sanskrit chants & divine symphony heralding the birth of Sri Rama."
  },
  {
    id: 2,
    num: "02",
    title: "Sita's Aspiration (Lyrical)",
    subtitle: "Valmiki Ramayana Sanskrit Shloka",
    tag: "SANSKRIT SHLOKA",
    artist: "A.R. Rahman • Dr. Kumar Vishwas",
    duration: "02:40",
    durationSec: 160,
    src: "audio/02_sitas_aspiration_lyrical.m4a",
    banner: "assets/images/tracks/track_02.jpg",
    desc: "Sacred Sanskrit verses from Valmiki Ramayana depicting Princess Sita's devotion."
  },
  {
    id: 3,
    num: "03",
    title: "Jai Jai Ram (Orchestral Theme)",
    subtitle: "Hollywood Symphony & Celestial Choral Harmony",
    tag: "HOLLYWOOD SYMPHONY",
    artist: "Hans Zimmer × A.R. Rahman",
    duration: "03:02",
    durationSec: 182,
    src: "audio/03_jai_jai_ram_orchestral.m4a",
    banner: "assets/images/tracks/track_03.jpg",
    desc: "Monumental symphonic score performed by world-class strings & choir."
  },
  {
    id: 4,
    num: "04",
    title: "Sita's Aspiration (Divine Flute)",
    subtitle: "Bamboo Flute, Sitar & Ethereal Choral Resonance",
    tag: "ACOUSTIC MELODY",
    artist: "A.R. Ameen, Vaishali Samant, Rakshita Suresh",
    duration: "02:42",
    durationSec: 162,
    src: "audio/04_sitas_aspiration_divine.m4a",
    banner: "assets/images/tracks/track_04.jpg",
    desc: "Serene Indian acoustic instruments celebrating the quiet sanctity of Dandakaranya."
  },
  {
    id: 5,
    num: "05",
    title: "Ravana Tandav (Shiv Tandav Anthem)",
    subtitle: "Lankan War Drums & Lord Shiva's Tandav Stotram",
    tag: "WAR ANTHEM",
    artist: "A.R. Rahman, Vishal Dadlani, Kumar Vishwas",
    duration: "03:14",
    durationSec: 194,
    src: "audio/05_ravana_tandav.m4a",
    banner: "assets/images/tracks/track_05.jpg",
    desc: "High-octane war anthem encapsulating the unstoppable might and devotion of the Lankan King."
  },
  {
    id: 6,
    num: "06",
    title: "Jai Jai Ram (Meri Pooja Mere Ram)",
    subtitle: "Monumental Devotional Anthem & Achyutam Keshavam",
    tag: "DEVOTIONAL CLIMAX",
    artist: "A.R. Rahman, Arijit Singh, Shreya Ghoshal, Kumar Vishwas",
    duration: "05:20",
    durationSec: 320,
    src: "audio/06_jai_jai_ram_meri_pooja.m4a",
    banner: "assets/images/tracks/track_06.jpg",
    desc: "The monumental heart-touching devotional anthem with Achyutam Keshavam shlokas."
  },
  {
    id: 7,
    num: "07",
    title: "Shree Hanuman Chalisa",
    subtitle: "Sacred Hymn of Celestial Power & Protection",
    tag: "SACRED CHANTS",
    artist: "A.R. Rahman &times; Shankar Mahadevan &times; Sukhwinder Singh",
    duration: "06:58",
    durationSec: 418,
    src: "audio/07_hanuman_chalisa_divine.m4a",
    banner: "assets/images/tracks/track_07.jpg",
    desc: "Divine Sanskrit and Awadhi recitations of Sri Hanuman Chalisa invoking cosmic strength, devotion, and protection."
  },
  {
    id: 8,
    num: "08",
    title: "Main Ram - Dasharath Suta",
    subtitle: "The Divine Vow of Lord Rama & Cosmic Symphony",
    tag: "DIVINE ANTHEM",
    artist: "JAM8 • Sachet Tandon • Kumar Vishwas",
    duration: "03:41",
    durationSec: 221,
    src: "audio/08_main_ram_dasharath_suta.m4a",
    banner: "assets/images/tracks/track_08.jpg",
    desc: "Soul-stirring divine anthem of Maryada Purushottam Lord Rama upholding supreme Dharma and eternal vows."
  },
  {
    id: 9,
    num: "01",
    album: "hanuman-divine",
    title: "Balwan Hanuman",
    subtitle: "Sacred Bhajans & Devotional Chants",
    tag: "DEVOTIONAL BHAJAN",
    artist: "Jai Jai Bhajans • Devotional Folk",
    duration: "02:40",
    durationSec: 160,
    src: "audio/09_balwan_hanuman.m4a",
    banner: "assets/images/tracks/track_09.jpg",
    desc: "Soul-stirring divine chants of Balwan Hanuman praising the supreme strength and humility of Bajrangbali."
  },
  {
    id: 10,
    num: "02",
    album: "hanuman-divine",
    title: "Shendur Laal Chadhayo (Aarti)",
    subtitle: "Auspicious Ganesha Aarti & Divine Rhythms",
    tag: "GANPATI AARTI",
    artist: "Ravindra Sathe • Jatin-Lalit • Sameer",
    duration: "03:12",
    durationSec: 192,
    src: "audio/10_shendur_laal_chadhayo.m4a",
    banner: "assets/images/tracks/track_10.jpg",
    desc: "The sacred Ganpati Aarti with traditional dhol-tasha rhythms invoking prosperity and removing all obstacles."
  },
  {
    id: 11,
    num: "03",
    album: "hanuman-divine",
    title: "Mahabharat Story Rap",
    subtitle: "High-Octane Narrative Rap of the Great Epic",
    tag: "EPIC WAR RAP",
    artist: "Abby Viral",
    duration: "03:58",
    durationSec: 238,
    src: "audio/11_mahabharat_story_rap.m4a",
    banner: "assets/images/tracks/track_11.jpg",
    desc: "Powerful storytelling rap narrating the Kurukshetra war, Dharma, and the eternal teachings of the Bhagavad Gita."
  },
  {
    id: 12,
    num: "04",
    album: "hanuman-divine",
    title: "Shoorveer 3 - Chhatrapati Shivaji Maharaj",
    subtitle: "Grand Historic Anthem of Valor & Swarajya",
    tag: "WAR ANTHEM",
    artist: "Rapperiya Baalam • Shambho • Meetu Solanki",
    duration: "03:29",
    durationSec: 209,
    src: "audio/12_shoorveer_3_shivaji_maharaj.m4a",
    banner: "assets/images/tracks/track_12.jpg",
    desc: "Electrifying patriotic tribute commemorating the valor, vision, and immortal glory of Chhatrapati Shivaji Maharaj."
  },
  {
    id: 13,
    num: "05",
    album: "hanuman-divine",
    title: "Gajanana (Shree Ganesha)",
    subtitle: "Majestic Divine Invocation of Vighnaharta",
    tag: "DEVOTIONAL ANTHEM",
    artist: "Sukhwinder Singh • Traditional Choral",
    duration: "03:34",
    durationSec: 214,
    src: "audio/13_gajanana_shree_ganesha.m4a",
    banner: "assets/images/tracks/track_13.jpg",
    desc: "Thunderous, heart-racing celebratory ode to Lord Ganesha with high brass, traditional shankh, and folk drums."
  },
  {
    id: 14,
    num: "06",
    album: "hanuman-divine",
    title: "Bolo Har Har Har (Shivaay)",
    subtitle: "Monumental Tandav Anthem of Mahadev",
    tag: "SHIVA TANDAV",
    artist: "Mithoon • Mohit Chauhan • Badshah • Sukhwinder",
    duration: "03:29",
    durationSec: 209,
    src: "audio/14_bolo_har_har_har_shivaay.m4a",
    banner: "assets/images/tracks/track_14.jpg",
    desc: "A roaring, cosmic fusion of ancient Sanskrit Rudrastakam with modern bass honoring Lord Shiva the Supreme Destroyer."
  },
  {
    id: 15,
    num: "07",
    album: "hanuman-divine",
    title: "Babam Bam",
    subtitle: "Sacred Shiv Tandav Rap & High Energy Chants",
    tag: "SHIVA HIP-HOP",
    artist: "Paradox • Aditya Pushkarna",
    duration: "02:17",
    durationSec: 137,
    src: "audio/15_babam_bam.m4a",
    banner: "assets/images/tracks/track_15.jpg",
    desc: "Explosive devotional hip-hop tribute praising Mahadev's infinite glory with thunderous beats and raw energy."
  },
  {
    id: 16,
    num: "08",
    album: "hanuman-divine",
    title: "Bhagwadhari",
    subtitle: "Valor of Sanatana Dharma & Saffron Anthem",
    tag: "DHARMA ANTHEM",
    artist: "Bucks Boy • Sudarshan Jagdish",
    duration: "03:18",
    durationSec: 198,
    src: "audio/16_bhagwadhari.m4a",
    banner: "assets/images/tracks/track_16.jpg",
    desc: "Fierce anthem celebrating the eternal spirit of Sanatan Dharma, strength, and unwavering devotion."
  },
  {
    id: 17,
    num: "09",
    album: "hanuman-divine",
    title: "Kalki",
    subtitle: "Prophecy of the Tenth Avatar & End of Kaliyuga",
    tag: "AVATAR THEME",
    artist: "Lucke • Dean Music",
    duration: "03:49",
    durationSec: 229,
    src: "audio/17_kalki.m4a",
    banner: "assets/images/tracks/track_17.jpg",
    desc: "Hypnotic cinematic score capturing the prophesied awakening of Lord Kalki to restore righteousness."
  },
  {
    id: 18,
    num: "10",
    album: "hanuman-divine",
    title: "Aathma Raama",
    subtitle: "Classical Carnatic Meets Underground Hip-Hop",
    tag: "CARNATIC RAP",
    artist: "Brodha V • Vighnesh S",
    duration: "03:54",
    durationSec: 235,
    src: "audio/18_aathma_raama.m4a",
    banner: "assets/images/tracks/track_18.jpg",
    desc: "Legendary blend of sacred Carnatic classical vocals with hard-hitting conscious lyricism and flow."
  },
  {
    id: 19,
    num: "11",
    album: "hanuman-divine",
    title: "Shoorveer - Maharana Pratap",
    subtitle: "Legendary Tribute to the Immortal Rajput Warrior",
    tag: "HISTORIC ANTHEM",
    artist: "Rapperiya Baalam • Rajneesh Jaipuri",
    duration: "03:58",
    durationSec: 238,
    src: "audio/19_shoorveer.m4a",
    banner: "assets/images/tracks/track_19.jpg",
    desc: "Stirring historic war ballad honoring the unyielding pride and freedom of Maharana Pratap."
  },
  {
    id: 20,
    num: "12",
    album: "hanuman-divine",
    title: "Aigiri Nandini",
    subtitle: "Mahishasura Mardini Stotram Fusion",
    tag: "SHAKTI ANTHEM",
    artist: "Brodha V",
    duration: "04:00",
    durationSec: 240,
    src: "audio/20_aigiri_nandini.m4a",
    banner: "assets/images/tracks/track_20.jpg",
    desc: "Adrenaline-fueled rendition of Adi Shankaracharya's sacred verses invoking Goddess Durga's cosmic power."
  },
  {
    id: 21,
    num: "13",
    album: "hanuman-divine",
    title: "Danveer Karna Mahabharat",
    subtitle: "Tragic Glory & Supreme Valor of Angaraj Karna",
    tag: "EPIC WAR RAP",
    artist: "Abby Viral",
    duration: "04:51",
    durationSec: 291,
    src: "audio/21_danveer_karna.m4a",
    banner: "assets/images/tracks/track_21.jpg",
    desc: "A stirring, raw lyrical tribute to the legendary archer and tragic hero Angaraj Karna, recounting his valor and supreme sacrifice."
  },
  {
    id: 22,
    num: "14",
    album: "hanuman-divine",
    title: "Rudra Shiva Stuti",
    subtitle: "Cosmic Vedic Invocations & Supreme Tandav Chants",
    tag: "SHIVA STUTI",
    artist: "Anubhav Mishra • Abhishek Prajapati • Siddharth Dwivedi",
    duration: "08:29",
    durationSec: 509,
    src: "audio/22_rudra_shiva_stuti.m4a",
    banner: "assets/images/tracks/track_22.jpg",
    desc: "Monumental 8-minute cosmic Vedic chant honoring Lord Shiva's fierce Rudra avatar with thundering dhol, bells, and sacred mantras."
  },
  {
    id: 23,
    num: "15",
    album: "hanuman-divine",
    title: "Jai Shri Ram",
    subtitle: "High-Energy Sanatan Rap & Ram Navami Anthem",
    tag: "RAM NAVAMI RAP",
    artist: "Bucks Boy • TMT Productions",
    duration: "03:40",
    durationSec: 221,
    src: "audio/23_jai_shri_ram_bucks_boy.m4a",
    banner: "assets/images/tracks/track_23.jpg",
    desc: "Hard-hitting energetic devotional hip-hop honoring Lord Rama with modern beats and thunderous flow."
  },
  {
    id: 24,
    num: "16",
    album: "hanuman-divine",
    title: "Breathless Hanuman Chalisa",
    subtitle: "Unstoppable One-Breath Celestial Recitation",
    tag: "SACRED CHANTS",
    artist: "Shankar Mahadevan",
    duration: "01:27",
    durationSec: 88,
    src: "audio/24_breathless_hanuman_chalisa.m4a",
    banner: "assets/images/tracks/track_24.jpg",
    desc: "A legendary, high-tempo breathless rendition of Sri Hanuman Chalisa recited with unmatched lung power and precision."
  },
  {
    id: 25,
    num: "17",
    album: "hanuman-divine",
    title: "Aarambh Hai Prachand",
    subtitle: "Immortal Battle Cry & Philosophy of Kurukshetra",
    tag: "WAR ANTHEM",
    artist: "Piyush Mishra • Gulaal",
    duration: "04:55",
    durationSec: 296,
    src: "audio/25_aarambh_hai_prachand.m4a",
    banner: "assets/images/tracks/track_25.jpg",
    desc: "Iconic historic battle anthem invoking valor, destiny, and the uncompromising spirit of ancient warriors."
  },
  {
    id: 26,
    num: "18",
    album: "hanuman-divine",
    title: "BamBholle",
    subtitle: "Thunderous Shiv Tandav Energy & Dhol Beats",
    tag: "SHIVA TANDAV",
    artist: "Viruss • Ullumanati • Akshay Kumar",
    duration: "03:45",
    durationSec: 226,
    src: "audio/26_bambholle_laxmii.m4a",
    banner: "assets/images/tracks/track_26.jpg",
    desc: "Electrifying explosive dance anthem celebrating Mahadev with infectious rhythm and roaring chants."
  },
  {
    id: 27,
    num: "19",
    album: "hanuman-divine",
    title: "Jai Bhavani Jai Shivaji",
    subtitle: "Maratha Swarajya War Cry & Heroic Ballad",
    tag: "SWARAJYA ANTHEM",
    artist: "Memento Mori",
    duration: "03:30",
    durationSec: 210,
    src: "audio/27_jai_bhavani_jai_shivaji.m4a",
    banner: "assets/images/tracks/track_27.jpg",
    desc: "Stirring patriotic anthem dedicated to the heroic ideals and indomitable courage of Chhatrapati Shivaji Maharaj."
  },
  {
    id: 28,
    num: "20",
    album: "hanuman-divine",
    title: "Kaalbhairav Ashtakam",
    subtitle: "Fierce Sanskrit Stotram to the Lord of Time",
    tag: "DEVOTIONAL CHANTS",
    artist: "Agam Aggarwal",
    duration: "04:34",
    durationSec: 275,
    src: "audio/28_kaalbhairav_ashtakam_agam.m4a",
    banner: "assets/images/tracks/track_28.jpg",
    desc: "Sacred Adi Shankaracharya composition glorifying Lord Kaal Bhairav, warding off fear, illusions, and negative energies."
  },
  {
    id: 29,
    num: "21",
    album: "hanuman-divine",
    title: "Kalyug vs Bhagwaan",
    subtitle: "Philosophical Rap Dialogue on Morality & Faith",
    tag: "CONSCIOUS RAP",
    artist: "Abby Viral • Mr. $even",
    duration: "05:16",
    durationSec: 316,
    src: "audio/29_kalyug_vs_bhagwaan.m4a",
    banner: "assets/images/tracks/track_29.jpg",
    desc: "Thought-provoking spiritual hip-hop track debating human folly in the Kali Yuga versus divine cosmic justice."
  },
  {
    id: 30,
    num: "22",
    album: "hanuman-divine",
    title: "Maay Bhavani",
    subtitle: "Auspicious Goddess Bhavani Invocation from Tanhaji",
    tag: "DEVI AARTI",
    artist: "Sukhwinder Singh • Shreya Ghoshal • Ajay-Atul",
    duration: "04:18",
    durationSec: 259,
    src: "audio/30_maay_bhavani_tanhaji.m4a",
    banner: "assets/images/tracks/track_30.jpg",
    desc: "Grand celebratory folk composition invoking Mata Bhavani with rich dhol-tashe and soaring classical vocals."
  },
  {
    id: 31,
    num: "23",
    album: "hanuman-divine",
    title: "Mahishasura Mardini (Droplex Remix)",
    subtitle: "Global Psytrance & Ancient Vedic Chants",
    tag: "PSYTRANCE FUSION",
    artist: "Shanti People • Droplex",
    duration: "06:38",
    durationSec: 399,
    src: "audio/31_mahishasura_mardini_droplex.m4a",
    banner: "assets/images/tracks/track_31.jpg",
    desc: "Hypnotic electronic fusion blending the sacred Sanskrit hymn of Mahishasura Mardini with heavy minimal psytrance."
  },
  {
    id: 32,
    num: "24",
    album: "hanuman-divine",
    title: "Shiv Tandav Stotram (16D Audio)",
    subtitle: "Immersive 360° Spatial Sound & Mahadev Chants",
    tag: "16D SPATIAL AUDIO",
    artist: "Musirhythm • Sacred Mantras",
    duration: "09:13",
    durationSec: 553,
    src: "audio/32_shiv_tandav_stotram_16d.m4a",
    banner: "assets/images/tracks/track_32.jpg",
    desc: "Transcendental 360-degree immersive audio journey through the sacred verses of Ravana’s Shiv Tandav Stotram."
  },
  {
    id: 33,
    num: "01",
    album: "moosetape",
    title: "295",
    subtitle: "The Historic Global Anthem of Freedom & Truth",
    tag: "PUNJABI DRILL",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "04:30",
    durationSec: 270,
    src: "audio/33_295.m4a",
    banner: "assets/images/tracks/track_33.jpg",
    desc: "The monumental global Punjabi hip-hop anthem written and performed by Sidhu Moose Wala addressing reality, society, and resilience."
  },
  {
    id: 34,
    num: "02",
    album: "moosetape",
    title: "Bitch I'm Back",
    subtitle: "The Roaring Album Opening Declaration",
    tag: "HIP-HOP ANTHEM",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:50",
    durationSec: 231,
    src: "audio/34_bitch_im_back.m4a",
    banner: "assets/images/tracks/track_34.jpg",
    desc: "Sidhu Moose Wala returns with signature swag, unyielding cadence, and thunderous 808 bass."
  },
  {
    id: 35,
    num: "03",
    album: "moosetape",
    title: "Burberry",
    subtitle: "High-Fashion Trap & Hard Lyrical Flow",
    tag: "DESI TRAP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:23",
    durationSec: 204,
    src: "audio/35_burberry.m4a",
    banner: "assets/images/tracks/track_35.jpg",
    desc: "Sleek luxury trap anthem blending high-fashion references with raw street authority and punchy rhythm."
  },
  {
    id: 36,
    num: "04",
    album: "moosetape",
    title: "Racks and Rounds",
    subtitle: "Underground Drill Power Collab",
    tag: "HARDCORE DRILL",
    artist: "Sidhu Moose Wala • Sikander Kahlon",
    duration: "03:49",
    durationSec: 230,
    src: "audio/36_racks_and_rounds.m4a",
    banner: "assets/images/tracks/track_36.jpg",
    desc: "Aggressive UK drill collaboration pairing Sidhu Moose Wala with Sikander Kahlon in peak form."
  },
  {
    id: 37,
    num: "05",
    album: "moosetape",
    title: "US",
    subtitle: "Sensational Cross-Cultural Hip-Hop Fusion",
    tag: "GLOBAL FUSION",
    artist: "Sidhu Moose Wala • Raja Kumari",
    duration: "04:15",
    durationSec: 255,
    src: "audio/37_us_raja_kumari.m4a",
    banner: "assets/images/tracks/track_37.jpg",
    desc: "Electrifying collaboration between Sidhu Moose Wala and Grammy-nominated Indian-American rapper Raja Kumari."
  },
  {
    id: 38,
    num: "06",
    album: "moosetape",
    title: "Moosedrilla",
    subtitle: "Punjab Meets Mumbai Gullies Drill Blockbuster",
    tag: "STREET DRILL",
    artist: "Sidhu Moose Wala • DIVINE",
    duration: "03:52",
    durationSec: 232,
    src: "audio/38_moosedrilla_divine.m4a",
    banner: "assets/images/tracks/track_38.jpg",
    desc: "Historic union of North and West Indian rap giants Sidhu Moose Wala and DIVINE over chilling drill production."
  },
  {
    id: 39,
    num: "07",
    album: "moosetape",
    title: "Brown Shortie",
    subtitle: "Celebratory Rhythmic Anthem featuring Sonam Bajwa",
    tag: "UPBEAT TRAP",
    artist: "Sidhu Moose Wala • Sonam Bajwa",
    duration: "03:52",
    durationSec: 232,
    src: "audio/39_brown_shortie.m4a",
    banner: "assets/images/tracks/track_39.jpg",
    desc: "Bouncy, hook-laden Punjabi party anthem featuring popular Punjabi superstar Sonam Bajwa."
  },
  {
    id: 40,
    num: "08",
    album: "moosetape",
    title: "These Days",
    subtitle: "The Pioneer & The King of Desi Hip-Hop",
    tag: "LEGENDARY COLLAB",
    artist: "Sidhu Moose Wala • Bohemia",
    duration: "03:29",
    durationSec: 209,
    src: "audio/40_these_days_bohemia.m4a",
    banner: "assets/images/tracks/track_40.jpg",
    desc: "Monolithic collaboration between Punjabi rap originator Bohemia and generational icon Sidhu Moose Wala."
  },
  {
    id: 41,
    num: "09",
    album: "moosetape",
    title: "Sidhu Son",
    subtitle: "Honoring Roots, Family Honor & Legacy",
    tag: "AUTOBIOGRAPHICAL",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:37",
    durationSec: 217,
    src: "audio/41_sidhu_son.m4a",
    banner: "assets/images/tracks/track_41.jpg",
    desc: "Deeply personal homage to family heritage, fatherhood, and unwavering self-respect from village Moosa to the world."
  },
  {
    id: 42,
    num: "10",
    album: "moosetape",
    title: "Aroma",
    subtitle: "Soulful Acoustic Melodies & Poetic Musings",
    tag: "MELODIC TRAP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "04:16",
    durationSec: 257,
    src: "audio/42_aroma.m4a",
    banner: "assets/images/tracks/track_42.jpg",
    desc: "A poignant acoustic-infused reflection showcasing Sidhu’s versatile vocal range, delicate hooks, and lyrical depth."
  },
  {
    id: 43,
    num: "11",
    album: "moosetape",
    title: "GOAT",
    subtitle: "Greatest Of All Time Folk Drill Anthem",
    tag: "FOLK DRILL",
    artist: "Sidhu Moose Wala • Wazir Patar",
    duration: "03:34",
    durationSec: 215,
    src: "audio/43_goat_wazir_patar.m4a",
    banner: "assets/images/tracks/track_43.jpg",
    desc: "Wazir Patar’s traditional Majha folk cadence paired with Sidhu Moose Wala’s thunderous vocal proclamation of greatness."
  },
  {
    id: 44,
    num: "12",
    album: "moosetape",
    title: "Celebrity Killer",
    subtitle: "UK Drill Meets North India Superhit",
    tag: "INTERNATIONAL DRILL",
    artist: "Sidhu Moose Wala • Tion Wayne",
    duration: "03:23",
    durationSec: 203,
    src: "audio/44_celebrity_killer_tion_wayne.m4a",
    banner: "assets/images/tracks/track_44.jpg",
    desc: "Global international drill crossover featuring British rap star Tion Wayne alongside Sidhu Moose Wala."
  },
  {
    id: 45,
    num: "13",
    album: "moosetape",
    title: "Invincible",
    subtitle: "Global Dancehall & Punjabi Trap Masterpiece",
    tag: "GLOBAL ANTHEM",
    artist: "Sidhu Moose Wala • Stefflon Don • Steel Banglez",
    duration: "04:12",
    durationSec: 252,
    src: "audio/45_invincible_stefflon_don.m4a",
    banner: "assets/images/tracks/track_45.jpg",
    desc: "British superstar Stefflon Don joins Sidhu Moose Wala with Steel Banglez producing an unbeatable global crossover."
  },
  {
    id: 46,
    num: "14",
    album: "moosetape",
    title: "B & W",
    subtitle: "Black and White Classic Storytelling",
    tag: "CLASSIC HIP-HOP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "04:05",
    durationSec: 246,
    src: "audio/46_b_and_w.m4a",
    banner: "assets/images/tracks/track_46.jpg",
    desc: "Contemplative narrative track exploring the dualities of fame, betrayal, and unyielding principles in a monochrome world."
  },
  {
    id: 47,
    num: "15",
    album: "moosetape",
    title: "Malwa Block",
    subtitle: "The Pride and Sound of the Malwa Heartland",
    tag: "FOLK DRILL",
    artist: "Sidhu Moose Wala • Wazir Patar",
    duration: "03:59",
    durationSec: 239,
    src: "audio/47_malwa_block.m4a",
    banner: "assets/images/tracks/track_47.jpg",
    desc: "Authentic Punjabi folk poetry intertwined with dark, driving bass honoring the rural belt of Malwa."
  },
  {
    id: 48,
    num: "16",
    album: "moosetape",
    title: "G-Shit",
    subtitle: "Raw Street Narrative & Unfiltered Lyricism",
    tag: "STREET RAP",
    artist: "Sidhu Moose Wala • Blockboi Twitch",
    duration: "03:53",
    durationSec: 234,
    src: "audio/48_g_shit.m4a",
    banner: "assets/images/tracks/track_48.jpg",
    desc: "International collaboration with Blockboi Twitch diving deep into authentic street experiences and survival."
  },
  {
    id: 49,
    num: "17",
    album: "moosetape",
    title: "Built Different",
    subtitle: "Unapologetic Defiance & Supreme Confidence",
    tag: "POWER TRAP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "04:07",
    durationSec: 248,
    src: "audio/49_built_different.m4a",
    banner: "assets/images/tracks/track_49.jpg",
    desc: "Thunderous flex anthem showcasing why Sidhu Moose Wala remains singular, unique, and built unlike anyone else."
  },
  {
    id: 50,
    num: "18",
    album: "moosetape",
    title: "Calaboose",
    subtitle: "Western Outlaw Vibes & Raw Punjabi Lyricism",
    tag: "WESTERN TRAP",
    artist: "Sidhu Moose Wala • Snappy",
    duration: "04:03",
    durationSec: 243,
    src: "audio/50_calaboose.m4a",
    banner: "assets/images/tracks/track_50.jpg",
    desc: "Wild West inspired outlaw narrative featuring dark acoustic guitar strums and Sidhu’s evocative imagery."
  },
  {
    id: 51,
    num: "19",
    album: "moosetape",
    title: "Me and My Girlfriend",
    subtitle: "Metaphoric Ode to the 9mm Companion",
    tag: "METAPHORIC TRAP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:23",
    durationSec: 204,
    src: "audio/51_me_and_my_girlfriend.m4a",
    banner: "assets/images/tracks/track_51.jpg",
    desc: "Cleverly written Tupac-inspired tribute that treats Sidhu’s trusted weapon as his closest, most loyal companion."
  },
  {
    id: 52,
    num: "20",
    album: "moosetape",
    title: "Signed to God",
    subtitle: "Divine Faith, Spiritual Shelter & Humility",
    tag: "SPIRITUAL DRILL",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "02:27",
    durationSec: 148,
    src: "audio/52_signed_to_god.m4a",
    banner: "assets/images/tracks/track_52.jpg",
    desc: "Sidhu declares that he answers to no mortal masters or corporate labels—his contract is only with the Almighty God."
  },
  {
    id: 53,
    num: "21",
    album: "moosetape",
    title: "IDGAF",
    subtitle: "Defiant Anthem with British Rapper Morrisson",
    tag: "UK DRILL",
    artist: "Sidhu Moose Wala • Morrisson • Steel Banglez",
    duration: "03:32",
    durationSec: 212,
    src: "audio/53_idgaf_morrisson.m4a",
    banner: "assets/images/tracks/track_53.jpg",
    desc: "Hard-edged UK drill banger featuring legendary UK artist Morrisson, giving zero care to naysayers and critics."
  },
  {
    id: 54,
    num: "22",
    album: "moosetape",
    title: "Power",
    subtitle: "Political Realism & Commanding Influence",
    tag: "HEAVY BASS TRAP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:48",
    durationSec: 228,
    src: "audio/54_power.m4a",
    banner: "assets/images/tracks/track_54.jpg",
    desc: "Dark, heavy-hitting exploration of institutional power, street influence, and moral fortitude."
  },
  {
    id: 55,
    num: "23",
    album: "moosetape",
    title: "Regret",
    subtitle: "Emotional Reflection & The Weight of Stardom",
    tag: "SOULFUL HIP-HOP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "05:11",
    durationSec: 312,
    src: "audio/55_regret.m4a",
    banner: "assets/images/tracks/track_55.jpg",
    desc: "One of the most emotional songs on Moosetape, reflecting on lost friendships, trust, and the painful costs of fame."
  },
  {
    id: 56,
    num: "24",
    album: "moosetape",
    title: "Chosen",
    subtitle: "Soulful Melody & Destiny with Sunny Malton",
    tag: "MELODIC DRILL",
    artist: "Sidhu Moose Wala • Sunny Malton",
    duration: "04:24",
    durationSec: 264,
    src: "audio/56_chosen_sunny_malton.m4a",
    banner: "assets/images/tracks/track_56.jpg",
    desc: "Nostalgic collaboration reuniting Sidhu Moose Wala with longtime partner Sunny Malton singing about their chosen fate."
  },
  {
    id: 57,
    num: "25",
    album: "moosetape",
    title: "East Side Flow",
    subtitle: "Classic Byg Byrd Sound & Flow Masterclass",
    tag: "CLASSIC BOOM BAP",
    artist: "Sidhu Moose Wala • Byg Byrd",
    duration: "03:44",
    durationSec: 224,
    src: "audio/57_east_side_flow.m4a",
    banner: "assets/images/tracks/track_57.jpg",
    desc: "The iconic, effortless flow over Byg Byrd production that solidified Sidhu’s legacy in Canadian and global hip-hop."
  },
  {
    id: 58,
    num: "26",
    album: "moosetape",
    title: "Just Listen",
    subtitle: "The Historic Breakthrough Anthem",
    tag: "TIMELESS CLASSIC",
    artist: "Sidhu Moose Wala • Sunny Malton • Byg Byrd",
    duration: "04:43",
    durationSec: 284,
    src: "audio/58_just_listen.m4a",
    banner: "assets/images/tracks/track_58.jpg",
    desc: "The revolutionary track that changed the Punjabi music industry forever, telling listeners to just listen to true artistry."
  },
  {
    id: 59,
    num: "27",
    album: "moosetape",
    title: "Scapegoat",
    subtitle: "Unfiltered Truth on Politics & Betrayal",
    tag: "CONSCIOUS DRILL",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:57",
    durationSec: 237,
    src: "audio/59_scapegoat.m4a",
    banner: "assets/images/tracks/track_59.jpg",
    desc: "Raw, hard-hitting truth addressing the political arena, double standards, and being unfairly targeted."
  },
  {
    id: 60,
    num: "28",
    album: "moosetape",
    title: "Who's Bad",
    subtitle: "Michael Jackson Inspired Energy & Swag",
    tag: "BOUNCE TRAP",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "02:42",
    durationSec: 163,
    src: "audio/60_whos_bad.m4a",
    banner: "assets/images/tracks/track_60.jpg",
    desc: "High-energy celebration of bad-boy swagger, drawing inspiration from legendary pop and hip-hop influences."
  },
  {
    id: 61,
    num: "29",
    album: "moosetape",
    title: "Devil (Skit)",
    subtitle: "Cinematic Spoken Monologue on Morality",
    tag: "CINEMATIC SKIT",
    artist: "Sidhu Moose Wala",
    duration: "01:18",
    durationSec: 79,
    src: "audio/61_devil_skit.m4a",
    banner: "assets/images/tracks/track_61.jpg",
    desc: "Dark, atmospheric monologue confronting the inner devils and societal wolves surrounding rising stars."
  },
  {
    id: 62,
    num: "30",
    album: "moosetape",
    title: "Ultimatum (Intro)",
    subtitle: "The Official Grand Prologue to Moosetape",
    tag: "ALBUM INTRO",
    artist: "Sidhu Moose Wala",
    duration: "01:30",
    durationSec: 90,
    src: "audio/62_ultimatum_intro.m4a",
    banner: "assets/images/tracks/track_62.jpg",
    desc: "The spine-chilling official spoken prologue setting the stage for the groundbreaking Moosetape era."
  },
  {
    id: 63,
    num: "31",
    album: "moosetape",
    title: "ALL OUT (Moosetape)",
    subtitle: "Grand Extended Instrumental Mashup & Finale",
    tag: "ORCHESTRAL DRILL",
    artist: "Mahi Music • Sidhu Moose Wala",
    duration: "02:16",
    durationSec: 136,
    src: "audio/63_all_out_moosetape.m4a",
    banner: "assets/images/tracks/track_63.jpg",
    desc: "Heavy-hitting celebratory compilation and finale tribute celebrating the global triumph of Moosetape."
  },
  {
    id: 64,
    num: "01",
    album: "sidhu-classics",
    title: "So High",
    subtitle: "Breakthrough Punjabi Drill & Global Cult Anthem",
    tag: "GLOBAL SMASH",
    artist: "Sidhu Moose Wala \u2022 Byg Byrd",
    duration: "03:33",
    durationSec: 213,
    src: "audio2/64_so_high.m4a",
    banner: "assets/images/tracks/track_64.jpg",
    desc: "The explosive global chart-topping phenomenon that catapulted Sidhu Moose Wala into global superstardom with Byg Byrd's iconic drill beat."
  },
  {
    id: 65,
    num: "02",
    album: "sidhu-classics",
    title: "Legend",
    subtitle: "Historic Statement of Unmatched Dominance",
    tag: "ICONIC ANTHEM",
    artist: "Sidhu Moose Wala",
    duration: "04:38",
    durationSec: 278,
    src: "audio2/65_legend.m4a",
    banner: "assets/images/tracks/track_65.jpg",
    desc: "An uncompromising roar of raw power and grit, defining the very essence of Sidhu Moose Wala's legendary musical empire."
  },
  {
    id: 66,
    num: "03",
    album: "sidhu-classics",
    title: "The Last Ride",
    subtitle: "Tupac Tribute & Prophetic Hip-Hop Masterpiece",
    tag: "HISTORIC CLASSIC",
    artist: "Sidhu Moose Wala \u2022 Wazir Patar",
    duration: "04:22",
    durationSec: 262,
    src: "audio2/66_the_last_ride.m4a",
    banner: "assets/images/tracks/track_66.jpg",
    desc: "An unforgettable, haunting, and soulful hip-hop tribute paying homage to Tupac Shakur with profound lyricism and Wazir Patar's timeless production."
  },
  {
    id: 67,
    num: "04",
    album: "sidhu-classics",
    title: "Levels",
    subtitle: "Peak Punjabi Trap & Swagger Anthem",
    tag: "CHART TOPPER",
    artist: "Sidhu Moose Wala \u2022 Sunny Malton \u2022 The Kidd",
    duration: "03:48",
    durationSec: 228,
    src: "audio2/67_levels.m4a",
    banner: "assets/images/tracks/track_67.jpg",
    desc: "A relentless high-energy trap anthem asserting undisputed lyrical superiority and supreme authority in the music industry."
  },
  {
    id: 68,
    num: "05",
    album: "sidhu-classics",
    title: "Bambiha Bole",
    subtitle: "Colossal Desi Folk Battle & Folk Anthem",
    tag: "FOLK EXPLOSION",
    artist: "Amrit Maan \u2022 Sidhu Moose Wala",
    duration: "05:01",
    durationSec: 301,
    src: "audio2/68_bambiha_bole.m4a",
    banner: "assets/images/tracks/track_68.jpg",
    desc: "The thunderous blockbuster folk collaboration between Amrit Maan and Sidhu Moose Wala with monumental Punjabi energy."
  },
  {
    id: 69,
    num: "06",
    album: "sidhu-classics",
    title: "Issa Jatt",
    subtitle: "Definitive Desi West Coast Anthem",
    tag: "CULT ANTHEM",
    artist: "Sidhu Moose Wala \u2022 Sunny Malton \u2022 Byg Byrd",
    duration: "03:52",
    durationSec: 232,
    src: "audio2/69_issa_jatt.m4a",
    banner: "assets/images/tracks/track_69.jpg",
    desc: "The timeless cult classic that solidified the raw underground West Coast fusion sound of Sidhu Moose Wala and Sunny Malton."
  },
  {
    id: 70,
    num: "07",
    album: "sidhu-classics",
    title: "Selfmade",
    subtitle: "Inspirational Biography & Struggle Narrative",
    tag: "AUTOBIOGRAPHICAL",
    artist: "Sidhu Moose Wala \u2022 Byg Byrd",
    duration: "02:59",
    durationSec: 179,
    src: "audio2/70_selfmade.m4a",
    banner: "assets/images/tracks/track_70.jpg",
    desc: "Sidhu's deeply personal and motivational story recounting his journey from rural Punjab humble beginnings to worldwide royalty."
  },
  {
    id: 71,
    num: "08",
    album: "sidhu-classics",
    title: "Never Fold",
    subtitle: "Resilient Drill Manifesto & No-Surrender Anthem",
    tag: "STREET DRILL",
    artist: "Sidhu Moose Wala \u2022 Sunny Malton",
    duration: "03:00",
    durationSec: 180,
    src: "audio2/71_never_fold.m4a",
    banner: "assets/images/tracks/track_71.jpg",
    desc: "An iron-willed street battle cry about unwavering resilience, loyalty, and standing tall against all odds."
  },
  {
    id: 72,
    num: "09",
    album: "sidhu-classics",
    title: "B-Town",
    subtitle: "Brampton Brotherhood & Heavy Trap Anthems",
    tag: "BRAMPTON DRILL",
    artist: "Sidhu Moose Wala \u2022 Sunny Malton \u2022 Byg Byrd",
    duration: "03:02",
    durationSec: 182,
    src: "audio2/72_b_town.m4a",
    banner: "assets/images/tracks/track_72.jpg",
    desc: "Dedicated to Brampton, Ontario - celebrating brotherly camaraderie and immigrant grit with crushing basslines."
  },
  {
    id: 73,
    num: "10",
    album: "sidhu-classics",
    title: "G. Wagon",
    subtitle: "High-Octane Desi Duet & Luxury Beats",
    tag: "DESI DUET",
    artist: "Sidhu Moose Wala \u2022 Gurlej Akhtar \u2022 Deep Jandu",
    duration: "03:33",
    durationSec: 213,
    src: "audio2/73_g_wagon.m4a",
    banner: "assets/images/tracks/track_73.jpg",
    desc: "A fiery and infectious Punjabi duet featuring Gurlej Akhtar and Deep Jandu's signature bass heavy beat."
  },
  {
    id: 74,
    num: "11",
    album: "sidhu-classics",
    title: "Athra Style",
    subtitle: "Swaggering Punjabi Swagger & Cinematic Vibes",
    tag: "DESI BEATS",
    artist: "Sidhu Moose Wala \u2022 Jenny Johal",
    duration: "04:00",
    durationSec: 240,
    src: "audio2/74_athra_style.m4a",
    banner: "assets/images/tracks/track_74.jpg",
    desc: "High-attitude swagger track filled with classic rustic wordplay and explosive Punjabi tempo."
  },
  {
    id: 75,
    num: "12",
    album: "sidhu-classics",
    title: "410",
    subtitle: "Highway 410 Trap Anthem & Street Poetry",
    tag: "TRAP / DRILL",
    artist: "Sidhu Moose Wala \u2022 Sunny Malton \u2022 Offgrid",
    duration: "03:54",
    durationSec: 234,
    src: "audio2/75_410.m4a",
    banner: "assets/images/tracks/track_75.jpg",
    desc: "A tribute to Ontario's Highway 410, featuring cold drill beats, sharp storytelling, and legendary flow."
  },
  {
    id: 76,
    num: "13",
    album: "sidhu-classics",
    title: "Barota",
    subtitle: "Roots, Rural Heritage & Ancestral Pride",
    tag: "RURAL DRILL",
    artist: "Sidhu Moose Wala \u2022 The Kidd",
    duration: "04:03",
    durationSec: 243,
    src: "audio2/76_barota.m4a",
    banner: "assets/images/tracks/track_76.jpg",
    desc: "A tribute to Punjabi village heritage and the age-old banyan tree representing deep roots and grounded pride."
  },
  {
    id: 77,
    num: "14",
    album: "sidhu-classics",
    title: "Lock",
    subtitle: "Gritty Underground Trap & Defiance",
    tag: "HARD DRILL",
    artist: "Sidhu Moose Wala \u2022 The Kidd",
    duration: "02:55",
    durationSec: 175,
    src: "audio2/77_lock.m4a",
    banner: "assets/images/tracks/track_77.jpg",
    desc: "Dark, heavy-hitting bars addressing rivals and reaffirming unwavering street authority."
  },
  {
    id: 78,
    num: "15",
    album: "sidhu-classics",
    title: "Eyes On Me",
    subtitle: "Global Stardom & Spotlight Reflections",
    tag: "HIP HOP",
    artist: "Sidhu Moose Wala \u2022 The Kidd",
    duration: "02:49",
    durationSec: 169,
    src: "audio2/78_eyes_on_me.m4a",
    banner: "assets/images/tracks/track_78.jpg",
    desc: "Reflecting on immense fame, the intense gaze of the world, and navigating the spotlight with pride."
  },
  {
    id: 79,
    num: "16",
    album: "sidhu-classics",
    title: "Watch Out",
    subtitle: "Hardcore Bar-for-Bar Rap Masterclass",
    tag: "HIP HOP LYRICISM",
    artist: "Sidhu Moose Wala \u2022 Sikander Kahlon",
    duration: "03:51",
    durationSec: 231,
    src: "audio2/79_watch_out.m4a",
    banner: "assets/images/tracks/track_79.jpg",
    desc: "A heavyweight collaboration with Sikander Kahlon delivering relentless lyricism and dark menacing production."
  },
  {
    id: 80,
    num: "17",
    album: "sidhu-classics",
    title: "Mustang",
    subtitle: "High-Speed Cruising & Roaring Muscle Car Vibes",
    tag: "HIGH OCTANE",
    artist: "Sidhu Moose Wala \u2022 Banka",
    duration: "03:29",
    durationSec: 209,
    src: "audio2/80_mustang.m4a",
    banner: "assets/images/tracks/track_80.jpg",
    desc: "Classic horsepower anthem evoking fast night rides and carefree freedom."
  },
  {
    id: 81,
    num: "18",
    album: "sidhu-classics",
    title: "Pittal",
    subtitle: "Short, Sharp Warning Shot & Raw Rap",
    tag: "RAW FREESTYLE",
    artist: "Sidhu Moose Wala",
    duration: "01:37",
    durationSec: 97,
    src: "audio2/81_pittal.m4a",
    banner: "assets/images/tracks/track_81.jpg",
    desc: "A high-intensity, razor-sharp freestyle track delivering raw punchlines and undeniable energy."
  },
  {
    id: 82,
    num: "19",
    album: "sidhu-classics",
    title: "Neal",
    subtitle: "Atmospheric Punjabi Melodies & Soulful Beats",
    tag: "VIBE TRACK",
    artist: "Sidhu Moose Wala \u2022 Mxrci",
    duration: "03:20",
    durationSec: 200,
    src: "audio2/82_neal.m4a",
    banner: "assets/images/tracks/track_82.jpg",
    desc: "Captivating vocal melodies interwoven with Mxrci's lush, textured soundscape."
  },
  {
    id: 83,
    num: "20",
    album: "sidhu-classics",
    title: "Ghostface Killah",
    subtitle: "Wu-Tang Inspired East Coast Energy",
    tag: "BOOM BAP DRILL",
    artist: "Sidhu Moose Wala \u2022 Mxrci",
    duration: "02:17",
    durationSec: 137,
    src: "audio2/83_ghostface_killah.m4a",
    banner: "assets/images/tracks/track_83.jpg",
    desc: "Hard-hitting East Coast hip-hop flavors combined with signature Punjabi flow and aggressive rhymes."
  },
  {
    id: 84,
    num: "21",
    album: "sidhu-classics",
    title: "Outlaw (Studio Version)",
    subtitle: "Definitive Rebellious Gangsta Anthem",
    tag: "REBEL CLASSIC",
    artist: "Sidhu Moose Wala \u2022 Byg Byrd",
    duration: "03:00",
    durationSec: 180,
    src: "audio2/84_outlaw_studio.m4a",
    banner: "assets/images/tracks/track_84.jpg",
    desc: "The iconic rebel anthem celebrated by millions worldwide - pure, uncut studio audio mastering."
  },
  {
    id: 85,
    num: "22",
    album: "sidhu-classics",
    title: "Outlaw (Cinematic Cut)",
    subtitle: "Extended Music Video Audio & Dramatic Intro",
    tag: "CINEMATIC DRILL",
    artist: "Sidhu Moose Wala \u2022 Byg Byrd",
    duration: "03:37",
    durationSec: 217,
    src: "audio2/85_outlaw_extended.m4a",
    banner: "assets/images/tracks/track_85.jpg",
    desc: "Special cinematic cut featuring the iconic dialogue prelude and extended atmospheric intro."
  },
  {
    id: 86,
    num: "23",
    album: "sidhu-classics",
    title: "Trend",
    subtitle: "Trendsetter Statement & Slick Punjabi Bounce",
    tag: "BOUNCE / DRILL",
    artist: "Sidhu Moose Wala \u2022 Snappy",
    duration: "03:41",
    durationSec: 221,
    src: "audio2/86_trend.m4a",
    banner: "assets/images/tracks/track_86.jpg",
    desc: "Snappy's infectious, bouncy groove paired with Sidhu's declaration that he creates trends rather than following them."
  },
  {
    id: 87,
    num: "24",
    album: "sidhu-classics",
    title: "0008",
    subtitle: "Fast-Flow Duet & Modern Punjabi Swagger",
    tag: "SPEED FLOW",
    artist: "Sidhu Moose Wala \u2022 Jenny Johal \u2022 The Kidd",
    duration: "02:09",
    durationSec: 129,
    src: "audio2/87_0008.m4a",
    banner: "assets/images/tracks/track_87.jpg",
    desc: "High-octane rhythmic chemistry featuring Jenny Johal and The Kidd's punchy contemporary sound."
  },
  {
    id: 88,
    num: "25",
    album: "sidhu-classics",
    title: "Take Notes",
    subtitle: "Lyrical Lecture & Precision Hip-Hop",
    tag: "LESSON IN FLOW",
    artist: "Sidhu Moose Wala \u2022 JayB Singh",
    duration: "03:36",
    durationSec: 216,
    src: "audio2/88_take_notes.m4a",
    banner: "assets/images/tracks/track_88.jpg",
    desc: "An authoritative rap masterclass instructing the game on authentic substance and genuine lyricism."
  },
  {
    id: 89,
    num: "26",
    album: "sidhu-classics",
    title: "Phantom Ferrari",
    subtitle: "Sleek Luxury Ride & Unreleased Heat",
    tag: "EXCLUSIVE DROP",
    artist: "Sidhu Moose Wala \u2022 Intense",
    duration: "04:20",
    durationSec: 260,
    src: "audio2/89_phantom_ferrari.m4a",
    banner: "assets/images/tracks/track_89.jpg",
    desc: "An exclusive high-luxury vibe celebrating sleek rides, timeless style, and unmatched confidence."
  },
  {
    id: 90,
    num: "27",
    album: "sidhu-classics",
    title: "Kaali Hoodie",
    subtitle: "Legendary Collab with The Pioneer of Desi Hip-Hop",
    tag: "DESI HIP HOP",
    artist: "Sidhu Moose Wala \u2022 Bohemia \u2022 The Kidd",
    duration: "02:47",
    durationSec: 167,
    src: "audio2/90_kaali_hoodie.m4a",
    banner: "assets/images/tracks/track_90.jpg",
    desc: "The historic, dream collaboration uniting Sidhu Moose Wala with Bohemia - the undisputed Godfather of Desi Hip-Hop."
  },
  {
    id: 91,
    num: "28",
    album: "sidhu-classics",
    title: "Kali Hoodie (Bohemia Special)",
    subtitle: "Rap Star Reloaded Solo Showcase & Extended Bars",
    tag: "RAP STAR RELOADED",
    artist: "Bohemia \u2022 The Kidd",
    duration: "03:03",
    durationSec: 183,
    src: "audio2/91_kali_hoodie_bohemia.m4a",
    banner: "assets/images/tracks/track_91.jpg",
    desc: "Bohemia's powerhouse Rap Star Reloaded rendition delivering signature deep vocal grit and pioneering delivery."
  },
  {
    id: 92,
    num: "01",
    album: "arijit-singh",
    title: "Channa Mereya",
    subtitle: "Soul-Stirring Heartbreak Anthem from Ae Dil Hai Mushkil",
    tag: "TIMELESS CLASSIC",
    artist: "Pritam \u2022 Arijit Singh",
    duration: "04:49",
    durationSec: 289,
    src: "arijit_singh_tracks/92_channa_mereya.m4a",
    banner: "assets/images/tracks/track_92.jpg",
    desc: "The defining heartbreak anthem of a generation - Arijit Singh pours his soul into Pritam's immortal composition."
  },
  {
    id: 93,
    num: "02",
    album: "arijit-singh",
    title: "Ae Dil Hai Mushkil (Title Track)",
    subtitle: "Monumental Anthem of Unrequited Passion & Love",
    tag: "ICONIC TITLE TRACK",
    artist: "Pritam \u2022 Arijit Singh",
    duration: "05:00",
    durationSec: 300,
    src: "arijit_singh_tracks/93_ae_dil_hai_mushkil.m4a",
    banner: "assets/images/tracks/track_93.jpg",
    desc: "A volcanic vocal tour-de-force encapsulating the agony, ecstasy, and beauty of one-sided love."
  },
  {
    id: 94,
    num: "03",
    album: "arijit-singh",
    title: "Enna Sona",
    subtitle: "Enchanting Punjabi Sufi Romance from OK Jaanu",
    tag: "SUFI ROMANCE",
    artist: "A.R. Rahman \u2022 Arijit Singh",
    duration: "03:40",
    durationSec: 220,
    src: "arijit_singh_tracks/94_enna_sona.m4a",
    banner: "assets/images/tracks/track_94.jpg",
    desc: "The historic collaboration between maestro A.R. Rahman and Arijit Singh delivering celestial Punjabi romance."
  },
  {
    id: 95,
    num: "04",
    album: "arijit-singh",
    title: "Hawayein",
    subtitle: "Breezy Acoustic Love Anthem from Jab Harry Met Sejal",
    tag: "BREEZY ROMANCE",
    artist: "Pritam \u2022 Arijit Singh",
    duration: "04:51",
    durationSec: 291,
    src: "arijit_singh_tracks/95_hawayein.m4a",
    banner: "assets/images/tracks/track_95.jpg",
    desc: "Gentle acoustic guitar strums and airy romantic vocals that evoke effortless love like a gentle breeze."
  },
  {
    id: 96,
    num: "05",
    album: "arijit-singh",
    title: "Kalank (Title Track)",
    subtitle: "Grand Sufi Classical Love Symphony",
    tag: "ORCHESTRAL SUFI",
    artist: "Pritam \u2022 Arijit Singh",
    duration: "05:11",
    durationSec: 311,
    src: "arijit_singh_tracks/96_kalank.m4a",
    banner: "assets/images/tracks/track_96.jpg",
    desc: "A cinematic, opulent orchestral masterpiece woven with classical ragas and soaring romantic poetry."
  },
  {
    id: 97,
    num: "06",
    album: "arijit-singh",
    title: "Hamari Adhuri Kahani",
    subtitle: "Haunting Tale of Incomplete Love & Destiny",
    tag: "HAUNTING BALLAD",
    artist: "Jeet Gannguli \u2022 Arijit Singh",
    duration: "06:45",
    durationSec: 405,
    src: "arijit_singh_tracks/97_hamari_adhuri_kahani.m4a",
    banner: "assets/images/tracks/track_97.jpg",
    desc: "Deeply emotional, melancholy melody expressing the profound beauty and ache of an unfulfilled love story."
  },
  {
    id: 98,
    num: "07",
    album: "arijit-singh",
    title: "Humdard",
    subtitle: "Deep Comfort, Healing & Solace from Ek Villain",
    tag: "HEALING MELODY",
    artist: "Mithoon \u2022 Arijit Singh",
    duration: "04:20",
    durationSec: 260,
    src: "arijit_singh_tracks/98_humdard.m4a",
    banner: "assets/images/tracks/track_98.jpg",
    desc: "Mithoon's warm, comforting ballad about finding salvation and solace in someone's unconditional presence."
  },
  {
    id: 99,
    num: "08",
    album: "arijit-singh",
    title: "Heeriye",
    subtitle: "Global Viral Romantic Chart-Topper",
    tag: "GLOBAL VIRAL",
    artist: "Jasleen Royal \u2022 Arijit Singh",
    duration: "03:19",
    durationSec: 199,
    src: "arijit_singh_tracks/99_heeriye.m4a",
    banner: "assets/images/tracks/track_99.jpg",
    desc: "The modern viral sensation uniting Jasleen Royal and Arijit Singh in a fairy-tale folk-pop dream."
  },
  {
    id: 100,
    num: "09",
    album: "arijit-singh",
    title: "O Maahi",
    subtitle: "Soulful Longing & Devotion from Dunki",
    tag: "SOULFUL DEVOTION",
    artist: "Pritam \u2022 Arijit Singh",
    duration: "03:53",
    durationSec: 233,
    src: "arijit_singh_tracks/100_o_maahi.m4a",
    banner: "assets/images/tracks/track_100.jpg",
    desc: "Pure, unadulterated dedication and longing set against sweeping desert landscapes and deep strings."
  },
  {
    id: 101,
    num: "10",
    album: "arijit-singh",
    title: "Qaafirana",
    subtitle: "Pristine Himalayan Romance from Kedarnath",
    tag: "SERENE ROMANCE",
    artist: "Amit Trivedi \u2022 Arijit Singh \u2022 Nikhita Gandhi",
    duration: "05:41",
    durationSec: 341,
    src: "arijit_singh_tracks/101_qaafirana.m4a",
    banner: "assets/images/tracks/track_101.jpg",
    desc: "Breathtaking acoustic serenity capturing the sacred charm of love amidst the snowcapped peaks of Kedarnath."
  },
  {
    id: 102,
    num: "11",
    album: "arijit-singh",
    title: "Tainu Khabar Nahi",
    subtitle: "Sweet Confessions & Gentle Beats from Munjya",
    tag: "SWEET ROMANCE",
    artist: "Sachin-Jigar \u2022 Arijit Singh",
    duration: "03:08",
    durationSec: 188,
    src: "arijit_singh_tracks/102_tainu_khabar_nahi.m4a",
    banner: "assets/images/tracks/track_102.jpg",
    desc: "A delightfully infectious, tender love confession with rhythmic contemporary production by Sachin-Jigar."
  },
  {
    id: 103,
    num: "12",
    album: "arijit-singh",
    title: "Ve Kamleya",
    subtitle: "Tearful Sufi Duet from Rocky Aur Rani",
    tag: "SUFI DUET",
    artist: "Pritam \u2022 Arijit Singh \u2022 Shreya Ghoshal",
    duration: "04:07",
    durationSec: 247,
    src: "arijit_singh_tracks/103_ve_kamleya.m4a",
    banner: "assets/images/tracks/track_103.jpg",
    desc: "An emotional powerhouse duet uniting Arijit Singh and Shreya Ghoshal in timeless Sufi grandeur."
  },
  {
    id: 104,
    num: "13",
    album: "arijit-singh",
    title: "Yeh Fitoor Mera",
    subtitle: "Dark Obsession & Epic Orchestration from Fitoor",
    tag: "EPIC PASSION",
    artist: "Amit Trivedi \u2022 Arijit Singh",
    duration: "04:43",
    durationSec: 283,
    src: "arijit_singh_tracks/104_yeh_fitoor_mera.m4a",
    banner: "assets/images/tracks/track_104.jpg",
    desc: "Amit Trivedi's gothic orchestral epic where Arijit's fiery vocals embody an all-consuming passion."
  },
  {
    id: 105,
    num: "14",
    album: "arijit-singh",
    title: "Khamoshiyan",
    subtitle: "Atmospheric Melodic Mystery & Deep Passion",
    tag: "MYSTIC ROMANCE",
    artist: "Jeet Gannguli \u2022 Arijit Singh",
    duration: "03:16",
    durationSec: 196,
    src: "arijit_singh_tracks/105_khamoshiyan.m4a",
    banner: "assets/images/tracks/track_105.jpg",
    desc: "Intoxicating acoustic mystery exploring unspoken emotions and dark romantic longing."
  },
  {
    id: 106,
    num: "15",
    album: "arijit-singh",
    title: "Phir Se",
    subtitle: "Rising Passion & Resilient Hope from Dhurandhar",
    tag: "POWER BALLAD",
    artist: "Shashwat Sachdev \u2022 Arijit Singh",
    duration: "05:54",
    durationSec: 354,
    src: "arijit_singh_tracks/106_phir_se.m4a",
    banner: "assets/images/tracks/track_106.jpg",
    desc: "A stirring cinematic ballad about rising from heartbreak and finding strength to love again."
  },
  {
    id: 107,
    num: "16",
    album: "arijit-singh",
    title: "Tu Hi Wajah",
    subtitle: "Bhoomi 2026 Celebration of Divine Devotion",
    tag: "DEVOTIONAL POP",
    artist: "Salim-Sulaiman \u2022 Shreya Ghoshal",
    duration: "04:33",
    durationSec: 273,
    src: "arijit_singh_tracks/107_tu_hi_wajah.m4a",
    banner: "assets/images/tracks/track_107.jpg",
    desc: "A vibrant celebration of universal divine gratitude and love composed by Salim-Sulaiman."
  },
  {
    id: 108,
    num: "17",
    album: "arijit-singh",
    title: "Channa Ve",
    subtitle: "Acoustic Folk Romance & Emotional Warmth",
    tag: "FOLK ACOUSTIC",
    artist: "Akhil Sachdeva \u2022 Mansheel Gujral",
    duration: "03:31",
    durationSec: 211,
    src: "arijit_singh_tracks/108_channa_ve.m4a",
    banner: "assets/images/tracks/track_108.jpg",
    desc: "A heartwarming, rustic Punjabi love melody celebrating soulmate bonding and companionship."
  },
  {
    id: 109,
    num: "18",
    album: "arijit-singh",
    title: "Dizzy",
    subtitle: "Modern Urban Punjabi Beat & Breezy Grooves",
    tag: "URBAN POP",
    artist: "Raghav Chaitanya \u2022 Simran Choudhary \u2022 Showkidd",
    duration: "02:54",
    durationSec: 174,
    src: "arijit_singh_tracks/109_dizzy.m4a",
    banner: "assets/images/tracks/track_109.jpg",
    desc: "Urban, contemporary beats infused with traditional folk flair and modern pop groove."
  },
  {
    id: 110,
    num: "19",
    album: "arijit-singh",
    title: "Tera Mera Rishta Continues",
    subtitle: "Awarapan 2 Nostalgic Ballad of Eternal Ties",
    tag: "NOSTALGIC BALLAD",
    artist: "Mithoon \u2022 Saaj Bhatt \u2022 Subodhh Sharma",
    duration: "06:05",
    durationSec: 365,
    src: "arijit_singh_tracks/110_tera_mera_rishta_continues.m4a",
    banner: "assets/images/tracks/track_110.jpg",
    desc: "The return of an iconic melody, reimagined with tragic passion and soaring violins."
  },
  {
    id: 111,
    num: "20",
    album: "arijit-singh",
    title: "Yeh Prem Mol Liya",
    subtitle: "Grand Festive Barjatya Melodic Romance",
    tag: "CLASSICAL ROMANCE",
    artist: "Himesh Reshammiya \u2022 Shreya Ghoshal",
    duration: "05:07",
    durationSec: 307,
    src: "arijit_singh_tracks/111_yeh_prem_mol_liya.m4a",
    banner: "assets/images/tracks/track_111.jpg",
    desc: "Lavish traditional strings, joyous flutes, and celebrating the innocence of true romance."
  },
  {
    id: 112,
    num: "21",
    album: "arijit-singh",
    title: "Vaaroon",
    subtitle: "Passionate Folk Energy & Wedding Revelry",
    tag: "FOLK CELEBRATION",
    artist: "Anand Bhaskar \u2022 Romy",
    duration: "05:50",
    durationSec: 350,
    src: "arijit_singh_tracks/112_vaaroon.m4a",
    banner: "assets/images/tracks/track_112.jpg",
    desc: "Rousing folk percussion, celebratory brass, and electrifying celebration vibes."
  },
  {
    id: 113,
    num: "22",
    album: "arijit-singh",
    title: "Banjaare (2026 Mashup Mix)",
    subtitle: "Barsaat \u00d7 Kitab \u00d7 Bairan High-Energy Dance Mashup",
    tag: "CLUB MASHUP",
    artist: "DJ ANUJ",
    duration: "02:58",
    durationSec: 178,
    src: "arijit_singh_tracks/113_banjaare_mashup_2026.m4a",
    banner: "assets/images/tracks/track_113.jpg",
    desc: "Electrifying club basslines, vocal drops, and nonstop dance floor energy."
  },
  {
    id: 114,
    num: "23",
    album: "arijit-singh",
    title: "Intezaar",
    subtitle: "Single",
    tag: "SOULFUL MELODY",
    artist: "Arijit Singh, Asees Kaur, Mithoon",
    duration: "03:05",
    durationSec: 185,
    src: "arijit_singh_tracks/114_intezaar.m4a",
    banner: "assets/images/tracks/track_114.jpg",
    desc: "Deeply emotional romantic single produced and composed by Mithoon."
  },
  {
    id: 115,
    num: "24",
    album: "arijit-singh",
    title: "Kabhi Jo Badal Barse (Progressive Mix)",
    subtitle: "Jackpot",
    tag: "CHILL HOUSE HIT",
    artist: "Arijit Singh, Sharib-Toshi",
    duration: "05:27",
    durationSec: 327,
    src: "arijit_singh_tracks/115_kabhi_jo_badal_barse_progressi.m4a",
    banner: "assets/images/tracks/track_115.jpg",
    desc: "Hypnotic progressive reimagining of the classic rain hit."
  },
  {
    id: 116,
    num: "25",
    album: "arijit-singh",
    title: "Murshida",
    subtitle: "Begum Jaan",
    tag: "SUFI SOUL",
    artist: "Arijit Singh, Anu Malik",
    duration: "02:16",
    durationSec: 136,
    src: "arijit_singh_tracks/116_murshida.m4a",
    banner: "assets/images/tracks/track_116.jpg",
    desc: "Intense spiritual Sufi ghazal from Begum Jaan."
  },
  {
    id: 117,
    num: "26",
    album: "arijit-singh",
    title: "Kasturi (Ek Jaisa Haal)",
    subtitle: "Amar Prem Ki Prem Kahani",
    tag: "ROMANTIC HIT",
    artist: "Arijit Singh, Prasad S",
    duration: "04:12",
    durationSec: 252,
    src: "arijit_singh_tracks/117_kasturi_ek_jaisa_haal.m4a",
    banner: "assets/images/tracks/track_117.jpg",
    desc: "Melodic contemporary romantic track with soulful vocals."
  },
  {
    id: 118,
    num: "27",
    album: "arijit-singh",
    title: "Tu Hi Yaar Mera",
    subtitle: "Pati Patni Aur Woh",
    tag: "UPBEAT CELEBRATION",
    artist: "Arijit Singh, Neha Kakkar, Rochak Kohli",
    duration: "03:51",
    durationSec: 231,
    src: "arijit_singh_tracks/118_tu_hi_yaar_mera.m4a",
    banner: "assets/images/tracks/track_118.jpg",
    desc: "Joyful friendship and love celebration anthem."
  },
  {
    id: 119,
    num: "28",
    album: "arijit-singh",
    title: "Aaj Se Teri",
    subtitle: "Pad Man",
    tag: "ROMANTIC HIT",
    artist: "Arijit Singh, Amit Trivedi",
    duration: "05:12",
    durationSec: 312,
    src: "arijit_singh_tracks/119_aaj_se_teri.m4a",
    banner: "assets/images/tracks/track_119.jpg",
    desc: "Heartwarming romantic anthem from Pad Man composed by Amit Trivedi."
  },
  {
    id: 120,
    num: "29",
    album: "arijit-singh",
    title: "Chahun Main Ya Naa",
    subtitle: "Aashiqui 2",
    tag: "BLOCKBUSTER LOVE",
    artist: "Arijit Singh, Palak Muchhal",
    duration: "05:17",
    durationSec: 317,
    src: "arijit_singh_tracks/120_chahun_main_ya_naa.m4a",
    banner: "assets/images/tracks/track_120.jpg",
    desc: "Iconic romantic duet from Aashiqui 2 by Jeet Gannguli."
  },
  {
    id: 121,
    num: "30",
    album: "arijit-singh",
    title: "Apna Bana Le",
    subtitle: "Bhediya",
    tag: "SOULFUL ROMANCE",
    artist: "Arijit Singh, Sachin-Jigar",
    duration: "04:21",
    durationSec: 261,
    src: "arijit_singh_tracks/121_apna_bana_le.m4a",
    banner: "assets/images/tracks/track_121.jpg",
    desc: "Enchanting melodic ballad from Bhediya starring Varun & Kriti."
  },
  {
    id: 122,
    num: "31",
    album: "arijit-singh",
    title: "Bad Boy",
    subtitle: "Saaho",
    tag: "CLUB PARTY",
    artist: "Badshah, Neeti Mohan",
    duration: "02:58",
    durationSec: 178,
    src: "arijit_singh_tracks/122_bad_boy.m4a",
    banner: "assets/images/tracks/track_122.jpg",
    desc: "High octane party track featuring Prabhas and Jacqueline Fernandez."
  },
  {
    id: 123,
    num: "32",
    album: "arijit-singh",
    title: "Bairaagi",
    subtitle: "Bareilly Ki Barfi",
    tag: "SWEET MELODY",
    artist: "Samira Koppikar, Arijit Singh",
    duration: "04:12",
    durationSec: 252,
    src: "arijit_singh_tracks/123_bairaagi.m4a",
    banner: "assets/images/tracks/track_123.jpg",
    desc: "Gentle acoustic romance with traditional Indian touches."
  },
  {
    id: 124,
    num: "33",
    album: "arijit-singh",
    title: "Bandeya",
    subtitle: "Dil Juunglee",
    tag: "EMOTIVE BALLAD",
    artist: "Arijit Singh, Shaarib-Toshi",
    duration: "03:04",
    durationSec: 184,
    src: "arijit_singh_tracks/124_bandeya.m4a",
    banner: "assets/images/tracks/track_124.jpg",
    desc: "Emotional ballad depicting separation and love."
  },
  {
    id: 125,
    num: "34",
    album: "arijit-singh",
    title: "Bekhayali",
    subtitle: "Kabir Singh",
    tag: "PASSIONATE HEARTBREAK",
    artist: "Arijit Singh, Sachet-Parampara",
    duration: "06:11",
    durationSec: 371,
    src: "arijit_singh_tracks/125_bekhayali.m4a",
    banner: "assets/images/tracks/track_125.jpg",
    desc: "Raw emotional heartbreak anthem from Kabir Singh."
  },
  {
    id: 126,
    num: "35",
    album: "arijit-singh",
    title: "O Rangrez",
    subtitle: "Bhaag Milkha Bhaag",
    tag: "SUFI CLASSIC",
    artist: "Shreya Ghoshal, Javed Bashir, Shankar-Ehsaan-Loy",
    duration: "03:26",
    durationSec: 206,
    src: "arijit_singh_tracks/126_o_rangrez.m4a",
    banner: "assets/images/tracks/track_126.jpg",
    desc: "Traditional semi-classical Sufi romantic gem."
  },
  {
    id: 127,
    num: "36",
    album: "arijit-singh",
    title: "Bolna",
    subtitle: "Kapoor & Sons",
    tag: "SOULFUL MELODY",
    artist: "Arijit Singh, Asees Kaur",
    duration: "03:32",
    durationSec: 212,
    src: "arijit_singh_tracks/127_bolna.m4a",
    banner: "assets/images/tracks/track_127.jpg",
    desc: "Delicate and tender romantic acoustic ballad from Kapoor & Sons."
  },
  {
    id: 128,
    num: "37",
    album: "arijit-singh",
    title: "Chaleya",
    subtitle: "Jawan",
    tag: "VIRAL CHARTBUSTER",
    artist: "Arijit Singh, Shilpa Rao, Anirudh",
    duration: "03:20",
    durationSec: 200,
    src: "arijit_singh_tracks/128_chaleya.m4a",
    banner: "assets/images/tracks/track_128.jpg",
    desc: "Groovy energetic chartbuster from Jawan starring Shah Rukh Khan."
  },
  {
    id: 129,
    num: "38",
    album: "arijit-singh",
    title: "Dangal",
    subtitle: "Dangal",
    tag: "MOTIVATIONAL ANTHEM",
    artist: "Daler Mehndi, Pritam",
    duration: "05:07",
    durationSec: 307,
    src: "arijit_singh_tracks/129_dangal.m4a",
    banner: "assets/images/tracks/track_129.jpg",
    desc: "Roaring title track from Dangal starring Aamir Khan."
  },
  {
    id: 130,
    num: "39",
    album: "arijit-singh",
    title: "Dariya",
    subtitle: "Baar Baar Dekho",
    tag: "FOLK ROMANCE",
    artist: "Arko",
    duration: "03:38",
    durationSec: 218,
    src: "arijit_singh_tracks/130_dariya.m4a",
    banner: "assets/images/tracks/track_130.jpg",
    desc: "Mellow Punjabi folk love ballad with acoustic guitar."
  },
  {
    id: 131,
    num: "40",
    album: "arijit-singh",
    title: "Deva Deva",
    subtitle: "Brahmāstra",
    tag: "SPIRITUAL DEVOTION",
    artist: "Arijit Singh, Jonita Gandhi, Pritam",
    duration: "03:11",
    durationSec: 191,
    src: "arijit_singh_tracks/131_deva_deva.m4a",
    banner: "assets/images/tracks/track_131.jpg",
    desc: "Soul-stirring fire devotion anthem from Brahmāstra: Part One."
  },
  {
    id: 132,
    num: "41",
    album: "arijit-singh",
    title: "Dhokha Dhadi",
    subtitle: "R. Rajkumar",
    tag: "PLAYFUL ROMANCE",
    artist: "Arijit Singh, Palak Muchhal, Pritam",
    duration: "04:09",
    durationSec: 249,
    src: "arijit_singh_tracks/132_dhokha_dhadi.m4a",
    banner: "assets/images/tracks/track_132.jpg",
    desc: "Charming breezy romance from R. Rajkumar."
  },
  {
    id: 133,
    num: "42",
    album: "arijit-singh",
    title: "Dhoonde Akhiyaan",
    subtitle: "Jabariya Jodi",
    tag: "SAD ROMANTIC",
    artist: "Yasser Desai, Altamash Faridi, Tanishk Bagchi",
    duration: "04:35",
    durationSec: 275,
    src: "arijit_singh_tracks/133_dhoonde_akhiyaan.m4a",
    banner: "assets/images/tracks/track_133.jpg",
    desc: "Melodic Punjabi romantic track with emotive strings."
  },
  {
    id: 134,
    num: "43",
    album: "arijit-singh",
    title: "Dil Mera",
    subtitle: "Guest Iin London",
    tag: "SWEET ROMANCE",
    artist: "Ash King, Prakriti Kakar, Raghav Sachar",
    duration: "03:15",
    durationSec: 195,
    src: "arijit_singh_tracks/134_dil_mera.m4a",
    banner: "assets/images/tracks/track_134.jpg",
    desc: "Lighthearted romantic track with acoustic guitar."
  },
  {
    id: 135,
    num: "44",
    album: "arijit-singh",
    title: "Ghungroo",
    subtitle: "WAR",
    tag: "PARTY ANTHEM",
    artist: "Arijit Singh, Shilpa Rao, Vishal-Shekhar",
    duration: "02:25",
    durationSec: 145,
    src: "arijit_singh_tracks/135_ghungroo.m4a",
    banner: "assets/images/tracks/track_135.jpg",
    desc: "Breezy dance celebration featuring Hrithik Roshan and Vaani Kapoor."
  },
  {
    id: 136,
    num: "45",
    album: "arijit-singh",
    title: "Ilahi",
    subtitle: "Yeh Jawaani Hai Deewani",
    tag: "WANDERLUST ANTHEM",
    artist: "Arijit Singh, Pritam",
    duration: "03:49",
    durationSec: 229,
    src: "arijit_singh_tracks/136_ilahi.m4a",
    banner: "assets/images/tracks/track_136.jpg",
    desc: "Carefree, wanderlust spirit anthem from Yeh Jawaani Hai Deewani."
  },
  {
    id: 137,
    num: "46",
    album: "arijit-singh",
    title: "Judaai",
    subtitle: "Badlapur",
    tag: "HEARTBREAK HIT",
    artist: "Arijit Singh, Rekha Bhardwaj, Sachin-Jigar",
    duration: "04:32",
    durationSec: 272,
    src: "arijit_singh_tracks/137_judaai.m4a",
    banner: "assets/images/tracks/track_137.jpg",
    desc: "Haunting and melancholic lamentation ballad from Badlapur."
  },
  {
    id: 138,
    num: "47",
    album: "arijit-singh",
    title: "Kesariya",
    subtitle: "Brahmāstra",
    tag: "BLOCKBUSTER ROMANCE",
    artist: "Arijit Singh, Pritam, Amitabh Bhattacharya",
    duration: "04:28",
    durationSec: 268,
    src: "arijit_singh_tracks/138_kesariya.m4a",
    banner: "assets/images/tracks/track_138.jpg",
    desc: "Mega blockbuster love anthem of the decade from Brahmāstra."
  },
  {
    id: 139,
    num: "48",
    album: "arijit-singh",
    title: "Khairiyat",
    subtitle: "Chhichhore",
    tag: "EMOTIONAL BALLAD",
    artist: "Arijit Singh, Pritam",
    duration: "04:40",
    durationSec: 280,
    src: "arijit_singh_tracks/139_khairiyat.m4a",
    banner: "assets/images/tracks/track_139.jpg",
    desc: "Touching melody celebrating unconditional love and care from Chhichhore."
  },
  {
    id: 140,
    num: "49",
    album: "arijit-singh",
    title: "Dil Haareya",
    subtitle: "Dharma 2.0",
    tag: "ROMANTIC HIT",
    artist: "Arijit Singh, Vivian Richard",
    duration: "05:08",
    durationSec: 308,
    src: "arijit_singh_tracks/140_dil_haareya.m4a",
    banner: "assets/images/tracks/track_140.jpg",
    desc: "Sweet acoustic romantic confession ballad."
  },
  {
    id: 141,
    num: "50",
    album: "arijit-singh",
    title: "Main Agar",
    subtitle: "Tubelight",
    tag: "SOULFUL BALLAD",
    artist: "Arijit Singh, Pritam",
    duration: "04:39",
    durationSec: 279,
    src: "arijit_singh_tracks/141_main_agar.m4a",
    banner: "assets/images/tracks/track_141.jpg",
    desc: "Gentle heartfelt ballad featuring Salman Khan from Tubelight."
  },
  {
    id: 142,
    num: "51",
    album: "arijit-singh",
    title: "Main Dhoondne Ko Zamaane Mein",
    subtitle: "Heartless",
    tag: "MELANCHOLIC HIT",
    artist: "Arijit Singh, Gaurav Dagaonkar",
    duration: "04:23",
    durationSec: 263,
    src: "arijit_singh_tracks/142_main_dhoondne_ko_zamaane_mein.m4a",
    banner: "assets/images/tracks/track_142.jpg",
    desc: "Soulful sad ballad that established Arijit’s emotive signature."
  },
  {
    id: 143,
    num: "52",
    album: "arijit-singh",
    title: "Mast Magan",
    subtitle: "2 States",
    tag: "SUFI ROMANCE",
    artist: "Arijit Singh, Chinmayi Sripada, Shankar-Ehsaan-Loy",
    duration: "04:40",
    durationSec: 280,
    src: "arijit_singh_tracks/143_mast_magan.m4a",
    banner: "assets/images/tracks/track_143.jpg",
    desc: "Devotional Sufi romantic masterpiece from 2 States."
  },
  {
    id: 144,
    num: "53",
    album: "arijit-singh",
    title: "Mere Yaaraa",
    subtitle: "Sooryavanshi",
    tag: "WEDDING LOVE",
    artist: "Arijit Singh, Neeti Mohan, JAM8",
    duration: "04:45",
    durationSec: 285,
    src: "arijit_singh_tracks/144_mere_yaaraa.m4a",
    banner: "assets/images/tracks/track_144.jpg",
    desc: "Gentle celebratory wedding love anthem from Sooryavanshi."
  },
  {
    id: 145,
    num: "54",
    album: "arijit-singh",
    title: "Milne Hai Mujhse Aayi",
    subtitle: "Aashiqui 2",
    tag: "PASSIONATE ROCK",
    artist: "Arijit Singh, Jeet Gannguli",
    duration: "04:55",
    durationSec: 295,
    src: "arijit_singh_tracks/145_milne_hai_mujhse_aayi.m4a",
    banner: "assets/images/tracks/track_145.jpg",
    desc: "Intense electric guitar-driven love confession from Aashiqui 2."
  },
  {
    id: 146,
    num: "55",
    album: "arijit-singh",
    title: "Naina",
    subtitle: "Dangal",
    tag: "EMOTIONAL MELODY",
    artist: "Arijit Singh, Pritam",
    duration: "03:45",
    durationSec: 225,
    src: "arijit_singh_tracks/146_naina.m4a",
    banner: "assets/images/tracks/track_146.jpg",
    desc: "Subtle poignant ballad depicting emotional vulnerability from Dangal."
  },
  {
    id: 147,
    num: "56",
    album: "arijit-singh",
    title: "Nazm Nazm",
    subtitle: "Bareilly Ki Barfi",
    tag: "ROMANTIC ACOUSTIC",
    artist: "Arko, Arijit Singh",
    duration: "03:46",
    durationSec: 226,
    src: "arijit_singh_tracks/147_nazm_nazm.m4a",
    banner: "assets/images/tracks/track_147.jpg",
    desc: "Acoustic poetic romance from Bareilly Ki Barfi."
  },
  {
    id: 148,
    num: "57",
    album: "arijit-singh",
    title: "O Meri Laila",
    subtitle: "Laila Majnu",
    tag: "FOLK PASSION",
    artist: "Atif Aslam, Jyotica Tangri, Joi Barua",
    duration: "04:41",
    durationSec: 281,
    src: "arijit_singh_tracks/148_o_meri_laila.m4a",
    banner: "assets/images/tracks/track_148.jpg",
    desc: "Kashmiri folk-infused passionate romance from Laila Majnu."
  },
  {
    id: 149,
    num: "58",
    album: "arijit-singh",
    title: "Phir Kabhi",
    subtitle: "M.S. Dhoni: The Untold Story",
    tag: "HEART TOUCHING",
    artist: "Arijit Singh, Amaal Mallik",
    duration: "04:47",
    durationSec: 287,
    src: "arijit_singh_tracks/149_phir_kabhi.m4a",
    banner: "assets/images/tracks/track_149.jpg",
    desc: "Subtle romantic yearning ballad from M.S. Dhoni: The Untold Story."
  },
  {
    id: 150,
    num: "59",
    album: "arijit-singh",
    title: "Pachtaoge",
    subtitle: "Jaani Ve",
    tag: "HEARTBREAK ANTHEM",
    artist: "Arijit Singh, B Praak, Jaani",
    duration: "03:46",
    durationSec: 226,
    src: "arijit_singh_tracks/150_pachtaoge.m4a",
    banner: "assets/images/tracks/track_150.jpg",
    desc: "Chart-topping emotional heartbreak ballad starring Vicky Kaushal."
  },
  {
    id: 151,
    num: "60",
    album: "arijit-singh",
    title: "Pyaar Hota Kayi Baar Hai",
    subtitle: "Tu Jhoothi Main Makkaar",
    tag: "UPBEAT GROOVE",
    artist: "Arijit Singh, Pritam",
    duration: "03:36",
    durationSec: 216,
    src: "arijit_singh_tracks/151_pyaar_hota_kayi_baar_hai.m4a",
    banner: "assets/images/tracks/track_151.jpg",
    desc: "Fun high-energy club groove starring Ranbir Kapoor."
  },
  {
    id: 152,
    num: "61",
    album: "arijit-singh",
    title: "Raabta (Night In A Motel)",
    subtitle: "Agent Vinod",
    tag: "CLASSIC ROMANCE",
    artist: "Arijit Singh, Hamsika Iyer, Pritam",
    duration: "04:03",
    durationSec: 243,
    src: "arijit_singh_tracks/152_raabta_night_in_a_motel.m4a",
    banner: "assets/images/tracks/track_152.jpg",
    desc: "Timeless romantic connection melody composed by Pritam."
  },
  {
    id: 153,
    num: "62",
    album: "arijit-singh",
    title: "Rait Zara Si",
    subtitle: "Atrangi Re",
    tag: "A.R. RAHMAN MAGIC",
    artist: "Arijit Singh, Shashaa Tirupati, A.R. Rahman",
    duration: "04:51",
    durationSec: 291,
    src: "arijit_singh_tracks/153_rait_zara_si.m4a",
    banner: "assets/images/tracks/track_153.jpg",
    desc: "Exquisite classical romantic fusion composed by A.R. Rahman."
  },
  {
    id: 154,
    num: "63",
    album: "arijit-singh",
    title: "Tere Ho Ke Rahenge",
    subtitle: "Raja Natwarlal",
    tag: "HEARTFELT DEVOTION",
    artist: "Arijit Singh, Yuvan Shankar Raja",
    duration: "03:01",
    durationSec: 181,
    src: "arijit_singh_tracks/154_tere_ho_ke_rahenge.m4a",
    banner: "assets/images/tracks/track_154.jpg",
    desc: "Soulful romantic dedication from Raja Natwarlal."
  },
  {
    id: 155,
    num: "64",
    album: "arijit-singh",
    title: "Ruaan",
    subtitle: "Tiger 3",
    tag: "PASSIONATE SOUL",
    artist: "Arijit Singh, Pritam",
    duration: "03:06",
    durationSec: 186,
    src: "arijit_singh_tracks/155_ruaan.m4a",
    banner: "assets/images/tracks/track_155.jpg",
    desc: "Lyrical romantic serenade featuring Salman Khan from Tiger 3."
  },
  {
    id: 156,
    num: "65",
    album: "arijit-singh",
    title: "Safar",
    subtitle: "Jab Harry Met Sejal",
    tag: "LIFE JOURNEY",
    artist: "Arijit Singh, Pritam",
    duration: "03:36",
    durationSec: 216,
    src: "arijit_singh_tracks/156_safar.m4a",
    banner: "assets/images/tracks/track_156.jpg",
    desc: "Philosophical introspective travel anthem from Jab Harry Met Sejal."
  },
  {
    id: 157,
    num: "66",
    album: "arijit-singh",
    title: "Dhun",
    subtitle: "Saiyaara",
    tag: "SOULFUL ROMANCE",
    artist: "Arijit Singh, Mithoon",
    duration: "03:32",
    durationSec: 212,
    src: "arijit_singh_tracks/157_dhun.m4a",
    banner: "assets/images/tracks/track_157.jpg",
    desc: "Romantic melody composed by Mithoon."
  },
  {
    id: 158,
    num: "67",
    album: "arijit-singh",
    title: "Sajni",
    subtitle: "Laapataa Ladies",
    tag: "PURE ROMANCE",
    artist: "Arijit Singh, Ram Sampath",
    duration: "02:50",
    durationSec: 170,
    src: "arijit_singh_tracks/158_sajni.m4a",
    banner: "assets/images/tracks/track_158.jpg",
    desc: "Timeless sweet acoustic viral romance from Laapataa Ladies."
  },
  {
    id: 159,
    num: "68",
    album: "arijit-singh",
    title: "Satranga",
    subtitle: "Animal",
    tag: "INTENSE LOVE",
    artist: "Arijit Singh, Shreyas Puranik",
    duration: "04:31",
    durationSec: 271,
    src: "arijit_singh_tracks/159_satranga.m4a",
    banner: "assets/images/tracks/track_159.jpg",
    desc: "Deep emotional marital ballad from Animal starring Ranbir & Rashmika."
  },
  {
    id: 160,
    num: "69",
    album: "arijit-singh",
    title: "Soch Na Sake",
    subtitle: "Airlift",
    tag: "ROMANTIC BALLAD",
    artist: "Arijit Singh, Tulsi Kumar, Amaal Mallik",
    duration: "04:43",
    durationSec: 283,
    src: "arijit_singh_tracks/160_soch_na_sake.m4a",
    banner: "assets/images/tracks/track_160.jpg",
    desc: "Beloved soulful romantic duet from Airlift."
  },
  {
    id: 161,
    num: "70",
    album: "arijit-singh",
    title: "Sun Saathiya",
    subtitle: "ABCD 2",
    tag: "SOULFUL DANCE",
    artist: "Priya Saraiya, Divya Kumar, Sachin-Jigar",
    duration: "03:38",
    durationSec: 218,
    src: "arijit_singh_tracks/161_sun_saathiya.m4a",
    banner: "assets/images/tracks/track_161.jpg",
    desc: "Melodious dance love song with pristine vocals."
  },
  {
    id: 162,
    num: "71",
    album: "arijit-singh",
    title: "Tera Chehra",
    subtitle: "Sanam Teri Kasam",
    tag: "DEVOTIONAL LOVE",
    artist: "Arijit Singh, Himesh Reshammiya",
    duration: "04:34",
    durationSec: 274,
    src: "arijit_singh_tracks/162_tera_chehra.m4a",
    banner: "assets/images/tracks/track_162.jpg",
    desc: "Heart-touching melody from Sanam Teri Kasam."
  },
  {
    id: 163,
    num: "72",
    album: "arijit-singh",
    title: "Tera Fitoor",
    subtitle: "Genius",
    tag: "YOUTHFUL ROMANCE",
    artist: "Arijit Singh, Himesh Reshammiya",
    duration: "05:10",
    durationSec: 310,
    src: "arijit_singh_tracks/163_tera_fitoor.m4a",
    banner: "assets/images/tracks/track_163.jpg",
    desc: "Passionate romantic anthem with grand orchestral strings."
  },
  {
    id: 164,
    num: "73",
    album: "arijit-singh",
    title: "Tere Liye",
    subtitle: "Namaste England",
    tag: "ROMANTIC DUET",
    artist: "Atif Aslam, Akanksha Bhandari, Mannan Shaah",
    duration: "04:39",
    durationSec: 279,
    src: "arijit_singh_tracks/164_tere_liye.m4a",
    banner: "assets/images/tracks/track_164.jpg",
    desc: "Gentle soaring love ballad from Namaste England."
  },
  {
    id: 165,
    num: "74",
    album: "arijit-singh",
    title: "Tere Pyaar Mein",
    subtitle: "Tu Jhoothi Main Makkaar",
    tag: "EURO-POP DANCE",
    artist: "Arijit Singh, Nikhita Gandhi, Pritam",
    duration: "04:26",
    durationSec: 266,
    src: "arijit_singh_tracks/165_tere_pyaar_mein.m4a",
    banner: "assets/images/tracks/track_165.jpg",
    desc: "Breezy vibrant Mediterranean pop romance from TJMM."
  },
  {
    id: 166,
    num: "75",
    album: "arijit-singh",
    title: "Tere Sang Yaara",
    subtitle: "Rustom",
    tag: "ROMANTIC HIT",
    artist: "Atif Aslam, Arko",
    duration: "04:46",
    durationSec: 286,
    src: "arijit_singh_tracks/166_tere_sang_yaara.m4a",
    banner: "assets/images/tracks/track_166.jpg",
    desc: "Timeless melodic love promise from Rustom."
  },
  {
    id: 167,
    num: "76",
    album: "arijit-singh",
    title: "Teri Meri Kahaani",
    subtitle: "Gabbar Is Back",
    tag: "POWERFUL DUET",
    artist: "Arijit Singh, Palak Muchhal, Chirantan Bhatt",
    duration: "05:31",
    durationSec: 331,
    src: "arijit_singh_tracks/167_teri_meri_kahaani.m4a",
    banner: "assets/images/tracks/track_167.jpg",
    desc: "Grand emotional romantic duet from Gabbar Is Back."
  },
  {
    id: 168,
    num: "77",
    album: "arijit-singh",
    title: "Teri Ore",
    subtitle: "Singh Is Kinng",
    tag: "TIMELESS CLASSIC",
    artist: "Rahat Fateh Ali Khan, Shreya Ghoshal, Pritam",
    duration: "05:39",
    durationSec: 339,
    src: "arijit_singh_tracks/168_teri_ore.m4a",
    banner: "assets/images/tracks/track_168.jpg",
    desc: "Evergreen romantic duet composed by Pritam."
  },
  {
    id: 169,
    num: "78",
    album: "arijit-singh",
    title: "Toota Jo Kabhi Tara",
    subtitle: "A Flying Jatt",
    tag: "DREAMY ROMANCE",
    artist: "Atif Aslam, Sumedha Karmahe, Sachin-Jigar",
    duration: "05:05",
    durationSec: 305,
    src: "arijit_singh_tracks/169_toota_jo_kabhi_tara.m4a",
    banner: "assets/images/tracks/track_169.jpg",
    desc: "Ethereal fairytale love melody from A Flying Jatt."
  },
  {
    id: 170,
    num: "79",
    album: "arijit-singh",
    title: "Tujhe Kitna Chahne Lage",
    subtitle: "Kabir Singh",
    tag: "PURE DEVOTION",
    artist: "Arijit Singh, Mithoon",
    duration: "04:44",
    durationSec: 284,
    src: "arijit_singh_tracks/170_tujhe_kitna_chahne_lage.m4a",
    banner: "assets/images/tracks/track_170.jpg",
    desc: "Iconic immortal love ballad from Kabir Singh composed by Mithoon."
  },
  {
    id: 171,
    num: "80",
    album: "arijit-singh",
    title: "Ve Maahi",
    subtitle: "Kesari",
    tag: "PUNJABI ROMANCE",
    artist: "Arijit Singh, Asees Kaur, Tanishk Bagchi",
    duration: "03:44",
    durationSec: 224,
    src: "arijit_singh_tracks/171_ve_maahi.m4a",
    banner: "assets/images/tracks/track_171.jpg",
    desc: "Beautiful rustic Punjabi love ballad from Kesari."
  },
  {
    id: 172,
    num: "81",
    album: "arijit-singh",
    title: "What Jhumka ?",
    subtitle: "Rocky Aur Rani Kii Prem Kahaani",
    tag: "DESI PARTY DANCE",
    artist: "Arijit Singh, Jonita Gandhi, Pritam",
    duration: "03:33",
    durationSec: 213,
    src: "arijit_singh_tracks/172_what_jhumka.m4a",
    banner: "assets/images/tracks/track_172.jpg",
    desc: "Electrifying party banger from Rocky Aur Rani Kii Prem Kahaani."
  },
  {
    id: 173,
    num: "82",
    album: "arijit-singh",
    title: "Chamka Chamka",
    subtitle: "Shannon K",
    tag: "SOULFUL HIT",
    artist: "Shannon K",
    duration: "03:10",
    durationSec: 190,
    src: "arijit_singh_tracks/173_chamka_chamka.m4a",
    banner: "assets/images/tracks/track_173.jpg",
    desc: "Captivating Bollywood melody featuring Chamka Chamka."
  },
  {
    id: 174,
    num: "83",
    album: "arijit-singh",
    title: "तेरा आख़िरी तोहफ़ा संभाल रखा है 💔",
    subtitle: "Tera Aakhri Tohfa",
    tag: "SOULFUL HIT",
    artist: "Suron Ka Jadu",
    duration: "06:00",
    durationSec: 360,
    src: "arijit_singh_tracks/174_.m4a",
    banner: "assets/images/tracks/track_174.jpg",
    desc: "Captivating Bollywood melody featuring तेरा आख़िरी तोहफ़ा संभाल रखा है 💔."
  },
  {
    id: 175,
    num: "84",
    album: "arijit-singh",
    title: "Sirf tum - Darshan raval",
    subtitle: "the everafter",
    tag: "SOULFUL HIT",
    artist: "Ly Music",
    duration: "03:43",
    durationSec: 223,
    src: "arijit_singh_tracks/175_sirf_tum_darshan_raval.m4a",
    banner: "assets/images/tracks/track_175.jpg",
    desc: "Captivating Bollywood melody featuring Sirf tum - Darshan raval."
  },
  {
    id: 176,
    num: "85",
    album: "arijit-singh",
    title: "Afsaana Banaaya Aapne  (Resonance)",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Himesh Reshammiya",
    duration: "00:49",
    durationSec: 49,
    src: "arijit_singh_tracks/176_afsaana_banaaya_aapne_resonanc.m4a",
    banner: "assets/images/tracks/track_176.jpg",
    desc: "Captivating Bollywood melody featuring Afsaana Banaaya Aapne  (Resonance)."
  },
  {
    id: 177,
    num: "86",
    album: "arijit-singh",
    title: "Arijit Singh - Apna Bana Le",
    subtitle: "Varun Dhawan & Kriti Sanon",
    tag: "SOULFUL HIT",
    artist: "Dil Se Bollywood 24x7",
    duration: "03:23",
    durationSec: 203,
    src: "arijit_singh_tracks/177_arijit_singh_apna_bana_le.m4a",
    banner: "assets/images/tracks/track_177.jpg",
    desc: "Captivating Bollywood melody featuring Arijit Singh - Apna Bana Le."
  },
  {
    id: 178,
    num: "87",
    album: "arijit-singh",
    title: "BEKHUDI",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "DARSHAN RAVAL, ADITI SINGH SHARMA, HIMESH RESHAMMIYA",
    duration: "05:47",
    durationSec: 347,
    src: "arijit_singh_tracks/178_bekhudi.m4a",
    banner: "assets/images/tracks/track_178.jpg",
    desc: "Captivating Bollywood melody featuring BEKHUDI."
  },
  {
    id: 179,
    num: "88",
    album: "arijit-singh",
    title: "Bebo",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Alfaaz, Yo Yo Honey Singh",
    duration: "03:55",
    durationSec: 235,
    src: "arijit_singh_tracks/179_bebo.m4a",
    banner: "assets/images/tracks/track_179.jpg",
    desc: "Captivating Bollywood melody featuring Bebo."
  },
  {
    id: 180,
    num: "89",
    album: "arijit-singh",
    title: "Jaan Le Gayi - Bhoomi 2024",
    subtitle: "Sonu Nigam, Vishal Dadlani",
    tag: "SOULFUL HIT",
    artist: "Salim Sulaiman Music",
    duration: "05:24",
    durationSec: 324,
    src: "arijit_singh_tracks/180_jaan_le_gayi_bhoomi_2024.m4a",
    banner: "assets/images/tracks/track_180.jpg",
    desc: "Captivating Bollywood melody featuring Jaan Le Gayi - Bhoomi 2024."
  },
  {
    id: 181,
    num: "90",
    album: "arijit-singh",
    title: "Chandu Ki Girl Friend",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Sachin-Jigar, Raman Mahadevan, Jigar Saraiya, Divya Pushkarna, Sagar Kendurkar, Madhav Krishna",
    duration: "03:16",
    durationSec: 196,
    src: "arijit_singh_tracks/181_chandu_ki_girl_friend.m4a",
    banner: "assets/images/tracks/track_181.jpg",
    desc: "Captivating Bollywood melody featuring Chandu Ki Girl Friend."
  },
  {
    id: 182,
    num: "91",
    album: "arijit-singh",
    title: "Chhod Diya",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Arijit Singh",
    duration: "05:19",
    durationSec: 319,
    src: "arijit_singh_tracks/182_chhod_diya.m4a",
    banner: "assets/images/tracks/track_182.jpg",
    desc: "Captivating Bollywood melody featuring Chhod Diya."
  },
  {
    id: 183,
    num: "92",
    album: "arijit-singh",
    title: "Sirf Tum  - Darshan Raval",
    subtitle: "Barkha Singh",
    tag: "SOULFUL HIT",
    artist: "DarshanRavalDZ",
    duration: "06:57",
    durationSec: 417,
    src: "arijit_singh_tracks/183_sirf_tum_darshan_raval.m4a",
    banner: "assets/images/tracks/track_183.jpg",
    desc: "Captivating Bollywood melody featuring Sirf Tum  - Darshan Raval."
  },
  {
    id: 184,
    num: "93",
    album: "arijit-singh",
    title: "Kasturi - Ek Jaisa Haal",
    subtitle: "Arijit Singh",
    tag: "SOULFUL HIT",
    artist: "X1X Song🎵",
    duration: "04:26",
    durationSec: 266,
    src: "arijit_singh_tracks/184_kasturi_ek_jaisa_haal.m4a",
    banner: "assets/images/tracks/track_184.jpg",
    desc: "Captivating Bollywood melody featuring Kasturi - Ek Jaisa Haal."
  },
  {
    id: 185,
    num: "94",
    album: "arijit-singh",
    title: "G Who",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "NIJJAR, Jazz Dee",
    duration: "02:57",
    durationSec: 177,
    src: "arijit_singh_tracks/185_g_who.m4a",
    banner: "assets/images/tracks/track_185.jpg",
    desc: "Captivating Bollywood melody featuring G Who."
  },
  {
    id: 186,
    num: "95",
    album: "arijit-singh",
    title: "Afsaana Banaaya Aapne",
    subtitle: "Gunmaaster G9",
    tag: "SOULFUL HIT",
    artist: "Himesh Reshammiya Melodies",
    duration: "03:32",
    durationSec: 212,
    src: "arijit_singh_tracks/186_afsaana_banaaya_aapne.m4a",
    banner: "assets/images/tracks/track_186.jpg",
    desc: "Captivating Bollywood melody featuring Afsaana Banaaya Aapne."
  },
  {
    id: 187,
    num: "96",
    album: "arijit-singh",
    title: "NI SOHNIYE - HARKIRAT SANGHA (Ft. ROACH KILLA)",
    subtitle: "STARBOY X",
    tag: "SOULFUL HIT",
    artist: "Harkirat Sangha",
    duration: "03:00",
    durationSec: 180,
    src: "arijit_singh_tracks/187_ni_sohniye_harkirat_sangha_ft_.m4a",
    banner: "assets/images/tracks/track_187.jpg",
    desc: "Captivating Bollywood melody featuring NI SOHNIYE - HARKIRAT SANGHA (Ft. ROACH KILLA)."
  },
  {
    id: 188,
    num: "97",
    album: "arijit-singh",
    title: "Pyara Pyara",
    subtitle: "Juss",
    tag: "SOULFUL HIT",
    artist: "Saregama Punjabi, Pragati Nagpal, Juss",
    duration: "03:38",
    durationSec: 218,
    src: "arijit_singh_tracks/188_pyara_pyara.m4a",
    banner: "assets/images/tracks/track_188.jpg",
    desc: "Captivating Bollywood melody featuring Pyara Pyara."
  },
  {
    id: 189,
    num: "98",
    album: "arijit-singh",
    title: "Kasturi",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Arijit Singh, Prasad S, Kunaal Vermaa",
    duration: "03:52",
    durationSec: 232,
    src: "arijit_singh_tracks/189_kasturi.m4a",
    banner: "assets/images/tracks/track_189.jpg",
    desc: "Captivating Bollywood melody featuring Kasturi."
  },
  {
    id: 190,
    num: "99",
    album: "arijit-singh",
    title: "Laila Main Laila",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Pawni Pandey",
    duration: "05:06",
    durationSec: 306,
    src: "arijit_singh_tracks/190_laila_main_laila.m4a",
    banner: "assets/images/tracks/track_190.jpg",
    desc: "Captivating Bollywood melody featuring Laila Main Laila."
  },
  {
    id: 191,
    num: "100",
    album: "arijit-singh",
    title: "Maang Loon x Kasturi (Mashup)",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "OyeEditorrAnna, Romy, Arijit Singh",
    duration: "04:07",
    durationSec: 247,
    src: "arijit_singh_tracks/191_maang_loon_x_kasturi_mashup.m4a",
    banner: "assets/images/tracks/track_191.jpg",
    desc: "Captivating Bollywood melody featuring Maang Loon x Kasturi (Mashup)."
  },
  {
    id: 192,
    num: "101",
    album: "arijit-singh",
    title: "Sabar सबर",
    subtitle: "McDonald's Bhoomi 2026",
    tag: "SOULFUL HIT",
    artist: "Salim Sulaiman Music, Armaan Malik",
    duration: "04:44",
    durationSec: 284,
    src: "arijit_singh_tracks/192_sabar.m4a",
    banner: "assets/images/tracks/track_192.jpg",
    desc: "Captivating Bollywood melody featuring Sabar सबर."
  },
  {
    id: 193,
    num: "102",
    album: "arijit-singh",
    title: "Paagal पागल",
    subtitle: "McDonald's Bhoomi 2026",
    tag: "SOULFUL HIT",
    artist: "Salim Sulaiman Music, Sonu Nigam",
    duration: "03:12",
    durationSec: 192,
    src: "arijit_singh_tracks/193_paagal.m4a",
    banner: "assets/images/tracks/track_193.jpg",
    desc: "Captivating Bollywood melody featuring Paagal पागल."
  },
  {
    id: 194,
    num: "103",
    album: "arijit-singh",
    title: "Nafrat Official Music Video",
    subtitle: "Darshan Raval",
    tag: "SOULFUL HIT",
    artist: "Indie Music Label, DarshanRavalDZ",
    duration: "03:37",
    durationSec: 217,
    src: "arijit_singh_tracks/194_nafrat_official_music_video.m4a",
    banner: "assets/images/tracks/track_194.jpg",
    desc: "Captivating Bollywood melody featuring Nafrat Official Music Video."
  },
  {
    id: 195,
    num: "104",
    album: "arijit-singh",
    title: "Gal Naal",
    subtitle: "Neha Kakkar x Chetanya Vaish",
    tag: "SOULFUL HIT",
    artist: "Saregama Music",
    duration: "03:52",
    durationSec: 232,
    src: "arijit_singh_tracks/195_gal_naal.m4a",
    banner: "assets/images/tracks/track_195.jpg",
    desc: "Captivating Bollywood melody featuring Gal Naal."
  },
  {
    id: 196,
    num: "105",
    album: "arijit-singh",
    title: "Only Mine",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Darshan Raval, Siddharth Amit Bhavsar, Youngveer",
    duration: "04:41",
    durationSec: 281,
    src: "arijit_singh_tracks/196_only_mine.m4a",
    banner: "assets/images/tracks/track_196.jpg",
    desc: "Captivating Bollywood melody featuring Only Mine."
  },
  {
    id: 197,
    num: "106",
    album: "arijit-singh",
    title: "Oonchi Oonchi Deewarein",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Arijit Singh, Manan Bhardwaj, Manan Bhardwaj, Manan Bhardwaj",
    duration: "04:11",
    durationSec: 251,
    src: "arijit_singh_tracks/197_oonchi_oonchi_deewarein.m4a",
    banner: "assets/images/tracks/track_197.jpg",
    desc: "Captivating Bollywood melody featuring Oonchi Oonchi Deewarein."
  },
  {
    id: 198,
    num: "107",
    album: "arijit-singh",
    title: "ఈ నాటి నుంచే నీ E Naati Nunche Ni - Padman",
    subtitle: "Akshay Kumar & Radhika Apte",
    tag: "SOULFUL HIT",
    artist: "Zee Music South",
    duration: "02:56",
    durationSec: 176,
    src: "arijit_singh_tracks/198_e_naati_nunche_ni_padman.m4a",
    banner: "assets/images/tracks/track_198.jpg",
    desc: "Captivating Bollywood melody featuring ఈ నాటి నుంచే నీ E Naati Nunche Ni - Padman."
  },
  {
    id: 199,
    num: "108",
    album: "arijit-singh",
    title: "Rim Jhim (feat. Pav Dharia)",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Khan Saab, Pav Dharia",
    duration: "05:00",
    durationSec: 300,
    src: "arijit_singh_tracks/199_rim_jhim_feat_pav_dharia.m4a",
    banner: "assets/images/tracks/track_199.jpg",
    desc: "Captivating Bollywood melody featuring Rim Jhim (feat. Pav Dharia)."
  },
  {
    id: 200,
    num: "109",
    album: "arijit-singh",
    title: "Sachha Ishq",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Nikhil Verma, Nikhil Verma, Kshl Music, Shreyas Puranik, Nikhil Verma",
    duration: "03:22",
    durationSec: 202,
    src: "arijit_singh_tracks/200_sachha_ishq.m4a",
    banner: "assets/images/tracks/track_200.jpg",
    desc: "Captivating Bollywood melody featuring Sachha Ishq."
  },
  {
    id: 201,
    num: "110",
    album: "arijit-singh",
    title: "Story Of Kakkars (MTV UNPLUGGED) (LIVE)",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Tony Kakkar, Neha Kakkar, Sonu Kakkar",
    duration: "04:27",
    durationSec: 267,
    src: "arijit_singh_tracks/201_story_of_kakkars_mtv_unplugged.m4a",
    banner: "assets/images/tracks/track_201.jpg",
    desc: "Captivating Bollywood melody featuring Story Of Kakkars (MTV UNPLUGGED) (LIVE)."
  },
  {
    id: 202,
    num: "111",
    album: "arijit-singh",
    title: "Tere Hoke Rehengay",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Arijit Singh",
    duration: "04:04",
    durationSec: 244,
    src: "arijit_singh_tracks/202_tere_hoke_rehengay.m4a",
    banner: "assets/images/tracks/track_202.jpg",
    desc: "Captivating Bollywood melody featuring Tere Hoke Rehengay."
  },
  {
    id: 203,
    num: "112",
    album: "arijit-singh",
    title: "Nakhre",
    subtitle: "Tum Mere Ho",
    tag: "SOULFUL HIT",
    artist: "Saregama Music, Saregama Marathi, Reva Creative House, Debgurufilms",
    duration: "02:41",
    durationSec: 161,
    src: "arijit_singh_tracks/203_nakhre.m4a",
    banner: "assets/images/tracks/track_203.jpg",
    desc: "Captivating Bollywood melody featuring Nakhre."
  },
  {
    id: 204,
    num: "113",
    album: "arijit-singh",
    title: "Ucha Lamba Kad",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Anand Raj Anand， Chorus",
    duration: "04:39",
    durationSec: 279,
    src: "arijit_singh_tracks/204_ucha_lamba_kad.m4a",
    banner: "assets/images/tracks/track_204.jpg",
    desc: "Captivating Bollywood melody featuring Ucha Lamba Kad."
  },
  {
    id: 205,
    num: "114",
    album: "arijit-singh",
    title: "Vaa Daa Inge - ABCD 2",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Sachin-Jigar, Denniz Joseph, Nincy Vincent, Rajesh G",
    duration: "03:37",
    durationSec: 217,
    src: "arijit_singh_tracks/205_vaa_daa_inge_abcd_2.m4a",
    banner: "assets/images/tracks/track_205.jpg",
    desc: "Captivating Bollywood melody featuring Vaa Daa Inge - ABCD 2."
  },
  {
    id: 206,
    num: "115",
    album: "arijit-singh",
    title: "Vaaroon Forever (From “Mirzapur The Movie”)",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Anand Bhaskar, Romy, Shreya Ghoshal, Ginny Diwan",
    duration: "04:12",
    durationSec: 252,
    src: "arijit_singh_tracks/206_vaaroon_forever_from_mirzapur_.m4a",
    banner: "assets/images/tracks/track_206.jpg",
    desc: "Captivating Bollywood melody featuring Vaaroon Forever (From “Mirzapur The Movie”)."
  },
  {
    id: 207,
    num: "116",
    album: "arijit-singh",
    title: "Zaroorat Se Zyada - Duet",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Amaal Mallik, Arijit Singh, Shreya Ghoshal, Kunaal Vermaa",
    duration: "03:52",
    durationSec: 232,
    src: "arijit_singh_tracks/207_zaroorat_se_zyada_duet.m4a",
    banner: "assets/images/tracks/track_207.jpg",
    desc: "Captivating Bollywood melody featuring Zaroorat Se Zyada - Duet."
  },
  {
    id: 208,
    num: "117",
    album: "arijit-singh",
    title: "Kasturi (LoFi Version By Raahi)",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Arijit Singh",
    duration: "02:57",
    durationSec: 177,
    src: "arijit_singh_tracks/208_kasturi_lofi_version_by_raahi.m4a",
    banner: "assets/images/tracks/track_208.jpg",
    desc: "Captivating Bollywood melody featuring Kasturi (LoFi Version By Raahi)."
  },
  {
    id: 209,
    num: "118",
    album: "arijit-singh",
    title: "💔 Tohfa-e-Saeed Nahi",
    subtitle: "दर्द भरा Sad Song 2026",
    tag: "SOULFUL HIT",
    artist: "AlfazEGhamStudio",
    duration: "04:45",
    durationSec: 285,
    src: "arijit_singh_tracks/209_tohfa_e_saeed_nahi.m4a",
    banner: "assets/images/tracks/track_209.jpg",
    desc: "Captivating Bollywood melody featuring 💔 Tohfa-e-Saeed Nahi."
  },
  {
    id: 210,
    num: "119",
    album: "arijit-singh",
    title: "Madhubanti Bagchi",
    subtitle: "Mudd Na Sajna",
    tag: "SOULFUL HIT",
    artist: "Madhubanti Bagchi",
    duration: "04:05",
    durationSec: 245,
    src: "arijit_singh_tracks/210_madhubanti_bagchi.m4a",
    banner: "assets/images/tracks/track_210.jpg",
    desc: "Captivating Bollywood melody featuring Madhubanti Bagchi."
  },
  {
    id: 211,
    num: "120",
    album: "arijit-singh",
    title: "Etni Si baat hai Mujhe tumse pyar hai Video edit By Tresh Gill 😊",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Whats app status",
    duration: "04:57",
    durationSec: 297,
    src: "arijit_singh_tracks/211_etni_si_baat_hai_mujhe_tumse_p.m4a",
    banner: "assets/images/tracks/track_211.jpg",
    desc: "Captivating Bollywood melody featuring Etni Si baat hai Mujhe tumse pyar hai Video edit By Tresh Gill 😊."
  },
  {
    id: 212,
    num: "121",
    album: "arijit-singh",
    title: "Mere Yaara Lyrics - Sooryavanshi",
    subtitle: "Arijit Singh",
    tag: "SOULFUL HIT",
    artist: "24X7HindiSongs",
    duration: "03:36",
    durationSec: 216,
    src: "arijit_singh_tracks/212_mere_yaara_lyrics_sooryavanshi.m4a",
    banner: "assets/images/tracks/track_212.jpg",
    desc: "Captivating Bollywood melody featuring Mere Yaara Lyrics - Sooryavanshi."
  },
  {
    id: 213,
    num: "122",
    album: "arijit-singh",
    title: "Sajna Ve Sajna Gurdas Mann",
    subtitle: "Punjabi Song",
    tag: "SOULFUL HIT",
    artist: "Humara Music",
    duration: "06:11",
    durationSec: 371,
    src: "arijit_singh_tracks/213_sajna_ve_sajna_gurdas_mann.m4a",
    banner: "assets/images/tracks/track_213.jpg",
    desc: "Captivating Bollywood melody featuring Sajna Ve Sajna Gurdas Mann."
  },
  {
    id: 214,
    num: "123",
    album: "arijit-singh",
    title: "aakhri tohfa",
    subtitle: "Single",
    tag: "SOULFUL HIT",
    artist: "Sagar Verma",
    duration: "02:49",
    durationSec: 169,
    src: "arijit_singh_tracks/214_aakhri_tohfa.m4a",
    banner: "assets/images/tracks/track_214.jpg",
    desc: "Captivating Bollywood melody featuring aakhri tohfa."
  },
  {
    id: 215,
    num: "124",
    album: "arijit-singh",
    title: "Itni Si Baat Hain Video Song",
    subtitle: "AZHAR",
    tag: "SOULFUL HIT",
    artist: "Viren K",
    duration: "02:23",
    durationSec: 143,
    src: "arijit_singh_tracks/215_itni_si_baat_hain_video_song.m4a",
    banner: "assets/images/tracks/track_215.jpg",
    desc: "Captivating Bollywood melody featuring Itni Si Baat Hain Video Song."
  },
  {
    id: 216,
    num: "01",
    album: "nusrat-fateh-ali-khan",
    title: "Akhian Udeek Diyan (Live)",
    subtitle: "Legendary Sufi Qawwali Live",
    tag: "SUFI CLASSIC",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "16:22",
    durationSec: 982,
    src: "Nusrat%20Fateh%20Ali%20Khan/01_akhian_udeek_diyan_live.m4a",
    banner: "assets/images/tracks/track_216.jpg",
    desc: "The iconic live rendition of Akhian Udeek Diyan filled with transcendent vocal improvisations."
  },
  {
    id: 217,
    num: "02",
    album: "nusrat-fateh-ali-khan",
    title: "Mast Nazron Se Allah Bachaye",
    subtitle: "Sufi Ghazal & Qawwali",
    tag: "ROMANTIC SUFI",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "04:02",
    durationSec: 242,
    src: "Nusrat%20Fateh%20Ali%20Khan/02_mast_nazron_se_allah_bachaye.m4a",
    banner: "assets/images/tracks/track_217.jpg",
    desc: "A timeless romantic Sufi ghazal celebrating beauty, spiritual ecstasy, and divine longing."
  },
  {
    id: 218,
    num: "03",
    album: "nusrat-fateh-ali-khan",
    title: "Aisa Banna Sanwarna Mubarik Tumhen",
    subtitle: "Classic Traditional Qawwali",
    tag: "QAWWALI",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "17:23",
    durationSec: 1043,
    src: "Nusrat%20Fateh%20Ali%20Khan/03_aisa_banna_sanwarna_mubarik_tumhen.m4a",
    banner: "assets/images/tracks/track_218.jpg",
    desc: "An intoxicating traditional qawwali praising grace and auspicious adornment."
  },
  {
    id: 219,
    num: "04",
    album: "nusrat-fateh-ali-khan",
    title: "Ankh Uthi Mohabbat Ne",
    subtitle: "Soul-Stirring Love Qawwali",
    tag: "MASTERPIECE",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "28:32",
    durationSec: 1712,
    src: "Nusrat%20Fateh%20Ali%20Khan/04_ankh_uthi_mohabbat_ne.m4a",
    banner: "assets/images/tracks/track_219.jpg",
    desc: "A monumental 28-minute masterwork exploring divine love and spiritual surrender."
  },
  {
    id: 220,
    num: "05",
    album: "nusrat-fateh-ali-khan",
    title: "Biba Sada Dil Mor De",
    subtitle: "Iconic Punjabi Sufi Melody",
    tag: "PUNJABI SUFI",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "09:48",
    durationSec: 588,
    src: "Nusrat%20Fateh%20Ali%20Khan/05_biba_sada_dil_mor_de.m4a",
    banner: "assets/images/tracks/track_220.jpg",
    desc: "A deeply emotional Punjabi classic expressing heartfelt plea and eternal longing."
  },
  {
    id: 221,
    num: "06",
    album: "nusrat-fateh-ali-khan",
    title: "Biba Sada Dil Morr De (Party Version)",
    subtitle: "High Energy Traditional Qawwali",
    tag: "QAWWALI PARTY",
    artist: "Ustad Nusrat Fateh Ali Khan & Party",
    duration: "07:15",
    durationSec: 435,
    src: "Nusrat%20Fateh%20Ali%20Khan/06_biba_sada_dil_morr_de_party.m4a",
    banner: "assets/images/tracks/track_221.jpg",
    desc: "Energetic ensemble rendition driven by rhythmic clapping and harmonium mastery."
  },
  {
    id: 222,
    num: "07",
    album: "nusrat-fateh-ali-khan",
    title: "Dil Pe Zakham Khate Hain",
    subtitle: "Poignant Heartbreak Ghazal",
    tag: "SUFI GHAZAL",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "04:44",
    durationSec: 284,
    src: "Nusrat%20Fateh%20Ali%20Khan/07_dil_pe_zakham_khate_hain.m4a",
    banner: "assets/images/tracks/track_222.jpg",
    desc: "A soul-stirring contemplation of sorrow, endurance, and unyielding romance."
  },
  {
    id: 223,
    num: "08",
    album: "nusrat-fateh-ali-khan",
    title: "Doston Ki Shikayat",
    subtitle: "Soulful Philosophical Ghazal",
    tag: "GHAZAL",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "13:51",
    durationSec: 831,
    src: "Nusrat%20Fateh%20Ali%20Khan/08_doston_ki_shikayat.m4a",
    banner: "assets/images/tracks/track_223.jpg",
    desc: "Philosophical verses on friendship, loyalty, and the delicate nature of human bonds."
  },
  {
    id: 224,
    num: "09",
    album: "nusrat-fateh-ali-khan",
    title: "Dulhe Ka Sehra",
    subtitle: "From Dhadkan • Immortal Wedding Anthem",
    tag: "BOLLYWOOD SUFI",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "08:32",
    durationSec: 512,
    src: "Nusrat%20Fateh%20Ali%20Khan/09_dulhe_ka_sehra.m4a",
    banner: "assets/images/tracks/track_224.jpg",
    desc: "The legendary Bollywood wedding melody composed by Nadeem-Shravan with iconic vocals."
  },
  {
    id: 225,
    num: "10",
    album: "nusrat-fateh-ali-khan",
    title: "Gardashon Ke Hain Mare Huye",
    subtitle: "Complete Original Version",
    tag: "ORIGINAL RECORDING",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "13:39",
    durationSec: 819,
    src: "Nusrat%20Fateh%20Ali%20Khan/10_gardashon_ke_hain_mare_huye.m4a",
    banner: "assets/images/tracks/track_225.jpg",
    desc: "A profound spiritual composition depicting the turbulent trials of worldly existence."
  },
  {
    id: 226,
    num: "11",
    album: "nusrat-fateh-ali-khan",
    title: "Halka Halka Saroor",
    subtitle: "The Ultimate Ecstatic Sufi Anthem",
    tag: "SUFI ANTHEM",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "07:14",
    durationSec: 434,
    src: "Nusrat%20Fateh%20Ali%20Khan/11_halka_halka_saroor.m4a",
    banner: "assets/images/tracks/track_226.jpg",
    desc: "Ustad Nusrat Fateh Ali Khan's signature spiritual intoxication and divine celebration."
  },
  {
    id: 227,
    num: "12",
    album: "nusrat-fateh-ali-khan",
    title: "Je Toon Akhiyan De Samne",
    subtitle: "Complete Original Classic",
    tag: "PUNJABI CLASSIC",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "09:48",
    durationSec: 588,
    src: "Nusrat%20Fateh%20Ali%20Khan/12_je_toon_akhiyan_de_samne.m4a",
    banner: "assets/images/tracks/track_227.jpg",
    desc: "Heart-touching Punjabi melody of unwavering love and staying before one's sight."
  },
  {
    id: 228,
    num: "13",
    album: "nusrat-fateh-ali-khan",
    title: "Kali Kali Zulfon Ke Phande Nah Dalo",
    subtitle: "Legendary Romantic Qawwali",
    tag: "ROMANTIC QAWWALI",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "11:46",
    durationSec: 706,
    src: "Nusrat%20Fateh%20Ali%20Khan/13_kali_kali_zulfon_ke_phande_nah_dalo.m4a",
    banner: "assets/images/tracks/track_228.jpg",
    desc: "One of the most celebrated and beloved romantic qawwalis in musical history."
  },
  {
    id: 229,
    num: "14",
    album: "nusrat-fateh-ali-khan",
    title: "Mera Piya Ghar Aaya",
    subtitle: "Baba Bulleh Shah Sufi Kalaam",
    tag: "SUFI KALAAM",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "08:52",
    durationSec: 532,
    src: "Nusrat%20Fateh%20Ali%20Khan/14_mera_piya_ghar_aaya.m4a",
    banner: "assets/images/tracks/track_229.jpg",
    desc: "Baba Bulleh Shah's ecstatic celebration of the beloved's return to the soul's abode."
  },
  {
    id: 230,
    num: "15",
    album: "nusrat-fateh-ali-khan",
    title: "Mere Haath Mein Tera Haath Hai",
    subtitle: "Mystical Romance & Melody",
    tag: "ROMANCE",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "07:03",
    durationSec: 423,
    src: "Nusrat%20Fateh%20Ali%20Khan/15_mere_haath_mein_tera_haath_hai.m4a",
    banner: "assets/images/tracks/track_230.jpg",
    desc: "Gentle romantic Sufi melody radiating divine warmth and steadfast companionship."
  },
  {
    id: 231,
    num: "16",
    album: "nusrat-fateh-ali-khan",
    title: "Mere Rashke Qamar",
    subtitle: "From Baadshaho • Legendary Sufi Melody",
    tag: "BOLLYWOOD HIT",
    artist: "Ustad Nusrat Fateh Ali Khan • Rahat Fateh Ali Khan",
    duration: "03:40",
    durationSec: 220,
    src: "Nusrat%20Fateh%20Ali%20Khan/16_mere_rashke_qamar.m4a",
    banner: "assets/images/tracks/track_231.jpg",
    desc: "The modern blockbuster recreation of Nusrat Sahab's timeless poetic gem."
  },
  {
    id: 232,
    num: "17",
    album: "nusrat-fateh-ali-khan",
    title: "Nit Khair Mansan Sohnia Main Teri",
    subtitle: "Sacred Punjabi Devotional Prayer",
    tag: "SUFI PRAYER",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "11:52",
    durationSec: 712,
    src: "Nusrat%20Fateh%20Ali%20Khan/17_nit_khair_mansan_sohnia_main_teri.m4a",
    banner: "assets/images/tracks/track_232.jpg",
    desc: "Unconditional prayer for the beloved's eternal well-being and happiness."
  },
  {
    id: 233,
    num: "18",
    album: "nusrat-fateh-ali-khan",
    title: "Rabba Lakh Lakh Shukar Manaawa",
    subtitle: "Devotional Gratitude & Ecstasy",
    tag: "SPIRITUAL",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "14:16",
    durationSec: 856,
    src: "Nusrat%20Fateh%20Ali%20Khan/18_rabba_lakh_lakh_shukar_manaawa.m4a",
    banner: "assets/images/tracks/track_233.jpg",
    desc: "A joyous invocation of boundless gratitude to the Almighty for all blessings."
  },
  {
    id: 234,
    num: "19",
    album: "nusrat-fateh-ali-khan",
    title: "Sufi Fusion Revamped (Vol 3)",
    subtitle: "Modern Lo-Fi & Ambient Sufi Remix",
    tag: "SUFI FUSION",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "05:25",
    durationSec: 325,
    src: "Nusrat%20Fateh%20Ali%20Khan/19_sufi_fusion_revamped_remix.m4a",
    banner: "assets/images/tracks/track_234.jpg",
    desc: "A contemporary chill-hop and ambient acoustic reimagining of sacred vocal hooks."
  },
  {
    id: 235,
    num: "20",
    album: "nusrat-fateh-ali-khan",
    title: "Sanson Ki Mala",
    subtitle: "Meera Bai Bhajan & Sacred Kalaam",
    tag: "SPIRITUAL MASTERPIECE",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "30:06",
    durationSec: 1806,
    src: "Nusrat%20Fateh%20Ali%20Khan/20_sanson_ki_mala.m4a",
    banner: "assets/images/tracks/track_235.jpg",
    desc: "Meera Bai's immortal hymn of breathing the divine name with every heartbeat."
  },
  {
    id: 236,
    num: "21",
    album: "nusrat-fateh-ali-khan",
    title: "Sochta Hoon Keh Woh Kitne Masoom Thay",
    subtitle: "Timeless Heartbreak Ghazal",
    tag: "TIMELESS GHAZAL",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "22:51",
    durationSec: 1371,
    src: "Nusrat%20Fateh%20Ali%20Khan/21_sochta_hoon_keh_woh_kitne_masoom_thay.m4a",
    banner: "assets/images/tracks/track_236.jpg",
    desc: "The world-famous philosophical ghazal capturing human change and wounded affection."
  },
  {
    id: 237,
    num: "22",
    album: "nusrat-fateh-ali-khan",
    title: "Tumhain Dillagi Bhool Jani Paray Gi",
    subtitle: "Complete Original Master Recording",
    tag: "TIMELESS CLASSIC",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "16:22",
    durationSec: 982,
    src: "Nusrat%20Fateh%20Ali%20Khan/22_tumhain_dillagi_bhool_jani_paray_gi.m4a",
    banner: "assets/images/tracks/track_237.jpg",
    desc: "The magnum opus qawwali that redefined romantic longing across continents."
  },
  {
    id: 238,
    num: "23",
    album: "nusrat-fateh-ali-khan",
    title: "Un Ka Andaz-E-Karam",
    subtitle: "Sublime Spiritual Devotion",
    tag: "DEVOTIONAL SUFI",
    artist: "Ustad Nusrat Fateh Ali Khan",
    duration: "17:36",
    durationSec: 1056,
    src: "Nusrat%20Fateh%20Ali%20Khan/23_un_ka_andaz_e_karam.m4a",
    banner: "assets/images/tracks/track_238.jpg",
    desc: "A gentle and divine contemplation of spiritual grace, kindness, and devotion."
  },
  {
    id: 239,
    num: "24",
    album: "nusrat-fateh-ali-khan",
    title: "Afreen Afreen (Original)",
    subtitle: "Lyrics by Javed Akhtar • Sangam Album",
    tag: "ICONIC HIT",
    artist: "Ustad Nusrat Fateh Ali Khan • Javed Akhtar",
    duration: "10:07",
    durationSec: 607,
    src: "Nusrat%20Fateh%20Ali%20Khan/24_afreen_afreen_javed_akhtar.m4a",
    banner: "assets/images/tracks/track_239.jpg",
    desc: "The legendary 1996 collaboration between Javed Akhtar and Nusrat Fateh Ali Khan."
  },
  {
    id: 240,
    num: "25",
    album: "nusrat-fateh-ali-khan",
    title: "Yeh Jo Halka Halka Suroor (Full Original)",
    subtitle: "OSA Islamic Aastana Complete Recording",
    tag: "LEGENDARY SUFI",
    artist: "Ustad Nusrat Fateh Ali Khan & Party",
    duration: "30:26",
    durationSec: 1826,
    src: "Nusrat%20Fateh%20Ali%20Khan/25_yeh_jo_halka_halka_suroor_full_original.m4a",
    banner: "assets/images/tracks/track_240.jpg",
    desc: "The monumental 30-minute original uncut performance of Yeh Jo Halka Halka Suroor."
  },
  {
    id: 241,
    num: "25",
    album: "hanuman-divine",
    title: "Adiyogi (The Source of Yoga)",
    subtitle: "Spiritual Cosmic Awakening Chant",
    tag: "SHIVA STUTI",
    artist: "Kailash Kher",
    duration: "06:33",
    durationSec: 393,
    src: "audio/241_adiyogi_the_source_of_yoga_kailash_kher.m4a",
    banner: "assets/images/tracks/track_241.jpg",
    desc: "Kailash Kher's transcendental chant honoring Shiva as Adiyogi, the supreme cosmic yogi."
  },
  {
    id: 242,
    num: "26",
    album: "hanuman-divine",
    title: "Aigiri Nandini (Fast Mahishasura Mardini)",
    subtitle: "Divine Warrior Stotram Hymn",
    tag: "DURGA STOTRAM",
    artist: "Rajalakshmee Sanjay",
    duration: "08:13",
    durationSec: 493,
    src: "audio/242_aigiri_nandini_fast_rajalakshmee_sanjay.m4a",
    banner: "assets/images/tracks/track_242.jpg",
    desc: "Fierce high-tempo recitation of the ancient Mahishasura Mardini Stotram by Rajalakshmee Sanjay."
  },
  {
    id: 243,
    num: "27",
    album: "hanuman-divine",
    title: "Anjanadri Theme (HanuMan)",
    subtitle: "Epic Superhero Awakening Theme",
    tag: "DIVINE MOTIF",
    artist: "GowraHari • Sai Charan",
    duration: "02:04",
    durationSec: 124,
    src: "audio/243_anjanadri_theme_song_hanuman.m4a",
    banner: "assets/images/tracks/track_243.jpg",
    desc: "The cinematic rising orchestral theme of Anjanadri from Prasanth Varma's HanuMan."
  },
  {
    id: 244,
    num: "28",
    album: "hanuman-divine",
    title: "Atma Rama",
    subtitle: "Soulful Meditative Ram Dhun",
    tag: "MEDITATIVE DEVOTION",
    artist: "Agam Aggarwal",
    duration: "05:25",
    durationSec: 325,
    src: "audio/244_atma_rama_agam_aggarwal.m4a",
    banner: "assets/images/tracks/track_244.jpg",
    desc: "Agam Aggarwal's serene, spiritual tribute honoring Shri Rama in every soul."
  },
  {
    id: 245,
    num: "29",
    album: "hanuman-divine",
    title: "Bajrang Baan (Lofi Vibes)",
    subtitle: "Powerful Raksha Kavach Lo-Fi Chill",
    tag: "HANUMAN KAVACH",
    artist: "Rasraj Ji Maharaj",
    duration: "03:38",
    durationSec: 218,
    src: "audio/245_bajrang_baan_lofi_rasraj_ji_maharaj.m4a",
    banner: "assets/images/tracks/track_245.jpg",
    desc: "Invincible armor shield hymns of Bajrang Baan in a modern ambient lo-fi workout setting."
  },
  {
    id: 246,
    num: "30",
    album: "hanuman-divine",
    title: "BamBholle (Original Raw)",
    subtitle: "Fierce High-Energy Workout Bass",
    tag: "MAHADEV RAGE",
    artist: "Viruss",
    duration: "03:41",
    durationSec: 221,
    src: "audio/246_bambholle_viruss.m4a",
    banner: "assets/images/tracks/track_246.jpg",
    desc: "Viruss's raw underground Shiva banger packed with crushing drops and raw devotion."
  },
  {
    id: 247,
    num: "31",
    album: "hanuman-divine",
    title: "Jai Hanuman Gyan Gun Sagar Theme",
    subtitle: "Cinematic Epic Orchestral Chants",
    tag: "CINEMATIC ANTHEM",
    artist: "Kartik Shah • Subrat Sinha",
    duration: "03:26",
    durationSec: 206,
    src: "audio/247_jai_hanuman_gyan_gun_sagar_kartik_shah.m4a",
    banner: "assets/images/tracks/track_247.jpg",
    desc: "Epic symphonic war brass and Sanskrit chorus invocations to Bajrangbali."
  },
  {
    id: 248,
    num: "32",
    album: "hanuman-divine",
    title: "Kaal Bhairav Ashtakam",
    subtitle: "Lord of Time Ancient Powerful Chants",
    tag: "BHAIRAV TANDAV",
    artist: "Avinash Gupta",
    duration: "04:42",
    durationSec: 282,
    src: "audio/248_kaal_bhairav_ashtakam_avinash_gupta.m4a",
    banner: "assets/images/tracks/track_248.jpg",
    desc: "Sacred Sanskrit verses dedicated to Kaal Bhairav, the fierce guardian of Varanasi."
  },
  {
    id: 249,
    num: "33",
    album: "hanuman-divine",
    title: "Kaal Bhairav Ashtakam (The Beginning)",
    subtitle: "Fierce Energy Modern Symphony",
    tag: "SACRED ENERGY",
    artist: "Sachet Tandon • Parampara Tandon",
    duration: "03:04",
    durationSec: 184,
    src: "audio/249_kaal_bhairav_ashtakam_the_beginning_sachet_parampara.m4a",
    banner: "assets/images/tracks/track_249.jpg",
    desc: "Sachet-Parampara's heart-pounding modern rendition of Adi Shankaracharya's Kaal Bhairav Ashtakam."
  },
  {
    id: 250,
    num: "34",
    album: "hanuman-divine",
    title: "Krishna Ki Chetavani (Rashmirathi)",
    subtitle: "Mahabharata Epic Cosmic Warning",
    tag: "DHARMA WAR CRY",
    artist: "Agam Aggarwal • Siddharth Mohan",
    duration: "04:44",
    durationSec: 284,
    src: "audio/250_krishna_ki_chetavani_agam_aggarwal.m4a",
    banner: "assets/images/tracks/track_250.jpg",
    desc: "Ramdhari Singh Dinkar's monumental poem 'Krishna Ki Chetavani' brought to life with fiery emotion."
  },
  {
    id: 251,
    num: "35",
    album: "hanuman-divine",
    title: "Mahishasura Mardini (Droplex Workout Edit)",
    subtitle: "Underground Psy-Bass Mantra Fusion",
    tag: "PSYTRANCE POWER",
    artist: "Shanti People • Droplex",
    duration: "06:39",
    durationSec: 399,
    src: "audio/251_mahishasura_mardini_droplex_remix_shanti_people.m4a",
    banner: "assets/images/tracks/track_251.jpg",
    desc: "Heavyweight festival psytrance remix of the warrior goddess anthem by Shanti People & Droplex."
  },
  {
    id: 252,
    num: "36",
    album: "hanuman-divine",
    title: "Ram Doot",
    subtitle: "Maruti Nandan Urban Desi Hip-Hop",
    tag: "URBAN DEVOTION",
    artist: "Rapperiya Baalam",
    duration: "03:16",
    durationSec: 196,
    src: "audio/252_ram_doot_rapperiya_baalam.m4a",
    banner: "assets/images/tracks/track_252.jpg",
    desc: "High-octane urban rhythm and lyrical tribute celebrating Pawan Putra Hanuman."
  },
  {
    id: 253,
    num: "37",
    album: "hanuman-divine",
    title: "Shiv Tandav Stotram (Har Har Shiv Shankar)",
    subtitle: "Supreme Cosmic Dance of Destruction",
    tag: "RUDRA TANDAV",
    artist: "Sachet Tandon • Parampara Tandon",
    duration: "05:31",
    durationSec: 331,
    src: "audio/253_shiv_tandav_stotram_sachet_parampara.m4a",
    banner: "assets/images/tracks/track_253.jpg",
    desc: "Electrifying vocal power and blazing electronic bass in Sachet & Parampara's hit Shiva anthem."
  },
  {
    id: 254,
    num: "1",
    album: "no-name",
    title: "Never Fold",
    subtitle: "Raw Defiance & Unstoppable Willpower",
    tag: "EPIC HIP-HOP",
    artist: "Sidhu Moose Wala • Sunny Malton",
    duration: "03:01",
    durationSec: 181,
    src: "sidhu%20moose%20wala%20songs/01_never_fold.m4a",
    banner: "assets/images/tracks/track_254.jpg",
    desc: "The legendary anthem of grit and integrity by Sidhu Moose Wala featuring Sunny Malton."
  },
  {
    id: 255,
    num: "2",
    album: "no-name",
    title: "Love Sick",
    subtitle: "Melodic Hip-Hop & Unfiltered Emotion",
    tag: "MELODIC DRIFT",
    artist: "Sidhu Moose Wala • AR Paisley",
    duration: "03:49",
    durationSec: 229,
    src: "sidhu%20moose%20wala%20songs/02_love_sick.m4a",
    banner: "assets/images/tracks/track_255.jpg",
    desc: "Soul-stirring lyrical storytelling uniting Sidhu Moose Wala and Canadian rapper AR Paisley."
  },
  {
    id: 256,
    num: "3",
    album: "no-name",
    title: "Everybody Hurts",
    subtitle: "Vulnerable Truths & Heavy Hearts",
    tag: "DEEP SOUL",
    artist: "Sidhu Moose Wala • JayB",
    duration: "02:51",
    durationSec: 171,
    src: "sidhu%20moose%20wala%20songs/03_everybody_hurts.m4a",
    banner: "assets/images/tracks/track_256.jpg",
    desc: "Deeply reflective and honest verses shedding light on fame, loneliness, and emotional pain."
  },
  {
    id: 257,
    num: "4",
    album: "no-name",
    title: "0 To 100",
    subtitle: "Rapid Fire Aggression & Unmatched Dominance",
    tag: "HARDCORE BARS",
    artist: "Sidhu Moose Wala • Mxrci",
    duration: "01:49",
    durationSec: 109,
    src: "sidhu%20moose%20wala%20songs/04_0_to_100.m4a",
    banner: "assets/images/tracks/track_257.jpg",
    desc: "Blistering high-speed flow and uncompromising confidence clocking in from 0 to 100."
  },
  {
    id: 258,
    num: "5",
    album: "no-name",
    title: "Bloodlust",
    subtitle: "West Coast Street Vibe & Punjabi Swagger",
    tag: "WEST COAST DRILL",
    artist: "Sidhu Moose Wala • Mr. Capone-E",
    duration: "02:39",
    durationSec: 159,
    src: "sidhu%20moose%20wala%20songs/05_bloodlust.m4a",
    banner: "assets/images/tracks/track_258.jpg",
    desc: "Cross-continental gangster anthem linking Punjab with American West Coast rap icon Mr. Capone-E."
  },
  {
    id: 259,
    num: "1",
    album: "pbx-1",
    title: "Intro",
    subtitle: "PBX 1 Album Inception & Awakening",
    tag: "ALBUM INTRO",
    artist: "Sidhu Moose Wala",
    duration: "00:31",
    durationSec: 31,
    src: "sidhu%20moose%20wala%20songs/pbx1_01_intro.m4a",
    banner: "assets/images/tracks/track_259.jpg",
    desc: "The atmospheric and grand opening sequence heralding Sidhu Moose Wala's debut studio album PBX 1."
  },
  {
    id: 260,
    num: "2",
    album: "pbx-1",
    title: "Jatt Da Muqabala",
    subtitle: "Unstoppable Global Anthem",
    tag: "ALL TIME HIT",
    artist: "Sidhu Moose Wala • Snappy",
    duration: "03:24",
    durationSec: 204,
    src: "sidhu%20moose%20wala%20songs/pbx1_02_jatt_da_muqabala.m4a",
    banner: "assets/images/tracks/track_260.jpg",
    desc: "The historic, record-shattering anthem that firmly established Sidhu Moose Wala as a worldwide icon."
  },
  {
    id: 261,
    num: "3",
    album: "pbx-1",
    title: "Death Route",
    subtitle: "Dark Trap & Fearless Defiance",
    tag: "HARDCORE TRAP",
    artist: "Sidhu Moose Wala • Intense",
    duration: "03:57",
    durationSec: 237,
    src: "sidhu%20moose%20wala%20songs/pbx1_03_death_route.m4a",
    banner: "assets/images/tracks/track_261.jpg",
    desc: "Hard-hitting trap beats and fearless verses describing life lived boldly on the edge."
  },
  {
    id: 262,
    num: "4",
    album: "pbx-1",
    title: "Dawood",
    subtitle: "Underworld Power & Heavyweight Bass",
    tag: "DESI HIP-HOP",
    artist: "Sidhu Moose Wala • Byg Byrd",
    duration: "03:17",
    durationSec: 197,
    src: "sidhu%20moose%20wala%20songs/pbx1_04_dawood.m4a",
    banner: "assets/images/tracks/track_262.jpg",
    desc: "Heavyweight basslines and unyielding swagger capturing outlaw charisma and prestige."
  },
  {
    id: 263,
    num: "5",
    album: "pbx-1",
    title: "Badfella",
    subtitle: "International Street Dominance",
    tag: "SMASH HIT",
    artist: "Sidhu Moose Wala • Harj Nagra",
    duration: "03:41",
    durationSec: 221,
    src: "sidhu%20moose%20wala%20songs/pbx1_05_badfella.m4a",
    banner: "assets/images/tracks/track_263.jpg",
    desc: "Harj Nagra's polished western beats paired with Sidhu's quintessential street narrative."
  },
  {
    id: 264,
    num: "6",
    album: "pbx-1",
    title: "Kala Chashma (Skit)",
    subtitle: "Rustic Humor & Cinematic Transition",
    tag: "CINEMATIC SKIT",
    artist: "Sidhu Moose Wala",
    duration: "00:25",
    durationSec: 25,
    src: "sidhu%20moose%20wala%20songs/pbx1_06_kala_chashma_skit.m4a",
    banner: "assets/images/tracks/track_264.jpg",
    desc: "An authentic cultural Punjabi comedy skit providing cinematic transitions across PBX 1."
  },
  {
    id: 265,
    num: "7",
    album: "pbx-1",
    title: "Devil (feat. Raja Kumari)",
    subtitle: "East Meets West Fierce Rap Collab",
    tag: "CROSSOVER HIT",
    artist: "Sidhu Moose Wala • Raja Kumari • Byg Byrd",
    duration: "04:23",
    durationSec: 263,
    src: "sidhu%20moose%20wala%20songs/pbx1_07_devil_ft_raja_kumari.m4a",
    banner: "assets/images/tracks/track_265.jpg",
    desc: "Iconic rap collaboration bridging American hip-hop flow by Raja Kumari with Punjabi dominance."
  },
  {
    id: 266,
    num: "8",
    album: "pbx-1",
    title: "Devil (Skit)",
    subtitle: "Dramatic Storyline Interlude",
    tag: "ALBUM INTERLUDE",
    artist: "Sidhu Moose Wala",
    duration: "01:19",
    durationSec: 79,
    src: "sidhu%20moose%20wala%20songs/pbx1_08_devil_skit.m4a",
    banner: "assets/images/tracks/track_266.jpg",
    desc: "Atmospheric dramatic narrative monologue paving the mood for the album's next chapter."
  },
  {
    id: 267,
    num: "9",
    album: "pbx-1",
    title: "I'm Better Now",
    subtitle: "Heartbreak Resilience & Melodic Vibe",
    tag: "MELODIC ROMANCE",
    artist: "Sidhu Moose Wala • Snappy",
    duration: "04:26",
    durationSec: 266,
    src: "sidhu%20moose%20wala%20songs/pbx1_09_im_better_now.m4a",
    banner: "assets/images/tracks/track_267.jpg",
    desc: "Snappy's smooth synths and Sidhu's emotive vocals creating a timeless romantic resilience classic."
  },
  {
    id: 268,
    num: "10",
    album: "pbx-1",
    title: "Selfmade (Chaache Maame)",
    subtitle: "Tribute to Independent Struggle & Roots",
    tag: "INSPIRATIONAL",
    artist: "Sidhu Moose Wala • Sunny Malton • Byg Byrd",
    duration: "03:00",
    durationSec: 180,
    src: "sidhu%20moose%20wala%20songs/pbx1_10_selfmade_chaache_maame.m4a",
    banner: "assets/images/tracks/track_268.jpg",
    desc: "The raw anthem dedicated to self-made glory and staying true to one's roots despite fake friends."
  },
  {
    id: 269,
    num: "11",
    album: "pbx-1",
    title: "Trend",
    subtitle: "Trendsetter Supremacy & Style",
    tag: "SWAG ANTHEM",
    artist: "Sidhu Moose Wala • Snappy",
    duration: "04:00",
    durationSec: 240,
    src: "sidhu%20moose%20wala%20songs/pbx1_11_trend.m4a",
    banner: "assets/images/tracks/track_269.jpg",
    desc: "Sidhu declaring himself the undisputed trendsetter of the Punjabi music industry."
  },
  {
    id: 270,
    num: "12",
    album: "pbx-1",
    title: "Outro",
    subtitle: "PBX 1 Grand Finale Reflections",
    tag: "ALBUM OUTRO",
    artist: "Sidhu Moose Wala",
    duration: "00:32",
    durationSec: 32,
    src: "sidhu%20moose%20wala%20songs/pbx1_12_outro.m4a",
    banner: "assets/images/tracks/track_270.jpg",
    desc: "The triumphant concluding statement closing the legendary PBX 1 studio album."
  },
  {
    id: 271,
    num: "13",
    album: "pbx-1",
    title: "PBX (Special Track)",
    subtitle: "Raw Classic Sidhu & Byg Byrd Flow",
    tag: "SPECIAL DROP",
    artist: "Sidhu Moose Wala • Byg Byrd",
    duration: "04:48",
    durationSec: 288,
    src: "sidhu%20moose%20wala%20songs/pbx1_13_pbx_special_track.m4a",
    banner: "assets/images/tracks/track_271.jpg",
    desc: "An unreleased heavyweight extended groove honoring the signature PBX sound."
  },
  {
    id: 272,
    num: "14",
    album: "pbx-1",
    title: "PBX Kaali",
    subtitle: "West Coast Gangster Rap Bridge",
    tag: "GLOBAL COLLAB",
    artist: "Sidhu Moose Wala • Mozzy • Dk Musix",
    duration: "04:31",
    durationSec: 271,
    src: "sidhu%20moose%20wala%20songs/pbx1_14_pbx_kaali_mozzy.m4a",
    banner: "assets/images/tracks/track_272.jpg",
    desc: "Cross-border hard underground street connection between Punjab and California rap icon Mozzy."
  },
  {
    id: 273,
    num: "15",
    album: "pbx-1",
    title: "I'm Better Now (Music Video Version)",
    subtitle: "Official Cinematic Audio with Extended Intro",
    tag: "VIDEO CUT",
    artist: "Sidhu Moose Wala • Snappy",
    duration: "04:34",
    durationSec: 274,
    src: "sidhu%20moose%20wala%20songs/pbx1_15_im_better_now_video.m4a",
    banner: "assets/images/tracks/track_273.jpg",
    desc: "The full official soundtrack version featured in the official T-Series music video."
  },
  {
    id: 274,
    num: "1",
    album: "sidhu-singles",
    title: "47 (feat. Stefflon Don & MIST)",
    subtitle: "Global UK Rap & Punjabi Drill Anthem",
    tag: "GLOBAL SMASH",
    artist: "Sidhu Moose Wala • Stefflon Don • MIST • Steel Banglez",
    duration: "03:14",
    durationSec: 194,
    src: "sidhu%20moose%20wala%20songs/singles_01_47_feat_stefflon_don.m4a",
    banner: "assets/images/tracks/track_274.jpg",
    desc: "International breakthrough UK drill anthem pairing Sidhu Moose Wala with British rap heavyweights Stefflon Don, MIST, and Steel Banglez."
  },
  {
    id: 275,
    num: "2",
    album: "sidhu-singles",
    title: "Tochan",
    subtitle: "Raw Tractor Cult Culture & Village Pride",
    tag: "ALL TIME CLASSIC",
    artist: "Sidhu Moose Wala • Byg Byrd",
    duration: "03:42",
    durationSec: 222,
    src: "sidhu%20moose%20wala%20songs/singles_02_tochan.m4a",
    banner: "assets/images/tracks/track_275.jpg",
    desc: "The timeless village anthem immortalizing rural Punjabi tractor-pulling pride with Byg Byrd's monstrous West Coast groove."
  },
  {
    id: 276,
    num: "3",
    album: "sidhu-singles",
    title: "Dollar (From \"Dakuaan Da Munda\")",
    subtitle: "Massive Blockbuster Theatrical Anthem",
    tag: "CINEMATIC HIT",
    artist: "Sidhu Moose Wala • Byg Byrd",
    duration: "02:38",
    durationSec: 158,
    src: "sidhu%20moose%20wala%20songs/singles_03_dollar.m4a",
    banner: "assets/images/tracks/track_276.jpg",
    desc: "The high-voltage blockbuster song from Dakuaan Da Munda that swept every club and wedding worldwide."
  },
  {
    id: 277,
    num: "4",
    album: "sidhu-singles",
    title: "Chosen",
    subtitle: "Smooth R&B & Street Romance",
    tag: "MELODIC ROMANCE",
    artist: "Sidhu Moose Wala • Sunny Malton • The Kidd",
    duration: "04:24",
    durationSec: 264,
    src: "sidhu%20moose%20wala%20songs/singles_04_chosen.m4a",
    banner: "assets/images/tracks/track_277.jpg",
    desc: "Smooth lyrical romance meeting honest street loyalty as Sidhu and Sunny Malton craft an unforgettable tribute to real devotion."
  },
  {
    id: 278,
    num: "5",
    album: "sidhu-singles",
    title: "GAME",
    subtitle: "Hardcore Mafia Rap & Raw Street Code",
    tag: "GANGSTA ANTHEM",
    artist: "Sidhu Moose Wala • Shooter Kahlon • Vipul Kapoor",
    duration: "04:35",
    durationSec: 275,
    src: "sidhu%20moose%20wala%20songs/singles_05_game.m4a",
    banner: "assets/images/tracks/track_278.jpg",
    desc: "Fierce lyrics and unforgiving delivery cementing the immortal brotherhood between Sidhu Moose Wala and Shooter Kahlon."
  },
  {
    id: 279,
    num: "6",
    album: "sidhu-singles",
    title: "SATISFY",
    subtitle: "Contentment, Gratitude & Inner Peace",
    tag: "SOULFUL MESSAGE",
    artist: "Sidhu Moose Wala • Shooter Kahlon • Snappy",
    duration: "04:41",
    durationSec: 281,
    src: "sidhu%20moose%20wala%20songs/singles_06_satisfy.m4a",
    banner: "assets/images/tracks/track_279.jpg",
    desc: "A deeply philosophical and reflective masterpiece encouraging contentment, gratitude, and staying humble in the face of success."
  },
  {
    id: 280,
    num: "7",
    album: "sidhu-singles",
    title: "Dear Mama",
    subtitle: "Heartfelt Devotion to Mother Charan Kaur",
    tag: "EMOTIONAL TRIBUTE",
    artist: "Sidhu Moose Wala • The Kidd",
    duration: "03:18",
    durationSec: 198,
    src: "sidhu%20moose%20wala%20songs/singles_07_dear_mama.m4a",
    banner: "assets/images/tracks/track_280.jpg",
    desc: "Sidhu's most deeply personal and emotional song dedicated entirely to his mother on her birthday."
  },
  {
    id: 281,
    num: "8",
    album: "sidhu-singles",
    title: "Dark Love",
    subtitle: "Dangerous Allure & Unapologetic Passion",
    tag: "DARK ROMANCE",
    artist: "Sidhu Moose Wala • Intense",
    duration: "03:52",
    durationSec: 232,
    src: "sidhu%20moose%20wala%20songs/singles_08_dark_love.m4a",
    banner: "assets/images/tracks/track_281.jpg",
    desc: "Intense's dark trap synth production backing Sidhu's gritty romantic storytelling."
  },
  {
    id: 282,
    num: "9",
    album: "sidhu-singles",
    title: "Forget About It",
    subtitle: "Unmatched Swagger & Fearless Mindset",
    tag: "BANGER",
    artist: "Sidhu Moose Wala • Snappy",
    duration: "03:56",
    durationSec: 236,
    src: "sidhu%20moose%20wala%20songs/singles_09_forget_about_it.m4a",
    banner: "assets/images/tracks/track_282.jpg",
    desc: "Electrifying bass drops and razor-sharp flows warning detractors to forget about ever matching his stature."
  },
  {
    id: 283,
    num: "10",
    album: "sidhu-singles",
    title: "Homicide (Official Video Cut)",
    subtitle: "Toronto Drill & Punjab Street Coalition",
    tag: "TORONTO DRILL",
    artist: "Sidhu Moose Wala • Big Boi Deep • Sunny Malton",
    duration: "03:33",
    durationSec: 213,
    src: "sidhu%20moose%20wala%20songs/singles_10_homicide_video.m4a",
    banner: "assets/images/tracks/track_283.jpg",
    desc: "The raw extended video soundtrack uniting Canadian diaspora rap with Sidhu's thunderous vocals."
  },
  {
    id: 284,
    num: "11",
    album: "sidhu-singles",
    title: "Hauli Hauli",
    subtitle: "Catchy Cruising Melody & Smooth Drive",
    tag: "SMOOTH VIBE",
    artist: "Sidhu Moose Wala • Punjabi Boys",
    duration: "03:36",
    durationSec: 216,
    src: "sidhu%20moose%20wala%20songs/singles_11_hauli_hauli.m4a",
    banner: "assets/images/tracks/track_284.jpg",
    desc: "Catchy road-trip cruising beats describing driving slowly with head held high."
  },
  {
    id: 285,
    num: "12",
    album: "sidhu-singles",
    title: "0008",
    subtitle: "High-Voltage Folk Rap Duel",
    tag: "FOLK DUET",
    artist: "Sidhu Moose Wala • Jenny Johal • The Kidd",
    duration: "02:12",
    durationSec: 132,
    src: "sidhu%20moose%20wala%20songs/singles_12_0008.m4a",
    banner: "assets/images/tracks/track_285.jpg",
    desc: "Fiery lyrical exchange between Jenny Johal and Sidhu Moose Wala over The Kidd's bouncy production."
  },
  {
    id: 286,
    num: "13",
    album: "sidhu-singles",
    title: "Neal",
    subtitle: "Unrelenting Rhythm & Heavy Beats",
    tag: "UNDERGROUND DRILL",
    artist: "Sidhu Moose Wala • Mxrci",
    duration: "03:20",
    durationSec: 200,
    src: "sidhu%20moose%20wala%20songs/singles_13_neal.m4a",
    banner: "assets/images/tracks/track_286.jpg",
    desc: "Mxrci's punchy percussion and Sidhu's commanding delivery creating an instant playlist staple."
  },
  {
    id: 287,
    num: "14",
    album: "sidhu-singles",
    title: "Phantom Ferrari (Sukhx Remix)",
    subtitle: "Luxury Supercar Heavy Bassline Fusion",
    tag: "CLUB REMIX",
    artist: "Sidhu Moose Wala • Sukhx Music",
    duration: "04:37",
    durationSec: 277,
    src: "sidhu%20moose%20wala%20songs/singles_14_phantom_ferrari.m4a",
    banner: "assets/images/tracks/track_287.jpg",
    desc: "Heavy subwoofer bass remix blending high luxury supercar motifs with Sidhu's iconic vocals."
  },
  {
    id: 288,
    num: "15",
    album: "sidhu-singles",
    title: "Dark Love (8D Slowed & Reverb Edition)",
    subtitle: "Spatial Immersive Midnight Soundscape",
    tag: "8D AUDIO",
    artist: "Sidhu Moose Wala • Bass Forms",
    duration: "04:24",
    durationSec: 264,
    src: "sidhu%20moose%20wala%20songs/singles_15_dark_love_8d.m4a",
    banner: "assets/images/tracks/track_288.jpg",
    desc: "Hypnotic 8D spatial audio mix swirling across headphone soundstages with slowed reverb aesthetics."
  },
  {
    id: 289,
    num: "16",
    album: "sidhu-singles",
    title: "Gaddi Meri Chaldi (Hauli Hauli Club Cut)",
    subtitle: "High-Tempo Punjabi Road Party Vibe",
    tag: "PARTY CUT",
    artist: "Sidhu Moose Wala • Music World",
    duration: "03:23",
    durationSec: 203,
    src: "sidhu%20moose%20wala%20songs/singles_16_gaddi_meri_chaldi.m4a",
    banner: "assets/images/tracks/track_289.jpg",
    desc: "An alternate energetic club-ready cut of the popular Hauli Hauli cruising anthem."
  },
  {
    id: 290,
    num: "17",
    album: "sidhu-singles",
    title: "Homicide (Studio Master Cut)",
    subtitle: "Pure Instrumental & Raw Vocal Energy",
    tag: "STUDIO MASTER",
    artist: "Sidhu Moose Wala • Big Boi Deep",
    duration: "03:31",
    durationSec: 211,
    src: "sidhu%20moose%20wala%20songs/singles_17_homicide_studio.m4a",
    banner: "assets/images/tracks/track_290.jpg",
    desc: "Crisp studio mastering delivering direct vocal clarity and heavy kicks for pure audio purists."
  },
  {
    id: 291,
    num: "18",
    album: "sidhu-singles",
    title: "Moose Print (Continuous EP Cut)",
    subtitle: "Seamless Extended 9-Minute Musical Journey",
    tag: "EP MEDLEY",
    artist: "Sidhu Moose Wala • Moose Print Records",
    duration: "08:55",
    durationSec: 535,
    src: "sidhu%20moose%20wala%20songs/singles_18_moose_print_ep.m4a",
    banner: "assets/images/tracks/track_291.jpg",
    desc: "A continuous seamless 9-minute compilation of tracks from the legendary Moose Print EP sessions."
  },
  {
    id: 292,
    title: 'Mentally Fragile to Mentally Strong',
    artist: 'Your World Within • Eddie Pinero',
    src: 'Stronger%20Soul%20Motivation/01_mentally_fragile_to_mentally_strong.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '10:58',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'A transformative mindset talk guiding the shift from emotional vulnerability into unshakeable inner power.'
  },
  {
    id: 293,
    title: 'Listen to This Every Day',
    artist: 'Marcus Taylor • Motiversity',
    src: 'Stronger%20Soul%20Motivation/02_listen_to_this_every_day.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '08:22',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Marcus Taylor\'s thunderous daily wake-up call commanding discipline, focus, and refusal to surrender.'
  },
  {
    id: 294,
    title: 'Work Hard in Silence',
    artist: 'Motiversity & Marcus Taylor',
    src: 'Stronger%20Soul%20Motivation/03_work_hard_in_silence.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '08:16',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Powerful sermon on silencing excuses, grinding in dark rooms, and letting undeniable results speak for you.'
  },
  {
    id: 295,
    title: 'How to Stop Caring What People Think',
    artist: 'Wisdom National',
    src: 'Stronger%20Soul%20Motivation/04_how_to_stop_caring_what_people_think.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '00:56',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Sharp philosophical insights liberating your life from the paralyzing fear of other people\'s opinions.'
  },
  {
    id: 296,
    title: '10 Teachings of Krishna to Solve Every Problem',
    artist: 'Apurva Krishna',
    src: 'Stronger%20Soul%20Motivation/05_10_teachings_of_krishna.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '10:06',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Deep spiritual breakdown of Lord Krishna\'s eternal Gita principles to overcome fear, attachment, and despair.'
  },
  {
    id: 297,
    title: 'If You Have These Habits, Your Mind Is Sharp',
    artist: 'The Stoic',
    src: 'Stronger%20Soul%20Motivation/06_if_you_have_these_habits_mind_sharp.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '44:57',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'A profound 45-minute masterclass uncovering the cognitive habits of historically extraordinary thinkers.'
  },
  {
    id: 298,
    title: 'How To Get Rich: 5 Rules Every Rich Person Knows',
    artist: 'Sonu Sharma • Dipjay Studio',
    src: 'Stronger%20Soul%20Motivation/07_how_to_get_rich_5_rules.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '14:09',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Actionable wealth principles on compounding, cash flow management, and financial freedom psychology.'
  },
  {
    id: 299,
    title: 'Manifest with Law of Attraction',
    artist: 'Supernatural Brainwave Power',
    src: 'Stronger%20Soul%20Motivation/08_manifest_with_law_of_attraction.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '48:53',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Deep meditative theta brainwave soundscape engineered to reprogram the subconscious for manifestation.'
  },
  {
    id: 300,
    title: 'Study Without Distractions Tonight',
    artist: 'Focus Study Academy',
    src: 'Stronger%20Soul%20Motivation/09_study_without_distractions.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '02:17',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Hyper-focused acoustic concentration audio designed for long uninterrupted study and coding sprints.'
  },
  {
    id: 301,
    title: 'Shivam',
    artist: 'Rawal • Spy Boi',
    src: 'Stronger%20Soul%20Motivation/10_shivam_rawal_spy_boi.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '01:59',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Raw street poetry and rhythmic beats honoring the divine eternal cosmic energy of Shiva.'
  },
  {
    id: 302,
    title: 'Nobody (feat. Matthew West)',
    artist: 'Casting Crowns • Matthew West',
    src: 'Stronger%20Soul%20Motivation/11_nobody_casting_crowns.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '03:26',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'A heart-stirring acoustic harmony celebrating finding purpose through humility and serving a higher calling.'
  },
  {
    id: 303,
    title: 'Dubai: Stand-Up Comedy Special',
    artist: 'Anubhav Singh Bassi',
    src: 'Stronger%20Soul%20Motivation/12_dubai_standup_bassi.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '08:33',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Anubhav Singh Bassi\'s viral, uproarious stand-up narrative providing pure stress relief and laughter.'
  },
  {
    id: 304,
    title: 'The Facts About Intimacy & Health',
    artist: 'Dear Doctor • The Sexologist Podcast',
    src: 'Stronger%20Soul%20Motivation/13_the_sexologist_podcast.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '05:29',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Frank, evidence-backed medical and intimacy wellness discussions breaking myths on adult health.'
  },
  {
    id: 305,
    title: 'Kesariya X Apna Bana Le (Acoustic Cover)',
    artist: 'Jemimah Rodrigues',
    src: 'Stronger%20Soul%20Motivation/14_kesariya_x_apna_bana_le_jemimah.m4a',
    banner: 'assets/images/stronger_soul_album.jpg',
    duration: '01:28',
    category: 'soundtrack',
    album: 'stronger-soul',
    desc: 'Indian cricketer Jemimah Rodrigues\'s angelic unplugged acoustic guitar mashup of Kesariya and Apna Bana Le.'
  },
  // --- AUDIOBOOKSS LIBRARY (Backend Folder: AudioBookss/ + GitHub Release v2.0-audiobooks) ---
  {
    id: 306,
    title: 'The 7 Habits of Highly Effective People',
    artist: 'Stephen R. Covey',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_01.m4a',
    fallbackSrc: 'AudioBookss/9mrHr7n8tnAJ7117Fati+ALy6x4JL1O8.m4a',
    banner: 'assets/images/audiobooks/book_01.jpg',
    duration: '1h 01m',
    durationSec: 3690,
    category: 'short',
    album: 'audiobookss',
    desc: 'The 7 Habits of Highly Effective People by Stephen R. Covey — Hindi Audiobook (1h 01m).'
  },
  {
    id: 307,
    title: 'The Subtle Art of Not Giving a F*ck',
    artist: 'Mark Manson',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_02.m4a',
    fallbackSrc: 'AudioBookss/sANoCbkwLA9xGxUFlzUK+Em2RLs4xiZA.m4a',
    banner: 'assets/images/audiobooks/book_02.jpg',
    duration: '1h 01m',
    durationSec: 3660,
    category: 'short',
    album: 'audiobookss',
    desc: 'The Subtle Art of Not Giving a F*ck by Mark Manson — Hindi Audiobook (1h 01m).'
  },
  {
    id: 308,
    title: 'Sapiens: A Brief History of Humankind',
    artist: 'Yuval Noah Harari',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_03.m4a',
    fallbackSrc: 'AudioBookss/wYt4vlyo7N2R0UZ1lkME+2onjwnDxst0.m4a',
    banner: 'assets/images/audiobooks/book_03.jpg',
    duration: '1h 12m',
    durationSec: 4320,
    category: 'short',
    album: 'audiobookss',
    desc: 'Sapiens: A Brief History of Humankind by Yuval Noah Harari — Hindi Audiobook (1h 12m).'
  },
  {
    id: 309,
    title: 'Think Like a Monk',
    artist: 'Jay Shetty',
    origin: 'indian',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_04.m4a',
    fallbackSrc: 'AudioBookss/OeJobM9AfDxAx28gpeKP+hxsPBjvybL4.m4a',
    banner: 'assets/images/audiobooks/book_04.jpg',
    duration: '1h 13m',
    durationSec: 4362,
    category: 'short',
    album: 'audiobookss',
    desc: 'Think Like a Monk by Jay Shetty — Train your mind for peace and purpose (1h 13m).'
  },
  {
    id: 310,
    title: 'How to Talk to the Universe',
    artist: 'Manifestation Series',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_05.m4a',
    fallbackSrc: 'AudioBookss/2ah3SRCaNHTpK4g9TTI8+QWvBvDeB7aw.m4a',
    banner: 'assets/images/audiobooks/book_05.jpg',
    duration: '1h 13m',
    durationSec: 4398,
    category: 'short',
    album: 'audiobookss',
    desc: 'How to Talk to the Universe — Full-length English Audiobook (1h 13m).'
  },
  {
    id: 311,
    title: 'Deep Work',
    artist: 'Cal Newport',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_06.m4a',
    fallbackSrc: 'AudioBookss/64AA9klsGcegf2YiJZzV+26kbrMfb6kg.m4a',
    banner: 'assets/images/audiobooks/book_06.jpg',
    duration: '1h 52m',
    durationSec: 6696,
    category: 'short',
    album: 'audiobookss',
    desc: 'Deep Work: Rules for Focused Success in a Distracted World by Cal Newport (1h 52m).'
  },
  {
    id: 312,
    title: "Man's Search for Meaning",
    artist: 'Viktor E. Frankl',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_07.m4a',
    fallbackSrc: 'AudioBookss/HXscVzfxBzRP8RuZBLpH+AHlSuYkNgm8.m4a',
    banner: 'assets/images/audiobooks/book_07.jpg',
    duration: '2h 17m',
    durationSec: 8214,
    category: 'medium',
    album: 'audiobookss',
    desc: "Man's Search for Meaning by Viktor E. Frankl — Hindi Audiobook (2h 17m)."
  },
  {
    id: 313,
    title: 'Communication Mastery',
    artist: 'Psychology & Influence',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_08.m4a',
    fallbackSrc: 'AudioBookss/27itz9rHzg1AcV2IzOjO+-FIcgjCHR_o.m4a',
    banner: 'assets/images/audiobooks/book_08.jpg',
    duration: '2h 28m',
    durationSec: 8850,
    category: 'medium',
    album: 'audiobookss',
    desc: 'Communication Mastery: The Psychology of Influence & Persuasion (2h 28m).'
  },
  {
    id: 314,
    title: 'Ikigai: The Japanese Secret to a Long and Happy Life',
    artist: 'Hector Garcia & Francesc Miralles',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_09.m4a',
    fallbackSrc: 'AudioBookss/b4q6xkl0IZicg9oAV9Yt+G4f7R7LQUJY.m4a',
    banner: 'assets/images/audiobooks/book_09.jpg',
    duration: '3h 14m',
    durationSec: 11658,
    category: 'medium',
    album: 'audiobookss',
    desc: 'Ikigai: The Japanese Secret to a Long and Happy Life — Hindi Audiobook (3h 14m).'
  },
  {
    id: 315,
    title: 'Atomic Habits',
    artist: 'James Clear',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_10.m4a',
    fallbackSrc: 'AudioBookss/2XuxvMqbMWWvvs8IpUBD+r0GUxrLFo9E.m4a',
    banner: 'assets/images/audiobooks/book_10.jpg',
    duration: '3h 28m',
    durationSec: 12450,
    category: 'medium',
    album: 'audiobookss',
    desc: 'Atomic Habits by James Clear — Tiny Changes, Remarkable Results (3h 28m).'
  },
  {
    id: 316,
    title: 'The Power of Habit',
    artist: 'Charles Duhigg',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_11.m4a',
    fallbackSrc: 'AudioBookss/JnNTjS6UGpkooW6yhpZy+kzgEEYnd5Fk.m4a',
    banner: 'assets/images/audiobooks/book_11.jpg',
    duration: '3h 32m',
    durationSec: 12738,
    category: 'medium',
    album: 'audiobookss',
    desc: 'The Power of Habit by Charles Duhigg — Why We Do What We Do (3h 32m).'
  },
  {
    id: 317,
    title: 'The Psychology of Money',
    artist: 'Morgan Housel',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_12.m4a',
    fallbackSrc: 'AudioBookss/ZVhUlEpULhah1s4454He+GrleebzYOl8.m4a',
    banner: 'assets/images/audiobooks/book_12.jpg',
    duration: '3h 47m',
    durationSec: 13608,
    category: 'medium',
    album: 'audiobookss',
    desc: 'The Psychology of Money by Morgan Housel — Timeless Lessons on Wealth (3h 47m).'
  },
  {
    id: 318,
    title: 'How to Win Friends and Influence People',
    artist: 'Dale Carnegie',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_13.m4a',
    fallbackSrc: 'AudioBookss/d2zCN0WIs0KfWnspXzsE+0LWBcZEqepA.m4a',
    banner: 'assets/images/audiobooks/book_13.jpg',
    duration: '3h 58m',
    durationSec: 14292,
    category: 'medium',
    album: 'audiobookss',
    desc: 'How to Win Friends and Influence People by Dale Carnegie — Hindi Audiobook (3h 58m).'
  },
  {
    id: 319,
    title: 'Shrimad Bhagwat Mahapuran',
    artist: 'Maharishi Vedavyasa',
    origin: 'indian',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_14.m4a',
    fallbackSrc: 'AudioBookss/k4Wy3chsAsGDfTT37bGa+1dX4sL9wWpM.m4a',
    banner: 'assets/images/audiobooks/book_14.jpg',
    duration: '5h 38m',
    durationSec: 20256,
    category: 'epic',
    album: 'audiobookss',
    desc: 'Shrimad Bhagwat Mahapuran (Bhagavatam Mahatmya) — Hindi Devotional Audiobook (5h 38m).'
  },
  {
    id: 320,
    title: 'Rich Dad Poor Dad',
    artist: 'Robert T. Kiyosaki',
    origin: 'foreign',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_15.m4a',
    fallbackSrc: 'AudioBookss/Cu4q3qBSxPeWS4VOlwAO+wp7Lz1svVro.m4a',
    banner: 'assets/images/audiobooks/book_15.jpg',
    duration: '6h 08m',
    durationSec: 22068,
    category: 'epic',
    album: 'audiobookss',
    desc: 'Rich Dad Poor Dad by Robert T. Kiyosaki — Unabridged Audiobook (6h 08m).'
  },
  {
    id: 321,
    title: 'Bhagavad Gita (Geeta Saar)',
    artist: 'Shailendra Bharti',
    origin: 'indian',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-audiobooks/audiobook_16.m4a',
    fallbackSrc: 'AudioBookss/VaLZIm4xporEqY3BmVAx+28sptQICKCk.m4a',
    banner: 'assets/images/audiobooks/book_16.jpg',
    duration: '14h 17m',
    durationSec: 51396,
    category: 'epic',
    album: 'audiobookss',
    desc: 'Shrimad Bhagavad Gita (Geeta Saar) by Shailendra Bharti — Complete Unabridged Edition (14h 17m).'
  },
  // --- POADCASTS LIBRARY (Backend Folder: Poadcasts/ + GitHub Release v2.0-podcasts) ---
  {
    id: 322,
    title: 'Horror & Science Of Indian Jungles ft. Vivek Awasthi',
    artist: 'The Ranveer Show (TRS)',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-podcasts/podcast_01.m4a',
    fallbackSrc: 'Poadcasts/ECeWvLZg1kplLFjuAaWy+qJ1BEL1KQew.m4a',
    banner: 'assets/images/podcasts/pod_01.jpg',
    duration: '1h 44m',
    durationSec: 6271,
    category: 'society',
    album: 'poadcasts',
    desc: 'Vivek Awasthi on The Ranveer Show — Secrets of Indian Jungles, Night Safaris & Wildlife.'
  },
  {
    id: 323,
    title: 'Next Big Business Idea & Making Money | Udit Chawla',
    artist: 'Figuring Out with Raj Shamani',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-podcasts/podcast_02.m4a',
    fallbackSrc: 'Poadcasts/Sl39ofWmCnsRgviI3lwu+KmZKA_DG4-0.m4a',
    banner: 'assets/images/podcasts/pod_02.jpg',
    duration: '1h 31m',
    durationSec: 5459,
    category: 'business',
    album: 'poadcasts',
    desc: 'Udit Chawla on Figuring Out — How to find market gaps and build a category-king business.'
  },
  {
    id: 324,
    title: "Billionaire Brain Secrets & Rewiring Your Mind | Dr. Sweta Adatia",
    artist: 'Figuring Out with Raj Shamani',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-podcasts/podcast_03.m4a',
    fallbackSrc: 'Poadcasts/ll0xfl2sAtZFxGPhH1aL+fHBR1j1kJ1I.m4a',
    banner: 'assets/images/podcasts/pod_03.jpg',
    duration: '1h 45m',
    durationSec: 6309,
    category: 'business',
    album: 'poadcasts',
    desc: 'Neurologist Dr. Sweta Adatia shares brain-rewiring habits, morning routines, and focus science.'
  },
  {
    id: 325,
    title: "Inside India's Bureaucracy: UPSC, IAS & Corruption | Amit Kilhor",
    artist: 'Figuring Out with Raj Shamani',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-podcasts/podcast_04.m4a',
    fallbackSrc: 'Poadcasts/uEttPxwsXCqwUDyTYlkO+6FNRVY2vYXw.m4a',
    banner: 'assets/images/podcasts/pod_04.jpg',
    duration: '1h 34m',
    durationSec: 5642,
    category: 'society',
    album: 'poadcasts',
    desc: "Amit Kilhor reveals the untold reality of UPSC coaching, IAS power, and India's bureaucracy."
  },
  {
    id: 326,
    title: 'Vijay & Rashmika Unfiltered: Love Story & Cinema',
    artist: 'The Prakhar Gupta Experience (PGX)',
    src: 'https://github.com/sandflix/sandflix/releases/download/v2.0-podcasts/podcast_05.m4a',
    fallbackSrc: 'Poadcasts/wbQBSIQ97G4NY5RBr908+5jlDBdjz_3w.m4a',
    banner: 'assets/images/podcasts/pod_05.jpg',
    duration: '1h 05m',
    durationSec: 3909,
    category: 'cinema',
    album: 'poadcasts',
    desc: 'Vijay Deverakonda and Rashmika Mandanna open up about their journey, love story, and cinema.'
  }
];

function renderAudiobookCardsHtml(books) {
  return books.map((book) => `
    <article class="spotify-music-card audiobook-card" id="abCard${book.id}" onclick="playOSTTrack(${book.id})" title="Play ${book.title}">
      <div class="spotify-card-img-wrap">
        <img src="${book.banner}" alt="${book.title}" class="spotify-card-img" loading="lazy" decoding="async">
        <button class="spotify-card-play" onclick="event.stopPropagation(); playOSTTrack(${book.id});" aria-label="Play ${book.title}">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
        </button>
      </div>
      <div class="spotify-card-body">
        <h3 class="spotify-card-title">${book.title}</h3>
        <p class="spotify-card-sub">${book.artist} &bull; ${book.duration}</p>
      </div>
    </article>
  `).join('');
}

function renderAudiobooksList(filterKey) {
  if (Array.isArray(window.SANDFLIX_500_AUDIOBOOKS) && !window.__sandflix500BooksRegistered) {
    window.__sandflix500BooksRegistered = true;
    const existingIds = new Set(OST_TRACKS.map(t => t.id));
    window.SANDFLIX_500_AUDIOBOOKS.forEach(b => {
      if (!existingIds.has(b.id)) {
        existingIds.add(b.id);
        OST_TRACKS.push(b);
      }
    });
  }

  const container = document.getElementById('audiobooksTracklist');
  if (!container) return;
  filterKey = filterKey || 'all';

  const allBooks = OST_TRACKS.filter(t => {
    if (t.album !== 'audiobookss') return false;
    if (filterKey === 'all') return true;
    if (filterKey === 'indian' || filterKey === 'foreign') return t.origin === filterKey;
    if (filterKey === 'hindi' || filterKey === 'english') return (t.lang || (t.origin === 'indian' ? 'hindi' : 'english')) === filterKey;
    if (['self-help', 'business', 'fiction', 'mythology', 'biography', 'classics'].includes(filterKey)) {
      return t.genre === filterKey;
    }
    return t.category === filterKey;
  });

  const hindiBooks = allBooks.filter(b => (b.lang || (b.origin === 'indian' ? 'hindi' : 'english')) === 'hindi');
  const englishBooks = allBooks.filter(b => (b.lang || (b.origin === 'indian' ? 'hindi' : 'english')) === 'english');

  let html = '';
  if (filterKey === 'indian' || filterKey === 'foreign') {
    const indianBooks = allBooks.filter(b => b.origin === 'indian');
    const foreignBooks = allBooks.filter(b => b.origin === 'foreign');
    if (indianBooks.length) {
      html += `
        <section class="audiobooks-section-block" aria-label="Indian Audiobooks">
          <div class="audiobooks-section-header">
            <h3 class="audiobooks-section-title">Indian Audiobooks</h3>
            <span class="audiobooks-section-count">${indianBooks.length} Books</span>
          </div>
          <div class="audiobooks-cards-grid">${renderAudiobookCardsHtml(indianBooks)}</div>
        </section>
      `;
    }
    if (foreignBooks.length) {
      html += `
        <section class="audiobooks-section-block" aria-label="Foreign Audiobooks">
          <div class="audiobooks-section-header">
            <h3 class="audiobooks-section-title">Foreign Audiobooks</h3>
            <span class="audiobooks-section-count">${foreignBooks.length} Books</span>
          </div>
          <div class="audiobooks-cards-grid">${renderAudiobookCardsHtml(foreignBooks)}</div>
        </section>
      `;
    }
  } else {
    if (hindiBooks.length) {
      html += `
        <section class="audiobooks-section-block" aria-label="Hindi Audiobooks">
          <div class="audiobooks-section-header">
            <h3 class="audiobooks-section-title">Hindi Audiobooks</h3>
            <span class="audiobooks-section-count">${hindiBooks.length} Books</span>
          </div>
          <div class="audiobooks-cards-grid">${renderAudiobookCardsHtml(hindiBooks)}</div>
        </section>
      `;
    }
    if (englishBooks.length) {
      html += `
        <section class="audiobooks-section-block" aria-label="English Audiobooks">
          <div class="audiobooks-section-header">
            <h3 class="audiobooks-section-title">English Audiobooks</h3>
            <span class="audiobooks-section-count">${englishBooks.length} Books</span>
          </div>
          <div class="audiobooks-cards-grid">${renderAudiobookCardsHtml(englishBooks)}</div>
        </section>
      `;
    }
  }
  container.innerHTML = html;
}

function filterAudiobooks(filterKey, btnEl) {
  document.querySelectorAll('#audiobooksFilterChips .sandify-s-chip').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderAudiobooksList(filterKey);
}

function toggleAudiobookCategoryDropdown(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('audiobookCatDropdownMenu');
  const btn = document.getElementById('audiobookCatDropdownBtn');
  if (!menu) return;
  const open = menu.classList.toggle('show');
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function selectAudiobookCategory(filterKey, label, el) {
  filterKey = filterKey || 'all';
  const menu = document.getElementById('audiobookCatDropdownMenu');
  const allBtn = document.getElementById('audiobookAllChip');
  const catBtn = document.getElementById('audiobookCatDropdownBtn');
  const lblEl = document.getElementById('currentAudiobookCatLabel');

  if (menu) menu.classList.remove('show');
  if (catBtn) catBtn.setAttribute('aria-expanded', 'false');

  document.querySelectorAll('#audiobooksFilterChips .sandify-s-chip[data-ab-cat]').forEach(chip => {
    chip.classList.toggle('active', chip.getAttribute('data-ab-cat') === filterKey);
  });

  if (filterKey === 'all') {
    if (allBtn) allBtn.classList.add('active');
    if (catBtn) catBtn.classList.remove('active');
    if (lblEl) lblEl.textContent = 'Categories';
  } else {
    if (allBtn) allBtn.classList.remove('active');
    if (catBtn) catBtn.classList.add('active');
    if (lblEl) lblEl.textContent = label || 'Categories';
  }

  if (menu) {
    menu.querySelectorAll('a').forEach(a => a.classList.remove('active'));
    if (el && el.tagName === 'A') {
      el.classList.add('active');
    } else {
      const targetLink = Array.from(menu.querySelectorAll('a')).find(a =>
        (a.getAttribute('onclick') || '').indexOf(`'${filterKey}'`) !== -1
      );
      if (targetLink) targetLink.classList.add('active');
    }
  }

  renderAudiobooksList(filterKey);
}

document.addEventListener('click', (e) => {
  const dd = document.getElementById('audiobookCatDropdown');
  const menu = document.getElementById('audiobookCatDropdownMenu');
  const btn = document.getElementById('audiobookCatDropdownBtn');
  if (dd && menu && menu.classList.contains('show') && !dd.contains(e.target)) {
    menu.classList.remove('show');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
});

window.renderAudiobooksList = renderAudiobooksList;
window.filterAudiobooks = filterAudiobooks;
window.toggleAudiobookCategoryDropdown = toggleAudiobookCategoryDropdown;
window.selectAudiobookCategory = selectAudiobookCategory;
// Deferred until Sandify data bundle loads via ensureSandifyDataLoaded()

const RAJ_SHAMANI_CHANNEL_ID = 'UCzwCEE_PchiBULMnAJqhGVg';
let RAJ_SHAMANI_YT_PODCASTS = [
  {
    videoId: 'S3HBv7aFrjc',
    title: "What's Next For The World: Heatwaves, Water Crisis & Pollution | Sunita Narain | FO593",
    artist: 'Raj Shamani',
    published: '2026-11-26',
    banner: 'https://i.ytimg.com/vi/S3HBv7aFrjc/maxresdefault.jpg'
  },
  {
    videoId: 'KmZKA_DG4-0',
    title: 'How To Find Business Ideas, Identify Market Gaps & Make Money | Udit Chawla | FO592',
    artist: 'Raj Shamani',
    published: '2026-11-24',
    banner: 'https://i.ytimg.com/vi/KmZKA_DG4-0/maxresdefault.jpg'
  },
  {
    videoId: '8C32XBcvfh8',
    title: 'How Shadow Economy Shapes Trade, Politics, Money & Power | Mariana Van Zeller | FO591',
    artist: 'Raj Shamani',
    published: '2026-11-21',
    banner: 'https://i.ytimg.com/vi/8C32XBcvfh8/maxresdefault.jpg'
  },
  {
    videoId: '8ETRd0mgWAI',
    title: 'How Successful People Train Their Brain Differently | Dr. Daniel Amen | FO590',
    artist: 'Raj Shamani',
    published: '2026-11-19',
    banner: 'https://i.ytimg.com/vi/8ETRd0mgWAI/maxresdefault.jpg'
  },
  {
    videoId: '8ol3j7o1U7o',
    title: 'Why AI Will Replace These Jobs: The Skills You Need Next | Sachin Puri | FO589',
    artist: 'Raj Shamani',
    published: '2026-11-16',
    banner: 'https://i.ytimg.com/vi/8ol3j7o1U7o/maxresdefault.jpg'
  },
  {
    videoId: 'BgeNDG5jD60',
    title: 'Why People Ignore You: The Communication Mistakes You Need To Fix | Vinh Giang | FO588',
    artist: 'Raj Shamani',
    published: '2026-11-14',
    banner: 'https://i.ytimg.com/vi/BgeNDG5jD60/maxresdefault.jpg'
  },
  {
    videoId: 'n26Q0SA7z5c',
    title: 'How To Market Anything In 2027: Creators, Triggers & Communities | Kent Yoshimura | FO587',
    artist: 'Raj Shamani',
    published: '2026-11-12',
    banner: 'https://i.ytimg.com/vi/n26Q0SA7z5c/maxresdefault.jpg'
  },
  {
    videoId: 'g9zGQdrAlMw',
    title: 'Psychology Of Billionaires, Extreme Ambition & Secrets Of Success | Joe Hudson | FO586',
    artist: 'Raj Shamani',
    published: '2026-11-09',
    banner: 'https://i.ytimg.com/vi/g9zGQdrAlMw/maxresdefault.jpg'
  },
  {
    videoId: '6FNRVY2vYXw',
    title: "Inside India's Bureaucracy: UPSC, IAS, Corruption & Political Power | Amit Kilhor | FO520",
    artist: 'Raj Shamani',
    published: '2026-09-18',
    banner: 'https://i.ytimg.com/vi/6FNRVY2vYXw/maxresdefault.jpg'
  },
  {
    videoId: 'fHBR1j1kJ1I',
    title: "Billionaire's Brain vs Your Brain: Morning Routine, Focus & Addiction | Dr. Sweta Adatia | FO403",
    artist: 'Raj Shamani',
    published: '2025-11-10',
    banner: 'https://i.ytimg.com/vi/fHBR1j1kJ1I/maxresdefault.jpg'
  },
  {
    videoId: 'gHQo3UafM54',
    title: 'Sunil Chhetri On Indian Football, Retirement, Love Life, Family & Virat Kohli | FO223',
    artist: 'Raj Shamani',
    published: '2024-07-04',
    banner: 'https://i.ytimg.com/vi/gHQo3UafM54/maxresdefault.jpg'
  },
  {
    videoId: 'k7EJ_9gaWPA',
    title: 'Diljit Dosanjh On Music, Love Life, Childhood, Bollywood, Money & India | FO215',
    artist: 'Raj Shamani',
    published: '2024-06-15',
    banner: 'https://i.ytimg.com/vi/k7EJ_9gaWPA/maxresdefault.jpg'
  },
  {
    videoId: 'oxhs_C9yPhs',
    title: 'Kartik Aaryan On His Dating Life, Money, Cars, Bollywood & Chandu Champion | FO213',
    artist: 'Raj Shamani',
    published: '2024-06-11',
    banner: 'https://i.ytimg.com/vi/oxhs_C9yPhs/maxresdefault.jpg'
  },
  {
    videoId: 'X5Re2M9Lcq8',
    title: 'The Chainsmokers On Music, Love, Money, Coldplay & India | FO211',
    artist: 'Raj Shamani',
    published: '2024-06-06',
    banner: 'https://i.ytimg.com/vi/X5Re2M9Lcq8/maxresdefault.jpg'
  }
];
let RAJ_SHAMANI_POPULAR_PODCASTS = [
  {
    videoId: 'E3oG313_kps',
    title: "Khan Sir Podcast: India vs China, Pakistan, Bihar's Reality & Geopolitics | FO343",
    artist: 'Raj Shamani • 41.8M views',
    published: '2025',
    banner: 'https://i.ytimg.com/vi/E3oG313_kps/maxresdefault.jpg'
  },
  {
    videoId: 'x63HCoDfAhQ',
    title: 'Protecting the President: Security, VIP Threats & ADC Life | Major Rishabh | FO560',
    artist: 'Raj Shamani • 41.6M views',
    published: '2026',
    banner: 'https://i.ytimg.com/vi/x63HCoDfAhQ/maxresdefault.jpg'
  },
  {
    videoId: 'MdeQMVBuGgY',
    title: 'Vijay Mallya Podcast: Rise & Downfall Of Kingfisher Airlines, Loans & RCB | FO364',
    artist: 'Raj Shamani • 31.9M views',
    published: '2025',
    banner: 'https://i.ytimg.com/vi/MdeQMVBuGgY/maxresdefault.jpg'
  },
  {
    videoId: 'Z1GnEgCcCWE',
    title: 'Indian Spy: Dark Reality China, Weapons, Commando Training & Jail | Lucky Bisht | FO198',
    artist: 'Raj Shamani • 28.2M views',
    published: '2024',
    banner: 'https://i.ytimg.com/vi/Z1GnEgCcCWE/maxresdefault.jpg'
  },
  {
    videoId: 'Y566_T-YlNQ',
    title: 'Andrew Huberman: Become Mentally Dangerous With These Daily Habits | FO556',
    artist: 'Raj Shamani • 21.0M views',
    published: '2026',
    banner: 'https://i.ytimg.com/vi/Y566_T-YlNQ/maxresdefault.jpg'
  },
  {
    videoId: '4Vz6L8B73i4',
    title: "Neuroscientist's Guide To 10X Your Focus & Memory | Dr Sahar Yousef | FO559",
    artist: 'Raj Shamani • 18.7M views',
    published: '2026',
    banner: 'https://i.ytimg.com/vi/4Vz6L8B73i4/maxresdefault.jpg'
  },
  {
    videoId: 'VAtgcFtqIqw',
    title: 'Khan Sir on World War 3, India vs Pakistan, China, Trump & Epstein Files | FO485',
    artist: 'Raj Shamani • 16.6M views',
    published: '2026',
    banner: 'https://i.ytimg.com/vi/VAtgcFtqIqw/maxresdefault.jpg'
  },
  {
    videoId: 'JepLZh_dMeY',
    title: 'Dr. Cuterus On Health, Science, Wellness & Myths | FO147',
    artist: 'Raj Shamani • 14.8M views',
    published: '2023',
    banner: 'https://i.ytimg.com/vi/JepLZh_dMeY/maxresdefault.jpg'
  },
  {
    videoId: 'MNbfiDXZBsg',
    title: 'PARA SFs, Indian Army, Weapons & Dangerous Missions ft. Col. Shivender Kanwar | FO239',
    artist: 'Raj Shamani • 14.6M views',
    published: '2024',
    banner: 'https://i.ytimg.com/vi/MNbfiDXZBsg/maxresdefault.jpg'
  },
  {
    videoId: '9QXCkMTbrSk',
    title: 'President of France on Trump, India, Modi, Tech & Future | H.E. Emmanuel Macron | FO473',
    artist: 'Raj Shamani • 13.8M views',
    published: '2026',
    banner: 'https://i.ytimg.com/vi/9QXCkMTbrSk/maxresdefault.jpg'
  },
  {
    videoId: 'Q3mlNjnRO8w',
    title: 'India, Geopolitics, International Relations, US Visa & PM Modi | Dr S Jaishankar | FO176',
    artist: 'Raj Shamani • 12.6M views',
    published: '2024',
    banner: 'https://i.ytimg.com/vi/Q3mlNjnRO8w/maxresdefault.jpg'
  },
  {
    videoId: 'M8ICGx4p0lA',
    title: 'Zakir Khan On Parents, Relationship, Bollywood, Success & Money | FO148',
    artist: 'Raj Shamani • 9.1M views',
    published: '2023',
    banner: 'https://i.ytimg.com/vi/M8ICGx4p0lA/maxresdefault.jpg'
  },
  {
    videoId: 'b9-Mxcoxx-Q',
    title: 'Tihar Jail, Criminals, Smuggling & VIP Treatment | Jailor Deepak | FO175',
    artist: 'Raj Shamani • 9.1M views',
    published: '2024',
    banner: 'https://i.ytimg.com/vi/b9-Mxcoxx-Q/maxresdefault.jpg'
  },
  {
    videoId: 'kJKD-E9Ipi0',
    title: 'Bharti Singh On Trolls, Body Shaming, Comedy, Family & Kapil Sharma | FO396',
    artist: 'Raj Shamani • 8.6M views',
    published: '2025',
    banner: 'https://i.ytimg.com/vi/kJKD-E9Ipi0/maxresdefault.jpg'
  }
];
let currentPodcastFilter = 'all';
let sandifyYtPlayer = null;
let sandifyYtApiPromise = null;
let sandifyYtTimer = null;
let sandifyYtPendingVideoId = null;
let sandifyYtShouldPlay = false;
let sandifyBgKeepAliveAudio = null;
let lastClickedPodcastCardEl = null;
let sandifyYtControlsHideTimer = null;
let sandifyYtLastTapTime = 0;
let sandifyYtLastTapZone = '';
let sandifyYtTapTimeout = null;
let sandifyYtTouchLocked = false;
let sandifyYtAudioMode = false;
let sandifyYtCaptionsOn = false;
let sandifyYtSleepTimer = null;
let sandifyYtSleepMinutes = 0;
const SANDIFY_YT_SLEEP_OPTIONS = [0, 15, 30, 60, -1];
let sandifyYtSleepIdx = 0;
const SANDIFY_YT_QUALITIES = ['default', 'hd1080', 'hd720', 'large', 'medium'];
const SANDIFY_YT_QUALITY_LABELS = { default: 'Auto', hd1080: '1080p', hd720: '720p', large: '480p', medium: '360p' };
let sandifyYtQualityIdx = 0;

function showSandifyYtToast(msg) {
  const el = document.getElementById('sandifyYtToast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => { el.style.display = 'none'; }, 2400);
}

function showSandifyYtControlsTemp() {
  const shell = document.getElementById('sandifyWatchPlayerShell');
  if (!shell) return;
  shell.classList.add('controls-visible');
  clearTimeout(sandifyYtControlsHideTimer);
  sandifyYtControlsHideTimer = setTimeout(() => {
    shell.classList.remove('controls-visible');
  }, 3200);
}

function hideSandifyYtControlsTemp() {
  const shell = document.getElementById('sandifyWatchPlayerShell');
  if (!shell) return;
  clearTimeout(sandifyYtControlsHideTimer);
  shell.classList.remove('controls-visible');
}

function triggerSandifySeekRipple(side) {
  const el = document.getElementById(side === 'left' ? 'sandifyYtSeekLeft' : 'sandifyYtSeekRight');
  if (!el) return;
  el.classList.add('show');
  clearTimeout(el._ripTimer);
  el._ripTimer = setTimeout(() => el.classList.remove('show'), 550);
}

function handleSandifyYtOverlayTap(event) {
  if (sandifyYtTouchLocked) {
    const unlockBtn = document.getElementById('sandifyYtUnlockBtn');
    if (unlockBtn) {
      unlockBtn.style.display = 'inline-flex';
      clearTimeout(unlockBtn._hideT);
      unlockBtn._hideT = setTimeout(() => { if (sandifyYtTouchLocked) unlockBtn.style.display = 'none'; }, 2500);
    }
    return;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  const relX = (event.clientX - rect.left) / Math.max(1, rect.width);
  const zone = relX < 0.33 ? 'left' : (relX > 0.67 ? 'right' : 'center');
  const now = Date.now();

  if (now - sandifyYtLastTapTime < 300 && zone === sandifyYtLastTapZone && zone !== 'center') {
    clearTimeout(sandifyYtTapTimeout);
    sandifyYtLastTapTime = 0;
    if (zone === 'left') {
      seekSandifyYtBy(-10);
      triggerSandifySeekRipple('left');
    } else {
      seekSandifyYtBy(10);
      triggerSandifySeekRipple('right');
    }
    showSandifyYtControlsTemp();
    return;
  }

  sandifyYtLastTapTime = now;
  sandifyYtLastTapZone = zone;
  clearTimeout(sandifyYtTapTimeout);
  sandifyYtTapTimeout = setTimeout(() => {
    const isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    const shell = document.getElementById('sandifyWatchPlayerShell');
    if (isTouch && shell && !shell.classList.contains('controls-visible') && !shell.classList.contains('is-paused')) {
      showSandifyYtControlsTemp();
    } else {
      toggleSandifyYtPlay();
      showSandifyYtControlsTemp();
    }
  }, 240);
}

function handleSandifyYtDblClick(event) {
  if (sandifyYtTouchLocked) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const relX = (event.clientX - rect.left) / Math.max(1, rect.width);
  if (relX >= 0.33 && relX <= 0.67) {
    toggleSandifyYtFullscreen();
  }
}

function updateSandifyYtHoverTime(event) {
  const row = document.getElementById('sandifyYtProgressRow');
  const tip = document.getElementById('sandifyYtHoverTime');
  if (!row || !tip || !sandifyYtPlayer || typeof sandifyYtPlayer.getDuration !== 'function') return;
  const dur = sandifyYtPlayer.getDuration() || 0;
  if (dur <= 0) return;
  const rect = row.getBoundingClientRect();
  const pct = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(1, rect.width)));
  tip.textContent = formatYtSec(pct * dur);
  tip.style.left = `${(pct * 100).toFixed(1)}%`;
  tip.style.display = 'block';
}

function hideSandifyYtHoverTime() {
  const tip = document.getElementById('sandifyYtHoverTime');
  if (tip) tip.style.display = 'none';
}

function toggleSandifyYtTouchLock() {
  sandifyYtTouchLocked = !sandifyYtTouchLocked;
  const shell = document.getElementById('sandifyWatchPlayerShell');
  const unlockBtn = document.getElementById('sandifyYtUnlockBtn');
  if (shell) shell.classList.toggle('is-touch-locked', sandifyYtTouchLocked);
  if (unlockBtn) unlockBtn.style.display = sandifyYtTouchLocked ? 'inline-flex' : 'none';
  showSandifyYtToast(sandifyYtTouchLocked ? 'Screen Locked' : 'Screen Unlocked');
}

function toggleSandifyYtTheater() {
  const watchView = document.getElementById('sandifyPodcastWatchView');
  if (!watchView) return;
  const on = watchView.classList.toggle('is-theater');
  showSandifyYtToast(on ? 'Theater Mode On' : 'Theater Mode Off');
}

function toggleSandifyYtAudioMode() {
  sandifyYtAudioMode = !sandifyYtAudioMode;
  const shell = document.getElementById('sandifyWatchPlayerShell');
  const btn = document.getElementById('sandifyYtAudioModeBtn');
  if (shell) shell.classList.toggle('is-audio-mode', sandifyYtAudioMode);
  if (btn) btn.classList.toggle('is-active', sandifyYtAudioMode);
  showSandifyYtToast(sandifyYtAudioMode ? 'Audio Focus Mode On' : 'Video Mode On');
}

function cycleSandifyYtQuality() {
  sandifyYtQualityIdx = (sandifyYtQualityIdx + 1) % SANDIFY_YT_QUALITIES.length;
  const q = SANDIFY_YT_QUALITIES[sandifyYtQualityIdx];
  const label = SANDIFY_YT_QUALITY_LABELS[q] || 'Auto';
  if (sandifyYtPlayer && typeof sandifyYtPlayer.setPlaybackQuality === 'function') {
    sandifyYtPlayer.setPlaybackQuality(q);
  }
  const btn = document.getElementById('sandifyYtQualityBtn');
  if (btn) btn.textContent = label;
  showSandifyYtToast(`Quality: ${label}`);
}

function toggleSandifyYtCaptions() {
  sandifyYtCaptionsOn = !sandifyYtCaptionsOn;
  const btn = document.getElementById('sandifyYtCaptionsBtn');
  if (btn) btn.classList.toggle('is-active', sandifyYtCaptionsOn);
  try {
    if (sandifyYtPlayer && typeof sandifyYtPlayer.loadModule === 'function') {
      if (sandifyYtCaptionsOn) {
        sandifyYtPlayer.loadModule('captions');
        sandifyYtPlayer.setOption('captions', 'track', { languageCode: 'en' });
      } else {
        sandifyYtPlayer.unloadModule('captions');
      }
    }
  } catch (_) {}
  showSandifyYtToast(sandifyYtCaptionsOn ? 'Captions On' : 'Captions Off');
}

function cycleSandifyYtSleep() {
  clearTimeout(sandifyYtSleepTimer);
  sandifyYtSleepIdx = (sandifyYtSleepIdx + 1) % SANDIFY_YT_SLEEP_OPTIONS.length;
  sandifyYtSleepMinutes = SANDIFY_YT_SLEEP_OPTIONS[sandifyYtSleepIdx];
  const btn = document.getElementById('sandifyYtSleepBtn');
  if (sandifyYtSleepMinutes === 0) {
    if (btn) { btn.textContent = 'Sleep'; btn.classList.remove('is-active'); }
    showSandifyYtToast('Sleep Timer Off');
  } else if (sandifyYtSleepMinutes === -1) {
    if (btn) { btn.textContent = 'End'; btn.classList.add('is-active'); }
    showSandifyYtToast('Sleep: End of Episode');
  } else {
    if (btn) { btn.textContent = `${sandifyYtSleepMinutes}m`; btn.classList.add('is-active'); }
    showSandifyYtToast(`Sleep Timer: ${sandifyYtSleepMinutes} min`);
    sandifyYtSleepTimer = setTimeout(() => {
      sandifyYtShouldPlay = false;
      sandifyYtPlayer?.pauseVideo?.();
      stopSandifyBgKeepAlive();
      if (btn) { btn.textContent = 'Sleep'; btn.classList.remove('is-active'); }
      sandifyYtSleepIdx = 0;
      sandifyYtSleepMinutes = 0;
      showSandifyYtToast('Sleep Timer Paused Podcast');
    }, sandifyYtSleepMinutes * 60000);
  }
}

function getSavedSandifyPodcasts() {
  try { return JSON.parse(localStorage.getItem('sandify_saved_podcasts_v1') || '[]'); } catch (_) { return []; }
}

function updateSaveSandifyBtn(videoId) {
  const btn = document.getElementById('sandifyYtSaveBtn');
  const lbl = document.getElementById('sandifyYtSaveLabel');
  if (!btn || !lbl) return;
  const saved = getSavedSandifyPodcasts().includes(videoId);
  btn.classList.toggle('is-active', saved);
  lbl.textContent = saved ? 'Saved' : 'Save';
}

function toggleSaveSandifyYtPodcast() {
  if (!sandifyYtPendingVideoId) return;
  const list = getSavedSandifyPodcasts();
  const idx = list.indexOf(sandifyYtPendingVideoId);
  if (idx >= 0) {
    list.splice(idx, 1);
    showSandifyYtToast('Removed from Saved');
  } else {
    list.unshift(sandifyYtPendingVideoId);
    showSandifyYtToast('Episode Saved');
  }
  try { localStorage.setItem('sandify_saved_podcasts_v1', JSON.stringify(list.slice(0, 100))); } catch (_) {}
  updateSaveSandifyBtn(sandifyYtPendingVideoId);
}

let sandifyYtAutoplay = localStorage.getItem('sandify_yt_autoplay_v1') !== '0';
let sandifyYtLoop = false;
let sandifyWatchSideTab = 'upnext';

function toggleSandifyYtAutoplay() {
  sandifyYtAutoplay = !sandifyYtAutoplay;
  try { localStorage.setItem('sandify_yt_autoplay_v1', sandifyYtAutoplay ? '1' : '0'); } catch (_) {}
  const btn = document.getElementById('sandifyYtAutoplayBtn');
  if (btn) btn.classList.toggle('is-active', sandifyYtAutoplay);
  showSandifyYtToast(sandifyYtAutoplay ? 'Autoplay Next: On' : 'Autoplay Next: Off');
}

function toggleSandifyYtLoop() {
  sandifyYtLoop = !sandifyYtLoop;
  const btn = document.getElementById('sandifyYtLoopBtn');
  if (btn) btn.classList.toggle('is-active', sandifyYtLoop);
  showSandifyYtToast(sandifyYtLoop ? 'Loop Episode: On' : 'Loop Episode: Off');
}

function getSandifyYtBookmarksMap() {
  try { return JSON.parse(localStorage.getItem('sandify_yt_bookmarks_v1') || '{}'); } catch (_) { return {}; }
}

function renderSandifyYtBookmarks(videoId) {
  const row = document.getElementById('sandifyYtBookmarksRow');
  if (!row) return;
  const map = getSandifyYtBookmarksMap();
  const list = Array.isArray(map[videoId]) ? map[videoId] : [];
  if (!list.length) {
    row.style.display = 'none';
    row.innerHTML = '';
    return;
  }
  row.style.display = 'flex';
  row.innerHTML = list.map((sec) => `
    <span class="sandify-yt-bm-chip" onclick="sandifyYtPlayer && sandifyYtPlayer.seekTo && sandifyYtPlayer.seekTo(${sec}, true)">
      <span>&#128278; ${formatYtSec(sec)}</span>
      <button class="sandify-yt-bm-del" onclick="event.stopPropagation(); removeSandifyYtTimestampBookmark('${videoId}', ${sec});" title="Remove">&times;</button>
    </span>
  `).join('');
}

function addSandifyYtTimestampBookmark() {
  if (!sandifyYtPendingVideoId || !sandifyYtPlayer || typeof sandifyYtPlayer.getCurrentTime !== 'function') return;
  const sec = Math.floor(sandifyYtPlayer.getCurrentTime() || 0);
  const map = getSandifyYtBookmarksMap();
  const list = Array.isArray(map[sandifyYtPendingVideoId]) ? map[sandifyYtPendingVideoId] : [];
  if (!list.includes(sec)) {
    list.push(sec);
    list.sort((a, b) => a - b);
    map[sandifyYtPendingVideoId] = list.slice(0, 15);
    try { localStorage.setItem('sandify_yt_bookmarks_v1', JSON.stringify(map)); } catch (_) {}
  }
  renderSandifyYtBookmarks(sandifyYtPendingVideoId);
  showSandifyYtToast(`Bookmarked ${formatYtSec(sec)}`);
}

function removeSandifyYtTimestampBookmark(videoId, sec) {
  const map = getSandifyYtBookmarksMap();
  if (!Array.isArray(map[videoId])) return;
  map[videoId] = map[videoId].filter(s => s !== sec);
  try { localStorage.setItem('sandify_yt_bookmarks_v1', JSON.stringify(map)); } catch (_) {}
  renderSandifyYtBookmarks(videoId);
}

function recordSandifyYtHistory(videoId) {
  if (!videoId) return;
  try {
    const hist = JSON.parse(localStorage.getItem('sandify_yt_history_v1') || '[]').filter(v => v !== videoId);
    hist.unshift(videoId);
    localStorage.setItem('sandify_yt_history_v1', JSON.stringify(hist.slice(0, 30)));
  } catch (_) {}
}

function renderSandifyWatchSideList() {
  const upNextEl = document.getElementById('sandifyWatchUpNext');
  const titleEl = document.getElementById('sandifyWatchSideTitle');
  if (!upNextEl) return;
  const allEps = getAllSandifyYouTubeEpisodes();
  let items = [];
  if (sandifyWatchSideTab === 'saved') {
    if (titleEl) titleEl.textContent = 'Saved Podcasts';
    const savedIds = getSavedSandifyPodcasts();
    items = savedIds.map(id => allEps.find(e => e.videoId === id)).filter(Boolean);
  } else if (sandifyWatchSideTab === 'history') {
    if (titleEl) titleEl.textContent = 'Recently Played';
    try {
      const histIds = JSON.parse(localStorage.getItem('sandify_yt_history_v1') || '[]');
      items = histIds.map(id => allEps.find(e => e.videoId === id)).filter(Boolean);
    } catch (_) {}
  } else {
    if (titleEl) titleEl.textContent = 'Up Next';
    items = allEps.filter(ep => ep.videoId !== sandifyYtPendingVideoId).slice(0, 24);
  }
  upNextEl.innerHTML = items.length
    ? renderYouTubePodcastCardsHtml(items)
    : '<p style="color:rgba(255,255,255,0.6);font-size:0.85rem;padding:12px 4px;">No episodes here yet.</p>';
}

function switchSandifyWatchSideTab(tabKey, btnEl) {
  sandifyWatchSideTab = tabKey || 'upnext';
  document.querySelectorAll('.sandify-side-tab').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderSandifyWatchSideList();
}

function shareSandifyYtPodcast() {
  const titleEl = document.getElementById('ytPodcastPlayerTitle');
  const title = titleEl ? titleEl.textContent : 'Sandify Podcast';
  const url = window.location.href;
  if (navigator.share) {
    navigator.share({ title, text: `Listen to ${title} on Sandify`, url }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(`${title} — ${url}`).then(() => showSandifyYtToast('Link Copied')).catch(() => {});
  }
}

function saveSandifyYtResume(videoId, sec) {
  if (!videoId || sec < 5) return;
  try {
    const map = JSON.parse(localStorage.getItem('sandify_yt_resume_v1') || '{}');
    map[videoId] = Math.floor(sec);
    localStorage.setItem('sandify_yt_resume_v1', JSON.stringify(map));
  } catch (_) {}
}

function getSandifyYtResume(videoId) {
  try {
    const map = JSON.parse(localStorage.getItem('sandify_yt_resume_v1') || '{}');
    return parseInt(map[videoId] || 0, 10) || 0;
  } catch (_) { return 0; }
}

document.addEventListener('keydown', (e) => {
  const watchView = document.getElementById('sandifyPodcastWatchView');
  if (!watchView || watchView.style.display === 'none' || watchView.classList.contains('is-minimized')) return;
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const k = (e.key || '').toLowerCase();
  if (k === ' ' || k === 'k') { e.preventDefault(); toggleSandifyYtPlay(); showSandifyYtControlsTemp(); }
  else if (k === 'arrowleft' || k === 'j') { e.preventDefault(); seekSandifyYtBy(-10); triggerSandifySeekRipple('left'); showSandifyYtControlsTemp(); }
  else if (k === 'arrowright' || k === 'l') { e.preventDefault(); seekSandifyYtBy(10); triggerSandifySeekRipple('right'); showSandifyYtControlsTemp(); }
  else if (k === 'arrowup') {
    e.preventDefault();
    const curV = sandifyYtPlayer?.getVolume?.() ?? 100;
    const nv = Math.min(100, curV + 10);
    setSandifyYtVolume(nv);
    const sl = document.getElementById('sandifyYtVolSlider'); if (sl) sl.value = nv;
    showSandifyYtToast(`Volume: ${nv}%`);
  } else if (k === 'arrowdown') {
    e.preventDefault();
    const curV = sandifyYtPlayer?.getVolume?.() ?? 100;
    const nv = Math.max(0, curV - 10);
    setSandifyYtVolume(nv);
    const sl = document.getElementById('sandifyYtVolSlider'); if (sl) sl.value = nv;
    showSandifyYtToast(`Volume: ${nv}%`);
  } else if (k === 'm') { toggleSandifyYtMute(); }
  else if (k === 'f') { toggleSandifyYtFullscreen(); }
  else if (k === 't') { toggleSandifyYtTheater(); }
  else if (k === 'n') { playNextSandifyYtEpisode(); }
  else if (k === 'p') { playPrevSandifyYtEpisode(); }
});

function startSandifyBgKeepAlive() {
  try {
    if (!sandifyBgKeepAliveAudio) {
      // Tiny silent WAV loop keeps mobile browser audio focus active in background
      sandifyBgKeepAliveAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
      sandifyBgKeepAliveAudio.loop = true;
      sandifyBgKeepAliveAudio.volume = 0.001;
    }
    sandifyBgKeepAliveAudio.play().catch(() => {});
  } catch (_) {}
}

function stopSandifyBgKeepAlive() {
  try {
    if (sandifyBgKeepAliveAudio && !sandifyBgKeepAliveAudio.paused) {
      sandifyBgKeepAliveAudio.pause();
    }
  } catch (_) {}
}

function updateSandifyYtMediaSession(ep) {
  if (!('mediaSession' in navigator) || !ep) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: ep.title || 'Raj Shamani Podcast',
      artist: ep.artist || 'Raj Shamani',
      album: 'Sandify Podcasts',
      artwork: [
        { src: ep.banner || `https://i.ytimg.com/vi/${ep.videoId}/hqdefault.jpg`, sizes: '1280x720', type: 'image/jpeg' }
      ]
    });
    navigator.mediaSession.setActionHandler('play', () => {
      sandifyYtShouldPlay = true;
      sandifyYtPlayer?.playVideo?.();
      startSandifyBgKeepAlive();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      sandifyYtShouldPlay = false;
      sandifyYtPlayer?.pauseVideo?.();
      stopSandifyBgKeepAlive();
    });
    navigator.mediaSession.setActionHandler('seekbackward', () => seekSandifyYtBy(-15));
    navigator.mediaSession.setActionHandler('seekforward', () => seekSandifyYtBy(15));
    navigator.mediaSession.setActionHandler('previoustrack', () => playPrevSandifyYtEpisode());
    navigator.mediaSession.setActionHandler('nexttrack', () => playNextSandifyYtEpisode());
  } catch (_) {}
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && sandifyYtShouldPlay && sandifyYtPlayer && typeof sandifyYtPlayer.getPlayerState === 'function') {
    setTimeout(() => {
      try {
        if (sandifyYtShouldPlay && sandifyYtPlayer.getPlayerState() !== window.YT.PlayerState.PLAYING) {
          sandifyYtPlayer.playVideo();
        }
      } catch (_) {}
    }, 350);
  }
});

function formatYtSec(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function updateSandifyYtPlayIcon(isPlaying) {
  const icon = document.getElementById('sandifyYtPlayIcon');
  const miniIcon = document.getElementById('sandifyYtMiniPlayIcon');
  const shell = document.getElementById('sandifyWatchPlayerShell');
  if (shell) shell.classList.toggle('is-paused', !isPlaying);
  const svgMarkup = isPlaying
    ? '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
    : '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
  if (icon) icon.innerHTML = svgMarkup;
  if (miniIcon) miniIcon.innerHTML = svgMarkup;
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch (_) {}
  }
}

function startSandifyYtProgressLoop() {
  if (sandifyYtTimer) clearInterval(sandifyYtTimer);
  sandifyYtTimer = setInterval(() => {
    if (!sandifyYtPlayer || typeof sandifyYtPlayer.getCurrentTime !== 'function') return;
    const cur = sandifyYtPlayer.getCurrentTime() || 0;
    const dur = sandifyYtPlayer.getDuration() || 0;
    const curEl = document.getElementById('sandifyYtCurTime');
    const durEl = document.getElementById('sandifyYtDurTime');
    const progEl = document.getElementById('sandifyYtProgress');
    const miniCur = document.getElementById('sandifyYtMiniCur');
    const miniDur = document.getElementById('sandifyYtMiniDur');
    const miniProg = document.getElementById('sandifyYtMiniProgress');
    if (curEl) curEl.textContent = formatYtSec(cur);
    if (durEl) durEl.textContent = formatYtSec(dur);
    if (miniCur) miniCur.textContent = formatYtSec(cur);
    if (miniDur) miniDur.textContent = formatYtSec(dur);
    if (progEl && dur > 0) {
      const pct = ((cur / dur) * 100).toFixed(2);
      progEl.value = pct;
      progEl.style.setProperty('--yt-prog', `${pct}%`);
      if (miniProg) {
        miniProg.value = pct;
        miniProg.style.setProperty('--yt-prog', `${pct}%`);
      }
      if (sandifyYtPendingVideoId && cur > 10 && cur < dur - 15) {
        saveSandifyYtResume(sandifyYtPendingVideoId, cur);
      }
    }
  }, 500);
}

function ensureSandifyYtApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (sandifyYtApiPromise) return sandifyYtApiPromise;
  sandifyYtApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return sandifyYtApiPromise;
}

function getAllSandifyYouTubeEpisodes() {
  const catEps = Array.isArray(window.PODCAST_CATEGORY_SECTIONS)
    ? window.PODCAST_CATEGORY_SECTIONS.flatMap(s => (s.shows || []).flatMap(sh => sh.episodes || []))
    : [];
  const raw = [...RAJ_SHAMANI_YT_PODCASTS, ...RAJ_SHAMANI_POPULAR_PODCASTS, ...catEps];
  const seen = new Set();
  const out = [];
  for (const ep of raw) {
    if (ep && ep.videoId && !seen.has(ep.videoId)) {
      seen.add(ep.videoId);
      out.push(ep);
    }
  }
  return out;
}

async function playYouTubePodcast(videoId, encodedTitle, encodedArtist, cardEl, fromHistory) {
  const podView = document.getElementById('sandifyPodcastsView');
  const watchView = document.getElementById('sandifyPodcastWatchView');
  const titleEl = document.getElementById('ytPodcastPlayerTitle');
  const subEl = document.getElementById('ytPodcastPlayerSub');
  const upNextEl = document.getElementById('sandifyWatchUpNext');
  if (!watchView) return;

  if (cardEl && cardEl.closest && !cardEl.closest('#sandifyWatchUpNext')) {
    lastClickedPodcastCardEl = cardEl;
  } else if (!lastClickedPodcastCardEl || !document.body.contains(lastClickedPodcastCardEl)) {
    const matchInList = document.querySelector(`#podcastsTracklist [data-yt-card="${videoId}"]`);
    if (matchInList) lastClickedPodcastCardEl = matchInList;
  }

  try {
    if (typeof ostAudio !== 'undefined' && ostAudio && !ostAudio.paused) {
      ostAudio.pause();
    }
    ['homeBillboardVideo', 'moviesBillboardVideo', 'trailerVideo', 'videoPlayer', 'nbpVideo'].forEach((vidId) => {
      const el = document.getElementById(vidId);
      if (el && !el.paused) el.pause();
    });
  } catch (_) {}

  const allRajEpisodes = getAllSandifyYouTubeEpisodes();
  const epMatch = allRajEpisodes.find(e => e.videoId === videoId);
  const title = encodedTitle ? decodeURIComponent(encodedTitle) : (epMatch ? epMatch.title : 'Sandify Podcast');
  const artist = encodedArtist ? decodeURIComponent(encodedArtist) : (epMatch ? epMatch.artist : 'Sandify Podcasts');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = `${artist} • Sandify Podcast Stream`;
  const miniTitle = document.getElementById('sandifyYtMiniTitle');
  const miniSub = document.getElementById('sandifyYtMiniSub');
  if (miniTitle) miniTitle.textContent = title;
  if (miniSub) miniSub.textContent = `${artist} • Playing in background`;

  const coverImg = document.getElementById('sandifyYtAudioCoverImg');
  const coverTitle = document.getElementById('sandifyYtAudioCoverTitle');
  const coverArtist = document.getElementById('sandifyYtAudioCoverArtist');
  if (coverImg) coverImg.src = (epMatch && epMatch.banner) ? epMatch.banner : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  if (coverTitle) coverTitle.textContent = title;
  if (coverArtist) coverArtist.textContent = artist;
  updateSaveSandifyBtn(videoId);
  const autoBtn = document.getElementById('sandifyYtAutoplayBtn');
  if (autoBtn) autoBtn.classList.toggle('is-active', sandifyYtAutoplay);
  renderSandifyYtBookmarks(videoId);
  recordSandifyYtHistory(videoId);

  const galleryEl = document.getElementById('gallery-view');
  if (galleryEl) galleryEl.style.display = 'none';
  if (podView) podView.style.display = 'none';
  watchView.classList.remove('is-minimized');
  document.body.classList.remove('has-yt-mini-bar');
  watchView.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!fromHistory && window.history) {
    const curState = window.history.state;
    if (curState && curState.type === 'podcast-watch') {
      if (typeof replaceAppState === 'function') replaceAppState({ type: 'podcast-watch', videoId }, '#podcast-watch');
    } else if (typeof pushAppState === 'function') {
      pushAppState({ type: 'podcast-watch', videoId }, '#podcast-watch');
    }
  }

  sandifyYtShouldPlay = true;
  startSandifyBgKeepAlive();
  updateSandifyYtMediaSession(epMatch || { videoId, title, artist });

  if (upNextEl) {
    renderSandifyWatchSideList();
  }

  sandifyYtPendingVideoId = videoId;
  await ensureSandifyYtApi();
  if (sandifyYtPendingVideoId !== videoId) return;

  const resumeSec = getSandifyYtResume(videoId);
  if (sandifyYtPlayer && typeof sandifyYtPlayer.loadVideoById === 'function') {
    sandifyYtPlayer.loadVideoById({ videoId: videoId, startSeconds: resumeSec > 10 ? resumeSec : 0 });
    sandifyYtPlayer.playVideo();
    if (resumeSec > 10) showSandifyYtToast(`Resumed from ${formatYtSec(resumeSec)}`);
  } else {
    sandifyYtPlayer = new window.YT.Player('sandifyYtPlayerMount', {
      videoId: videoId,
      host: 'https://www.youtube-nocookie.com',
      playerVars: {
        autoplay: 1,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        playsinline: 1,
        fs: 0,
        disablekb: 0,
        start: resumeSec > 10 ? resumeSec : 0,
        origin: window.location.origin
      },
      events: {
        onReady: (e) => {
          e.target.playVideo();
          updateSandifyYtPlayIcon(true);
          startSandifyYtProgressLoop();
          if (resumeSec > 10) showSandifyYtToast(`Resumed from ${formatYtSec(resumeSec)}`);
        },
        onStateChange: (e) => {
          const isPlay = e.data === window.YT.PlayerState.PLAYING;
          updateSandifyYtPlayIcon(isPlay);
          if (isPlay) {
            startSandifyBgKeepAlive();
          } else if (e.data === window.YT.PlayerState.ENDED) {
            if (sandifyYtSleepMinutes === -1) {
              sandifyYtShouldPlay = false;
              stopSandifyBgKeepAlive();
              const sBtn = document.getElementById('sandifyYtSleepBtn');
              if (sBtn) { sBtn.textContent = 'Sleep'; sBtn.classList.remove('is-active'); }
              sandifyYtSleepIdx = 0;
              sandifyYtSleepMinutes = 0;
              showSandifyYtToast('Episode Ended • Sleep Timer');
            } else if (sandifyYtLoop) {
              sandifyYtPlayer.seekTo(0, true);
              sandifyYtPlayer.playVideo();
            } else if (sandifyYtAutoplay) {
              playNextSandifyYtEpisode();
            }
          } else if (e.data === window.YT.PlayerState.PAUSED && document.hidden && sandifyYtShouldPlay) {
            setTimeout(() => { try { sandifyYtPlayer.playVideo(); } catch (_) {} }, 250);
          }
        },
        onError: () => {
          // Retry once unmuted->muted in case browser autoplay policy blocked audio start
          if (sandifyYtPlayer && typeof sandifyYtPlayer.mute === 'function') {
            sandifyYtPlayer.mute();
            sandifyYtPlayer.playVideo();
          }
        }
      }
    });
  }
}

function scrollBackToLastPodcastCard(videoId) {
  const listMatch = videoId ? document.querySelector(`#podcastsTracklist [data-yt-card="${videoId}"]`) : null;
  const target = listMatch || ((lastClickedPodcastCardEl && document.body.contains(lastClickedPodcastCardEl)) ? lastClickedPodcastCardEl : null);
  if (!target) return;
  requestAnimationFrame(() => {
    target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    target.classList.add('podcast-card-return-focus');
    setTimeout(() => target.classList.remove('podcast-card-return-focus'), 1600);
  });
}

function minimizeYouTubePodcast(fromHistory) {
  if (!fromHistory && window.history && window.history.state && window.history.state.type === 'podcast-watch') {
    window.history.back();
    return;
  }
  const galleryEl = document.getElementById('gallery-view');
  const podView = document.getElementById('sandifyPodcastsView');
  const watchView = document.getElementById('sandifyPodcastWatchView');
  const activeVid = sandifyYtPendingVideoId;
  // Smart UX: if user paused the podcast before going back, close cleanly instead of cluttering screen
  if (!sandifyYtShouldPlay) {
    closeYouTubePodcast(true);
    return;
  }
  if (galleryEl) {
    galleryEl.style.display = 'block';
    galleryEl.classList.add('active');
  }
  if (watchView && sandifyYtPendingVideoId && watchView.style.display !== 'none') {
    watchView.classList.add('is-minimized');
    document.body.classList.add('has-yt-mini-bar');
  }
  if (typeof switchSandifyTab === 'function' && currentSandifyTab !== 'podcasts') {
    switchSandifyTab('podcasts', true);
  }
  if (podView) {
    podView.style.display = 'block';
    scrollBackToLastPodcastCard(activeVid);
  }
}

function expandYouTubePodcast(fromHistory) {
  const podView = document.getElementById('sandifyPodcastsView');
  const watchView = document.getElementById('sandifyPodcastWatchView');
  if (!watchView) return;
  const galleryEl = document.getElementById('gallery-view');
  if (galleryEl) galleryEl.style.display = 'none';
  if (podView) podView.style.display = 'none';
  watchView.classList.remove('is-minimized');
  document.body.classList.remove('has-yt-mini-bar');
  watchView.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!fromHistory && window.history) {
    const curState = window.history.state;
    if (curState && curState.type === 'podcast-watch') {
      if (typeof replaceAppState === 'function') replaceAppState({ type: 'podcast-watch', videoId: sandifyYtPendingVideoId }, '#podcast-watch');
    } else if (typeof pushAppState === 'function') {
      pushAppState({ type: 'podcast-watch', videoId: sandifyYtPendingVideoId }, '#podcast-watch');
    }
  }
}

function closeYouTubePodcast(fromHistory) {
  if (!fromHistory && window.history && window.history.state && window.history.state.type === 'podcast-watch') {
    sandifyYtShouldPlay = false;
    window.history.back();
    return;
  }
  const podView = document.getElementById('sandifyPodcastsView');
  const watchView = document.getElementById('sandifyPodcastWatchView');
  const activeVid = sandifyYtPendingVideoId;
  sandifyYtShouldPlay = false;
  sandifyYtPendingVideoId = null;
  stopSandifyBgKeepAlive();
  document.body.classList.remove('has-yt-mini-bar');
  if (sandifyYtTimer) {
    clearInterval(sandifyYtTimer);
    sandifyYtTimer = null;
  }
  if (sandifyYtPlayer && typeof sandifyYtPlayer.stopVideo === 'function') {
    sandifyYtPlayer.stopVideo();
  }
  if (watchView) {
    watchView.classList.remove('is-minimized');
    watchView.style.display = 'none';
  }
  const galleryEl = document.getElementById('gallery-view');
  if (galleryEl) {
    galleryEl.style.display = 'block';
    galleryEl.classList.add('active');
  }
  if (typeof switchSandifyTab === 'function' && currentSandifyTab !== 'podcasts') {
    switchSandifyTab('podcasts', true);
  }
  if (podView) {
    podView.style.display = 'block';
    scrollBackToLastPodcastCard(activeVid);
  }
}

function toggleSandifyYtPlay() {
  if (!sandifyYtPlayer || typeof sandifyYtPlayer.getPlayerState !== 'function') return;
  const st = sandifyYtPlayer.getPlayerState();
  if (st === window.YT.PlayerState.PLAYING) {
    sandifyYtShouldPlay = false;
    sandifyYtPlayer.pauseVideo();
    stopSandifyBgKeepAlive();
  } else {
    sandifyYtShouldPlay = true;
    sandifyYtPlayer.playVideo();
    startSandifyBgKeepAlive();
  }
}

function seekSandifyYtBy(deltaSec) {
  if (!sandifyYtPlayer || typeof sandifyYtPlayer.getCurrentTime !== 'function') return;
  const cur = sandifyYtPlayer.getCurrentTime() || 0;
  sandifyYtPlayer.seekTo(Math.max(0, cur + deltaSec), true);
}

function seekSandifyYtPercent(pct) {
  if (!sandifyYtPlayer || typeof sandifyYtPlayer.getDuration !== 'function') return;
  const dur = sandifyYtPlayer.getDuration() || 0;
  if (dur > 0) sandifyYtPlayer.seekTo((parseFloat(pct) / 100) * dur, true);
}

function toggleSandifyYtMute() {
  if (!sandifyYtPlayer || typeof sandifyYtPlayer.isMuted !== 'function') return;
  const icon = document.getElementById('sandifyYtVolIcon');
  if (sandifyYtPlayer.isMuted()) {
    sandifyYtPlayer.unMute();
    if (icon) icon.style.opacity = '1';
  } else {
    sandifyYtPlayer.mute();
    if (icon) icon.style.opacity = '0.45';
  }
}

function isSandifyMobileDevice() {
  return (window.matchMedia && window.matchMedia('(max-width: 768px)').matches) ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

async function toggleSandifyYtFullscreen() {
  const shell = document.getElementById('sandifyWatchPlayerShell');
  if (!shell) return;
  const isMobile = isSandifyMobileDevice();
  const isCssFs = shell.classList.contains('is-mobile-landscape-fs');
  const isNativeFs = !!(document.fullscreenElement || document.webkitFullscreenElement);

  if (!isNativeFs && !isCssFs) {
    if (isMobile) {
      let enteredNative = false;
      const reqFs = shell.requestFullscreen || shell.webkitRequestFullscreen;
      if (reqFs) {
        try {
          await reqFs.call(shell);
          enteredNative = true;
          if (screen.orientation && typeof screen.orientation.lock === 'function') {
            await screen.orientation.lock('landscape').catch(() => {
              // If browser refuses orientation lock, fallback to CSS landscape rotation
            });
          }
        } catch (_) {
          enteredNative = false;
        }
      }
      if (!enteredNative) {
        shell.classList.add('is-mobile-landscape-fs');
      }
      showSandifyYtControlsTemp();
    } else {
      shell.requestFullscreen?.();
    }
  } else {
    if (isCssFs) shell.classList.remove('is-mobile-landscape-fs');
    if (isNativeFs) {
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
      exitFs?.call(document)?.catch?.(() => {});
    }
    try {
      if (isMobile && screen.orientation && typeof screen.orientation.unlock === 'function') {
        screen.orientation.unlock();
      }
    } catch (_) {}
  }
}

document.addEventListener('fullscreenchange', () => {
  const shell = document.getElementById('sandifyWatchPlayerShell');
  if (!document.fullscreenElement && isSandifyMobileDevice()) {
    if (shell) shell.classList.remove('is-mobile-landscape-fs');
    try { screen.orientation?.unlock?.(); } catch (_) {}
  } else if (document.fullscreenElement && isSandifyMobileDevice()) {
    showSandifyYtControlsTemp();
  }
});

const SANDIFY_YT_SPEEDS = [1, 1.25, 1.5, 2, 0.75];
let sandifyYtSpeedIdx = 0;

function setSandifyYtVolume(val) {
  if (!sandifyYtPlayer || typeof sandifyYtPlayer.setVolume !== 'function') return;
  const v = parseInt(val, 10);
  sandifyYtPlayer.setVolume(v);
  if (v > 0 && sandifyYtPlayer.isMuted()) sandifyYtPlayer.unMute();
  const icon = document.getElementById('sandifyYtVolIcon');
  if (icon) icon.style.opacity = v === 0 ? '0.45' : '1';
}

function cycleSandifyYtSpeed() {
  sandifyYtSpeedIdx = (sandifyYtSpeedIdx + 1) % SANDIFY_YT_SPEEDS.length;
  const rate = SANDIFY_YT_SPEEDS[sandifyYtSpeedIdx];
  if (sandifyYtPlayer && typeof sandifyYtPlayer.setPlaybackRate === 'function') {
    sandifyYtPlayer.setPlaybackRate(rate);
  }
  const btn = document.getElementById('sandifyYtSpeedBtn');
  if (btn) btn.textContent = `${rate}x`;
  const mBtn = document.getElementById('sandifyYtMiniSpeedBtn');
  if (mBtn) mBtn.textContent = `${rate}x`;
}

function playPrevSandifyYtEpisode() {
  const allRajEpisodes = getAllSandifyYouTubeEpisodes();
  if (!allRajEpisodes.length) return;
  const idx = allRajEpisodes.findIndex(e => e.videoId === sandifyYtPendingVideoId);
  const prevIdx = idx <= 0 ? allRajEpisodes.length - 1 : idx - 1;
  const prev = allRajEpisodes[prevIdx];
  if (prev) playYouTubePodcast(prev.videoId);
}

function playNextSandifyYtEpisode() {
  const allRajEpisodes = getAllSandifyYouTubeEpisodes();
  if (!allRajEpisodes.length) return;
  const idx = allRajEpisodes.findIndex(e => e.videoId === sandifyYtPendingVideoId);
  const next = allRajEpisodes[(idx + 1) % allRajEpisodes.length];
  if (next) playYouTubePodcast(next.videoId);
}

window.playYouTubePodcast = playYouTubePodcast;
window.minimizeYouTubePodcast = minimizeYouTubePodcast;
window.expandYouTubePodcast = expandYouTubePodcast;
window.closeYouTubePodcast = closeYouTubePodcast;
window.toggleSandifyYtPlay = toggleSandifyYtPlay;
window.seekSandifyYtBy = seekSandifyYtBy;
window.seekSandifyYtPercent = seekSandifyYtPercent;
window.toggleSandifyYtMute = toggleSandifyYtMute;
window.toggleSandifyYtFullscreen = toggleSandifyYtFullscreen;
window.setSandifyYtVolume = setSandifyYtVolume;
window.cycleSandifyYtSpeed = cycleSandifyYtSpeed;
window.playPrevSandifyYtEpisode = playPrevSandifyYtEpisode;
window.playNextSandifyYtEpisode = playNextSandifyYtEpisode;
window.toggleSandifyYtAutoplay = toggleSandifyYtAutoplay;
window.toggleSandifyYtLoop = toggleSandifyYtLoop;
window.addSandifyYtTimestampBookmark = addSandifyYtTimestampBookmark;
window.removeSandifyYtTimestampBookmark = removeSandifyYtTimestampBookmark;
window.switchSandifyWatchSideTab = switchSandifyWatchSideTab;
window.showSandifyYtControlsTemp = showSandifyYtControlsTemp;
window.hideSandifyYtControlsTemp = hideSandifyYtControlsTemp;
window.handleSandifyYtOverlayTap = handleSandifyYtOverlayTap;
window.handleSandifyYtDblClick = handleSandifyYtDblClick;
window.updateSandifyYtHoverTime = updateSandifyYtHoverTime;
window.hideSandifyYtHoverTime = hideSandifyYtHoverTime;
window.toggleSandifyYtTouchLock = toggleSandifyYtTouchLock;
window.toggleSandifyYtTheater = toggleSandifyYtTheater;
window.toggleSandifyYtAudioMode = toggleSandifyYtAudioMode;
window.cycleSandifyYtQuality = cycleSandifyYtQuality;
window.toggleSandifyYtCaptions = toggleSandifyYtCaptions;
window.cycleSandifyYtSleep = cycleSandifyYtSleep;
window.toggleSaveSandifyYtPodcast = toggleSaveSandifyYtPodcast;
window.shareSandifyYtPodcast = shareSandifyYtPodcast;

async function fetchLatestYouTubePodcasts() {
  try {
    let episodes = [];
    // 1. Try local Node backend first (/api/youtube-podcasts)
    try {
      const localRes = await fetch(`/api/youtube-podcasts?channelId=${RAJ_SHAMANI_CHANNEL_ID}`);
      if (localRes.ok) {
        const localData = await localRes.json();
        if (localData && localData.success && Array.isArray(localData.episodes) && localData.episodes.length) {
          episodes = localData.episodes;
        }
      }
    } catch (_) {}

    // 2. Fallback to public RSS-to-JSON bridge for GitHub Pages live auto-sync
    if (!episodes.length) {
      const rssUrl = encodeURIComponent(`https://www.youtube.com/feeds/videos.xml?channel_id=${RAJ_SHAMANI_CHANNEL_ID}`);
      const rssRes = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`);
      if (rssRes.ok) {
        const rssData = await rssRes.json();
        if (rssData && Array.isArray(rssData.items)) {
          episodes = rssData.items
            .filter(item => item.link && !/\/shorts\//i.test(item.link) && !/#shorts/i.test(item.title || ''))
            .map(item => {
              const m = (item.link || '').match(/[?&]v=([a-zA-Z0-9_-]{11})/);
              const vid = m ? m[1] : '';
              return vid ? {
                videoId: vid,
                title: (item.title || '').replace(/\s*\|\s*Raj Shamani$/i, '').trim(),
                artist: 'Raj Shamani',
                published: (item.pubDate || '').slice(0, 10),
                banner: `https://i.ytimg.com/vi/${vid}/maxresdefault.jpg`
              } : null;
            })
            .filter(Boolean);
        }
      }
    }

    if (episodes.length) {
      const seen = new Set(episodes.map(e => e.videoId));
      const merged = [...episodes, ...RAJ_SHAMANI_YT_PODCASTS.filter(e => !seen.has(e.videoId))];
      RAJ_SHAMANI_YT_PODCASTS = merged;
      renderPodcastsList(currentPodcastFilter);
    }
  } catch (_) {}
}

function renderYouTubePodcastCardsHtml(episodes) {
  return episodes.map((ep) => {
    const safeAttr = String(ep.title || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    return `
    <article class="spotify-music-card podcast-card" data-yt-card="${ep.videoId}" onclick="playYouTubePodcast('${ep.videoId}', null, null, this)" title="Play ${safeAttr}">
      <div class="spotify-card-img-wrap">
        <img src="${ep.banner}" alt="${safeAttr}" class="spotify-card-img" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${ep.videoId}/hqdefault.jpg';">
        <button class="spotify-card-play" onclick="event.stopPropagation(); playYouTubePodcast('${ep.videoId}', null, null, this.closest('.podcast-card'));" aria-label="Play ${safeAttr}">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
        </button>
      </div>
      <div class="spotify-card-body">
        <h3 class="spotify-card-title">${ep.title}</h3>
        <p class="spotify-card-sub">${ep.artist}${ep.published ? ' &bull; ' + ep.published : ''}</p>
      </div>
    </article>
  `;
  }).join('');
}

function renderPodcastScrollRowHtml(rowId, cardsHtml) {
  return `
    <div class="podcasts-row-wrap">
      <button class="n-slider-btn prev" type="button" onclick="scrollNetflixRow('${rowId}', -1)" aria-label="Previous podcasts">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
      <div class="podcasts-show-row" id="${rowId}">${cardsHtml}</div>
      <button class="n-slider-btn next" type="button" onclick="scrollNetflixRow('${rowId}', 1)" aria-label="Next podcasts">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    </div>
  `;
}

function renderPodcastsList(filterKey) {
  const container = document.getElementById('podcastsTracklist');
  if (!container) return;
  filterKey = filterKey || 'all';
  currentPodcastFilter = filterKey;

  let html = '';
  const sections = Array.isArray(window.PODCAST_CATEGORY_SECTIONS) ? window.PODCAST_CATEGORY_SECTIONS : [];
  const matchedSections = filterKey === 'all'
    ? sections
    : sections.filter(s => s.key === filterKey);

  for (const sec of matchedSections) {
    const shows = sec.shows || [];
    const totalEps = shows.reduce((acc, sh) => acc + (sh.episodes ? sh.episodes.length : 0), 0);
    const showsHtml = shows.map((sh) => `
      <div class="podcasts-show-block">
        <div class="podcasts-show-header">
          <h4 class="podcasts-show-title">${sh.show}</h4>
        </div>
        ${renderPodcastScrollRowHtml(`podShowRow_${sh.num}`, renderYouTubePodcastCardsHtml(sh.episodes))}
      </div>
    `).join('');

    html += `
      <section class="audiobooks-section-block" aria-label="${sec.title}">
        <div class="audiobooks-section-header">
          <h3 class="audiobooks-section-title">${sec.title}</h3>
        </div>
        <div class="podcasts-shows-stack">${showsHtml}</div>
      </section>
    `;
  }

  if (filterKey === 'all' || filterKey === 'business') {
    html += `
      <section class="audiobooks-section-block" aria-label="Most Viewed Raj Shamani Podcasts (2023-2026)">
        <div class="audiobooks-section-header">
          <h3 class="audiobooks-section-title">Most Popular Raj Shamani (2023 &ndash; 2026)</h3>
        </div>
        ${renderPodcastScrollRowHtml('podRajPopRow', renderYouTubePodcastCardsHtml(RAJ_SHAMANI_POPULAR_PODCASTS))}
      </section>
      <section class="audiobooks-section-block" aria-label="Latest from Raj Shamani">
        <div class="audiobooks-section-header">
          <h3 class="audiobooks-section-title">Latest from Raj Shamani</h3>
        </div>
        ${renderPodcastScrollRowHtml('podRajLatestRow', renderYouTubePodcastCardsHtml(RAJ_SHAMANI_YT_PODCASTS))}
      </section>
    `;
  }

  if (filterKey === 'all') {
    const pods = OST_TRACKS.filter(t => t.album === 'poadcasts');
    if (pods.length) {
      const audioCards = pods.map((pod) => `
        <article class="spotify-music-card podcast-card" id="podCard${pod.id}" onclick="playOSTTrack(${pod.id})" title="Play ${pod.title}">
          <div class="spotify-card-img-wrap">
            <img src="${pod.banner}" alt="${pod.title}" class="spotify-card-img" loading="lazy" decoding="async">
            <button class="spotify-card-play" onclick="event.stopPropagation(); playOSTTrack(${pod.id});" aria-label="Play ${pod.title}">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
            </button>
          </div>
          <div class="spotify-card-body">
            <h3 class="spotify-card-title">${pod.title}</h3>
            <p class="spotify-card-sub">${pod.artist} &bull; ${pod.duration}</p>
          </div>
        </article>
      `).join('');

      html += `
        <section class="audiobooks-section-block" aria-label="Featured Audio Podcasts">
          <div class="audiobooks-section-header">
            <h3 class="audiobooks-section-title">Featured Podcasts (Audio)</h3>
            <span class="audiobooks-section-count">${pods.length} Episodes</span>
          </div>
          <div class="podcasts-cards-grid">${audioCards}</div>
        </section>
      `;
    }
  }

  container.innerHTML = html;
}

function togglePodcastCategoryDropdown(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('podcastCatDropdownMenu');
  const btn = document.getElementById('podcastCatDropdownBtn');
  if (!menu) return;
  const open = menu.classList.toggle('show');
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function selectPodcastCategory(filterKey, label, el) {
  const menu = document.getElementById('podcastCatDropdownMenu');
  const allBtn = document.getElementById('podcastsAllChip');
  const catBtn = document.getElementById('podcastCatDropdownBtn');
  const lblEl = document.getElementById('currentPodcastCatLabel');

  if (menu) menu.classList.remove('show');
  if (catBtn) catBtn.setAttribute('aria-expanded', 'false');

  if (filterKey === 'all') {
    if (allBtn) allBtn.classList.add('active');
    if (catBtn) catBtn.classList.remove('active');
    if (lblEl) lblEl.textContent = 'Categories';
  } else {
    if (allBtn) allBtn.classList.remove('active');
    if (catBtn) catBtn.classList.add('active');
    if (lblEl) lblEl.textContent = label || 'Categories';
  }

  if (menu) {
    menu.querySelectorAll('a').forEach(a => a.classList.remove('active'));
    if (el && el.tagName === 'A') {
      el.classList.add('active');
    } else if (filterKey === 'all') {
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.classList.add('active');
    }
  }

  renderPodcastsList(filterKey);
}

document.addEventListener('click', (e) => {
  const dd = document.getElementById('podcastCatDropdown');
  const menu = document.getElementById('podcastCatDropdownMenu');
  const btn = document.getElementById('podcastCatDropdownBtn');
  if (menu && dd && !dd.contains(e.target)) {
    menu.classList.remove('show');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
});

function filterPodcasts(filterKey, btnEl) {
  document.querySelectorAll('#podcastsFilterChips .sandify-s-chip').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderPodcastsList(filterKey);
}
window.togglePodcastCategoryDropdown = togglePodcastCategoryDropdown;
window.selectPodcastCategory = selectPodcastCategory;
window.renderPodcastsList = renderPodcastsList;
window.filterPodcasts = filterPodcasts;
window.fetchLatestYouTubePodcasts = fetchLatestYouTubePodcasts;
// Deferred until Sandify data bundle loads via ensureSandifyDataLoaded()

let ostAudio = new Audio();
let currentOSTIndex = 0;
let isOSTPlaying = false;
let isOSTLoop = false;
let isOSTMuted = false;
let ostSavedVolume = 0.9;

ostAudio.volume = ostSavedVolume;
ostAudio.preload = 'auto';

// Global error listener for fallback audio loading
ostAudio.addEventListener('error', (e) => {
  const track = OST_TRACKS[currentOSTIndex];
  if (track && track.fallbackSrc && ostAudio.src.indexOf(track.fallbackSrc) === -1) {
    console.log('Main audio failed, trying fallback source:', track.fallbackSrc);
    ostAudio.src = track.fallbackSrc;
    ostAudio.play().catch(err => console.warn('Fallback play error:', err));
  }
});

// Format seconds into MM:SS
function formatOSTTime(seconds) {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
}

// Pause any active video player before playing music
document.addEventListener('play', (e) => {
  const target = e.target;
  if (!target || target === sandifyBgKeepAliveAudio) return;
  if (target.tagName === 'VIDEO' && target.muted) return;
  if (typeof sandifyYtPendingVideoId !== 'undefined' && sandifyYtPendingVideoId && typeof closeYouTubePodcast === 'function') {
    closeYouTubePodcast();
  }
}, true);

function pauseActiveVideosForAudio() {
  const trailerVid = document.getElementById('trailerVideo');
  if (trailerVid && !trailerVid.paused) {
    trailerVid.pause();
  }
  const cinemaVid = document.getElementById('videoPlayer');
  if (cinemaVid && !cinemaVid.paused) {
    cinemaVid.pause();
  }
  if (typeof closeYouTubePodcast === 'function' && sandifyYtPendingVideoId) {
    closeYouTubePodcast();
  }
}

let sandifyMusicYtPlayer = null;
let sandifyMusicYtTimer = null;
let isSandifyMusicYtActive = false;

function stopSandifyMusicYt() {
  isSandifyMusicYtActive = false;
  if (sandifyMusicYtTimer) { clearInterval(sandifyMusicYtTimer); sandifyMusicYtTimer = null; }
  if (sandifyMusicYtPlayer && typeof sandifyMusicYtPlayer.pauseVideo === 'function') {
    try { sandifyMusicYtPlayer.pauseVideo(); } catch (e) {}
  }
}

function syncSandifyMusicPlayIcons(playing) {
  isOSTPlaying = !!playing;
  const playAllBtn = document.getElementById('ostPlayAllBtn');
  if (playAllBtn) {
    const ic = playAllBtn.querySelector('svg');
    if (ic) {
      ic.innerHTML = playing
        ? '<rect x="5" y="4" width="4.5" height="16"></rect><rect x="14.5" y="4" width="4.5" height="16"></rect>'
        : '<polygon points="6 3 20 12 6 21 6 3"></polygon>';
    }
  }
  const fpPlayIcon = document.getElementById('ostFpPlayIcon');
  const fpPauseIcon = document.getElementById('ostFpPauseIcon');
  if (fpPlayIcon && fpPauseIcon) {
    fpPlayIcon.style.display = playing ? 'none' : 'block';
    fpPauseIcon.style.display = playing ? 'block' : 'none';
  }
  if (typeof updateFloatingPlayerUI === 'function') updateFloatingPlayerUI();
}

function updateSandifyMusicYtProgress() {
  if (!isSandifyMusicYtActive || !sandifyMusicYtPlayer || typeof sandifyMusicYtPlayer.getCurrentTime !== 'function') return;
  try {
    const cur = sandifyMusicYtPlayer.getCurrentTime() || 0;
    const dur = sandifyMusicYtPlayer.getDuration() || 0;
    if (dur > 0) {
      const pct = (cur / dur) * 100;
      const fpBar = document.getElementById('ostFpProgressBar');
      const fpMobBar = document.getElementById('ostFpMobileProgressBar');
      const fpCur = document.getElementById('ostFpCurrentTime');
      const fpDur = document.getElementById('ostFpDuration');
      if (fpBar) fpBar.style.width = `${pct}%`;
      if (fpMobBar) fpMobBar.style.width = `${pct}%`;
      if (fpCur) fpCur.textContent = formatOSTTime(cur);
      if (fpDur) fpDur.textContent = formatOSTTime(dur);
    }
  } catch (e) {}
}

function playSandifyMusicYt(track) {
  if (!track || !track.ytId) return;
  isSandifyMusicYtActive = true;
  try { if (!ostAudio.paused) ostAudio.pause(); } catch (e) {}
  if (sandifyMusicYtTimer) { clearInterval(sandifyMusicYtTimer); sandifyMusicYtTimer = null; }

  const startFn = () => {
    if (!isSandifyMusicYtActive) return;
    if (sandifyMusicYtPlayer && typeof sandifyMusicYtPlayer.loadVideoById === 'function') {
      sandifyMusicYtPlayer.loadVideoById(track.ytId);
      sandifyMusicYtPlayer.playVideo();
      sandifyMusicYtTimer = setInterval(updateSandifyMusicYtProgress, 500);
      syncSandifyMusicPlayIcons(true);
      return;
    }
    const inner = document.getElementById('sandifyMusicYtInner');
    if (!inner) return;
    sandifyMusicYtPlayer = new window.YT.Player('sandifyMusicYtInner', {
      width: '1',
      height: '1',
      host: 'https://www.youtube-nocookie.com',
      videoId: track.ytId,
      playerVars: {
        autoplay: 1,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
        origin: window.location.origin
      },
      events: {
        onReady: (ev) => {
          try { ev.target.playVideo(); } catch (e) {}
          sandifyMusicYtTimer = setInterval(updateSandifyMusicYtProgress, 500);
          syncSandifyMusicPlayIcons(true);
        },
        onStateChange: (ev) => {
          if (!isSandifyMusicYtActive) return;
          if (ev.data === 1) {
            syncSandifyMusicPlayIcons(true);
          } else if (ev.data === 2) {
            syncSandifyMusicPlayIcons(false);
          } else if (ev.data === 0) {
            if (isOSTLoop && sandifyMusicYtPlayer) {
              sandifyMusicYtPlayer.seekTo(0, true);
              sandifyMusicYtPlayer.playVideo();
            } else {
              nextOSTTrack();
            }
          }
        }
      }
    });
  };

  if (typeof ensureYouTubeIframeApi === 'function') {
    ensureYouTubeIframeApi(startFn);
  }
}

// Play specific track by 1-based ID
function playOSTTrack(trackId) {
  const targetIndex = OST_TRACKS.findIndex(t => t.id === trackId);
  if (targetIndex === -1) return;

  pauseActiveVideosForAudio();

  const targetTrack = OST_TRACKS[targetIndex];
  if (targetTrack && targetTrack.ytId) {
    if (currentOSTIndex === targetIndex && isSandifyMusicYtActive && sandifyMusicYtPlayer && typeof sandifyMusicYtPlayer.getPlayerState === 'function') {
      const st = sandifyMusicYtPlayer.getPlayerState();
      if (st === 1) {
        sandifyMusicYtPlayer.pauseVideo();
        syncSandifyMusicPlayIcons(false);
      } else {
        sandifyMusicYtPlayer.playVideo();
        syncSandifyMusicPlayIcons(true);
      }
      return;
    }
    currentOSTIndex = targetIndex;
    playSandifyMusicYt(targetTrack);
    updateFloatingPlayerUI();
    updateMediaSession(targetTrack);
    return;
  }

  stopSandifyMusicYt();

  // If already playing this track, toggle play/pause
  if (currentOSTIndex === targetIndex && ostAudio.src && (ostAudio.src.endsWith(OST_TRACKS[targetIndex].src) || ostAudio.src.includes(encodeURI(OST_TRACKS[targetIndex].src)) || (OST_TRACKS[targetIndex].fallbackSrc && ostAudio.src.endsWith(OST_TRACKS[targetIndex].fallbackSrc)))) {
    if (ostAudio.paused) {
      const p = ostAudio.play();
      if (p !== undefined) p.catch(e => console.warn('Audio play error:', e));
    } else {
      ostAudio.pause();
    }
    return;
  }

  // Switch to new track synchronously inside user click gesture
  currentOSTIndex = targetIndex;
  const track = OST_TRACKS[currentOSTIndex];

  try {
    ostAudio.setAttribute('controlsList', 'nodownload noplaybackrate');
    ostAudio.setAttribute('disableRemotePlayback', '');
  } catch(e) {}

  let resolvedSrc = decodeURI(track.src || '');
  if (/^(arijit_singh_tracks|Nusrat Fateh Ali Khan|audio|audio2|sidhu moose wala songs|Stronger Soul Motivation)\//i.test(resolvedSrc) && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    resolvedSrc = 'https://raw.githubusercontent.com/sandflix/sandflix/main/' + resolvedSrc;
  }
  ostAudio.src = encodeURI(resolvedSrc);
  const playPromise = ostAudio.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      isOSTPlaying = true;
    }).catch(e => {
      console.warn('Audio play rejected by browser:', e);
      if (track.fallbackSrc && ostAudio.src.indexOf(track.fallbackSrc) === -1) {
        ostAudio.src = track.fallbackSrc;
        ostAudio.play().catch(err => console.warn('Fallback play error:', err));
      }
    });
  }

  updateFloatingPlayerUI();
  updateMediaSession(track);
}

// Play/Pause Current Track (From floating player or banner)
function toggleCurrentOSTTrack() {
  pauseActiveVideosForAudio();
  const curTrack = OST_TRACKS[currentOSTIndex];
  if (curTrack && curTrack.ytId) {
    if (!isSandifyMusicYtActive || !sandifyMusicYtPlayer || typeof sandifyMusicYtPlayer.getPlayerState !== 'function') {
      playOSTTrack(curTrack.id);
      return;
    }
    const st = sandifyMusicYtPlayer.getPlayerState();
    if (st === 1) {
      sandifyMusicYtPlayer.pauseVideo();
      syncSandifyMusicPlayIcons(false);
    } else {
      sandifyMusicYtPlayer.playVideo();
      syncSandifyMusicPlayIcons(true);
    }
    return;
  }
  if (!ostAudio.src || ostAudio.src === '') {
    playOSTTrack(OST_TRACKS[currentOSTIndex].id);
    return;
  }
  if (ostAudio.paused) {
    ostAudio.play().catch(e => console.warn('Audio play prevented:', e));
  } else {
    ostAudio.pause();
  }
}

// Play All Tracks from start or resume
function togglePlayAllOST() {
  pauseActiveVideosForAudio();
  const album = SANDIFY_ALBUMS[currentActiveAlbumKey];
  const startId = (album && album.startTrack) ? album.startTrack : 1;
  const startTrack = OST_TRACKS.find(t => t.id === startId);
  if (startTrack && startTrack.ytId && !isSandifyMusicYtActive) {
    playOSTTrack(startId);
    return;
  }
  if (isSandifyMusicYtActive) {
    toggleCurrentOSTTrack();
    return;
  }
  if (isOSTPlaying) {
    ostAudio.pause();
  } else {
    if (!ostAudio.src || ostAudio.src === '') {
      const album = SANDIFY_ALBUMS[currentActiveAlbumKey];
      const startId = (album && album.startTrack) ? album.startTrack : 1;
      playOSTTrack(startId);
    } else {
      ostAudio.play().catch(e => console.warn('Audio play prevented:', e));
    }
  }
}

// Shuffle Play
function shufflePlayOST() {
  pauseActiveVideosForAudio();
  // Filter tracks to current active album
  const currentAlbumTracks = OST_TRACKS.filter(t => (t.album || 'divine-symphony') === currentActiveAlbumKey);
  const pool = currentAlbumTracks.length > 0 ? currentAlbumTracks : OST_TRACKS;

  let nextTrack;
  if (pool.length > 1) {
    const currentId = OST_TRACKS[currentOSTIndex] ? OST_TRACKS[currentOSTIndex].id : -1;
    const candidates = pool.filter(t => t.id !== currentId);
    nextTrack = candidates[Math.floor(Math.random() * candidates.length)];
  } else {
    nextTrack = pool[0];
  }
  if (nextTrack) playOSTTrack(nextTrack.id);
}

// Previous Track
function prevOSTTrack() {
  pauseActiveVideosForAudio();
  if (isSandifyMusicYtActive && sandifyMusicYtPlayer && typeof sandifyMusicYtPlayer.getCurrentTime === 'function') {
    if ((sandifyMusicYtPlayer.getCurrentTime() || 0) > 3) {
      sandifyMusicYtPlayer.seekTo(0, true);
      return;
    }
  } else if (ostAudio.currentTime > 3) {
    ostAudio.currentTime = 0;
    return;
  }
  currentOSTIndex = (currentOSTIndex - 1 + OST_TRACKS.length) % OST_TRACKS.length;
  playOSTTrack(OST_TRACKS[currentOSTIndex].id);
}

// Next Track
function nextOSTTrack() {
  pauseActiveVideosForAudio();
  currentOSTIndex = (currentOSTIndex + 1) % OST_TRACKS.length;
  playOSTTrack(OST_TRACKS[currentOSTIndex].id);
}

// Loop Toggle
function toggleOSTLoop() {
  isOSTLoop = !isOSTLoop;
  ostAudio.loop = isOSTLoop;
  const loopBtn = document.getElementById('ostFpLoopBtn');
  if (loopBtn) {
    loopBtn.classList.toggle('active', isOSTLoop);
    loopBtn.title = isOSTLoop ? 'Repeat Track: ON' : 'Repeat Track: OFF';
  }
}

// Mute / Unmute
function toggleOSTMute() {
  isOSTMuted = !isOSTMuted;
  ostAudio.muted = isOSTMuted;
  const volOn = document.getElementById('fpVolOn');
  const volOff = document.getElementById('fpVolOff');
  const volSlider = document.getElementById('ostFpVolume');
  if (volOn && volOff) {
    volOn.style.display = isOSTMuted ? 'none' : 'block';
    volOff.style.display = isOSTMuted ? 'block' : 'none';
  }
  if (volSlider) {
    volSlider.value = isOSTMuted ? 0 : ostAudio.volume;
  }
}

// Volume Slider
function setOSTVolume(val) {
  const v = parseFloat(val);
  ostAudio.volume = v;
  if (v === 0) {
    isOSTMuted = true;
    ostAudio.muted = true;
  } else {
    isOSTMuted = false;
    ostAudio.muted = false;
  }
  const volOn = document.getElementById('fpVolOn');
  const volOff = document.getElementById('fpVolOff');
  if (volOn && volOff) {
    volOn.style.display = isOSTMuted ? 'none' : 'block';
    volOff.style.display = isOSTMuted ? 'block' : 'none';
  }
  const volSlider = document.getElementById('ostFpVolume');
  if (volSlider) {
    const pct = v * 100;
    volSlider.style.background = `linear-gradient(to right, #ffffff ${pct}%, #4d4d4d ${pct}%)`;
  }
}

// Card Scrubber Seek
function seekOSTCard(trackId, event) {
  if (currentOSTIndex !== trackId - 1 || !ostAudio.src) {
    playOSTTrack(trackId);
    return;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
  if (ostAudio.duration) {
    ostAudio.currentTime = ratio * ostAudio.duration;
  }
}

// Floating Player Scrubber Seek
function seekOSTScrubber(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
  if (isSandifyMusicYtActive && sandifyMusicYtPlayer && typeof sandifyMusicYtPlayer.getDuration === 'function') {
    const d = sandifyMusicYtPlayer.getDuration() || 0;
    if (d > 0) sandifyMusicYtPlayer.seekTo(ratio * d, true);
    return;
  }
  if (ostAudio.duration) {
    ostAudio.currentTime = ratio * ostAudio.duration;
  }
}

// Mobile Spotify Border Scrubber Seek (Runs along player bottom border)
function seekOSTMobile(event) {
  const isYt = isSandifyMusicYtActive && sandifyMusicYtPlayer && typeof sandifyMusicYtPlayer.getDuration === 'function';
  if (!isYt && (!ostAudio || !ostAudio.duration)) return;
  if (event) event.stopPropagation();
  const target = event.currentTarget;
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const clientX = (event.touches && event.touches[0]) ? event.touches[0].clientX : event.clientX;
  const clickX = clientX - rect.left;
  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
  if (isYt) {
    const d = sandifyMusicYtPlayer.getDuration() || 0;
    if (d > 0) sandifyMusicYtPlayer.seekTo(ratio * d, true);
  } else {
    ostAudio.currentTime = ratio * ostAudio.duration;
  }

  const fpMobBar = document.getElementById('ostFpMobileProgressBar');
  if (fpMobBar) fpMobBar.style.width = `${ratio * 100}%`;
  const fpBar = document.getElementById('ostFpProgressBar');
  if (fpBar) fpBar.style.width = `${ratio * 100}%`;
}

// Minimize Floating Player Bar with smooth zoom out
function minimizeFloatingPlayer(event) {
  if (event) event.stopPropagation();
  const fp = document.getElementById('ostFloatingPlayer');
  const restorePill = document.getElementById('ostRestorePill');
  const pillTitle = document.getElementById('ostRestorePillTitle');

  if (fp) {
    fp.classList.add('minimized');
  }

  if (restorePill) {
    if (pillTitle && OST_TRACKS[currentOSTIndex]) {
      pillTitle.textContent = OST_TRACKS[currentOSTIndex].title;
    }
    if (isOSTPlaying && ostAudio && !ostAudio.paused) {
      restorePill.classList.add('is-playing');
    } else {
      restorePill.classList.remove('is-playing');
    }
    restorePill.classList.add('visible');
  }
}

// Restore / Expand Floating Player Bar with zoom in
function restoreFloatingPlayer(event) {
  if (event) event.stopPropagation();
  const fp = document.getElementById('ostFloatingPlayer');
  const restorePill = document.getElementById('ostRestorePill');

  if (fp) {
    fp.classList.remove('is-hidden');
    fp.classList.remove('minimized');
  }

  if (restorePill) {
    restorePill.classList.remove('visible');
  }
}

function closeFloatingPlayer(event) {
  minimizeFloatingPlayer(event);
}

// Scroll page to current active card
function scrollToActiveTrack() {
  const card = document.getElementById(`ostCard${currentOSTIndex + 1}`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Update Floating Player DOM
function updateFloatingPlayerUI() {
  const track = OST_TRACKS[currentOSTIndex];
  if (!track) return;

  const fp = document.getElementById('ostFloatingPlayer');
  const restorePill = document.getElementById('ostRestorePill');
  const pillTitle = document.getElementById('ostRestorePillTitle');

  if (pillTitle) {
    pillTitle.textContent = track.title;
  }

  const isPlayingNow = isOSTPlaying && ostAudio && !ostAudio.paused;
  if (restorePill) {
    if (isPlayingNow) {
      restorePill.classList.add('is-playing');
    } else {
      restorePill.classList.remove('is-playing');
    }
  }

  if (fp && !fp.classList.contains('minimized')) {
    fp.classList.remove('is-hidden');
    if (restorePill) {
      restorePill.classList.remove('visible');
    }
  }

  const thumb = document.getElementById('ostFpThumb');
  const title = document.getElementById('ostFpTitle');
  const tag = document.getElementById('ostFpTag');
  const artist = document.getElementById('ostFpArtist');
  const dur = document.getElementById('ostFpDuration');
  
  if (thumb) thumb.src = track.banner || track.cover || '';
  if (title) title.textContent = track.title;
  if (tag) tag.textContent = track.tag || '';
  if (artist) artist.innerHTML = track.artist;
  if (dur) dur.textContent = track.duration;
  const mobBar = document.getElementById('ostFpMobileProgressBar');
  if (mobBar) mobBar.style.width = '0%';
  // Anti-download: direct download link removed
}

// Web Media Session API for Lock Screen & Bluetooth Headsets

// Spotify / YouTube Music Filter Chips
function filterSandifyTracks(category, btn) {
  document.querySelectorAll('.ytm-chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const rows = document.querySelectorAll('.spotify-row');
  rows.forEach(r => {
    const rowAlbum = r.getAttribute('data-album') || 'divine-symphony';
    // Only filter tracks of currently active album
    if (rowAlbum !== currentActiveAlbumKey) {
      r.style.display = 'none';
      return;
    }
    const cat = r.getAttribute('data-cat') || '';
    if (category === 'all' || cat === category || cat.split(' ').indexOf(category) !== -1) {
      r.style.display = 'grid';
    } else {
      r.style.display = 'none';
    }
  });
}
window.filterSandifyTracks = filterSandifyTracks;

/* ==========================================================================
   SANDIFY TRACKS: SPOTIFY-GRADE SEARCH ENGINE (SONGS & ALBUMS)
   ========================================================================== */
let sandifySearchQuery = '';
let sandifySearchType = 'all';

function escapeSandifyHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function handleSandifySearchInput(val) {
  sandifySearchQuery = (val || '').trim();
  const clearBtn = document.getElementById('sandifySearchClear');
  const chipsEl = document.getElementById('sandifySearchChips');
  const resultsEl = document.getElementById('sandifySearchResults');
  const albumsHeader = document.getElementById('sandifyAlbumsHeader');
  const albumsGrid = document.getElementById('sandifyAlbumsGrid');
  const musicChipsEl = document.getElementById('musicFilterChips');

  if (clearBtn) clearBtn.style.display = sandifySearchQuery.length > 0 ? 'flex' : 'none';

  if (!sandifySearchQuery) {
    if (chipsEl) chipsEl.style.display = 'none';
    if (resultsEl) {
      resultsEl.style.display = 'none';
      resultsEl.innerHTML = '';
    }
    if (musicChipsEl) musicChipsEl.style.display = '';
    if (albumsHeader) albumsHeader.style.display = '';
    if (albumsGrid) albumsGrid.style.display = '';
    if (typeof applyCurrentMusicCategoryFilter === 'function') applyCurrentMusicCategoryFilter();
    return;
  }

  if (chipsEl) chipsEl.style.display = 'flex';
  if (musicChipsEl) musicChipsEl.style.display = 'none';
  if (albumsHeader) albumsHeader.style.display = 'none';
  if (albumsGrid) albumsGrid.style.display = 'none';
  if (resultsEl) resultsEl.style.display = 'block';

  renderSandifySearchResults(sandifySearchQuery);
}

function clearSandifySearch() {
  const input = document.getElementById('sandifySearchInput');
  if (input) {
    input.value = '';
    input.focus();
  }
  handleSandifySearchInput('');
}

function setSandifySearchFilter(type, btn) {
  sandifySearchType = type || 'all';
  document.querySelectorAll('.sandify-s-chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (sandifySearchQuery) renderSandifySearchResults(sandifySearchQuery);
}

function renderSandifySearchResults(query) {
  const resultsEl = document.getElementById('sandifySearchResults');
  if (!resultsEl) return;

  const q = query.toLowerCase();
  const albumEntries = Object.keys(SANDIFY_ALBUMS).map(key => ({
    key,
    ...SANDIFY_ALBUMS[key]
  }));

  const matchedAlbums = albumEntries.filter(alb => {
    const hay = `${alb.title} ${alb.artist1} ${alb.artist2} ${alb.subtitle}`.toLowerCase();
    return hay.includes(q);
  });

  const matchedSongs = (typeof OST_TRACKS !== 'undefined' ? OST_TRACKS : []).filter(t => {
    const hay = `${t.title} ${t.artist} ${t.subtitle} ${t.tag || ''} ${t.desc || ''}`.toLowerCase();
    return hay.includes(q);
  });

  const showSongs = sandifySearchType === 'all' || sandifySearchType === 'songs';
  const showAlbums = sandifySearchType === 'all' || sandifySearchType === 'albums';

  if ((showSongs && matchedSongs.length === 0 && !showAlbums) ||
      (showAlbums && matchedAlbums.length === 0 && !showSongs) ||
      (matchedSongs.length === 0 && matchedAlbums.length === 0)) {
    resultsEl.innerHTML =
      `<div class="sandify-search-empty">` +
        `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"><circle cx="11" cy="11" r="7.5"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>` +
        `<h3>No results found for "${escapeSandifyHtml(query)}"</h3>` +
        `<p>Try searching another song title, album name, or artist (e.g. Arijit Singh, Sidhu Moose Wala, Nusrat, Ramayana).</p>` +
        `<button class="sandify-empty-reset" onclick="clearSandifySearch()">Clear Search</button>` +
      `</div>`;
    return;
  }

  let html = '';

  // Classic Spotify Top Result + Songs Split (when All is selected and we have at least one match)
  if (sandifySearchType === 'all' && (matchedAlbums.length > 0 || matchedSongs.length > 0)) {
    const topIsAlbum = matchedAlbums.length > 0 && (matchedAlbums[0].title.toLowerCase().startsWith(q) || matchedSongs.length === 0);
    let topCardHtml = '';
    if (topIsAlbum) {
      const a = matchedAlbums[0];
      topCardHtml =
        `<div class="sandify-top-result-card" onclick="openSandifySubpage('${escapeSandifyHtml(a.key)}')">` +
          `<img src="${escapeSandifyHtml(a.cover)}" alt="${escapeSandifyHtml(a.title)}" class="sandify-top-art">` +
          `<div class="sandify-top-info">` +
            `<h3 class="sandify-top-title">${escapeSandifyHtml(a.title)}</h3>` +
            `<div class="sandify-top-meta"><span class="sandify-type-badge">ALBUM</span><span class="sandify-top-artist">${escapeSandifyHtml(a.artist1)}</span></div>` +
          `</div>` +
          `<button class="sandify-green-play" onclick="event.stopPropagation(); playOSTTrack(${a.startTrack || 1});" title="Play Album">` +
            `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>` +
          `</button>` +
        `</div>`;
    } else {
      const s = matchedSongs[0];
      topCardHtml =
        `<div class="sandify-top-result-card" onclick="playOSTTrack(${s.id})">` +
          `<img src="${escapeSandifyHtml(s.banner)}" alt="${escapeSandifyHtml(s.title)}" class="sandify-top-art">` +
          `<div class="sandify-top-info">` +
            `<h3 class="sandify-top-title">${escapeSandifyHtml(s.title)}</h3>` +
            `<div class="sandify-top-meta"><span class="sandify-type-badge">SONG</span><span class="sandify-top-artist">${escapeSandifyHtml(s.artist)}</span></div>` +
          `</div>` +
          `<button class="sandify-green-play" onclick="event.stopPropagation(); playOSTTrack(${s.id});" title="Play Song">` +
            `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>` +
          `</button>` +
        `</div>`;
    }

    const songsSlice = matchedSongs.slice(0, 6);
    const songsRowsHtml = songsSlice.length > 0
      ? songsSlice.map(s =>
          `<div class="sandify-song-result-row" onclick="playOSTTrack(${s.id})">` +
            `<div class="sandify-song-left">` +
              `<div class="sandify-song-thumb-wrap">` +
                `<img src="${escapeSandifyHtml(s.banner)}" alt="${escapeSandifyHtml(s.title)}" loading="lazy" decoding="async">` +
                `<span class="sandify-song-hover-play"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></span>` +
              `</div>` +
              `<div class="sandify-song-meta">` +
                `<div class="sandify-song-title">${escapeSandifyHtml(s.title)}</div>` +
                `<div class="sandify-song-artist">${escapeSandifyHtml(s.artist)}</div>` +
              `</div>` +
            `</div>` +
            `<div class="sandify-song-dur">${escapeSandifyHtml(s.duration || '')}</div>` +
          `</div>`
        ).join('')
      : `<p class="sandify-no-songs-note">No matching songs — see matching albums below.</p>`;

    html +=
      `<div class="sandify-top-songs-grid">` +
        `<div class="sandify-top-col"><h3 class="sandify-res-heading">Top result</h3>${topCardHtml}</div>` +
        `<div class="sandify-songs-col"><h3 class="sandify-res-heading">Songs ${matchedSongs.length > 6 ? `<span class="sandify-res-count">(${matchedSongs.length} found)</span>` : ''}</h3><div class="sandify-songs-list">${songsRowsHtml}</div></div>` +
      `</div>`;
  } else if (showSongs && matchedSongs.length > 0) {
    const songsList = matchedSongs.slice(0, 60).map(s =>
      `<div class="sandify-song-result-row" onclick="playOSTTrack(${s.id})">` +
        `<div class="sandify-song-left">` +
          `<div class="sandify-song-thumb-wrap">` +
            `<img src="${escapeSandifyHtml(s.banner)}" alt="${escapeSandifyHtml(s.title)}" loading="lazy" decoding="async">` +
            `<span class="sandify-song-hover-play"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></span>` +
          `</div>` +
          `<div class="sandify-song-meta">` +
            `<div class="sandify-song-title">${escapeSandifyHtml(s.title)}</div>` +
            `<div class="sandify-song-artist">${escapeSandifyHtml(s.artist)}</div>` +
          `</div>` +
        `</div>` +
        `<div class="sandify-song-dur">${escapeSandifyHtml(s.duration || '')}</div>` +
      `</div>`
    ).join('');
    html += `<div class="sandify-songs-only-wrap"><h3 class="sandify-res-heading">Songs <span class="sandify-res-count">(${matchedSongs.length})</span></h3><div class="sandify-songs-list">${songsList}</div></div>`;
  }

  if (showAlbums && matchedAlbums.length > 0) {
    const albumsHtml = matchedAlbums.map(a =>
      `<article class="spotify-music-card" onclick="openSandifySubpage('${escapeSandifyHtml(a.key)}')" title="${escapeSandifyHtml(a.title)}">` +
        `<div class="spotify-card-art-box">` +
          `<img src="${escapeSandifyHtml(a.cover)}" alt="${escapeSandifyHtml(a.title)}" class="spotify-card-img" loading="lazy" decoding="async">` +
          `<button class="spotify-card-play" onclick="event.stopPropagation(); playOSTTrack(${a.startTrack || 1});" title="Play Album">` +
            `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>` +
          `</button>` +
        `</div>` +
        `<h3 class="spotify-card-name">${escapeSandifyHtml(a.title)}</h3>` +
        `<p class="spotify-card-artists">${escapeSandifyHtml(a.artist1)}${a.artist2 ? ' • ' + escapeSandifyHtml(a.artist2) : ''}</p>` +
      `</article>`
    ).join('');
    html += `<div class="sandify-albums-results-wrap"><h3 class="sandify-res-heading">Albums <span class="sandify-res-count">(${matchedAlbums.length})</span></h3><div class="spotify-card-grid">${albumsHtml}</div></div>`;
  }

  resultsEl.innerHTML = html;
}

window.handleSandifySearchInput = handleSandifySearchInput;
window.clearSandifySearch = clearSandifySearch;
window.setSandifySearchFilter = setSandifySearchFilter;

function toggleSpotifyHeart(btn) {
  if (!btn) return;
  btn.classList.toggle('active');
  const isFilled = btn.classList.contains('active');
  btn.style.color = isFilled ? '#e50914' : '';
  showToast(isFilled ? 'Saved to Your Library ❤️' : 'Removed from Library');
}
window.toggleSpotifyHeart = toggleSpotifyHeart;

async function shareSandifyMusic() {
  const shareUrl = window.location.origin + window.location.pathname + '#sandify-music';
  const shareData = {
    title: 'Sandify Music — Sandflix',
    text: 'Listen to curated albums, iconic soundtracks, and soulful hits on Sandify Music!',
    url: shareUrl
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareUrl);
    } else {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast('Music link copied! Ready to share anywhere.');
  } catch (e) {
    showToast('Share link: ' + shareUrl);
  }
}
window.shareSandifyMusic = shareSandifyMusic;

function toggleFpHeart(btn) {
  if (!btn) return;
  btn.classList.toggle('active');
  const isFilled = btn.classList.contains('active');
  btn.style.color = isFilled ? '#e50914' : '';
  const svg = btn.querySelector('svg');
  if (svg) {
    svg.setAttribute('fill', isFilled ? '#e50914' : 'none');
  }
  showToast(isFilled ? 'Added to Liked Songs ❤️' : 'Removed from Liked Songs');
}
window.toggleFpHeart = toggleFpHeart;

function toggleRowHeart(btn) {
  if (!btn) return;
  btn.classList.toggle('active');
  const isFilled = btn.classList.contains('active');
  btn.style.color = isFilled ? '#e50914' : '';
}
window.toggleRowHeart = toggleRowHeart;

function updateMediaSession(track) {
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist.replace(/<[^>]*>?/gm, '').replace('&times;', 'x'),
        album: 'Ramayana: The Divine Symphony (Sandify Tracks)',
        artwork: [
          { src: track.banner, sizes: '512x512', type: 'image/jpeg' },
          { src: 'assets/images/movie_poster_hd.jpg', sizes: '256x256', type: 'image/jpeg' },
          { src: 'assets/images/sandflix_icon.png', sizes: '192x192', type: 'image/png' }
        ]
      });

      navigator.mediaSession.playbackState = isOSTPlaying ? 'playing' : 'paused';

      navigator.mediaSession.setActionHandler('play', () => toggleCurrentOSTTrack());
      navigator.mediaSession.setActionHandler('pause', () => toggleCurrentOSTTrack());
      navigator.mediaSession.setActionHandler('previoustrack', () => prevOSTTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextOSTTrack());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime && ostAudio.duration) {
          ostAudio.currentTime = details.seekTime;
        }
      });
    } catch (e) {
      console.log('MediaSession setup:', e);
    }
  }
}

// Audio Event Listeners
ostAudio.addEventListener('play', () => {
  isOSTPlaying = true;

  // Mobile background mediaSession playbackState
  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = 'playing';
  }

  // Update Spotify Album Master Play Button
  const spotPlay = document.getElementById('spotifyMasterPlayIcon');
  const spotPause = document.getElementById('spotifyMasterPauseIcon');
  if (spotPlay) spotPlay.style.display = 'none';
  if (spotPause) spotPause.style.display = 'block';

  // Update Spotify Vinyl peeking
  const spotVinyl = document.getElementById('spotifyVinylPeeking');
  if (spotVinyl) spotVinyl.classList.add('spinning');

  // Update Spotify Table Rows
  OST_TRACKS.forEach((t, idx) => {
    const row = document.getElementById(`sRow${t.id}`);
    if (row) {
      if (idx === currentOSTIndex) {
        row.classList.add('active', 'playing');
      } else {
        row.classList.remove('active', 'playing');
      }
    }
  });

  // Update Vinyl Spin
  const vinyl = document.getElementById('ostVinylDisc');
  if (vinyl) vinyl.classList.add('playing');

  // Update Banner Play All Button
  const playAllIcon = document.getElementById('ostPlayAllIcon');
  const playAllLabel = document.getElementById('ostPlayAllLabel');
  if (playAllIcon) {
    playAllIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
  }
  if (playAllLabel) playAllLabel.textContent = 'Pause Music';

  // Update Floating Player Play/Pause Icon
  const fpPlay = document.getElementById('fpIconPlay');
  const fpPause = document.getElementById('fpIconPause');
  if (fpPlay) fpPlay.style.display = 'none';
  if (fpPause) fpPause.style.display = 'block';

  // Update Floating Equalizer
  const fpEq = document.getElementById('ostFpEqualizer');
  if (fpEq) fpEq.classList.add('playing');

  // Update Mini Restore Pill (Red circle spinning symbol)
  const restorePill = document.getElementById('ostRestorePill');
  if (restorePill) restorePill.classList.add('is-playing');

  // Update Cards UI
  OST_TRACKS.forEach((t, idx) => {
    const card = document.getElementById(`ostCard${t.id}`);
    const playBtn = card ? card.querySelector('.ost-card-play-btn') : null;
    const viz = document.getElementById(`ostCardViz${t.id}`);

    if (idx === currentOSTIndex) {
      if (card) card.classList.add('active-playing');
      if (viz) viz.classList.add('playing');
      if (playBtn) {
        playBtn.querySelector('.icon-play').style.display = 'none';
        playBtn.querySelector('.icon-pause').style.display = 'block';
      }
    } else {
      if (card) card.classList.remove('active-playing');
      if (viz) viz.classList.remove('playing');
      if (playBtn) {
        playBtn.querySelector('.icon-play').style.display = 'block';
        playBtn.querySelector('.icon-pause').style.display = 'none';
      }
    }
  });

  updateFloatingPlayerUI();
});

ostAudio.addEventListener('pause', () => {
  isOSTPlaying = false;

  // Mini Restore Pill stop rotation
  const restorePill = document.getElementById('ostRestorePill');
  if (restorePill) restorePill.classList.remove('is-playing');

  // Mobile background mediaSession playbackState
  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = 'paused';
  }

  // Update Spotify Album Master Play Button
  const spotPlay = document.getElementById('spotifyMasterPlayIcon');
  const spotPause = document.getElementById('spotifyMasterPauseIcon');
  if (spotPlay) spotPlay.style.display = 'block';
  if (spotPause) spotPause.style.display = 'none';

  // Update Spotify Vinyl peeking
  const spotVinyl = document.getElementById('spotifyVinylPeeking');
  if (spotVinyl) spotVinyl.classList.remove('spinning');

  // Update Spotify Table Rows (keep active, remove playing animation)
  OST_TRACKS.forEach((t) => {
    const row = document.getElementById(`sRow${t.id}`);
    if (row) row.classList.remove('playing');
  });

  // Pause Vinyl Spin
  const vinyl = document.getElementById('ostVinylDisc');
  if (vinyl) vinyl.classList.remove('playing');

  // Banner button
  const playAllIcon = document.getElementById('ostPlayAllIcon');
  const playAllLabel = document.getElementById('ostPlayAllLabel');
  if (playAllIcon) {
    playAllIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
  }
  if (playAllLabel) playAllLabel.textContent = 'Play All Tracks';

  // Floating button
  const fpPlay = document.getElementById('fpIconPlay');
  const fpPause = document.getElementById('fpIconPause');
  if (fpPlay) fpPlay.style.display = 'block';
  if (fpPause) fpPause.style.display = 'none';

  // Equalizers stop
  const fpEq = document.getElementById('ostFpEqualizer');
  if (fpEq) fpEq.classList.remove('playing');

  OST_TRACKS.forEach((t) => {
    const card = document.getElementById(`ostCard${t.id}`);
    const playBtn = card ? card.querySelector('.ost-card-play-btn') : null;
    const viz = document.getElementById(`ostCardViz${t.id}`);

    if (viz) viz.classList.remove('playing');
    if (playBtn) {
      playBtn.querySelector('.icon-play').style.display = 'block';
      playBtn.querySelector('.icon-pause').style.display = 'none';
    }
  });
});

ostAudio.addEventListener('timeupdate', () => {
  if (!ostAudio.duration) return;
  const curTime = ostAudio.currentTime;
  const durTime = ostAudio.duration;
  const pct = (curTime / durTime) * 100;

  // Update floating player scrubber
  const fpBar = document.getElementById('ostFpProgressBar');
  const fpCur = document.getElementById('ostFpCurrentTime');
  const fpDur = document.getElementById('ostFpDuration');
  if (fpBar) fpBar.style.width = `${pct}%`;
  if (fpCur) fpCur.textContent = formatOSTTime(curTime);
  if (fpDur && !isNaN(durTime)) fpDur.textContent = formatOSTTime(durTime);

  // Update mobile border progress bar (Spotify mobile style)
  const fpMobBar = document.getElementById('ostFpMobileProgressBar');
  if (fpMobBar) fpMobBar.style.width = `${pct}%`;

  // Update active card progress bar
  const activeCardId = OST_TRACKS[currentOSTIndex].id;
  const cardBar = document.getElementById(`ostCardBar${activeCardId}`);
  const cardCur = document.getElementById(`ostCardCur${activeCardId}`);
  if (cardBar) cardBar.style.width = `${pct}%`;
  if (cardCur) cardCur.textContent = formatOSTTime(curTime);
});

ostAudio.addEventListener('ended', () => {
  if (isOSTLoop) {
    ostAudio.currentTime = 0;
    ostAudio.play().catch(e => console.warn(e));
  } else {
    // Auto-advance to next track
    nextOSTTrack();
  }
});

// Auto-pause audio if user starts watching movie trailer or cinema video
window.addEventListener('DOMContentLoaded', () => {
  const trailerVid = document.getElementById('trailerVideo');
  if (trailerVid) {
    trailerVid.addEventListener('play', () => {
      if (isOSTPlaying) ostAudio.pause();
    });
  }
  const cinemaVid = document.getElementById('videoPlayer');
  if (cinemaVid) {
    cinemaVid.addEventListener('play', () => {
      if (isOSTPlaying) ostAudio.pause();
    });
  }
});

// Expose functions globally for HTML onclick handlers
window.playOSTTrack = playOSTTrack;
window.toggleCurrentOSTTrack = toggleCurrentOSTTrack;
window.togglePlayAllOST = togglePlayAllOST;
window.shufflePlayOST = shufflePlayOST;
window.prevOSTTrack = prevOSTTrack;
window.nextOSTTrack = nextOSTTrack;
window.toggleOSTLoop = toggleOSTLoop;
window.toggleOSTMute = toggleOSTMute;
window.setOSTVolume = setOSTVolume;
window.seekOSTCard = seekOSTCard;
window.seekOSTScrubber = seekOSTScrubber;
window.seekOSTMobile = seekOSTMobile;
window.closeFloatingPlayer = closeFloatingPlayer;
window.minimizeFloatingPlayer = minimizeFloatingPlayer;
window.restoreFloatingPlayer = restoreFloatingPlayer;
window.scrollToActiveTrack = scrollToActiveTrack;

/* ==========================================================================
   SANDIFY TRACKS: SUB-PAGE (BRAND LOGO THEME) NAVIGATION CONTROLLER
   ========================================================================== */

const SANDIFY_ALBUMS = {
  'stronger-soul': {
    title: 'Stronger Soul Motivation',
    subtitle: 'Unbreakable inner resilience, morning warrior mindset, deep focus, and timeless spiritual wisdom for an indomitable soul.',
    artist1: 'Stronger Soul Motivation',
    artist2: 'Eddie Pinero • Marcus Taylor • Wisdom National • Stoic Philosophy',
    meta: '14 tracks • 2 hrs 49 mins',
    cover: 'assets/images/stronger_soul_album.jpg',
    category: 'all',
    startTrack: 292
  },
  'sidhu-singles': {
    title: 'Sidhu Moose Wala: Unstoppable Anthems & Singles',
    subtitle: 'The chart-topping standalone singles, cult classics, and high-octane global collaborations by the legend <strong>Sidhu Moose Wala</strong>.',
    artist1: 'Sidhu Moose Wala',
    artist2: 'Byg Byrd • Intense • Snappy • Steel Banglez',
    meta: '18 songs • 1 hr 11 mins',
    cover: 'assets/images/sidhu_singles_album.jpg',
    category: 'all',
    startTrack: 274
  },
  'pbx-1': {
    title: 'PBX 1: Sidhu Moose Wala',
    subtitle: 'The historic debut studio album by <strong>Sidhu Moose Wala</strong> featuring generational hip-hop anthems, raw lyricism, and iconic Punjabi folk fusion.',
    artist1: 'Sidhu Moose Wala',
    artist2: 'Byg Byrd • Intense • Snappy • Harj Nagra',
    meta: '15 songs • 46 mins',
    cover: 'assets/images/pbx1_album.jpg',
    category: 'all',
    startTrack: 259
  },
  'no-name': {
    title: 'No Name: Sidhu Moose Wala',
    subtitle: 'The iconic 2022 raw hip-hop EP by <strong>Sidhu Moose Wala</strong> featuring hard-hitting flow, unapologetic lyricism, and global cross-border collaborations.',
    artist1: 'Sidhu Moose Wala',
    artist2: 'Sunny Malton • AR Paisley • Mr. Capone-E • Snappy',
    meta: '5 songs • 14 mins',
    cover: 'assets/images/no_name_album.jpg',
    category: 'all',
    startTrack: 254
  },
  'nusrat-fateh-ali-khan': {
    title: 'Nusrat Fateh Ali Khan: Shahenshah-e-Qawwali',
    subtitle: 'The eternal soul of Sufi devotion, timeless mystical ghazals, and legendary qawwalis by the supreme voice of the sub-continent, <strong>Ustad Nusrat Fateh Ali Khan</strong>.',
    artist1: 'Ustad Nusrat Fateh Ali Khan',
    artist2: 'Farrukh Fateh Ali Khan • Party',
    meta: '25 songs • 5 hrs 31 mins',
    cover: 'assets/images/nusrat_fateh_ali_khan_hd.jpg',
    category: 'all',
    startTrack: 216
  },
  'divine-symphony': {
    title: 'Ramayana: The Divine Symphony',
    subtitle: 'The celestial orchestral masterpiece and sacred Sanskrit hymns orchestrated by dual Academy Award winners <strong>A.R. Rahman</strong> &amp; <strong>Hans Zimmer</strong>.',
    artist1: 'A.R. Rahman',
    artist2: 'Hans Zimmer',
    meta: '2026 • 8 songs, 28 min 50 sec',
    cover: 'assets/images/movie_poster_hd.jpg',
    category: 'all',
    startTrack: 1
  },
    'moosetape': {
    title: 'Moosetape: The Immortal Legacy',
    subtitle: 'The historic magnum opus of Punjabi Hip-Hop and global drill featuring <strong>Sidhu Moose Wala</strong> with iconic collaborations including <strong>Bohemia</strong>, <strong>DIVINE</strong>, <strong>Tion Wayne</strong> &amp; <strong>Stefflon Don</strong>.',
    artist1: 'Sidhu Moose Wala',
    artist2: 'The Kidd • Wazir Patar • Bohemia',
    meta: '2021 • 31 songs, 1 hr 53 min',
    cover: 'assets/images/moosetape_cover_hd.jpg',
    category: 'action',
    startTrack: 33
  },
  'arijit-singh': {
    title: 'Arijit Singh: Soulful Melodies & Anthems',
    subtitle: 'The golden voice of romance, longing, and heartbreak featuring <strong>Arijit Singh</strong> with timeless masterworks composed by <strong>Pritam</strong>, <strong>A.R. Rahman</strong>, <strong>Mithoon</strong>, <strong>Amit Trivedi</strong> &amp; <strong>Sachin-Jigar</strong>.',
    artist1: 'Arijit Singh',
    artist2: 'Pritam • A.R. Rahman • Mithoon',
    meta: '124 songs • 8 hrs 38 mins',
    cover: 'assets/images/arijit_singh_hd.jpg',
    category: 'all',
    startTrack: 92
  },
  'sidhu-classics': {
    title: 'Sidhu Moose Wala: Immortal Classics',
    subtitle: 'The timeless anthems, legendary blockbusters, and historic catalog hits by <strong>Sidhu Moose Wala</strong> with revolutionary music from <strong>Byg Byrd</strong>, <strong>The Kidd</strong>, <strong>Wazir Patar</strong>, <strong>Snappy</strong> &amp; <strong>Sunny Malton</strong>.',
    artist1: 'Sidhu Moose Wala',
    artist2: 'Byg Byrd • The Kidd • Wazir Patar',
    meta: '2024 • 28 songs, 1 hr 36 min',
    cover: 'assets/images/sidhu_hits_hd.jpg',
    category: 'action',
    startTrack: 64
  },
  'hanuman-divine': {
    title: 'Hanuman & Shiv Shakti: Divine Warriors',
    subtitle: 'Thunderous devotional anthems, sacred stotrams, epic war rap, and timeless invocations to <strong>Bajrangbali</strong> and <strong>Lord Shiva</strong>.',
    artist1: 'Devotional Folk • Piyush Mishra',
    artist2: 'Shankar Mahadevan • Abby Viral • Ajay-Atul',
    meta: '2026 • 37 songs, 2 hr 43 min',
    cover: 'assets/images/hanuman_meditation_hd.jpg',
    category: 'all',
    startTrack: 9
  },
  'sacred-shlokas': {
    title: 'Sacred Shlokas & Vedic Chants',
    subtitle: 'Sacred Sanskrit verses from Valmiki Ramayana depicting devotion, purity, and the eternal spiritual essence of Ayodhya.',
    artist1: 'A.R. Rahman',
    artist2: 'Dr. Kumar Vishwas',
    cover: 'assets/images/feature_banner_hd.jpg',
    category: 'devotional'
  },
  'battle-anthems': {
    title: 'Lanka Kanda: Battle Anthems',
    subtitle: 'Thunderous war percussion, Ravana’s Tandav Stotram, and high-octane orchestral battle themes for the supreme clash.',
    artist1: 'Hans Zimmer',
    artist2: 'A.R. Rahman',
    cover: 'assets/images/hero_banner_hd.jpg',
    category: 'action'
  },
  'sita-rama': {
    title: 'Sita Rama Vivaha & Themes',
    subtitle: 'Soulful choral harmonies, acoustic strings, and divine romance reflecting the auspicious wedding of Sri Rama and Mata Sita.',
    artist1: 'A.R. Rahman',
    artist2: 'Celestial Choirs',
    cover: 'assets/images/movie_poster_hd.jpg',
    category: 'devotional'
  },
  'hans-zimmer': {
    title: 'Hans Zimmer: Grand Orchestration',
    subtitle: 'Hollywood legendary symphonic suites with monumental brass, sweeping strings, and primal rhythm by Hans Zimmer.',
    artist1: 'Hans Zimmer',
    artist2: 'Symphonic Orchestra',
    cover: 'assets/images/feature_banner_hd.jpg',
    category: 'symphony'
  },
  'ar-rahman': {
    title: 'A.R. Rahman: Sacred Melodies',
    subtitle: 'Soul-stirring classical ragas, devotional choirs, and sacred hymns composed by maestro A.R. Rahman.',
    artist1: 'A.R. Rahman',
    artist2: 'Devotional Choir',
    cover: 'assets/images/hero_banner_hd.jpg',
    category: 'score'
  }
};

let currentSandifyTab = 'home';

function switchSandifyTab(tabKey, fromHistory) {
  if (!window.__sandifyDataReady && typeof window.ensureSandifyDataLoaded === 'function') {
    window.ensureSandifyDataLoaded();
  }
  tabKey = tabKey || 'home';
  currentSandifyTab = tabKey;

  const galleryEl = document.getElementById('gallery-view');
  const subNavEl = document.getElementById('sandifySubNav');
  const homeEl = document.getElementById('sandifyHomeView');
  const musicEl = document.getElementById('sandifyMainView');
  const subpageEl = document.getElementById('sandifySubpageView');
  const audioEl = document.getElementById('sandifyAudiobooksView');
  const podEl = document.getElementById('sandifyPodcastsView');

  // Hide Sandify sub-navbar on sub-pages strictly on mobile via CSS class (keeps it visible on PC/Laptop)
  if (subNavEl) subNavEl.style.display = '';
  if (galleryEl) galleryEl.classList.toggle('sandify-subpage-active', tabKey !== 'home');
  if (homeEl) homeEl.style.display = tabKey === 'home' ? 'block' : 'none';
  if (musicEl) musicEl.style.display = tabKey === 'music' ? 'block' : 'none';
  if (audioEl) audioEl.style.display = tabKey === 'audiobooks' ? 'block' : 'none';
  if (podEl) podEl.style.display = tabKey === 'podcasts' ? 'block' : 'none';
  const watchEl = document.getElementById('sandifyPodcastWatchView');
  if (watchEl && watchEl.style.display !== 'none' && !watchEl.classList.contains('is-minimized')) {
    if (typeof minimizeYouTubePodcast === 'function') minimizeYouTubePodcast();
  }
  if (subpageEl) {
    subpageEl.style.display = 'none';
    subpageEl.classList.remove('fade-in-active');
  }

  document.querySelectorAll('#sandifySubNav .sandify-subnav-pill').forEach(btn => {
    if (btn.getAttribute('data-sandify-tab') === tabKey) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  if (!fromHistory && window.history) {
    const curState = window.history.state;
    if (tabKey === 'home') {
      if (curState && curState.type === 'sandify-tab') {
        replaceAppState({ type: 'page', page: 'gallery' }, '#gallery');
      }
    } else {
      const nextState = { type: 'sandify-tab', page: 'gallery', tab: tabKey };
      const nextHash = `#sandify-${tabKey}`;
      if (curState && curState.type === 'sandify-tab') {
        replaceAppState(nextState, nextHash);
      } else {
        pushAppState(nextState, nextHash);
      }
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.switchSandifyTab = switchSandifyTab;

let currentActiveAlbumKey = 'divine-symphony';

const MUSIC_ALBUM_CATEGORIES_MAP = {
  'divine-symphony': 'sanatan ost classical',
  'hanuman-divine': 'sanatan motivational ost',
  'moosetape': 'punjabi hiphop workout',
  'sidhu-classics': 'punjabi hiphop motivational',
  'arijit-singh': 'hindi romance bollywood sad pop',
  'nusrat-fateh-ali-khan': 'sufi classical romance',
  'no-name': 'punjabi hiphop',
  'pbx-1': 'punjabi hiphop party',
  'sidhu-singles': 'punjabi hiphop workout',
  'stronger-soul': 'motivational workout',
  'sidhu-moose-wala': 'punjabi hiphop workout',
  'diljit-dosanjh': 'punjabi pop party romance',
  'karan-aujla': 'punjabi hiphop pop party',
  'shubh': 'punjabi hiphop workout',
  'ap-dhillon': 'punjabi pop hiphop romance',
  'parmish-verma': 'punjabi hiphop motivational',
  'amrinder-gill': 'punjabi romance sad sufi',
  'gurdas-maan': 'punjabi sufi classical',
  'jass-manak': 'punjabi romance pop',
  'guru-randhawa': 'punjabi pop party romance',
  'garry-sandhu': 'punjabi pop romance',
  'harrdy-sandhu': 'punjabi pop party romance',
  'b-praak': 'punjabi sad romance bollywood',
  'mankirt-aulakh': 'punjabi party sad',
  'ranjit-bawa': 'punjabi classical motivational',
  'satinder-sartaaj': 'punjabi sufi classical romance',
  'jazzy-b': 'punjabi party classical',
  'gippy-grewal': 'punjabi party pop',
  'sunanda-sharma': 'punjabi pop party romance',
  'nimrat-khaira': 'punjabi romance pop classical',
  'gurlez-akhtar': 'punjabi party pop',
  'asees-kaur': 'punjabi romance bollywood pop',
  'miss-pooja': 'punjabi party classical',
  'jasmine-sandlas': 'punjabi pop party hiphop',
  'kaur-b': 'punjabi pop party',
  'top100-001-bruno-mars': 'english pop party romance american',
  'top100-002-justin-bieber': 'english pop romance american',
  'top100-004-rihanna': 'english pop party american',
  'top100-005-ariana-grande': 'english pop romance american',
  'top100-006-taylor-swift': 'english pop romance sad american',
  'top100-007-drake': 'english hiphop party american',
  'top100-008-lady-gaga': 'english pop party american',
  'top100-009-bad-bunny': 'english party hiphop latin spanish',
  'top100-010-coldplay': 'english pop motivational lofi british',
  'top100-011-ed-sheeran': 'english pop romance lofi british',
  'top100-015-shakira': 'english pop party latin spanish',
  'top100-017-david-guetta': 'english party pop workout french',
  'top100-018-billie-eilish': 'english pop lofi sad american',
  'top100-022-eminem': 'english hiphop workout motivational american',
  'top100-024-dua-lipa': 'english pop party workout british',
  'top100-025-karol-g': 'english pop party latin spanish',
  'top100-026-j-balvin': 'english party hiphop latin spanish',
  'top100-027-kanye-west': 'english hiphop workout american',
  'top100-030-kendrick-lamar': 'english hiphop workout american',
  'top100-032-daddy-yankee': 'english party hiphop latin spanish',
  'top100-033-travis-scott': 'english hiphop party workout american',
  'top100-035-harry-styles': 'english pop romance british',
  'top100-037-beyonce': 'english pop party american',
  'top100-039-elton-john': 'english pop classical british',
  'top100-040-adele': 'english pop sad romance british',
  'top100-052-rauw-alejandro': 'english party pop latin spanish',
  'top100-054-sam-smith': 'english pop sad romance british',
  'top100-061-ozuna': 'english party hiphop latin spanish',
  'top100-062-future': 'english hiphop workout american',
  'top100-070-anuel-aa': 'english hiphop party latin spanish',
  'top100-077-jennie': 'english pop party korean',
  'top100-079-maluma': 'english pop party latin spanish',
  'top100-080-lil-wayne': 'english hiphop workout american',
  'top100-093-dj-snake': 'english party workout french',
  'top100-096-nicki-minaj': 'english hiphop party pop american',
  'top100-097-peso-pluma': 'english hiphop party latin spanish',
  'top100-101-bts': 'english pop party workout korean'
};

let currentMusicCategory = 'all';

function registerExternalMusicAlbums(albumList) {
  if (!Array.isArray(albumList)) return;
  albumList.forEach(a => {
    SANDIFY_ALBUMS[a.slug] = {
      title: a.title,
      subtitle: a.subtitle,
      artist1: a.artist1,
      artist2: a.artist2,
      meta: a.meta,
      cover: a.cover,
      category: a.category || 'all',
      categories: a.categories || MUSIC_ALBUM_CATEGORIES_MAP[a.slug] || a.category || 'all',
      startTrack: a.startTrack
    };
    if (Array.isArray(a.tracks) && typeof OST_TRACKS !== 'undefined') {
      a.tracks.forEach(t => {
        if (!OST_TRACKS.some(x => x.id === t.id)) {
          OST_TRACKS.push(t);
        }
      });
    }
  });
  tagAllMusicAlbumCards();
}
window.registerExternalMusicAlbums = registerExternalMusicAlbums;

function tagAllMusicAlbumCards() {
  const grid = document.getElementById('sandifyAlbumsGrid');
  if (!grid) return;
  grid.querySelectorAll('.spotify-music-card').forEach(card => {
    const onclickAttr = card.getAttribute('onclick') || '';
    const m = onclickAttr.match(/openSandifySubpage\(['"]([^'"]+)['"]/);
    const slug = card.getAttribute('data-album-slug') || (m ? m[1] : '');
    if (slug) {
      card.setAttribute('data-album-slug', slug);
      const mapped = MUSIC_ALBUM_CATEGORIES_MAP[slug] || card.getAttribute('data-categories') || (SANDIFY_ALBUMS[slug] && SANDIFY_ALBUMS[slug].categories) || 'all';
      card.setAttribute('data-categories', mapped);
    }
  });
}

function applyCurrentMusicCategoryFilter() {
  tagAllMusicAlbumCards();
  const grid = document.getElementById('sandifyAlbumsGrid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.spotify-music-card');
  let visibleCount = 0;
  cards.forEach(card => {
    const cats = (card.getAttribute('data-categories') || 'all').split(/\s+/);
    const match = currentMusicCategory === 'all' || cats.includes(currentMusicCategory);
    card.style.display = match ? '' : 'none';
    if (match) visibleCount++;
  });
  const badge = document.querySelector('#sandifyAlbumsHeader .sandify-badge-count');
  if (badge) {
    badge.textContent = currentMusicCategory === 'all'
      ? `${visibleCount} Albums`
      : `${visibleCount} ${visibleCount === 1 ? 'Album' : 'Albums'}`;
  }
}
window.applyCurrentMusicCategoryFilter = applyCurrentMusicCategoryFilter;

function toggleMusicCategoryDropdown(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('musicCatDropdownMenu');
  const btn = document.getElementById('musicCatDropdownBtn');
  if (!menu) return;
  const open = menu.classList.toggle('show');
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function selectMusicCategory(filterKey, label, el) {
  currentMusicCategory = filterKey || 'all';
  const menu = document.getElementById('musicCatDropdownMenu');
  const allBtn = document.getElementById('musicAllChip');
  const catBtn = document.getElementById('musicCatDropdownBtn');
  const lblEl = document.getElementById('currentMusicCatLabel');

  if (menu) menu.classList.remove('show');
  if (catBtn) catBtn.setAttribute('aria-expanded', 'false');

  document.querySelectorAll('#musicFilterChips .sandify-s-chip[data-music-cat]').forEach(chip => {
    chip.classList.toggle('active', chip.getAttribute('data-music-cat') === currentMusicCategory);
  });

  if (currentMusicCategory === 'all') {
    if (allBtn) allBtn.classList.add('active');
    if (catBtn) catBtn.classList.remove('active');
    if (lblEl) lblEl.textContent = 'Categories';
  } else {
    if (allBtn) allBtn.classList.remove('active');
    if (catBtn) catBtn.classList.add('active');
    if (lblEl) lblEl.textContent = label || 'Categories';
  }

  if (menu) {
    menu.querySelectorAll('a').forEach(a => a.classList.remove('active'));
    if (el && el.tagName === 'A') {
      el.classList.add('active');
    } else {
      const targetLink = Array.from(menu.querySelectorAll('a')).find(a =>
        (a.getAttribute('onclick') || '').includes(`'${currentMusicCategory}'`)
      );
      if (targetLink) targetLink.classList.add('active');
    }
  }

  applyCurrentMusicCategoryFilter();
}

document.addEventListener('click', (e) => {
  const dd = document.getElementById('musicCatDropdown');
  const menu = document.getElementById('musicCatDropdownMenu');
  const btn = document.getElementById('musicCatDropdownBtn');
  if (menu && dd && !dd.contains(e.target)) {
    menu.classList.remove('show');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
});

window.toggleMusicCategoryDropdown = toggleMusicCategoryDropdown;
window.selectMusicCategory = selectMusicCategory;

function registerAllSandifyExternalAlbums() {
  registerExternalMusicAlbums(window.SANDFLIX_PUNJABI_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_CATEGORY_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_RAJASTHANI_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_GLOBAL_TOP100_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_HARYANVI_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_REGIONAL_INDIA_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_WORLD_ARTISTS_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_SANATAN_ALBUMS);
  registerExternalMusicAlbums(window.SANDFLIX_2025_2026_ALBUMS);
  applyCurrentMusicCategoryFilter();
}
window.registerAllSandifyExternalAlbums = registerAllSandifyExternalAlbums;
if (window.SANDFLIX_PUNJABI_ALBUMS || window.SANDFLIX_GLOBAL_TOP100_ALBUMS) {
  registerAllSandifyExternalAlbums();
}

let lastSandifyTabBeforeSubpage = 'music';

function openSandifySubpage(albumKey, fromHistory) {
  if (!window.__sandifyDataReady && typeof window.ensureSandifyDataLoaded === 'function') {
    window.ensureSandifyDataLoaded().then(() => openSandifySubpage(albumKey, fromHistory));
    return;
  }
  if (!fromHistory) {
    const mainEl = document.getElementById('sandifyMainView');
    const homeElCheck = document.getElementById('sandifyHomeView');
    if (mainEl && mainEl.style.display !== 'none') {
      lastSandifyTabBeforeSubpage = 'music';
    } else if (homeElCheck && homeElCheck.style.display !== 'none') {
      lastSandifyTabBeforeSubpage = 'home';
    } else {
      lastSandifyTabBeforeSubpage = currentSandifyTab || 'music';
    }
  }
  albumKey = albumKey || 'divine-symphony';
  currentActiveAlbumKey = albumKey;
  const album = SANDIFY_ALBUMS[albumKey] || SANDIFY_ALBUMS['divine-symphony'];

  const titleEl = document.querySelector('.subpage-main-title');
  const descEl = document.querySelector('.subpage-main-desc');
  const coverEl = document.getElementById('subpageCoverImg');
  const creditsLineEl = document.querySelector('.subpage-credits-line');
  const playBtnEl = document.querySelector('.subpage-btn-play');

  if (titleEl && album.title) titleEl.textContent = album.title;
  if (descEl && album.subtitle) descEl.innerHTML = album.subtitle;
  if (coverEl && album.cover) coverEl.src = album.cover;
  if (creditsLineEl) {
    creditsLineEl.innerHTML = `
      <span class="subpage-artist">${album.artist1 || 'Devotional'}</span>
      <span class="subpage-dot">&bull;</span>
      <span class="subpage-artist">${album.artist2 || 'Traditional'}</span>
      <span class="subpage-dot">&bull;</span>
      <span class="subpage-meta-dim">${album.meta || '2026'}</span>
    `;
  }
  if (playBtnEl && album.startTrack) {
    playBtnEl.setAttribute('onclick', `playOSTTrack(${album.startTrack})`);
  }

  // Ensure tracks for external albums exist in DOM (self-healing if any script didn't mount rows yet)
  const listEl = document.getElementById('spotifyTracksList');
  if (listEl && document.querySelectorAll(`.spotify-row[data-album="${albumKey}"]`).length === 0 && typeof OST_TRACKS !== 'undefined') {
    const albumTracks = OST_TRACKS.filter(t => (t.album || 'divine-symphony') === albumKey);
    if (albumTracks.length > 0) {
      const escRow = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const fallbackHtml = albumTracks.map((t, idx) => `
        <div class="spotify-row" id="sRow${t.id}" data-album="${escRow(albumKey)}" data-track-id="${t.id}" data-cat="all" style="display:grid;" onclick="playOSTTrack(${t.id})">
          <div class="s-col-num">
            <span class="s-track-idx">${idx + 1}</span>
            <button class="s-row-play-btn" title="Play">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
            </button>
            <div class="s-row-equalizer"><span></span><span></span><span></span><span></span></div>
          </div>
          <div class="s-col-info">
            <img src="${escRow(t.cover || t.banner || album.cover || 'assets/images/sandflix_logo.png')}" alt="${escRow(t.title)}" class="s-track-thumb" loading="lazy" decoding="async">
            <div class="s-track-text">
              <h4 class="s-track-name">${escRow(t.title)}</h4>
              <p class="s-track-artist">${escRow(t.artist || album.artist1 || 'Sandify')} &bull; <span class="s-lossless-tag">${escRow(t.duration || '320kbps')}</span></p>
            </div>
          </div>
        </div>
      `).join('\n');
      listEl.insertAdjacentHTML('beforeend', fallbackHtml);
    }
  }

  // Filter tracklist rows to display only tracks belonging to this album
  const allRows = document.querySelectorAll('.spotify-row');
  allRows.forEach(row => {
    const rowAlbum = row.getAttribute('data-album') || 'divine-symphony';
    if (rowAlbum === albumKey) {
      row.style.display = 'grid';
    } else {
      row.style.display = 'none';
    }
  });

  // Reset mood chips to 'All Tracks'
  const chips = document.querySelectorAll('.subpage-chips .ytm-chip');
  chips.forEach((c, idx) => {
    if (idx === 0) c.classList.add('active');
    else c.classList.remove('active');
  });

  const galleryEl = document.getElementById('gallery-view');
  const subNavEl = document.getElementById('sandifySubNav');
  const homeEl = document.getElementById('sandifyHomeView');
  const audioEl = document.getElementById('sandifyAudiobooksView');
  const podEl = document.getElementById('sandifyPodcastsView');
  if (subNavEl) subNavEl.style.display = '';
  if (galleryEl) galleryEl.classList.add('sandify-subpage-active');
  if (homeEl) homeEl.style.display = 'none';
  if (audioEl) audioEl.style.display = 'none';
  if (podEl) podEl.style.display = 'none';

  document.querySelectorAll('#sandifySubNav .sandify-subnav-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-sandify-tab') === 'music');
  });

  const mainView = document.getElementById('sandifyMainView');
  const subpageView = document.getElementById('sandifySubpageView');
  if (mainView && subpageView) {
    mainView.style.display = 'none';
    subpageView.style.display = 'block';
    subpageView.classList.add('fade-in-active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!fromHistory) {
    pushAppState({ type: 'sandify-subpage', page: 'gallery', albumKey: albumKey }, '#sandify-tracks');
  }
}

function closeSandifySubpage(fromHistory) {
  if (!fromHistory && window.history && window.history.state && window.history.state.type === 'sandify-subpage') {
    window.history.back();
    return;
  }

  const targetTab = lastSandifyTabBeforeSubpage || 'music';
  const subpageView = document.getElementById('sandifySubpageView');
  if (subpageView) {
    subpageView.style.display = 'none';
    subpageView.classList.remove('fade-in-active');
  }
  switchPage('gallery', true);
  switchSandifyTab(targetTab, true);

  if (!fromHistory && window.location.hash === '#sandify-tracks') {
    replaceAppState(
      targetTab === 'home' ? { type: 'page', page: 'gallery' } : { type: 'sandify-tab', page: 'gallery', tab: targetTab },
      targetTab === 'home' ? '#gallery' : `#sandify-${targetTab}`
    );
  }
}

// Global escape key listener to close subpage
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const subpageView = document.getElementById('sandifySubpageView');
    if (subpageView && subpageView.style.display !== 'none') {
      closeSandifySubpage();
    }
  }
});

window.openSandifySubpage = openSandifySubpage;
window.closeSandifySubpage = closeSandifySubpage;



/* ==========================================================================
   SANDFLIX MOVIES CATALOG LOGIC & PLAY INTEGRATION
   ========================================================================== */

function playMovieInCinema(actKey) {
  actKey = actKey || 'act1';
  openNetflixBlackPlayer(actKey);
}
window.playMovieInCinema = playMovieInCinema;
if (typeof filterMoviesCatalog !== 'undefined') {
  window.filterMoviesCatalog = filterMoviesCatalog;
}

/* ==========================================================================
   NETFLIX ROW CAROUSEL SMOOTH SLIDER & INFINITE LOOP CONTROLS
   ========================================================================== */
function slideNetflixRow(trackId, direction) {
  try {
    const track = document.getElementById(trackId);
    if (!track) {
      console.warn('slideNetflixRow: track element not found for id:', trackId);
      return;
    }

    // Dynamic card width and gap detection
    const firstCard = track.querySelector('.n-card') || track.firstElementChild;
    const cardRect = firstCard ? firstCard.getBoundingClientRect() : null;
    const cardWidth = cardRect && cardRect.width > 50 ? cardRect.width : 250;
    const computedGap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap) || 12;
    const step = cardWidth + computedGap;

    // Viewport-based pagination (smoothly slide visible items minus one, or minimum 1 full card)
    const visibleCards = Math.max(1, Math.floor(track.clientWidth / step));
    const cardsToScroll = Math.max(1, visibleCards - 1);
    const scrollAmount = Math.max(step, cardsToScroll * step);

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 5) return; // Row fits completely on screen, no slide needed

    // Seamless 50-card infinite loop for Top 10 Movies row
    if (track.classList.contains('top10-showcase-track')) {
      const setW = track.scrollWidth / 5;
      if (setW > 100) {
        if (direction < 0 && track.scrollLeft < setW * 0.8) {
          track.style.scrollBehavior = 'auto';
          track.scrollLeft += setW * 2;
          track.style.scrollBehavior = '';
        } else if (direction > 0 && track.scrollLeft > setW * 3.6) {
          track.style.scrollBehavior = 'auto';
          track.scrollLeft -= setW * 2;
          track.style.scrollBehavior = '';
        }
      }
      track.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
      return;
    }

    const currentScroll = track.scrollLeft;

    if (direction > 0) {
      // Scroll Right (Next Titles)
      if (currentScroll >= maxScroll - 20) {
        // Near or at end: loop smoothly back to beginning
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const target = Math.min(maxScroll, currentScroll + scrollAmount);
        track.scrollTo({ left: target, behavior: 'smooth' });
      }
    } else {
      // Scroll Left (Previous Titles)
      if (currentScroll <= 20) {
        // Near or at start: loop smoothly around to the end
        track.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        const target = Math.max(0, currentScroll - scrollAmount);
        track.scrollTo({ left: target, behavior: 'smooth' });
      }
    }
  } catch (err) {
    console.error('slideNetflixRow encountered an error:', err);
  }
}
window.slideNetflixRow = slideNetflixRow;

// Automatic Scrolling Disabled: Rows only move on user interaction (arrow click, swipe, or drag)
function initNetflixCarouselAutoLoop() {
  // Intentionally disabled: automatic movement removed per user preference.
}
window.initNetflixCarouselAutoLoop = initNetflixCarouselAutoLoop;


/* ==========================================================================
   NETFLIX GENRE BROWSE INTERACTIVITY
   ========================================================================== */
function toggleGenreDropdown() {
  const menu = document.getElementById('genreDropdownMenu');
  if (menu) menu.classList.toggle('show');
}

const NETFLIX_GENRE_KEYWORDS = {
  'action': ['action', 'adventure', 'battle', 'war', 'mass', 'martial', 'spy', 'crime'],
  'anime': ['anime', 'demon slayer', 'jujutsu', 'one piece', 'attack on titan', 'naruto', 'chainsaw', 'animation'],
  'award-winning': ['acclaimed', 'oscar', 'award', 'epic', 'odyssey', 'dune', 'oppenheimer', 'interstellar'],
  'children-family': ['family', 'animation', 'minions', 'moana', 'toy story', 'kids', 'adventure'],
  'classics': ['classic', 'ramayana', 'godfather', 'sholay', 'mughal'],
  'comedies': ['comedy', 'comedies', 'humour', 'satire', 'minions', 'prada'],
  'documentaries': ['documentary', 'docuseries', 'biography', 'biopic'],
  'dramas': ['drama', 'historical', 'biographical', 'courtroom', 'social'],
  'fantasy': ['fantasy', 'mytholog', 'magic', 'supernatural', 'dark fantasy'],
  'hollywood': ['hollywood', '4k', 'imax', 'english'],
  'horror': ['horror', 'slasher', 'ghostface', 'scream', 'resident evil', 'backrooms', 'zombie', 'supernatural'],
  'independent': ['indie', 'independent', 'arthouse'],
  'indian': ['hindi', 'tamil', 'telugu', 'bollywood', 'indian', 'tollywood', 'kollywood', 'ramayana', 'chhaava', 'coolie', 'dhurandhar', 'jailer'],
  'international': ['korean', 'japanese', 'anime', 'indonesian', 'spanish', 'international', 'foreign'],
  'musicals': ['music', 'musical', 'moana', 'soundtrack'],
  'romance': ['romance', 'romantic', 'love', 'wuthering'],
  'sci-fi': ['sci-fi', 'space', 'cyberpunk', 'futuristic', 'alien', 'disclosure', 'mandalorian'],
  'shorts': ['short', 'teaser', 'preview'],
  'sports': ['sports', 'cricket', 'football', 'racing'],
  'stand-up': ['stand-up', 'standup'],
  'thrillers': ['thriller', 'mystery', 'crime', 'suspense', 'psychological', 'verity', 'obsession']
};

function selectMovieGenre(catKey, catLabel) {
  const labelEl = document.getElementById('currentGenreLabel');
  if (labelEl) labelEl.textContent = (catKey === 'all') ? 'Genres' : (catLabel || 'Genres');

  const menu = document.getElementById('genreDropdownMenu');
  if (menu) menu.classList.remove('show');

  const container = document.querySelector('#movies-view .netflix-rows-container');
  if (!container) return;

  const existingEmpty = document.getElementById('moviesGenreEmptyState');
  if (existingEmpty) existingEmpty.remove();

  const rows = container.querySelectorAll('.netflix-row');
  let firstVisibleRow = null;
  let totalVisibleCards = 0;
  const keywords = NETFLIX_GENRE_KEYWORDS[catKey] || [catKey];

  rows.forEach(row => {
    const cards = row.querySelectorAll('.n-card');
    if (catKey === 'all') {
      row.style.display = 'block';
      cards.forEach(c => { c.style.display = ''; });
      totalVisibleCards += cards.length;
      if (!firstVisibleRow) firstVisibleRow = row;
      return;
    }

    const rowTitle = (row.querySelector('.row-title') ? row.querySelector('.row-title').textContent : '').toLowerCase();
    const rowCatMatches = (catKey === 'hollywood' && rowTitle.includes('hollywood')) ||
                          (catKey === 'anime' && rowTitle.includes('anime')) ||
                          (catKey === 'action' && rowTitle.includes('action')) ||
                          (catKey === 'sci-fi' && rowTitle.includes('sci-fi')) ||
                          (catKey === 'award-winning' && rowTitle.includes('acclaimed'));

    let rowMatchesCount = 0;
    cards.forEach(card => {
      const cardText = card.textContent.toLowerCase();
      const matches = rowCatMatches || keywords.some(kw => cardText.includes(kw));
      if (matches) {
        card.style.display = '';
        rowMatchesCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (rowMatchesCount > 0) {
      row.style.display = 'block';
      totalVisibleCards += rowMatchesCount;
      if (!firstVisibleRow) firstVisibleRow = row;
    } else {
      row.style.display = 'none';
    }
  });

  if (catKey !== 'all' && totalVisibleCards === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.id = 'moviesGenreEmptyState';
    emptyEl.className = 'movies-genre-empty-state';
    emptyEl.innerHTML =
      '<h3>No titles in "' + (catLabel || catKey) + '" yet</h3>' +
      '<p>More titles for this Netflix genre are being added soon.</p>' +
      '<button class="btn-n-play" onclick="selectMovieGenre(\'all\', \'All Movies\')"><span>Show All Movies</span></button>';
    container.appendChild(emptyEl);
  } else if (catKey !== 'all' && firstVisibleRow) {
    firstVisibleRow.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Close dropdown on outside click
document.addEventListener('click', function(e) {
  const dropdown = document.querySelector('.netflix-genre-dropdown');
  const menu = document.getElementById('genreDropdownMenu');
  if (menu && dropdown && !dropdown.contains(e.target)) {
    menu.classList.remove('show');
  }
});

window.toggleGenreDropdown = toggleGenreDropdown;
window.selectMovieGenre = selectMovieGenre;




/* ==========================================================================
   AUTHENTIC NETFLIX WEB CINEMA ENGINE (SEAMLESS CONTINUOUS FULL-MOVIE)
   Plays as 1 single 3-hour movie on screen while backend chains Act 1 & 2
   ========================================================================== */
const NBP_ACT1_DUR = 5407; // 01:30:07
const NBP_ACT2_DUR = 5416; // 01:30:16
const NBP_TOTAL_DUR = NBP_ACT1_DUR + NBP_ACT2_DUR; // 10823s -> 03:00:23

let nbpCurrentAct = 1; // 1 or 2
let nbpIdleTimer = null;
let nbpIsSeeking = false;
let nbpShowRemaining = false;
let nbpActiveSub = 'off';
let nbpSubInterval = null;

const NBP_SOURCES = {
  act1: {
    cloud: 'https://github.com/86parm-hub/ramayana/releases/download/v1.0/Ramayana.Part1.Act1.mp4',
    local: 'Ramayana.Part1.Act1.mp4',
    dur: NBP_ACT1_DUR
  },
  act2: {
    cloud: 'https://github.com/86parm-hub/ramayana/releases/download/v1.0/Ramayana.Part1.Act2.mp4',
    local: 'Ramayana.Part1.Act2.mp4',
    dur: NBP_ACT2_DUR
  }
};

// Subtitles mapping over the continuous timeline
const NBP_CONTINUOUS_SUBS = [
  { start: 3, end: 9, en: "In the golden age of Treta Yuga, Ayodhya stands in divine majesty.", hi: "त्रेतायुग के स्वर्ण काल में, अयोध्या दिव्य महिमा में विराजमान है।" },
  { start: 10, end: 18, en: "King Dasharatha performs the sacred Putrakameshti Yajna.", hi: "महाराज दशरथ ने पवित्र पुत्रकामेष्टि यज्ञ संपन्न किया।" },
  { start: 20, end: 32, en: "From the sacred flames, Lord Vishnu descends as Maryada Purushottam Rama.", hi: "पवित्र अग्नि से मर्यादा पुरुषोत्तम श्रीराम का दिव्य प्राकट्य हुआ।" },
  { start: 35, end: 50, en: "Sage Vishwamitra arrives at the court seeking Prince Rama's protection.", hi: "महर्षि विश्वामित्र अयोध्या की सभा में श्रीराम की रक्षा मांगने पधारे।" },
  { start: 55, end: 85, en: "With divine Astras, Sri Rama vanquishes Tadaka and restores Dharma.", hi: "दिव्य अस्त्रों से श्रीराम ने ताड़का का वध कर धर्म की रक्षा की।" },
  { start: 90, end: 120, en: "In the court of Mithila, Sri Rama strings the unyielding Shiva Dhanush Pinaka.", hi: "मिथिला की राजसभा में श्रीराम ने भगवान शिव के पिनाक धनुष पर प्रत्यंचा चढ़ाई।" },
  // Act 2 continuous timeline (starts after 5407s)
  { start: 5410, end: 5425, en: "The 14-year sacred exile begins as Sri Rama, Sita, and Lakshmana depart Ayodhya.", hi: "श्रीराम, जानकी और लक्ष्मण का 14 वर्ष का पवित्र वनवास प्रारंभ हुआ।" },
  { start: 5430, end: 5450, en: "Deep in Dandakaranya, the hermits find divine refuge in the presence of Rama.", hi: "दंडकारण्य के ऋषि-मुनि श्रीराम की छत्रछाया में अभय प्राप्त करते हैं।" },
  { start: 5455, end: 5490, en: "At Panchavati, the cosmic clash of Dharma and Adharma takes its initial sparks.", hi: "पंचवटी में धर्म और अधर्म के महायुद्ध की दिव्य चिंगारी सुलगी।" }
];

let nbpIsTrailerMode = false;
let nbpIsEmbedMode = false;

function playTrailerInNetflixPlayer(startSec) {
  openNetflixBlackPlayer(typeof startSec === 'number' ? startSec : 'trailer');
}
window.playTrailerInNetflixPlayer = playTrailerInNetflixPlayer;

const SANDFLIX_EMBED_MOVIES = {
  // --- ROW 9: FEATURED PREMIERES & BLOCKBUSTERS ---
  'verity': { title: 'Verity (2026)', tmdb: '1283515' },
  'devil_wears_prada_2': { title: 'The Devil Wears Prada 2 (2026)', tmdb: '1314481' },
  'minions_monsters': { title: 'Minions & Monsters (2026)', tmdb: '1315772' },
  'obsession': { title: 'Obsession (2026)', tmdb: '1339713' },
  'resident_evil_2026': { title: 'Resident Evil (2026)', tmdb: '1423191' },
  'backrooms': { title: 'Backrooms (2026)', tmdb: '1083381' },
  'mandalorian_and_grogu': { title: 'Star Wars: The Mandalorian and Grogu (2026)', tmdb: '1228710' },
  'moana': { title: 'Moana (2026)', tmdb: '1108427' },
  'disclosure_day': { title: 'Disclosure Day (2026)', tmdb: '1275779' },
  'wuthering_heights': { title: 'Wuthering Heights (2026)', tmdb: '1316092' },
  'scream_7': { title: 'Scream 7 (2026)', tmdb: '1159559' },

  // --- ROW 10: UPCOMING HOLLYWOOD MOVIES ---
  'man_with_the_bag': { title: 'The Man with the Bag (2026)', tmdb: '1137888' },
  'violent_night_2': { title: 'Violent Night 2 (2026)', tmdb: '1078446' },
  'jumanji_open_world': { title: 'Jumanji: Open World (2026)', tmdb: '1260649' },
  'avengers_doomsday': { title: 'Avengers: Doomsday (2026)', tmdb: '1003596' },
  'dune_part_three': { title: 'Dune: Part Three (2026)', tmdb: '1170608' },
  'angry_birds_3': { title: 'The Angry Birds Movie 3 (2026)', tmdb: '1300926' },
  'artificial': { title: 'Artificial (2026)', tmdb: '1492198' },
  'mr_irrelevant': { title: 'Mr. Irrelevant (2026)', tmdb: '1372443' },

  // --- ROWS 1-8 & GLOBAL CATALOG MOVIES ---
  'ranabaali': { title: 'Ranabaali (2026)', tmdb: '1389379' },
  'never_surrender': { title: 'Never Surrender (2026) • A Netflix Original Film', tmdb: '1616687' },
  'never-surrender': { title: 'Never Surrender (2026) • A Netflix Original Film', tmdb: '1616687' },
  'paradise': { title: 'The Paradise (2026)', tmdb: '1376856' },
  'alpha': { title: 'Alpha (YRF Spy Universe)', tmdb: '1122030' },
  'tereishkmein': { title: 'Tere Ishk Mein', tmdb: '1142921' },
  'pushpa2': { title: 'Pushpa 2: The Rule', tmdb: '857598' },
  'dorothy': { title: 'Dorothy', tmdb: '1578079' },
  'dogs_christmas': { title: "A Dog's Perfect Christmas", tmdb: '1570488' },
  'jurassic_rebirth': { title: 'Jurassic World Rebirth', tmdb: '1234821' },
  'adipurush': { title: 'Adipurush', tmdb: '734253' },
  'dont_trouble': { title: "Don't Trouble the Trouble", tmdb: '1261763' },
  'maharaj': { title: 'Maharaj', tmdb: '1171099' },
  'with_love': { title: 'With Love', tmdb: '1508564' },
  'made_in_korea': { title: 'Made in Korea', tmdb: '1561687' },
  'peddi': { title: 'Peddi • Ram Charan', tmdb: '1057265' },
  'cocktail2': { title: 'Cocktail 2 • Shahid Kapoor', tmdb: '1392469' },
  'avarachan': { title: 'Avaraachan & Sons • Biju Menon', tmdb: '1290035' },
  'reporting_live': { title: 'Reporting Live • Parineeti Chopra', tmdb: '1389172' },
  'heartland': { title: 'Heartland • Jessica Chastain', tmdb: '1543469' },
  'one_year_to_live': { title: 'One Year to Live, Buy a Man • Ko Shibasaki', tmdb: '1654940' },
  'allen': { title: 'Allen • T.J. Power', tmdb: '1518204' },
  'jolly_llb_3': { title: 'Jolly LLB 3 • Akshay Kumar & Arshad Warsi', tmdb: '1015981' },
  'saiyaara': { title: 'Saiyaara • Ahaan Panday & Aneet Padda', tmdb: '1241634' },
  'the_last_house': { title: 'The Last House • Greta Lee & Wagner Moura', tmdb: '1284041' },
  'brawlers': { title: 'Brawlers (Bagarre) • Nassim Lyes', tmdb: '1418709' },
  'dhadak2': { title: 'Dhadak 2 • Siddhant Chaturvedi & Triptii Dimri', tmdb: '1213777', embedUrl: 'https://api.codespecters.com/embed/movie/1213777?apikey=DEMO_36da8c77' },
  'demon_slayer': { title: 'Demon Slayer: Kimetsu no Yaiba – Infinity Castle', tmdb: '1311031' },
  'hi_papa': { title: 'Hi Papa • Nani & Mrunal Thakur', tmdb: '1068452' },
  'dragon': { title: 'Dragon • Pradeep Ranganathan', tmdb: '1273049' },
  'youth': { title: 'Youth (2026) • Ken Karunas', tmdb: '1542352' },
  'chhaava': { title: 'Chhaava (2025) • Vicky Kaushal & Rashmika Mandanna', tmdb: '1196943' },
  'maa': { title: 'Maa (2025) • Kajol & Ronit Roy', tmdb: '1389158' },
  'retro': { title: 'Retro (Suriya 44) (2025) • Suriya & Pooja Hegde', tmdb: '1265827' },
  'hanuman_ansh': { title: 'Hanuman Ansh (2026)', tmdb: '1709391' },
  'kon_city': { title: 'KON CITY (2026)', tmdb: '1596008' },
  'baththa': { title: 'Baththa (2026) (Vijay Sethupathi)', tmdb: '1515692' },
  'haiku': { title: 'Haiku (2026)', tmdb: '1593350' },
  'gdn': { title: 'G.D.N (2026) (R. Madhavan)', tmdb: '1489543' },
  'movie_418': { title: '418 (2026)', tmdb: '1606527' },
  'steps': { title: 'Steps (2026) (Ali Wong)', tmdb: '1595124' },
  'the_odyssey': { title: 'The Odyssey (2026) (Christopher Nolan)', tmdb: '1368337' },
  'goat': { title: 'GOAT (2026) (Sony Pictures Animation)', tmdb: '1297842' },
  'scary_movie_6': { title: 'Scary Movie 6 (2026) (Wayans Brothers)', tmdb: '1273221' },
  'coolie': { title: 'Coolie (2025) (Superstar Rajinikanth / Lokesh Kanagaraj)', tmdb: '1153399' },
  'dhurandhar': { title: 'Dhurandhar (2025) (Ranveer Singh / Aditya Dhar)', tmdb: '1291608' },
  'jailer_2': { title: 'Jailer 2 (2026) (Superstar Rajinikanth / Nelson)', tmdb: '1234139' },
  'mario_galaxy': { title: 'The Super Mario Galaxy Movie (2026) (Nintendo / Illumination)', tmdb: '1226863' },
  'mortal_kombat_2': { title: 'Mortal Kombat II (2026) (New Line Cinema / Warner Bros)', tmdb: '931285' },
  'kartavya': { title: 'Kartavya (2026) (Saif Ali Khan & Red Chillies)', tmdb: '1628367' },
  'gandhari': { title: 'Gandhari (2026) (Taapsee Pannu & Kanika Dhillon)', tmdb: '1355228' },
  'toaster': { title: 'Toaster (2026) (Rajkummar Rao & Sanya Malhotra)', tmdb: '1416391' },
  'spiderman_brand_new_day': { title: 'Spider-Man: Brand New Day (2026)', tmdb: '969681' },
  'clayface': { title: 'Clayface (2026)', tmdb: '1400940' },
  'street_fighter': { title: 'Street Fighter (2026)', tmdb: '1153576' },
  'toy_story_5': { title: 'Toy Story 5 (2026)', tmdb: '1084244' },
  'supergirl_woman_of_tomorrow': { title: 'Supergirl: Woman of Tomorrow (2026)', tmdb: '1081003' },
  'godzilla_minus_zero': { title: 'Godzilla Minus Zero (2026)', tmdb: '1381071' },
  'project_hail_mary': { title: 'Project Hail Mary (2026)', tmdb: '687163' },
  'drishyam_the_conclusion': { title: 'Drishyam: The Conclusion (2026)', tmdb: '1269325' },
  'ak47': { title: 'Aadarsha Kutumbam House No: 47 – AK47 (2026)', tmdb: '1496785' },
  'daayra': { title: 'Daayra (2026)', tmdb: '1215889' },
  'vishwanath_and_sons': { title: 'Vishwanath & Sons (2026)', tmdb: '1408162' },
  'gajab_raat': { title: 'Gajab Raat (2026)', tmdb: '1453407' },
  'dilwali_diwali': { title: 'Dilwali Diwali (2026)', tmdb: '1810711' },
  'mahavatar_narsimha': { title: 'Mahavatar Narsimha (2025)', tmdb: '1383072' },
  'border_2': { title: 'Border 2 (2026)', tmdb: '1213898' },
  'ikkis': { title: 'Ikkis (2026)', tmdb: '1196946' },
  'guarding_stars': { title: 'Guarding Stars (2026)', tmdb: '1551025' },
  'hoppers': { title: 'Hoppers (2026) (Disney & Pixar Animation)', tmdb: '1327819' },
  'michael': { title: 'Michael (2026) (Antoine Fuqua / Lionsgate)', tmdb: '936075' },
  'scene': { title: 'Scene (2026)', tmdb: '1402181' },
  'mission_impossible_final_reckoning': { title: 'Mission: Impossible – The Final Reckoning (2025)', tmdb: '575265' },
  'chainsaw_reze_arc': { title: 'Chainsaw Man: Reze Arc', tmdb: '1218925' },
  'scarlet_anime': { title: 'Scarlet', tmdb: '1406657' },
  'doraemon_undersea_devil': { title: 'Doraemon: Nobita and the New Castle of the Undersea Devil', tmdb: '1542261' },
  'naruto_blood_prison': { title: 'Naruto Shippuden: Blood Prison', tmdb: '75624' },
  'naruto_road_to_ninja': { title: 'Road to Ninja: Naruto the Movie', tmdb: '118406' },
  'mononoke_curse_of_serpent': { title: 'Mononoke: The Curse of the Serpent', tmdb: '1322562' },
  'the_ribbon_hero': { title: 'The Ribbon Hero', tmdb: '1679730' }
,
  'ramayana_rise_of_a_legend': { title: 'Ramayana: Rise of a Legend (2026)', tmdb: '656908' },
  'mookuthi_amman_2': { title: 'Mookuthi Amman 2 (2026)', tmdb: '1327835' },
  'om_chapter_1_udhiram': { title: 'OM: Chapter 1 – Udhiram (2026)', tmdb: '1384528' },
  'mysaa': { title: 'Mysaa (2026)', tmdb: '1504630' },
  'gunmaaster_g9': { title: 'Gunmaaster G9 (2026)', tmdb: '1510775' },
  'mirzapur_the_movie': { title: 'Mirzapur: The Movie (2026)', tmdb: '1378537' },
  'bharat_desh_hai_mera': { title: 'Bharat Desh Hai Mera (2026)', tmdb: '1774411' },
  'yeh_prem_mol_liya': { title: 'Yeh Prem Mol Liya (2026)', tmdb: '1209723' },
  'hunger_games_sunrise': { title: 'The Hunger Games: Sunrise on the Reaping (2026)', tmdb: '1300968' },
  'social_reckoning': { title: 'The Social Reckoning (2026)', tmdb: '1281331' },
  'cat_in_the_hat': { title: 'The Cat in the Hat (2026)', tmdb: '1117898' },
  'beekeeper_2': { title: 'The Beekeeper 2 (2027)', tmdb: '1440769' },
  'children_of_blood_and_bone': { title: 'Children of Blood and Bone (2027)', tmdb: '621304' },
  'golmaal_5': { title: 'Golmaal 5 (2027)', tmdb: '1214368' },
  'mahakali': { title: 'Mahakali (2027)', tmdb: '1370456' },
  'pride_of_bharat_shivaji': { title: 'The Pride of Bharat: Chhatrapati Shivaji Maharaj (2027)', tmdb: '1263040' },
  'love_and_war': { title: 'Love & War (2027)', tmdb: '1235057' },
  'operation_tral': { title: 'Operation Tral (2027)', tmdb: '1652778' },
  'maserati_the_brothers': { title: 'Maserati: The Brothers (2027)', tmdb: '1096831' },
  'silaa': { title: 'Silaa (2027)', tmdb: '1489402' },
  'g2_goodachari_2': { title: 'G2 (Goodachari 2) (2027)', tmdb: '811946' },
  'ice_age_boiling_point': { title: 'Ice Age: Boiling Point (2027)', tmdb: '1384758' },
  'naagzilla': { title: 'Naagzilla (2027)', tmdb: '1411327' },
  'cocomelon_the_movie': { title: 'Cocomelon: The Movie (2027)', tmdb: '1480503' },
  'mupapa': { title: 'Mupapa (2027)', tmdb: '1423254' },
  'thomas_crown_affair': { title: 'The Thomas Crown Affair (2027)', tmdb: '615121' },
  'force_3': { title: 'Force 3 (2027)', tmdb: '1540136' },
  'fauzi': { title: 'Fauzi (2027)', tmdb: '1257973' },
  'sonic_4': { title: 'Sonic the Hedgehog 4 (2027)', tmdb: '1401586' },
  'godzilla_x_kong_supernova': { title: 'Godzilla x Kong: Supernova (2027)', tmdb: '1288438' },
  'beparwah': { title: 'Beparwah (2027)', tmdb: '1554131' },
  'legend_of_zelda': { title: 'The Legend of Zelda (2027)', tmdb: '1177369' },
  'not_alone': { title: 'Not Alone (2027)', tmdb: '1718699' },
  'dada_sourav_ganguly': { title: 'Dada: The Sourav Ganguly Story (2027)', tmdb: '1134437' },
  'star_wars_starfighter': { title: 'Star Wars: Starfighter (2027)', tmdb: '1417668' },
  'samuk': { title: 'Samuk (2027)', tmdb: '1701275' },
  'how_to_train_your_dragon_2': { title: 'How to Train Your Dragon 2 (2027)', tmdb: '1458319' },
  'spiderman_beyond_spiderverse': { title: 'Spider-Man: Beyond the Spider-Verse (2027)', tmdb: '911916' },
  'shrek_5': { title: 'Shrek 5 (2027)', tmdb: '421892' },
  'superman_man_of_tomorrow': { title: 'Superman: Man of Tomorrow (2027)', tmdb: '1523140' },
  'a_quiet_place_part_3': { title: 'A Quiet Place Part III (2027)', tmdb: '1324923' },
  'minecraft_movie_squared': { title: 'A Minecraft Movie Squared (2027)', tmdb: '1461519' },
  'bluey_the_movie': { title: 'Bluey: The Movie (2027)', tmdb: '1403836' },
  'the_great_beyond': { title: 'The Great Beyond (2027)', tmdb: '1288211' },
  'chauhaan': { title: 'Chauhaan (2027)', tmdb: '1720742' },
  'spirit_2027': { title: 'Spirit (2027)', tmdb: '881903' },
  'frozen_3': { title: 'Frozen III (2027)', tmdb: '1024604' },
  'gremlins_3': { title: 'Gremlins 3 (2027)', tmdb: '1423577' },
  'tumbbad_2': { title: 'Tumbbad 2 (2027)', tmdb: '1356563' },
  'avengers_secret_wars': { title: 'Avengers: Secret Wars (2027)', tmdb: '1003598' },
  'lotr_hunt_for_gollum': { title: 'The Lord of the Rings: The Hunt for Gollum (2027)', tmdb: '1090869' },
  'maha_munjya': { title: 'Maha Munjya (2027)', tmdb: '1382950' },
  'narnia_magicians_nephew': { title: "Narnia: The Magician's Nephew (2027)", tmdb: '1147572' }
};
window.SANDFLIX_EMBED_MOVIES = SANDFLIX_EMBED_MOVIES;

function openNetflixBlackPlayer(targetTime, fromHistory) {
  const modal = document.getElementById('netflixBlackPlayerModal');
  const video = document.getElementById('nbpVideo');
  const spinner = document.getElementById('nbpSpinner');
  const embedIframe = document.getElementById('nbpEmbedIframe');

  // Close any open info/coming-soon modals cleanly without popping history
  const infoModal = document.getElementById('netflixMoreInfoModal');
  if (infoModal && infoModal.classList.contains('active')) {
    infoModal.classList.remove('active');
    infoModal.setAttribute('aria-hidden', 'true');
  }
  const csModal = document.getElementById('comingSoonModal');
  if (csModal && csModal.classList.contains('active')) {
    csModal.classList.remove('active');
  }

  // Pause billboard videos, trailer and OST
  const bbVideo = document.getElementById('homeBillboardVideo');
  if (bbVideo && !bbVideo.paused) bbVideo.pause();
  const moviesBbVideo = document.getElementById('moviesBillboardVideo');
  if (moviesBbVideo && !moviesBbVideo.paused) moviesBbVideo.pause();

  const trailerVideo = document.getElementById('trailerVideo');
  if (trailerVideo && !trailerVideo.paused) trailerVideo.pause();
  if (typeof ostAudio !== 'undefined' && !ostAudio.paused) ostAudio.pause();

  const cinemaVideo = document.getElementById('videoPlayer');
  if (cinemaVideo && !cinemaVideo.paused) cinemaVideo.pause();

  if (typeof closeYouTubePodcast === 'function' && typeof sandifyYtPendingVideoId !== 'undefined' && sandifyYtPendingVideoId) {
    closeYouTubePodcast();
  }

  if (!modal) return;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  closeAllNbpPopovers();

  // Push or replace history state for mobile/tablet back button
  if (!fromHistory) {
    const curPage = getCurrentActivePage();
    if (window.history && window.history.state && (window.history.state.type === 'movie-details' || window.history.state.type === 'coming-soon')) {
      replaceAppState({ type: 'netflix-player', targetTime: targetTime, prevPage: curPage }, '#player');
    } else {
      pushAppState({ type: 'netflix-player', targetTime: targetTime, prevPage: curPage }, '#player');
    }
  }

  // 1. Strict Ramayana Identification: Ramayana plays ONLY when explicitly requested!
  const isExplicitRamayana = (
    targetTime === 'part1' ||
    targetTime === 'ramayana' ||
    targetTime === 'act1' ||
    targetTime === 'act2' ||
    targetTime === 'act3' ||
    targetTime === 'act4' ||
    targetTime === 'act5' ||
    (!targetTime && !fromHistory) ||
    (typeof targetTime === 'number' && !nbpIsEmbedMode)
  );

  if (isExplicitRamayana) {
    if (nbpIsEmbedMode) {
      nbpIsEmbedMode = false;
      modal.classList.remove('is-embed-active');
      if (embedIframe) {
        embedIframe.style.display = 'none';
        embedIframe.removeAttribute('src');
      }
      if (video) video.style.display = 'block';
    }
    nbpIsTrailerMode = false;
    const titleDisplay = document.getElementById('nbpCenterTitle');
    if (titleDisplay) titleDisplay.textContent = 'Ramayana: Part One';
    window.__sandflixCurrentMovie = { key: 'part1', title: 'Ramayana: Part One', tmdb: '' };
    const startSec = (typeof targetTime === 'number') ? targetTime : 0;
    loadAndPlayContinuous(startSec);
    startSubtitleEngine();
    resetNbpIdleTimer();
    return;
  }

  // 2. Trailer Mode
  if (targetTime === 'trailer') {
    if (nbpIsEmbedMode) {
      nbpIsEmbedMode = false;
      modal.classList.remove('is-embed-active');
      if (embedIframe) {
        embedIframe.style.display = 'none';
        embedIframe.removeAttribute('src');
      }
      if (video) video.style.display = 'block';
    }
    nbpIsTrailerMode = true;
    loadAndPlayTrailerInNbp(0);
    startSubtitleEngine();
    resetNbpIdleTimer();
    return;
  }

  // 3. Movie Embed Mode: For ALL other movies (Row 9, Rows 1-8, future movies, TMDB IDs)
  // NEVER PLAY RAMAYANA BEHIND ANY OTHER MOVIE!
  nbpIsEmbedMode = true;
  nbpIsTrailerMode = false;
  modal.classList.add('is-embed-active');
  if (video && !video.paused) video.pause();
  if (video) video.style.display = 'none';

  const titleDisplay = document.getElementById('nbpCenterTitle');
  let movieTitle = '';
  let targetEmbedUrl = '';

  const cleanKey = String(targetTime).trim().toLowerCase();
  let movieInfo = SANDFLIX_EMBED_MOVIES[cleanKey] || SANDFLIX_EMBED_MOVIES[targetTime];

  if (!movieInfo && typeof sandflixCatalog !== 'undefined') {
    const catalogItem = sandflixCatalog.find(c => c.key === targetTime || c.key.toLowerCase() === cleanKey);
    if (catalogItem) {
      movieInfo = {
        title: catalogItem.title,
        tmdb: catalogItem.tmdbId || cleanKey
      };
    }
  }

  if (movieInfo) {
    movieTitle = movieInfo.title;
    targetEmbedUrl = movieInfo.embedUrl || `https://peachify.net/movie/${movieInfo.tmdb || movieInfo.tmdbId || cleanKey}`;
  } else if (/^\d{4,9}$/.test(String(targetTime).trim())) {
    movieTitle = `Movie (TMDB ${targetTime})`;
    targetEmbedUrl = `https://peachify.net/movie/${String(targetTime).trim()}`;
  } else if (typeof targetTime === 'string' && (targetTime.startsWith('codespecters:') || targetTime.startsWith('cs:'))) {
    const rawId = targetTime.replace(/^(codespecters:|cs:)/, '').trim();
    movieTitle = `Streaming via CodeSpecters • ${rawId}`;
    targetEmbedUrl = `https://api.codespecters.com/embed/movie/${rawId}?apikey=DEMO_36da8c77`;
  } else if (typeof targetTime === 'string' && targetTime.startsWith('https://')) {
    movieTitle = 'Movie Stream';
    targetEmbedUrl = targetTime;
  } else {
    // Graceful future-proof fallback for any new movies added by the user
    movieTitle = String(targetTime).replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    targetEmbedUrl = `https://peachify.net/movie/${encodeURIComponent(cleanKey)}`;
  }

  if (titleDisplay) titleDisplay.textContent = movieTitle;
  window.__sandflixCurrentMovie = {
    key: cleanKey,
    title: movieTitle,
    tmdb: (movieInfo && (movieInfo.tmdb || movieInfo.tmdbId)) ? String(movieInfo.tmdb || movieInfo.tmdbId) : ''
  };

  if (embedIframe) {
    embedIframe.style.display = 'block';
    if (embedIframe.src !== targetEmbedUrl) {
      embedIframe.src = targetEmbedUrl;
    }
  }

  if (spinner) spinner.classList.remove('active');
  resetNbpIdleTimer();
}
window.openNetflixBlackPlayer = openNetflixBlackPlayer;

let nbpIsYtMode = false;
let nbpYtPlayer = null;
let nbpYtTimer = null;
let nbpYtEntry = null;
let nbpYtBaseTitle = '';
let nbpYtCurrentIndex = 0;
let nbpYtLastSeekAt = 0;

function getActiveNbpDuration() {
  if (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.getDuration === 'function') {
    const d = nbpYtPlayer.getDuration();
    if (d && isFinite(d) && d > 0) return d;
  }
  const video = document.getElementById('nbpVideo');
  if (nbpIsTrailerMode && video) return video.duration || 241;
  return NBP_TOTAL_DUR;
}

function updateNbpNowPlayingEpCard() {
  const vids = (nbpYtEntry && Array.isArray(nbpYtEntry.videos)) ? nbpYtEntry.videos : [];
  const ep = vids[nbpYtCurrentIndex];
  const thumbSrc = (ep && ep.id) ? `https://i.ytimg.com/vi/${ep.id}/hqdefault.jpg` : '';
  const altTxt = (ep && ep.title) ? ep.title : `Episode ${nbpYtCurrentIndex + 1}`;
  const badgeTxt = `EP ${nbpYtCurrentIndex + 1}`;

  ['nbpNowPlayingEpThumb', 'nbpRightEpThumb'].forEach(id => {
    const el = document.getElementById(id);
    if (el && thumbSrc) {
      el.src = thumbSrc;
      el.alt = altTxt;
    }
  });
  ['nbpNowPlayingEpBadge', 'nbpRightEpBadge'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = badgeTxt;
  });
}

function formatNbpYtDur(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  if (!s) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
    : `${m}:${String(rem).padStart(2, '0')}`;
}

function renderNbpEpisodesDrawer() {
  const listEl = document.getElementById('nbpEpisodesList');
  const headTitle = document.getElementById('nbpEpisodesDrawerTitle');
  if (!listEl) return;
  const vids = (nbpYtEntry && Array.isArray(nbpYtEntry.videos)) ? nbpYtEntry.videos : [];
  if (headTitle) headTitle.textContent = `${nbpYtBaseTitle || 'Anime'} (${vids.length} Episodes)`;
  listEl.innerHTML = vids.map((v, idx) => {
    const activeCls = idx === nbpYtCurrentIndex ? ' active' : '';
    const durStr = formatNbpYtDur(v.dur);
    const safeT = String(v.title || ('Episode ' + (idx + 1))).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const thumb = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
    return `<button type="button" class="nbp-ep-card${activeCls}" onclick="playNbpYtEpisodeAt(${idx})">
      <div class="nbp-ep-thumb-wrap">
        <img src="${thumb}" alt="${safeT}" loading="lazy" decoding="async">
        <span class="nbp-ep-thumb-badge">EP ${idx + 1}</span>
        ${durStr ? `<span class="nbp-ep-thumb-dur">${durStr}</span>` : ''}
      </div>
      <div class="nbp-ep-card-meta">
        <span class="nbp-ep-card-status">${idx === nbpYtCurrentIndex ? 'Now Playing' : 'Play Episode'}</span>
        <span class="nbp-ep-title">${safeT}</span>
      </div>
    </button>`;
  }).join('');
}

function toggleNbpEpisodesDrawer(forceState) {
  const drawer = document.getElementById('nbpEpisodesDrawer');
  if (!drawer) return;
  const open = typeof forceState === 'boolean' ? forceState : !drawer.classList.contains('open');
  drawer.classList.toggle('open', open);
  if (open) renderNbpEpisodesDrawer();
  resetNbpIdleTimer();
}
window.toggleNbpEpisodesDrawer = toggleNbpEpisodesDrawer;

function playNbpYtEpisodeAt(idx, startSec) {
  if (!nbpYtEntry || !Array.isArray(nbpYtEntry.videos) || !nbpYtEntry.videos.length) return;
  const n = nbpYtEntry.videos.length;
  nbpYtCurrentIndex = ((idx % n) + n) % n;
  const ep = nbpYtEntry.videos[nbpYtCurrentIndex];
  const titleDisplay = document.getElementById('nbpCenterTitle');
  if (titleDisplay) {
    titleDisplay.textContent = `${nbpYtBaseTitle} • Ep ${nbpYtCurrentIndex + 1}/${n}`;
  }
  updateNbpNowPlayingEpCard();
  renderNbpEpisodesDrawer();
  if (nbpYtPlayer && typeof nbpYtPlayer.loadVideoById === 'function' && ep && ep.id) {
    nbpYtLastSeekAt = Date.now();
    nbpYtPlayer.loadVideoById({ videoId: ep.id, startSeconds: Math.max(0, Math.floor(startSec || 0)) });
    updateNbpPlayButton(true);
  }
  resetNbpIdleTimer();
}
window.playNbpYtEpisodeAt = playNbpYtEpisodeAt;

function playNextNbpYtVideo() {
  if (!nbpIsYtMode || !nbpYtEntry || !Array.isArray(nbpYtEntry.videos) || !nbpYtEntry.videos.length) return;
  playNbpYtEpisodeAt(nbpYtCurrentIndex + 1);
}
window.playNextNbpYtVideo = playNextNbpYtVideo;

function playPrevNbpYtVideo() {
  if (!nbpIsYtMode || !nbpYtEntry || !Array.isArray(nbpYtEntry.videos) || !nbpYtEntry.videos.length) return;
  playNbpYtEpisodeAt(nbpYtCurrentIndex - 1);
}
window.playPrevNbpYtVideo = playPrevNbpYtVideo;

function ensureYouTubeIframeApi(cb) {
  if (window.YT && window.YT.Player) {
    cb();
    return;
  }
  window.__onNbpYtApiReadyQueue = window.__onNbpYtApiReadyQueue || [];
  window.__onNbpYtApiReadyQueue.push(cb);
  if (!document.getElementById('yt-iframe-api-script')) {
    const s = document.createElement('script');
    s.id = 'yt-iframe-api-script';
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }
  const prevReady = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function () {
    if (typeof prevReady === 'function') {
      try { prevReady(); } catch (e) {}
    }
    const q = window.__onNbpYtApiReadyQueue || [];
    window.__onNbpYtApiReadyQueue = [];
    q.forEach(fn => { try { fn(); } catch (e) {} });
  };
}

function updateNbpYtProgress() {
  if (!nbpIsYtMode || !nbpYtPlayer || typeof nbpYtPlayer.getCurrentTime !== 'function') return;
  try {
    const cur = nbpYtPlayer.getCurrentTime() || 0;
    const dur = nbpYtPlayer.getDuration() || 0;
    if (dur > 0) {
      const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
      const fill = document.getElementById('nbpProgressFill');
      const thumb = document.getElementById('nbpScrubberThumb');
      const rem = document.getElementById('nbpTimeRemaining');
      if (fill) fill.style.width = pct + '%';
      if (thumb) thumb.style.left = pct + '%';
      if (rem) {
        const left = Math.max(0, Math.floor(dur - cur));
        const h = Math.floor(left / 3600);
        const m = Math.floor((left % 3600) / 60);
        const s = left % 60;
        rem.textContent = (h > 0 ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }
    }
  } catch (e) {}
}

function openCleanYouTubeAnimePlayer(entry, title, historyKey, startEpIdx) {
  if (!entry) return;
  const modal = document.getElementById('netflixBlackPlayerModal');
  const video = document.getElementById('nbpVideo');
  const embedIframe = document.getElementById('nbpEmbedIframe');
  const ytMount = document.getElementById('nbpYtMount');
  const titleDisplay = document.getElementById('nbpCenterTitle');
  const spinner = document.getElementById('nbpSpinner');
  const drawer = document.getElementById('nbpEpisodesDrawer');

  nbpIsEmbedMode = false;
  nbpIsYtMode = true;
  nbpYtEntry = entry;
  nbpYtBaseTitle = title || entry.title || 'Anime Feature';
  const hasPlaylist = Array.isArray(entry.videos) && entry.videos.length > 0;
  nbpYtCurrentIndex = (hasPlaylist && typeof startEpIdx === 'number')
    ? Math.max(0, Math.min(entry.videos.length - 1, startEpIdx))
    : 0;

  if (modal) {
    modal.classList.remove('is-embed-active');
    modal.classList.remove('is-yt-ad-interactive');
    modal.classList.add('is-yt-clean');
    modal.classList.toggle('has-yt-playlist', hasPlaylist);
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
  }
  if (drawer) drawer.classList.remove('open');
  document.body.style.overflow = 'hidden';

  if (video) {
    try { video.pause(); video.currentTime = 0; video.muted = true; } catch (e) {}
    video.style.display = 'none';
  }
  ['homeBillboardVideo', 'moviesBillboardVideo', 'trailerVideo'].forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.paused) { try { el.pause(); } catch (e) {} }
  });
  if (embedIframe) {
    embedIframe.style.display = 'none';
    embedIframe.removeAttribute('src');
  }
  if (ytMount) {
    ytMount.style.display = 'block';
    ytMount.innerHTML = '<div id="nbpYtPlayerInner"></div>';
  }
  if (titleDisplay) {
    titleDisplay.textContent = hasPlaylist
      ? `${nbpYtBaseTitle} • Ep ${nbpYtCurrentIndex + 1}/${entry.videos.length}`
      : nbpYtBaseTitle;
  }
  if (hasPlaylist) {
    updateNbpNowPlayingEpCard();
    renderNbpEpisodesDrawer();
  }
  if (spinner) spinner.classList.add('active');
  updateNbpPlayButton(true);

  if (nbpYtTimer) { clearInterval(nbpYtTimer); nbpYtTimer = null; }
  if (nbpYtPlayer && typeof nbpYtPlayer.destroy === 'function') {
    try { nbpYtPlayer.destroy(); } catch (e) {}
    nbpYtPlayer = null;
  }

  ensureYouTubeIframeApi(() => {
    if (!nbpIsYtMode) return;
    const playerVars = {
      autoplay: 1,
      controls: 0,
      modestbranding: 1,
      rel: 0,
      iv_load_policy: 3,
      fs: 0,
      playsinline: 1,
      disablekb: 1,
      origin: window.location.origin
    };
    const cfg = {
      width: '100%',
      height: '100%',
      host: 'https://www.youtube-nocookie.com',
      playerVars: playerVars,
      events: {
        onReady: (ev) => {
          if (spinner) spinner.classList.remove('active');
          try { ev.target.playVideo(); } catch (e) {}
          nbpYtTimer = setInterval(updateNbpYtProgress, 500);
          resetNbpIdleTimer();
        },
        onStateChange: (ev) => {
          if (ev.data === 1) {
            if (spinner) spinner.classList.remove('active');
            updateNbpPlayButton(true);
          } else if (ev.data === 2) {
            updateNbpPlayButton(false);
          } else if (ev.data === 0 && hasPlaylist && (Date.now() - nbpYtLastSeekAt > 3000) && nbpYtCurrentIndex + 1 < entry.videos.length) {
            playNbpYtEpisodeAt(nbpYtCurrentIndex + 1);
          }
        }
      }
    };

    if (hasPlaylist) {
      cfg.videoId = entry.videos[nbpYtCurrentIndex].id;
    } else if (entry.type === 'playlist' && (entry.playlistId || entry.id)) {
      playerVars.listType = 'playlist';
      playerVars.list = entry.playlistId || entry.id;
    } else if (entry.type === 'videos' && Array.isArray(entry.ids) && entry.ids.length > 0) {
      cfg.videoId = entry.ids[0];
      if (entry.ids.length > 1) {
        playerVars.playlist = entry.ids.slice(1).join(',');
      }
    } else if (entry.id) {
      cfg.videoId = entry.id;
    }

    nbpYtPlayer = new window.YT.Player('nbpYtPlayerInner', cfg);
  });

  try {
    if (window.history && window.history.pushState) {
      window.history.pushState({ type: 'netflix-player', targetTime: historyKey || 'yt_anime' }, null, '#player');
    }
  } catch (e) {}
}
window.openCleanYouTubeAnimePlayer = openCleanYouTubeAnimePlayer;

function closeNetflixBlackPlayer(fromHistory) {
  if (typeof window.isWatchPartyActive === 'function' && window.isWatchPartyActive() && typeof window.leaveWatchParty === 'function') {
    window.leaveWatchParty(false);
  }
  const modal = document.getElementById('netflixBlackPlayerModal');
  const video = document.getElementById('nbpVideo');
  const embedIframe = document.getElementById('nbpEmbedIframe');
  const ytMount = document.getElementById('nbpYtMount');
  const drawer = document.getElementById('nbpEpisodesDrawer');

  // 1. Immediately close modal and hide elements to guarantee ZERO white flash or blank screen
  if (modal) {
    modal.classList.remove('is-embed-active');
    modal.classList.remove('is-yt-clean');
    modal.classList.remove('has-yt-playlist');
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
  if (drawer) drawer.classList.remove('open');
  nbpYtEntry = null;

  if (nbpYtTimer) { clearInterval(nbpYtTimer); nbpYtTimer = null; }
  if (nbpYtPlayer && typeof nbpYtPlayer.destroy === 'function') {
    try { nbpYtPlayer.destroy(); } catch (e) {}
    nbpYtPlayer = null;
  }
  if (ytMount) {
    ytMount.style.display = 'none';
    ytMount.innerHTML = '';
  }
  nbpIsYtMode = false;

  if (embedIframe) {
    embedIframe.style.display = 'none';
    embedIframe.removeAttribute('src');
  }

  if (video) {
    video.muted = false;
    video.style.display = 'block';
    try {
      if (!video.paused) video.pause();
    } catch (e) {}
  }

  nbpIsEmbedMode = false;
  document.body.style.overflow = '';
  closeAllNbpPopovers();
  stopSubtitleEngine();

  if (nbpIsTrailerMode) {
    nbpIsTrailerMode = false;
    const titleDisplay = document.getElementById('nbpCenterTitle');
    if (titleDisplay) titleDisplay.textContent = 'Ramayana: Part One';
    window.__sandflixCurrentMovie = { key: 'part1', title: 'Ramayana: Part One', tmdb: '' };
  }

  if (document.fullscreenElement) {
    try { document.exitFullscreen(); } catch (e) {}
  }

  if (window.__sandflixShowReturnToEpisodes && typeof window.reopenActiveShowModal === 'function') {
    window.reopenActiveShowModal();
  }

  // 2. Clean URL hash & history state safely without getting trapped by iframe navigation history
  try {
    if (!fromHistory) {
      const prevPage = (window.history.state && window.history.state.prevPage) || getCurrentActivePage() || 'home';
      if (window.location.hash === '#player') {
        replaceAppState({ type: 'page', page: prevPage }, '#' + prevPage);
      }
    }
  } catch (err) {
    console.warn('History clean error on close:', err);
  }
}
window.closeNetflixBlackPlayer = closeNetflixBlackPlayer;

function loadAndPlayTrailerInNbp(startOffset) {
  const video = document.getElementById('nbpVideo');
  const spinner = document.getElementById('nbpSpinner');
  const titleDisplay = document.getElementById('nbpCenterTitle');
  if (titleDisplay) {
    titleDisplay.textContent = 'Ramayana: Part One • Official Theatrical Trailer (Full HD)';
  }
  if (!video) return;

  const trailerUrl = 'assets/videos/move_trailer_hd.mp4';
  if (video.getAttribute('data-loaded-src') !== trailerUrl) {
    video.src = trailerUrl;
    video.setAttribute('data-loaded-src', trailerUrl);
    video.load();
  }

  if (spinner) spinner.classList.add('active');
  if (startOffset > 0) video.currentTime = startOffset;

  video.play().then(() => {
    if (spinner) spinner.classList.remove('active');
    updateNbpPlayButton(true);
  }).catch(e => {
    if (spinner) spinner.classList.remove('active');
    updateNbpPlayButton(false);
  });
}

function loadAndPlayContinuous(globalSec) {
  const video = document.getElementById('nbpVideo');
  const spinner = document.getElementById('nbpSpinner');
  if (!video) return;

  const isLocal = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const isAct1 = globalSec < NBP_ACT1_DUR;
  nbpCurrentAct = isAct1 ? 1 : 2;
  const internalOffset = isAct1 ? Math.max(0, globalSec) : Math.max(0, globalSec - NBP_ACT1_DUR);
  const targetUrl = isLocal ? (isAct1 ? NBP_SOURCES.act1.local : NBP_SOURCES.act2.local) : (isAct1 ? NBP_SOURCES.act1.cloud : NBP_SOURCES.act2.cloud);

  // Helper to safely seek without crashing before metadata is ready
  function safeSeek(targetTime) {
    if (targetTime <= 0) return;
    if (video.readyState >= 1) {
      try { video.currentTime = targetTime; } catch (e) {}
    } else {
      const onMeta = () => {
        video.removeEventListener('loadedmetadata', onMeta);
        try { video.currentTime = targetTime; } catch (e) {}
      };
      video.addEventListener('loadedmetadata', onMeta, { once: true });
    }
  }

  // Automatic Fallback to High-Definition Feature stream if cloud HEVC has decode/network error
  let hasFallenBack = false;
  function handleStreamFallback(reason) {
    if (hasFallenBack) return;
    hasFallenBack = true;
    console.warn('Ramayana primary stream fallback triggered:', reason);

    const titleDisplay = document.getElementById('nbpCenterTitle');
    if (titleDisplay) {
      titleDisplay.textContent = 'Ramayana: Part One • Cinematic HD Stream (Optimized)';
    }

    const fallbackUrl = 'assets/videos/move_trailer_hd.mp4';
    if (video.getAttribute('data-loaded-src') !== fallbackUrl) {
      video.src = fallbackUrl;
      video.setAttribute('data-loaded-src', fallbackUrl);
      video.load();
    }

    safeSeek(internalOffset > 0 ? (internalOffset % 240) : 0);

    video.play().then(() => {
      if (spinner) spinner.classList.remove('active');
      updateNbpPlayButton(true);
    }).catch(err => {
      console.warn('Audio play blocked by browser, enabling muted playback:', err);
      video.muted = true;
      video.play().then(() => {
        if (spinner) spinner.classList.remove('active');
        updateNbpPlayButton(true);
      }).catch(finalErr => {
        if (spinner) spinner.classList.remove('active');
        updateNbpPlayButton(false);
      });
    });
  }

  // Attach error listener for media decode or connection errors
  const onVideoError = () => {
    video.removeEventListener('error', onVideoError);
    handleStreamFallback(video.error ? `MediaError code ${video.error.code}` : 'Network error');
  };
  video.addEventListener('error', onVideoError, { once: true });

  if (video.getAttribute('data-loaded-src') !== targetUrl) {
    video.src = targetUrl;
    video.setAttribute('data-loaded-src', targetUrl);
    video.load();
  }

  if (spinner) spinner.classList.add('active');
  const offset = (!isLocal && isAct1 && internalOffset < 3.0) ? 3.0 : internalOffset;
  safeSeek(offset);

  // Play with fallback recovery
  video.play().then(() => {
    if (spinner) spinner.classList.remove('active');
    updateNbpPlayButton(true);
  }).catch(e => {
    console.warn('Initial play rejected, trying muted play or fallback:', e);
    video.muted = true;
    video.play().then(() => {
      if (spinner) spinner.classList.remove('active');
      updateNbpPlayButton(true);
    }).catch(err => {
      handleStreamFallback(err);
    });
  });
}

// Double Click & Tap Handlers
let nbpLastTapLeft = 0;
let nbpLastTapRight = 0;

function handleNbpZoneClick(side, e) {
  const now = Date.now();
  if (side === 'left') {
    if (now - nbpLastTapLeft < 300) {
      nbpSeekRelative(-10);
      flashNbpRipple('left');
      nbpLastTapLeft = 0;
    } else {
      nbpLastTapLeft = now;
      setTimeout(() => {
        if (nbpLastTapLeft === now) toggleNbpPlayPause();
      }, 300);
    }
  } else if (side === 'right') {
    if (now - nbpLastTapRight < 300) {
      nbpSeekRelative(10);
      flashNbpRipple('right');
      nbpLastTapRight = 0;
    } else {
      nbpLastTapRight = now;
      setTimeout(() => {
        if (nbpLastTapRight === now) toggleNbpPlayPause();
      }, 300);
    }
  }
}

function handleNbpCenterClick(e) {
  const modal = document.getElementById('netflixBlackPlayerModal');
  if (!modal) return;

  // On touch / mobile devices, if idle, tap wakes up controls
  if (modal.classList.contains('is-idle')) {
    resetNbpIdleTimer();
    return;
  }

  // If already visible on touch device, tapping video hides controls for immersion
  const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (isTouch) {
    modal.classList.add('is-idle');
    closeAllNbpPopovers();
  } else {
    toggleNbpPlayPause();
  }
}

function flashNbpRipple(side) {
  const rip = document.getElementById(side === 'left' ? 'nbpRippleLeft' : 'nbpRippleRight');
  if (!rip) return;
  rip.classList.add('show');
  setTimeout(() => rip.classList.remove('show'), 500);
}

function toggleNbpPlayPause() {
  const modal = document.getElementById('netflixBlackPlayerModal');
  const isYtOrEmbed = nbpIsYtMode || nbpIsEmbedMode || (modal && (modal.classList.contains('is-yt-clean') || modal.classList.contains('is-embed-active')));
  if (isYtOrEmbed) {
    if (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.getPlayerState === 'function') {
      const st = nbpYtPlayer.getPlayerState();
      if (st === 1) {
        nbpYtPlayer.pauseVideo();
        flashNbpIcon('pause');
        updateNbpPlayButton(false);
      } else {
        nbpYtPlayer.playVideo();
        flashNbpIcon('play');
        updateNbpPlayButton(true);
      }
      resetNbpIdleTimer();
    }
    return;
  }
  const video = document.getElementById('nbpVideo');
  if (!video) return;
  if (video.paused) {
    video.play();
    flashNbpIcon('play');
    updateNbpPlayButton(true);
  } else {
    video.pause();
    flashNbpIcon('pause');
    updateNbpPlayButton(false);
  }
  resetNbpIdleTimer();
}

function updateNbpPlayButton(isPlaying) {
  const playIcon = document.getElementById('nbpPlayIcon');
  const pauseIcon = document.getElementById('nbpPauseIcon');
  if (playIcon && pauseIcon) {
    playIcon.style.display = isPlaying ? 'none' : 'block';
    pauseIcon.style.display = isPlaying ? 'block' : 'none';
  }
}

function flashNbpIcon(type) {
  const flash = document.getElementById('nbpFlashIcon');
  const play = document.getElementById('nbpFlashPlay');
  const pause = document.getElementById('nbpFlashPause');
  if (!flash) return;
  if (type === 'play') {
    if (play) play.style.display = 'block';
    if (pause) pause.style.display = 'none';
  } else {
    if (play) play.style.display = 'none';
    if (pause) pause.style.display = 'block';
  }
  flash.classList.add('show');
  setTimeout(() => flash.classList.remove('show'), 400);
}

function getCurrentGlobalTime() {
  const modal = document.getElementById('netflixBlackPlayerModal');
  if (nbpIsYtMode || nbpIsEmbedMode || (modal && (modal.classList.contains('is-yt-clean') || modal.classList.contains('is-embed-active')))) {
    return (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.getCurrentTime === 'function')
      ? (nbpYtPlayer.getCurrentTime() || 0)
      : 0;
  }
  const video = document.getElementById('nbpVideo');
  if (!video) return 0;
  if (nbpIsTrailerMode) {
    return video.currentTime || 0;
  }
  return (nbpCurrentAct === 1) ? video.currentTime : (NBP_ACT1_DUR + video.currentTime);
}

function nbpSeekRelative(seconds) {
  const modal = document.getElementById('netflixBlackPlayerModal');
  if (nbpIsYtMode || nbpIsEmbedMode || (modal && (modal.classList.contains('is-yt-clean') || modal.classList.contains('is-embed-active')))) {
    if (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.getCurrentTime === 'function') {
      const cur = nbpYtPlayer.getCurrentTime() || 0;
      const rawDur = nbpYtPlayer.getDuration() || 0;
      const maxDur = rawDur > 3 ? rawDur - 2 : (cur + 3600);
      nbpYtLastSeekAt = Date.now();
      nbpYtPlayer.seekTo(Math.max(0, Math.min(maxDur, cur + seconds)), true);
      updateNbpYtProgress();
      resetNbpIdleTimer();
    }
    return;
  }
  const video = document.getElementById('nbpVideo');
  if (nbpIsTrailerMode && video) {
    const cur = video.currentTime || 0;
    const maxDur = video.duration || 241;
    video.currentTime = Math.max(0, Math.min(maxDur, cur + seconds));
    resetNbpIdleTimer();
    return;
  }
  const curGlobal = getCurrentGlobalTime();
  const target = Math.max(0, Math.min(NBP_TOTAL_DUR, curGlobal + seconds));
  seekGlobal(target);
  resetNbpIdleTimer();
}

function seekGlobal(targetSec) {
  const modal = document.getElementById('netflixBlackPlayerModal');
  if (nbpIsYtMode || nbpIsEmbedMode || (modal && (modal.classList.contains('is-yt-clean') || modal.classList.contains('is-embed-active')))) {
    if (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.seekTo === 'function') {
      const rawDur = nbpYtPlayer.getDuration() || 0;
      const maxDur = rawDur > 3 ? rawDur - 2 : targetSec;
      nbpYtLastSeekAt = Date.now();
      nbpYtPlayer.seekTo(Math.max(0, Math.min(maxDur, targetSec)), true);
      updateNbpYtProgress();
      resetNbpIdleTimer();
    }
    return;
  }
  const video = document.getElementById('nbpVideo');
  const spinner = document.getElementById('nbpSpinner');
  if (!video) return;

  if (nbpIsTrailerMode) {
    const maxDur = video.duration || 241;
    video.currentTime = Math.max(0, Math.min(maxDur, targetSec));
    resetNbpIdleTimer();
    return;
  }

  if (spinner) spinner.classList.add('active');

  if (targetSec < NBP_ACT1_DUR) {
    if (nbpCurrentAct === 1) {
      video.currentTime = targetSec;
    } else {
      loadAndPlayContinuous(targetSec);
    }
  } else {
    if (nbpCurrentAct === 2) {
      video.currentTime = targetSec - NBP_ACT1_DUR;
    } else {
      loadAndPlayContinuous(targetSec);
    }
  }
}

function toggleNbpMute() {
  const modal = document.getElementById('netflixBlackPlayerModal');
  const volHigh = document.getElementById('nbpVolHigh');
  const volMute = document.getElementById('nbpVolMute');
  const slider = document.getElementById('nbpVolumeSlider');
  if (nbpIsYtMode || nbpIsEmbedMode || (modal && (modal.classList.contains('is-yt-clean') || modal.classList.contains('is-embed-active')))) {
    if (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.isMuted === 'function') {
      const muted = !nbpYtPlayer.isMuted();
      if (muted) nbpYtPlayer.mute(); else nbpYtPlayer.unMute();
      if (volHigh && volMute) {
        volHigh.style.display = muted ? 'none' : 'block';
        volMute.style.display = muted ? 'block' : 'none';
      }
      if (slider) slider.value = muted ? 0 : 1;
    }
    return;
  }
  const video = document.getElementById('nbpVideo');
  if (!video) return;
  video.muted = !video.muted;
  if (volHigh && volMute) {
    volHigh.style.display = video.muted ? 'none' : 'block';
    volMute.style.display = video.muted ? 'block' : 'none';
  }
  if (slider) slider.value = video.muted ? 0 : video.volume;
}

// Popovers
function toggleNbpAudioPopover() {
  const pop = document.getElementById('nbpAudioPopover');
  if (!pop) return;
  const isShown = pop.classList.contains('show');
  closeAllNbpPopovers();
  if (!isShown) pop.classList.add('show');
}

function toggleNbpSpeedPopover() {
  const pop = document.getElementById('nbpSpeedPopover');
  if (!pop) return;
  const isShown = pop.classList.contains('show');
  closeAllNbpPopovers();
  if (!isShown) pop.classList.add('show');
}

function closeAllNbpPopovers() {
  const a = document.getElementById('nbpAudioPopover');
  const s = document.getElementById('nbpSpeedPopover');
  if (a) a.classList.remove('show');
  if (s) s.classList.remove('show');
}

function setNbpAudio(audioKey) {
  const h51 = document.getElementById('nbpAudHindi51');
  const h20 = document.getElementById('nbpAudHindi20');
  if (h51) h51.classList.toggle('active', audioKey === 'hindi51');
  if (h20) h20.classList.toggle('active', audioKey === 'hindi20');
  closeAllNbpPopovers();
}

function setNbpSubtitle(subKey) {
  nbpActiveSub = subKey;
  const sOff = document.getElementById('nbpSubOff');
  const sEn = document.getElementById('nbpSubEn');
  const sHi = document.getElementById('nbpSubHi');
  if (sOff) sOff.classList.toggle('active', subKey === 'off');
  if (sEn) sEn.classList.toggle('active', subKey === 'en');
  if (sHi) sHi.classList.toggle('active', subKey === 'hi');
  const subText = document.getElementById('nbpSubtitleText');
  if (subKey === 'off' && subText) subText.classList.remove('visible');
  closeAllNbpPopovers();
}

function setNbpSpeed(speed, optEl) {
  const video = document.getElementById('nbpVideo');
  if (!video) return;
  video.playbackRate = speed;

  document.querySelectorAll('.nbp-speed-opt').forEach(el => el.classList.remove('active'));
  if (optEl) optEl.classList.add('active');
  closeAllNbpPopovers();
}

function toggleNbpTimeFormat() {
  nbpShowRemaining = !nbpShowRemaining;
  const curGlobal = getCurrentGlobalTime();
  const durGlobal = NBP_TOTAL_DUR;
  const timeRemaining = document.getElementById('nbpTimeRemaining');
  if (timeRemaining) {
    if (nbpShowRemaining) {
      const rem = Math.max(0, durGlobal - curGlobal);
      timeRemaining.textContent = formatNbpTime(rem);
    } else {
      timeRemaining.textContent = formatNbpTime(curGlobal);
    }
  }
}

function toggleNbpPiP() {
  const video = document.getElementById('nbpVideo');
  if (!video) return;
  if (document.pictureInPictureElement) {
    document.exitPictureInPicture().catch(e => {});
  } else if (video.requestPictureInPicture) {
    video.requestPictureInPicture().catch(e => console.log('PiP Error:', e));
  }
}

function toggleNbpFullscreen() {
  const modal = document.getElementById('netflixBlackPlayerModal');
  const video = document.getElementById('nbpVideo');
  const fsEnter = document.getElementById('nbpFsEnter');
  const fsExit = document.getElementById('nbpFsExit');
  if (!modal || !video) return;

  const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
  if (!isFullscreen) {
    if (modal.requestFullscreen) {
      modal.requestFullscreen().then(() => {
        if (fsEnter) fsEnter.style.display = 'none';
        if (fsExit) fsExit.style.display = 'block';
      }).catch(err => {
        if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      });
    } else if (modal.webkitRequestFullscreen) {
      modal.webkitRequestFullscreen();
      if (fsEnter) fsEnter.style.display = 'none';
      if (fsExit) fsExit.style.display = 'block';
    } else if (video.webkitEnterFullscreen) {
      // iOS Safari on iPhone
      video.webkitEnterFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().then(() => {
        if (fsEnter) fsEnter.style.display = 'block';
        if (fsExit) fsExit.style.display = 'none';
      }).catch(err => {});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
      if (fsEnter) fsEnter.style.display = 'block';
      if (fsExit) fsExit.style.display = 'none';
    }
  }
}

function startSubtitleEngine() {
  stopSubtitleEngine();
  const subText = document.getElementById('nbpSubtitleText');
  if (!subText) return;

  nbpSubInterval = setInterval(() => {
    if (nbpActiveSub === 'off') {
      subText.classList.remove('visible');
      return;
    }
    const curGlobal = getCurrentGlobalTime();
    let match = null;
    for (let i = 0; i < NBP_CONTINUOUS_SUBS.length; i++) {
      if (curGlobal >= NBP_CONTINUOUS_SUBS[i].start && curGlobal <= NBP_CONTINUOUS_SUBS[i].end) {
        match = NBP_CONTINUOUS_SUBS[i];
        break;
      }
    }
    if (match) {
      subText.textContent = nbpActiveSub === 'hi' ? match.hi : match.en;
      subText.classList.add('visible');
    } else {
      subText.classList.remove('visible');
    }
  }, 250);
}

function stopSubtitleEngine() {
  if (nbpSubInterval) {
    clearInterval(nbpSubInterval);
    nbpSubInterval = null;
  }
  const subText = document.getElementById('nbpSubtitleText');
  if (subText) subText.classList.remove('visible');
}

function resetNbpIdleTimer() {
  const modal = document.getElementById('netflixBlackPlayerModal');
  if (!modal) return;
  modal.classList.remove('is-idle');
  clearTimeout(nbpIdleTimer);
  nbpIdleTimer = setTimeout(() => {
    const video = document.getElementById('nbpVideo');
    if (video && !video.paused && !nbpIsSeeking) {
      modal.classList.add('is-idle');
      closeAllNbpPopovers();
    }
  }, 3500);
}

function formatNbpTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Scrubber & Event Wiring
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('netflixBlackPlayerModal');
  const video = document.getElementById('nbpVideo');
  const spinner = document.getElementById('nbpSpinner');
  const progFill = document.getElementById('nbpProgressFill');
  const buffFill = document.getElementById('nbpBufferFill');
  const thumb = document.getElementById('nbpScrubberThumb');
  const txtCurrent = document.getElementById('nbpCurrentTime');
  const txtDuration = document.getElementById('nbpDurationTime');
  const scrubWrap = document.getElementById('nbpScrubberWrap');
  const tooltip = document.getElementById('nbpScrubberTooltip');
  const tooltipTime = document.getElementById('nbpTooltipTime');
  const volSlider = document.getElementById('nbpVolumeSlider');

  if (!video) return;

  // Seamless auto-transition from Part 1 to Part 2 on ended
  video.addEventListener('ended', () => {
    if (nbpCurrentAct === 1) {
      console.log('Act 1 ended, seamlessly continuing to Act 2.');
      loadAndPlayContinuous(NBP_ACT1_DUR);
    }
  });

  // Real-time Netflix Loading & Buffering Spinner Events
  video.addEventListener('waiting', () => {
    if (spinner) spinner.classList.add('active');
  });

  video.addEventListener('seeking', () => {
    if (spinner) spinner.classList.add('active');
  });

  video.addEventListener('loadstart', () => {
    if (spinner) spinner.classList.add('active');
  });

  video.addEventListener('canplay', () => {
    if (spinner) spinner.classList.remove('active');
  });

  video.addEventListener('canplaythrough', () => {
    if (spinner) spinner.classList.remove('active');
  });

  video.addEventListener('seeked', () => {
    if (spinner) spinner.classList.remove('active');
  });

  video.addEventListener('playing', () => {
    if (spinner) spinner.classList.remove('active');
    updateNbpPlayButton(true);
  });

  video.addEventListener('pause', () => {
    updateNbpPlayButton(false);
    if (modal) modal.classList.remove('is-idle');
  });

  video.addEventListener('timeupdate', () => {
    if (nbpIsSeeking) return;
    const curGlobal = getCurrentGlobalTime();
    const durGlobal = nbpIsTrailerMode ? (video.duration || 241) : NBP_TOTAL_DUR;
    const pct = (curGlobal / durGlobal) * 100;
    if (progFill) progFill.style.width = pct + '%';
    if (thumb) thumb.style.left = pct + '%';
    
    const timeRemaining = document.getElementById('nbpTimeRemaining');
    if (timeRemaining) {
      if (nbpShowRemaining) {
        const rem = Math.max(0, durGlobal - curGlobal);
        timeRemaining.textContent = formatNbpTime(rem);
      } else {
        timeRemaining.textContent = formatNbpTime(curGlobal);
      }
    }
    if (txtCurrent && txtDuration) {
      txtCurrent.textContent = formatNbpTime(curGlobal);
      txtDuration.textContent = formatNbpTime(durGlobal);
    }

    // Buffer calculation
    if (video.buffered.length > 0 && buffFill) {
      const actOffset = (nbpCurrentAct === 1) ? 0 : NBP_ACT1_DUR;
      for (let i = 0; i < video.buffered.length; i++) {
        if (video.buffered.start(i) <= video.currentTime && video.currentTime <= video.buffered.end(i)) {
          const globalBufferEnd = actOffset + video.buffered.end(i);
          buffFill.style.width = ((globalBufferEnd / durGlobal) * 100) + '%';
          break;
        }
      }
    }
  });

  // Scrubber Seeking over full continuous duration (Mouse + Touch Support for iOS/Android)
  function getEventClientX(e) {
    if (e.touches && e.touches.length > 0) return e.touches[0].clientX;
    if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0].clientX;
    return e.clientX || 0;
  }

  function seekToPosition(e) {
    if (!scrubWrap) return;
    const rect = scrubWrap.getBoundingClientRect();
    const clientX = getEventClientX(e);
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const targetGlobalSec = pos * getActiveNbpDuration();
    seekGlobal(targetGlobalSec);
    if (progFill) progFill.style.width = (pos * 100) + '%';
    if (thumb) thumb.style.left = (pos * 100) + '%';
  }

  if (scrubWrap) {
    // Mouse Support
    scrubWrap.addEventListener('mousedown', (e) => {
      nbpIsSeeking = true;
      seekToPosition(e);
      const onMove = (ev) => seekToPosition(ev);
      const onUp = () => {
        nbpIsSeeking = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    scrubWrap.addEventListener('mousemove', (e) => {
      const rect = scrubWrap.getBoundingClientRect();
      const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const targetSec = pos * getActiveNbpDuration();
      if (tooltip) {
        tooltip.style.left = (pos * 100) + '%';
      }
      if (tooltipTime) {
        tooltipTime.textContent = formatNbpTime(targetSec);
      }
    });

    // Touch Support for Android & iOS
    scrubWrap.addEventListener('touchstart', (e) => {
      nbpIsSeeking = true;
      resetNbpIdleTimer();
      seekToPosition(e);
      const onTouchMove = (ev) => {
        seekToPosition(ev);
      };
      const onTouchEnd = () => {
        nbpIsSeeking = false;
        resetNbpIdleTimer();
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
        window.removeEventListener('touchcancel', onTouchEnd);
      };
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('touchend', onTouchEnd, { passive: true });
      window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    }, { passive: true });
  }

  // Volume Slider
  if (volSlider) {
    volSlider.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (nbpIsYtMode && nbpYtPlayer && typeof nbpYtPlayer.setVolume === 'function') {
        nbpYtPlayer.setVolume(Math.round(v * 100));
        if (v === 0) nbpYtPlayer.mute(); else nbpYtPlayer.unMute();
      } else {
        video.volume = v;
        video.muted = (v === 0);
      }
      const volHigh = document.getElementById('nbpVolHigh');
      const volMute = document.getElementById('nbpVolMute');
      if (volHigh && volMute) {
        volHigh.style.display = (v === 0) ? 'none' : 'block';
        volMute.style.display = (v === 0) ? 'block' : 'none';
      }
    });
  }

  // Mouse Movement
  if (modal) {
    modal.addEventListener('mousemove', resetNbpIdleTimer);
    modal.addEventListener('touchstart', resetNbpIdleTimer, { passive: true });
  }

  // Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeNetflixBlackPlayer();
    } else if (e.key === ' ' || e.key === 'k' || e.key === 'K') {
      e.preventDefault();
      toggleNbpPlayPause();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nbpSeekRelative(-10);
      flashNbpRipple('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nbpSeekRelative(10);
      flashNbpRipple('right');
    } else if (e.key === 'm' || e.key === 'M') {
      toggleNbpMute();
    } else if (e.key === 'f' || e.key === 'F') {
      toggleNbpFullscreen();
    }
  });
});

function playMovieInCinema() {
  openNetflixBlackPlayer(0);
}
window.playMovieInCinema = playMovieInCinema;

function startCinemaStream() {
  openNetflixBlackPlayer(0);
}
window.startCinemaStream = startCinemaStream;

window.__realOpenNetflixBlackPlayer = openNetflixBlackPlayer;
window.openNetflixBlackPlayer = openNetflixBlackPlayer;
window.closeNetflixBlackPlayer = closeNetflixBlackPlayer;
window.handleNbpZoneClick = handleNbpZoneClick;
window.handleNbpCenterClick = handleNbpCenterClick;
window.toggleNbpPlayPause = toggleNbpPlayPause;
window.nbpSeekRelative = nbpSeekRelative;
window.toggleNbpMute = toggleNbpMute;
window.toggleNbpAudioPopover = toggleNbpAudioPopover;
window.toggleNbpSpeedPopover = toggleNbpSpeedPopover;
window.setNbpAudio = setNbpAudio;
window.setNbpSubtitle = setNbpSubtitle;
window.setNbpSpeed = setNbpSpeed;
window.toggleNbpTimeFormat = toggleNbpTimeFormat;
window.toggleNbpPiP = toggleNbpPiP;
window.toggleNbpFullscreen = toggleNbpFullscreen;

/* ==========================================================================
   NETFLIX HOME BROWSE CONTROLLER (Billboard Hover Video, Carousel & Modals)
   ========================================================================== */

let isHomeBillboardAudioEnabled = false;

const SANDFLIX_BANNER_MOVIES = [
  {
    key: 'drishyam_the_conclusion',
    tmdb: '1269325',
    title: 'DRISHYAM',
    subtitle: 'THE CONCLUSION',
    fontSize: 66,
    letterSpacing: 5,
    landscape: 'assets/images/drishyam_landscape.jpg',
    poster: 'assets/images/drishyam_poster.jpg',
    video: 'assets/videos/drishyam_trailer_hd.mp4',
    meta: ['Film', 'Crime Thriller', '2026', '2h 38m', 'U/A 16+'],
    pillText: 'Crime, Mystery & Thriller',
    pillIcon: 'crime'
  },
  {
    key: 'ak47',
    tmdb: '1496785',
    title: 'AK47',
    subtitle: 'AADARSHA KUTUMBAM HOUSE NO: 47',
    fontSize: 78,
    letterSpacing: 6,
    landscape: 'assets/images/ak47_landscape.jpg',
    poster: 'assets/images/ak47_poster.jpg',
    video: 'assets/videos/ak47_preview_hd.mp4',
    meta: ['Film', 'Action Comedy', '2026', '2h 28m', 'U/A 13+'],
    pillText: 'Action, Family & Comedy',
    pillIcon: 'action'
  },
  {
    key: 'daayra',
    tmdb: '1215889',
    title: 'DAAYRA',
    subtitle: 'KAREENA KAPOOR • PRITHVIRAJ',
    fontSize: 72,
    letterSpacing: 6,
    landscape: 'assets/images/daayra_landscape.jpg',
    poster: 'assets/images/daayra_poster.jpg',
    video: 'assets/videos/daayra_preview_hd.mp4',
    meta: ['Film', 'Crime Drama', '2026', '2h 18m', 'U/A 16+'],
    pillText: 'Gritty Crime & Drama',
    pillIcon: 'crime'
  },
  {
    key: 'spiderman_brand_new_day',
    tmdb: '969681',
    title: 'SPIDER-MAN',
    subtitle: 'BRAND NEW DAY',
    fontSize: 58,
    letterSpacing: 4,
    landscape: 'assets/images/spiderman_brand_new_day_landscape.jpg',
    poster: 'assets/images/spiderman_brand_new_day_poster.jpg',
    video: 'assets/videos/spiderman_preview_hd.mp4',
    meta: ['Film', 'Sci-Fi Action', '2026', '2h 29m', 'U/A 13+'],
    pillText: 'Superhero, Action & Sci-Fi',
    pillIcon: 'scifi'
  },
  {
    key: 'ranabaali',
    tmdb: '1389379',
    title: 'RANABAALI',
    subtitle: 'VIJAY DEVERAKONDA • RASHMIKA',
    fontSize: 64,
    letterSpacing: 4,
    landscape: 'assets/images/ranabaali_landscape.jpg',
    poster: 'assets/images/ranabaali_poster.jpg',
    video: 'assets/videos/ranabaali_preview_hd.mp4',
    meta: ['Film', 'Period Action', '2026', '2h 59m', 'U/A 16+'],
    pillText: 'Epic Action & Period Drama',
    pillIcon: 'action',
    useLocalPlayer: true
  },
  {
    key: 'movie_418',
    tmdb: '1606527',
    title: '418',
    subtitle: 'MYSTERY HORROR THRILLER',
    fontSize: 88,
    letterSpacing: 8,
    landscape: 'assets/images/movie_418_landscape.jpg',
    poster: 'assets/images/movie_418_poster.jpg',
    video: 'assets/videos/movie_418_preview_hd.mp4',
    meta: ['Film', 'Horror Thriller', '2026', '2h 05m', 'A 18+'],
    pillText: 'Horror, Mystery & Thriller',
    pillIcon: 'horror',
    useLocalPlayer: true
  },
  {
    key: 'haiku',
    tmdb: '1593350',
    title: 'HAIKU',
    subtitle: 'ROMANCE • COMEDY • DRAMA',
    fontSize: 76,
    letterSpacing: 7,
    landscape: 'assets/images/haiku_landscape.jpg',
    poster: 'assets/images/haiku_poster.jpg',
    video: 'assets/videos/haiku_preview_hd.mp4',
    meta: ['Film', 'Rom-Com', '2026', '2h 14m', 'U/A 13+'],
    pillText: 'Heartfelt Romance & Comedy',
    pillIcon: 'romance'
  }
];

function getBannerGenreIconSvg(iconType) {
  if (iconType === 'horror') {
    return '<path d="M9 18h6v3H9z"></path><path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4.6 3 5.8V18h8v-2.2c1.7-1.2 3-3.3 3-5.8a7 7 0 0 0-7-7z"></path><circle cx="9.5" cy="11" r="1.2" fill="currentColor" stroke="none"></circle><circle cx="14.5" cy="11" r="1.2" fill="currentColor" stroke="none"></circle>';
  }
  if (iconType === 'scifi') {
    return '<ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(35 12 12)"></ellipse><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-35 12 12)"></ellipse><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"></circle>';
  }
  if (iconType === 'action') {
    return '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>';
  }
  if (iconType === 'romance') {
    return '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>';
  }
  return '<circle cx="11" cy="11" r="7"></circle><circle cx="11" cy="11" r="2.2" fill="currentColor" stroke="none"></circle><line x1="20" y1="20" x2="16.2" y2="16.2"></line>';
}

let sessionHomeBannerIdx = null;
let sessionMoviesBannerIdx = null;

function pickBannerMovieIndex(storageKey, excludeIdx) {
  const n = SANDFLIX_BANNER_MOVIES.length;
  let last = -1;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw !== null) last = parseInt(raw, 10);
  } catch (e) {}
  let next = (isFinite(last) && last >= 0) ? (last + 1) % n : Math.floor(Math.random() * n);
  if (typeof excludeIdx === 'number' && next === excludeIdx) {
    next = (next + 1) % n;
  }
  try { localStorage.setItem(storageKey, String(next)); } catch (e) {}
  return next;
}

function escapeSvgText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function applyBillboardMovie(billboard, movie, isHome) {
  if (!billboard || !movie) return;
  const playAction = movie.useLocalPlayer
    ? () => { if (typeof openNetflixBlackPlayer === 'function') openNetflixBlackPlayer(movie.key); }
    : () => { if (typeof openEmbedPlayer === 'function') openEmbedPlayer(movie.tmdb, movie.title + ' (2026)', 1, movie.key); };

  billboard.onclick = playAction;
  billboard.title = 'Click anywhere on Billboard to Play ' + movie.title;

  const backdrop = billboard.querySelector('.billboard-backdrop');
  if (backdrop) {
    backdrop.style.backgroundImage = `url('${movie.landscape}')`;
  }
  billboard.style.setProperty(isHome ? '--home-bb-mobile-poster' : '--movies-bb-mobile-poster', `url('../${movie.poster}')`);

  const logoWrap = billboard.querySelector('.netflix-movie-logo-wrap');
  if (logoWrap) {
    logoWrap.setAttribute('aria-label', movie.title);
    const svg = logoWrap.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', '0 0 500 120');
      svg.setAttribute('aria-label', movie.title);
      const gradId = (isHome ? 'bbHomeGrad_' : 'bbMovGrad_') + movie.key;
      const glowId = (isHome ? 'bbHomeGlow_' : 'bbMovGlow_') + movie.key;
      const subText = String(movie.subtitle || '');
      const subFontSize = subText.length > 24 ? 13 : 16;
      const subLetterSpacing = subText.length > 24 ? 3.2 : 6;
      svg.innerHTML =
        `<defs>` +
          `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%">` +
            `<stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#e5e7eb"/><stop offset="100%" stop-color="#9ca3af"/>` +
          `</linearGradient>` +
          `<radialGradient id="${glowId}" cx="42%" cy="50%" r="55%">` +
            `<stop offset="0%" stop-color="#dc2626" stop-opacity="0.72"/><stop offset="58%" stop-color="#7f1d1d" stop-opacity="0.25"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>` +
          `</radialGradient>` +
        `</defs>` +
        `<ellipse cx="210" cy="54" rx="195" ry="42" fill="url(#${glowId})"/>` +
        `<text x="2" y="78" text-anchor="start" font-family="'Cinzel', Georgia, serif" font-weight="900" font-size="${movie.fontSize}" letter-spacing="${movie.letterSpacing}" fill="url(#${gradId})" stroke="#fca5a5" stroke-width="0.8">${escapeSvgText(movie.title)}</text>` +
        `<text x="6" y="106" text-anchor="start" font-family="'Inter', sans-serif" font-weight="700" font-size="${subFontSize}" letter-spacing="${subLetterSpacing}" fill="#f87171">${escapeSvgText(subText)}</text>`;
    }
  }

  const metaLine = billboard.querySelector('.netflix-bb-meta-line');
  if (metaLine && Array.isArray(movie.meta)) {
    metaLine.innerHTML = movie.meta.map((m, idx) =>
      idx === movie.meta.length - 1 ? `<span class="nbb-rating">${m}</span>` : `<span>${m}</span>`
    ).join('<span class="nbb-dot">&bull;</span>');
  }

  const playBtn = billboard.querySelector('.btn-n-play');
  if (playBtn) {
    playBtn.onclick = (e) => { if (e) e.stopPropagation(); playAction(); };
    playBtn.title = 'Play ' + movie.title;
  }

  const infoBtn = billboard.querySelector('.btn-n-info');
  if (infoBtn) {
    infoBtn.onclick = (e) => {
      if (e) e.stopPropagation();
      if (typeof openMovieDetailsModal === 'function') openMovieDetailsModal(movie.key);
    };
  }

  const pills = billboard.querySelectorAll('.netflix-bb-bottom-right .netflix-bb-tag-pill');
  if (pills.length >= 2) {
    const genrePill = pills[1];
    const svgIcon = genrePill.querySelector('svg');
    const txtSpan = genrePill.querySelector('span');
    if (svgIcon) svgIcon.innerHTML = getBannerGenreIconSvg(movie.pillIcon);
    if (txtSpan) txtSpan.textContent = movie.pillText;
  }
}

function updateBillboardAudioUI(ids, isAudioEnabled, mode) {
  const btn = document.getElementById(ids.btn);
  const muteIcon = document.getElementById(ids.mute);
  const unmuteIcon = document.getElementById(ids.unmute);
  const reloadIcon = document.getElementById(ids.reload);
  if (!btn) return;

  if (mode) btn.setAttribute('data-mode', mode);
  if (mode === 'reload') {
    btn.title = 'Replay Preview';
    if (muteIcon) muteIcon.style.display = 'none';
    if (unmuteIcon) unmuteIcon.style.display = 'none';
    if (reloadIcon) reloadIcon.style.display = 'block';
    return;
  }

  btn.title = 'Mute/Unmute Audio Preview';
  if (reloadIcon) reloadIcon.style.display = 'none';
  if (muteIcon) muteIcon.style.display = isAudioEnabled ? 'none' : 'block';
  if (unmuteIcon) unmuteIcon.style.display = isAudioEnabled ? 'block' : 'none';
}

function playBillboardVideo(video, videoWrap, ids, isAudioEnabled) {
  if (!video || !videoWrap) return;
  updateBillboardAudioUI(ids, isAudioEnabled, 'audio');
  video.muted = !isAudioEnabled;
  video.volume = 1.0;

  if (video.dataset.bbSrcLoaded !== 'true' && video.dataset.bbSrc) {
    video.src = video.dataset.bbSrc;
    video.preload = 'auto';
    video.dataset.bbSrcLoaded = 'true';
    video.load();
  }

  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      videoWrap.classList.add('playing');
      video.classList.add('is-front');
    }).catch(() => {});
  }
}

function setupBillboardVideoEvents(billboard, video, videoWrap, ids, getAudioEnabled) {
  if (!billboard || !video || !videoWrap || video.dataset.bbEventsBound === 'true') return;
  video.dataset.bbEventsBound = 'true';

  video.addEventListener('playing', () => {
    videoWrap.classList.add('playing');
    video.classList.add('is-front');
  });

  video.addEventListener('error', () => {
    videoWrap.classList.remove('playing');
  });

  video.addEventListener('ended', () => {
    video.currentTime = 0;
    video.play().catch(() => {});
  });

  billboard.addEventListener('mouseenter', () => {
    const btn = document.getElementById(ids.btn);
    if (btn && btn.getAttribute('data-mode') !== 'reload' && video.paused) {
      playBillboardVideo(video, videoWrap, ids, getAudioEnabled());
    }
  });
}

const HOME_BB_IDS = {
  btn: 'homeBillboardAudioBtn',
  mute: 'homeBBAudioMute',
  unmute: 'homeBBAudioUnmute',
  reload: 'homeBBReloadIcon'
};

function initHomeBillboard(options) {
  const billboard = document.getElementById('homeHeroBillboard');
  const videoA = document.getElementById('homeBillboardVideo');
  const videoB = document.getElementById('homeBillboardVideoNext');
  const videoWrap = document.getElementById('homeBillboardVideoWrap');

  if (!billboard || !videoA || !videoWrap) return;

  if (sessionHomeBannerIdx === null) {
    sessionHomeBannerIdx = pickBannerMovieIndex('sandflix_home_bb_idx_v1');
  }
  const movie = SANDFLIX_BANNER_MOVIES[sessionHomeBannerIdx];
  applyBillboardMovie(billboard, movie, true);

  const posterSrc = window.innerWidth <= 768 ? movie.poster : movie.landscape;
  videoA.setAttribute('poster', posterSrc);
  videoA.loop = true;
  videoA.playsInline = true;
  videoA.setAttribute('playsinline', '');
  videoA.setAttribute('webkit-playsinline', '');
  videoA.dataset.bbSrc = movie.video;

  if (videoB) {
    try { videoB.pause(); } catch (e) {}
    videoB.classList.remove('is-front');
  }

  setupBillboardVideoEvents(billboard, videoA, videoWrap, HOME_BB_IDS, () => isHomeBillboardAudioEnabled);

  window.replayHomeBillboard = function () {
    videoA.currentTime = 0;
    playBillboardVideo(videoA, videoWrap, HOME_BB_IDS, isHomeBillboardAudioEnabled);
  };

  if (options && options.deferVideoLoad) {
    videoA.preload = 'none';
    updateBillboardAudioUI(HOME_BB_IDS, isHomeBillboardAudioEnabled, 'audio');
    return;
  }

  playBillboardVideo(videoA, videoWrap, HOME_BB_IDS, isHomeBillboardAudioEnabled);
}

function toggleBillboardAudio(event) {
  if (event) event.stopPropagation();
  const btn = document.getElementById(HOME_BB_IDS.btn);
  if (btn && btn.getAttribute('data-mode') === 'reload') {
    if (typeof window.replayHomeBillboard === 'function') window.replayHomeBillboard();
    return;
  }

  const videoA = document.getElementById('homeBillboardVideo');
  const videoB = document.getElementById('homeBillboardVideoNext');
  const videoWrap = document.getElementById('homeBillboardVideoWrap');
  if (!videoA) return;

  isHomeBillboardAudioEnabled = !isHomeBillboardAudioEnabled;
  videoA.muted = !isHomeBillboardAudioEnabled;
  videoA.volume = 1.0;
  if (videoB) { videoB.muted = !isHomeBillboardAudioEnabled; videoB.volume = 1.0; }

  if (videoA.paused) {
    playBillboardVideo(videoA, videoWrap, HOME_BB_IDS, isHomeBillboardAudioEnabled);
  } else {
    if (videoWrap) videoWrap.classList.add('playing');
    updateBillboardAudioUI(HOME_BB_IDS, isHomeBillboardAudioEnabled, 'audio');
  }
}

function scrollNetflixRow(trackId, direction) {
  const track = document.getElementById(trackId);
  if (!track) return;
  const scrollDistance = (track.clientWidth * 0.75) * direction;
  track.scrollBy({ left: scrollDistance, behavior: 'smooth' });
}

function toggleMyList(btn) {
  if (!btn) return;
  const isAdded = btn.getAttribute('data-added') === 'true';
  if (isAdded) {
    btn.setAttribute('data-added', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
    showToast('Removed from My List');
  } else {
    btn.setAttribute('data-added', 'true');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#46d369" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    showToast('Saved to My List');
  }
}

function showToast(message) {
  let toast = document.getElementById('nToastNotification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'nToastNotification';
    toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%) translateY(20px);background:rgba(20,20,20,0.95);color:#fff;padding:12px 24px;border-radius:6px;font-size:14px;font-weight:700;z-index:999999;border:1px solid rgba(255,255,255,0.2);box-shadow:0 10px 30px rgba(0,0,0,0.8);backdrop-filter:blur(10px);opacity:0;transition:all 0.3s ease;pointer-events:none;';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 2200);
}

let currentModalMovieKey = 'part1';

function playCurrentModalMovie() {
  const targetKey = currentModalMovieKey || 'part1';
  closeMovieDetailsModal(true);
  openNetflixBlackPlayer(targetKey);
}
window.playCurrentModalMovie = playCurrentModalMovie;
window.getCurrentModalMovieKey = () => currentModalMovieKey || 'part1';

function openMovieDetailsModal(movieKey, fromHistory) {
  const modal = document.getElementById('netflixMoreInfoModal');
  if (!modal) return;

  currentModalMovieKey = movieKey || 'part1';

  const data = {
    'part1': {
      title: 'RAMAYANA: PART ONE',
      hero: 'assets/images/hero_banner_hd.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: '3h 12m',
      desc: "Witness Maryada Purushottam Lord Rama\'s supreme vow to uphold Dharma. From the golden halls of Ayodhya to the divine breaking of Lord Shiva\'s Pinaka bow, and the epic journey through the mystic Dandakaranya forest. Complete 3-hour saga available in full 1080P HEVC."
    },
    'ranabaali': {
      title: 'RANABAALI',
      hero: 'assets/images/ranabaali_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 59m',
      desc: "Set in 19th-century British India, a fierce leader rises from a drought-stricken land to fight colonial oppression and brutal injustice. Starring Vijay Deverakonda, Rashmika Mandanna, directed by Rahul Sankrityan. Streamed in 1080P HEVC via Peachify."
    },
    'never-surrender': {
      title: 'NEVER SURRENDER',
      hero: 'assets/images/never_surrender_landscape.jpg?v=20261119_v105_real_nflx',
      poster: 'assets/images/never_surrender_poster.jpg?v=20261119_v105_real_nflx',
      year: '2026',
      age: 'TV-MA 18+',
      dur: '2h 17m',
      desc: "Hari (Lukman Sardi), an aging former special forces veteran living in a remote village, must protect his estranged grandchildren when a ruthless Jakarta crime syndicate storms their home seeking crucial evidence. Forced into survival, Hari unleashes his dormant combat skills to turn the house into an impenetrable fortress. Directed by Sidharta Tata, produced by Kimo Stamboel. Starring Lukman Sardi, Callista Arum, Donny Alamsyah, Derby Romero. Streamed in 4K UHD via Netflix / Peachify.",
      cast: 'Lukman Sardi, Callista Arum, Sulthan Hamonangan, Derby Romero, Donny Alamsyah',
      director: 'Sidharta Tata (Produced by Kimo Stamboel & Edwin Nazir)',
      genres: 'Action, Crime, Thriller, Special Forces'
    },
    'neversurrender': {
      title: 'NEVER SURRENDER',
      hero: 'assets/images/never_surrender_landscape.jpg?v=20261119_v105_real_nflx',
      poster: 'assets/images/never_surrender_poster.jpg?v=20261119_v105_real_nflx',
      year: '2026',
      age: 'TV-MA 18+',
      dur: '2h 17m',
      desc: "Hari (Lukman Sardi), an aging former special forces veteran living in a remote village, must protect his estranged grandchildren when a ruthless Jakarta crime syndicate storms their home seeking crucial evidence. Forced into survival, Hari unleashes his dormant combat skills to turn the house into an impenetrable fortress. Directed by Sidharta Tata, produced by Kimo Stamboel. Starring Lukman Sardi, Callista Arum, Donny Alamsyah, Derby Romero. Streamed in 4K UHD via Netflix / Peachify.",
      cast: 'Lukman Sardi, Callista Arum, Sulthan Hamonangan, Derby Romero, Donny Alamsyah',
      director: 'Sidharta Tata (Produced by Kimo Stamboel & Edwin Nazir)',
      genres: 'Action, Crime, Thriller, Special Forces'
    },
    'akka': {
      title: 'NEVER SURRENDER',
      hero: 'assets/images/never_surrender_landscape.jpg?v=20261119_v105_real_nflx',
      poster: 'assets/images/never_surrender_poster.jpg?v=20261119_v105_real_nflx',
      year: '2026',
      age: 'TV-MA 18+',
      dur: '2h 17m',
      desc: "Hari (Lukman Sardi), an aging former special forces veteran living in a remote village, must protect his estranged grandchildren when a ruthless Jakarta crime syndicate storms their home seeking crucial evidence. Forced into survival, Hari unleashes his dormant combat skills to turn the house into an impenetrable fortress. Directed by Sidharta Tata, produced by Kimo Stamboel. Starring Lukman Sardi, Callista Arum, Donny Alamsyah, Derby Romero. Streamed in 4K UHD via Netflix / Peachify.",
      cast: 'Lukman Sardi, Callista Arum, Sulthan Hamonangan, Derby Romero, Donny Alamsyah',
      director: 'Sidharta Tata (Produced by Kimo Stamboel & Edwin Nazir)',
      genres: 'Action, Crime, Thriller, Special Forces'
    },
    'paradise': {
      title: 'THE PARADISE',
      hero: 'assets/images/the_paradise_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 45m',
      desc: "Set in 1980s Secunderabad, a marginalized group rises to fight against systemic oppression, discrimination, and brutal injustice for their identity and citizenship. Starring Nani, Mohan Babu, Kayadu Lohar, Sonali Kulkarni. Directed by Srikanth Odela. Streamed in 1080P HEVC via Peachify."
    },
    'alpha': {
      title: 'ALPHA',
      hero: 'assets/images/alpha_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 38m',
      desc: "Two elite female super-agents unite in the lethal espionage world of the YRF Spy Universe to execute a covert global counter-strike against a ruthless criminal cabal. Starring Alia Bhatt, Sharvari, Bobby Deol, Anil Kapoor. Directed by Shiv Rawail. Streamed in 1080P HEVC via Peachify."
    },
    'tereishkmein': {
      title: 'TERE ISHK MEIN',
      hero: 'assets/images/tere_ishk_mein_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 42m',
      desc: "From the world of Raanjhanaa, a fiery, unyielding saga of intense love, rebellion, and sacrifice in Varanasi. Shankar wages an all-consuming battle against destiny and societal divides for an eternal romance. Starring Dhanush, Kriti Sanon. Directed by Aanand L. Rai, music by A.R. Rahman. Streamed in 1080P HEVC via Peachify."
    },
    'pushpa2': {
      title: 'PUSHPA 2: THE RULE',
      hero: 'assets/images/pushpa2_landscape.jpg',
      year: '2024',
      age: 'U/A 16+',
      dur: '3h 21m',
      desc: "Pushpa Raj expands his red sandalwood smuggling empire across borders while fiercely defending his reign against SP Bhanwar Singh Shekhawat and rival syndicates in an explosive clash of power and dominance. Starring Allu Arjun, Rashmika Mandanna, Fahadh Faasil. Directed by Sukumar, music by Devi Sri Prasad. Streamed in 1080P HEVC via Peachify."
    },
    'dorothy': {
      title: 'DOROTHY',
      hero: 'assets/images/dorothy_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 28m',
      desc: "In a rural Tamil Nadu village shaped by traditional norms and toxic masculinity, the unexpected arrival of Dorothy (Keerthy Suresh) — a bold, independent woman — transforms the lives and worldview of two inseparable friends. Directed by Karthik Subbaraj with music by Maestro Ilaiyaraaja. World premiered at TIFF 2026. Streamed in 1080P HEVC via Peachify."
    },
    'dogs_christmas': {
      title: "A DOG'S PERFECT CHRISTMAS",
      hero: 'assets/images/dogs_christmas_landscape.jpg',
      year: '2026',
      age: 'U/A 7+',
      dur: '1h 48m',
      desc: "Based on W. Bruce Cameron's bestselling novel, the Goss family faces mounting chaos and hardship when an unexpected crisis strikes during the holidays. Their loyal basset hound Winstead and an energetic corgi puppy Ruby embark on an unforgettable mission to heal the family and bring them home for Christmas Eve. Starring Dennis Quaid, Milo Ventimiglia, Jennifer Tilly, Mary Steenburgen. Streamed in 1080P HEVC via Peachify."
    },
    'jurassic_rebirth': {
      title: 'JURASSIC WORLD REBIRTH',
      hero: 'assets/images/jurassic_rebirth_landscape.jpg',
      year: '2025',
      age: 'U/A 13+',
      dur: '2h 14m',
      desc: "Five years after Jurassic World Dominion, covert operations expert Zora Bennett (Scarlett Johansson) leads an elite expedition into isolated equatorial biomes to extract genetic material from the planet's three most colossal surviving prehistoric titans. When their mission crosses paths with a shipwrecked civilian family, they unearth a sinister conspiracy hidden from humanity for decades. Directed by Gareth Edwards, starring Scarlett Johansson, Mahershala Ali, Jonathan Bailey, Rupert Friend. Streamed in 4K / 1080P HEVC via Peachify."
    },
    'adipurush': {
      title: 'ADIPURUSH',
      hero: 'assets/images/adipurush_landscape.jpg',
      year: '2023',
      age: 'U/A 13+',
      dur: '2h 59m',
      desc: "7,000 years ago, Ayodhya's righteous Prince Raghava and Prince Sesh, accompanied by the mighty Vanara Sena led by Sugriva and Bajrang, march across the ocean to the golden island citadel of Lanka to rescue Janaki from the clutches of the ten-headed demon king Lankesh. Starring Prabhas, Kriti Sanon, Saif Ali Khan, Sunny Singh, Devdatta Nage. Directed by Om Raut, music by Ajay-Atul and Sachet-Parampara. Streamed in 1080P HEVC via Peachify."
    },
    'dont_trouble': {
      title: "DON'T TROUBLE THE TROUBLE",
      hero: 'assets/images/dont_trouble_landscape.jpg',
      year: '2026',
      age: 'U/A 7+',
      dur: '2h 36m',
      desc: "Suri (Fahadh Faasil), a down-on-his-luck street magician, accidentally casts an ancient spell that makes an enigmatic young girl vanish. But when she re-emerges as a powerful, wish-granting genie who wanders the nocturnal city streets and unleashes reality-bending magic whenever angered, Suri must navigate high-stakes chaos to protect her and set things right. Directed by Shashank Yeleti, produced by Arka Media Works. Streamed in 1080P HEVC via Peachify."
    },
    'maharaj': {
      title: 'MAHARAJ',
      hero: 'assets/images/maharaj_landscape.jpg',
      year: '2024',
      age: 'U/A 16+',
      dur: '2h 12m',
      desc: "Set in pre-independence 1862 Bombay and based on the historic Maharaj Libel Case, fearless reformer and journalist Karsandas Mulji (Junaid Khan) bravely challenges the exploitation of female devotees by the venerated, untouchable religious figure Jadunath Maharaj (Jaideep Ahlawat) in an epic courtroom reckoning. Directed by Siddharth P. Malhotra, starring Junaid Khan, Jaideep Ahlawat, Sharvari, Shalini Pandey. Streamed in 1080P HEVC via Peachify."
    },
    'with_love': {
      title: 'WITH LOVE',
      hero: 'assets/images/with_love_landscape.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 21m',
      desc: "Sathya reluctantly agrees to a blind date arranged by his sister and meets Monisha. To their astonishment, they discover they attended the same high school years ago. Reminiscing over teenage crushes and nostalgia, their past sparks an endearing modern connection. Starring Abishan Jeevinth, Anaswara Rajan, Harish Kumar. Directed by Madhan. Streamed in 1080P HEVC via Peachify."
    },
    'never_surrender': {
      title: 'NEVER SURRENDER',
      hero: 'assets/images/never_surrender_landscape.jpg?v=20261119_v105_real_nflx',
      poster: 'assets/images/never_surrender_poster.jpg?v=20261119_v105_real_nflx',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 20m',
      desc: "When a ruthless mercenary syndicate descends upon a remote mountain homestead, an estranged veteran with a haunted past and his grandchildren must unite their survival instincts to wage an uncompromising counter-offensive. Starring Lukman Sardi, Callista Arum, Sulthan Hamonangan, Derby Romero, Donny Alamsyah. Directed by Sidharta Tata. Streamed in 1080P HEVC via Peachify."
    },
    'made_in_korea': {
      title: 'MADE IN KOREA',
      hero: 'assets/images/made_in_korea_landscape.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: '1h 53m',
      desc: "An ambitious and spirited young woman from a small town in Tamil Nadu embarks on a life-changing journey to Seoul, South Korea — a land she has passionately dreamed of for years. Navigating language barriers, cultural shocks, and emotional highs, she discovers resilience, unexpected friendship, and belonging in an unfamiliar world. Starring Priyanka Arul Mohan, Rishikanth, Park Hye-jin, Baek Si-hun. Directed by Ra. Karthik. Streamed in 1080P HEVC via Autoembed IMDb tt38674977."
    },
    'peddi': {
      title: 'PEDDI',
      hero: 'assets/images/peddi_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '3h 09m',
      desc: "In an isolated, unmapped rural hinterland that does not officially exist on government records, a fierce laborer's unmatched athletic prowess and wrestling talent become his ultimate weapon. Rising against oppressive exploitation, he wages an uncompromising battle for his community's dignity, identity, and right to be recognized. Starring Mega Power Star Ram Charan as Peddi Pehelwan, Janhvi Kapoor as Achiyyamma, Shiva Rajkumar, Jagapati Babu, Divyendu Sharma, Boman Irani, Ravi Kishan. Directed by Buchi Babu Sana. Music by A. R. Rahman. Streamed in 1080P HEVC via Peachify."
    },
    'cocktail2': {
      title: 'COCKTAIL 2',
      hero: 'assets/images/cocktail2_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 30m',
      desc: "A bold, modern romantic dramedy exploring turbulent friendships, love triangles, and emotional vulnerabilities amidst high-stakes metropolitan life. Starring Shahid Kapoor, Kriti Sanon, Rashmika Mandanna. Directed by Homi Adajania, written by Imtiaz Ali. Streamed in 1080P HEVC via Peachify."
    },
    'avarachan': {
      title: 'AVARAACHAN & SONS',
      hero: 'assets/images/avarachan_landscape.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 30m',
      desc: "A humorous and heartwarming family drama chronicling the quirks, squabbles, and unyielding bonds within a traditional family business in Kerala. Starring Biju Menon, Sreenath Bhasi, Vinay Forrt, Grace Antony. Directed by Thamby. Streamed in 1080P HEVC via Peachify."
    },
    'reporting_live': {
      title: 'REPORTING LIVE',
      hero: 'assets/images/reporting_live_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 56m',
      desc: "A gritty investigative crime thriller following an ambitious young reporter and her cynical cameraman whose routine coverage spirals into perilous territory when they uncover an illicit sand-mining cartel governed by dangerous political figures. Starring Parineeti Chopra, Deven Bhojani, Adil Hussain, Shekhar Suman, Amol Palekar, Nassar. Directed by Dhruv Tripathi. Streamed in 1080P HEVC via Peachify."
    },
    'heartland': {
      title: 'HEARTLAND',
      hero: 'assets/images/heartland_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 54m',
      desc: "Former country music icon Misty Jones travels back into the intense Nashville music scene determined to unravel the elusive truth behind the sudden and mysterious disappearance of her rising-star niece. Starring Jessica Chastain, Carter Faith, Ross Lynch, John Hawkes, Garrett Hedlund, Norbert Leo Butz. Directed by Shana Feste. Streamed in 1080P HEVC via Peachify."
    },
    'one_year_to_live': {
      title: 'ONE YEAR TO LIVE, BUY A MAN',
      hero: 'assets/images/one_year_to_live_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 49m',
      desc: "Given only a single year left to live, an intensely frugal 40-year-old woman decides to spend her hard-earned life savings on hiring a popular nightclub host Sena, sparking a profound emotional transformation that challenges both of their worlds. Starring Ko Shibasaki, Eiji Akaso, Michitaka Tsutsui, Naomi Nishida, Yui Narumi. Directed by Hiroki Kazama. Streamed in 1080P HEVC via Peachify."
    },
    'allen': {
      title: 'ALLEN',
      hero: 'assets/images/allen_landscape.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: '1h 47m',
      desc: "Twenty years following a bizarre childhood encounter with an extra-terrestrial, Petey's routine life is upended when his eccentric alien friend abruptly resurfaces with a wildly unexpected mission. Starring T.J. Power, Charlotte Nicdao, Josh Helman, Emily Barclay, Benedict Hardie, Elijah Tamati. Directed by Daley Pearson and Jeffrey Walker. Streamed in 1080P HEVC via Peachify."
    },
    'jolly_llb_3': {
      title: 'JOLLY LLB 3',
      hero: 'assets/images/jolly_llb_3_landscape.jpg',
      year: '2025',
      age: 'U/A 13+',
      dur: '2h 36m',
      desc: "The third part of the Jolly LLB trilogy brings back Jagdish Tyagi and Jagdishwar Mishra for the biggest courtroom showdown as penurious widow Janki Devi Solanki seeks justice against an arrogant industrialist in a sharp satire on the judiciary and social disparity. Starring Akshay Kumar, Arshad Warsi, Saurabh Shukla, Gajraj Rao, Amrita Rao, Huma Qureshi. Directed by Subhash Kapoor. Streamed in 1080P HEVC via Peachify."
    },
    'saiyaara': {
      title: 'SAIYAARA',
      hero: 'assets/images/saiyaara_landscape.jpg',
      year: '2025',
      age: 'U/A 13+',
      dur: '2h 30m',
      desc: "Two artistic souls find soulful harmony through musical expression despite their starkly contrasting social backgrounds. As emotional bonds deepen, unexpected circumstances and social expectations test their connection. Starring Ahaan Panday, Aneet Padda, Alam Khan, Rajesh Kumar, Geeta Agrawal Sharma. Directed by Mohit Suri. Streamed in 1080P HEVC via Peachify."
    },
    'the_last_house': {
      title: 'THE LAST HOUSE',
      hero: 'assets/images/the_last_house_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 50m',
      desc: "A family suddenly sealed inside their high-tech home must work together to survive against dwindling food, psychological tension, and the ominous menace keeping them trapped. Starring Greta Lee, Wagner Moura, Riley Chung, Noah Alexander Sosnowski, Emma Ho. Directed by Louis Leterrier. Streamed in 1080P HEVC via Peachify."
    },
    'brawlers': {
      title: 'BRAWLERS (BAGARRE)',
      hero: 'assets/images/brawlers_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 38m',
      desc: "Naïm is gentle and warm in ordinary life, but possesses beast-like martial fury in combat. Desperate to finance medical care for his aging dog, he joins 'Hello Brawl', a clandestine underground service resolving high-stakes disputes with fists. Starring Nassim Lyes, Anaïde Rozam, Ramzy Bedia, Hedi Bouchenafa, Arriles Amrani. Directed by Julien Royal. Streamed in 1080P HEVC via Peachify."
    },
    'dhadak2': {
      title: 'DHADAK 2',
      hero: 'assets/images/dhadak2_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 26m',
      desc: "When Neelesh, an idealistic law student from an oppressed social background, enters an elite academic institution, he is confronted with institutional prejudice and systemic hierarchies. His profound relationship with Vidhi challenges caste divisions in a powerful fight for love and equality. Starring Siddhant Chaturvedi, Triptii Dimri, Saad Bilgrami, Saurabh Sachdeva, Vipin Sharma, Zakir Hussain. Directed by Shazia Iqbal, produced by Dharma Productions. Streamed in 1080P HEVC via CodeSpecters."
    },
    'demon_slayer': {
      title: 'DEMON SLAYER: KIMETSU NO YAIBA – INFINITY CASTLE',
      hero: 'assets/images/demon_slayer_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 15m',
      desc: "The Demon Slayer Corps plunges into the terrifying, dimension-warping Infinity Castle to confront Muzan Kibutsuji and the deadly Upper Rank demons in the climactic war of survival. Spectacular animation by ufotable, directed by Haruo Sotozaki, music by Yuki Kajiura and Go Shiina. Streamed in 4K UHD via Peachify."
    },
    'hi_papa': {
      title: 'HI PAPA (HI NANNA)',
      hero: 'assets/images/hi_papa_landscape.jpg',
      year: '2023',
      age: 'U/A 13+',
      dur: '2h 35m',
      desc: "A doting single father raising his precocious daughter begins narrating stories of her absent mother, unaware that serendipitous encounters with a compassionate woman are about to unravel buried memories and destiny. Starring Nani, Mrunal Thakur, Baby Kiara Khanna, Jayaram, Priyadarshi Pulikonda. Directed by Shouryuv, music by Hesham Abdul Wahab. Streamed in 4K UHD via Peachify."
    },
    'dragon': {
      title: 'DRAGON',
      hero: 'assets/images/dragon_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 32m',
      desc: "A carefree, backbencher college student dubbed 'Dragon' seeks shortcuts to success and wealth, sparking hilarious chaos, unexpected romance, and heartfelt coming-of-age life lessons. Starring Pradeep Ranganathan, Anupama Parameswaran, Kayadu Lohar, Mysskin, Gautham Vasudev Menon. Directed by Ashwath Marimuthu, produced by AGS Entertainment. Streamed in 1080P HEVC via Peachify."
    },
    'youth': {
      title: 'YOUTH',
      hero: 'assets/images/youth_landscape.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 10m',
      desc: "A fun-filled coming-of-age romantic comedy following 16-year-old carefree schoolboy Praveen and his tight-knit gang as they navigate school life, friendship, teenage romance, and heartfelt life lessons. Written, directed by, and starring Ken Karunas, alongside Anishma Anilkumar, Suraj Venjaramoodu, Devadarshini, Meenakshi Dinesh, Priyanshi Yadav. Music by G. V. Prakash Kumar. Streamed in 1080P HEVC via Peachify."
    },
    'chhaava': {
      title: 'CHHAAVA',
      hero: 'assets/images/chhaava_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 41m',
      desc: "An epic historical action saga chronicling the valiant life and fearless battles of Chhatrapati Sambhaji Maharaj, the lion of the Maratha Empire, as he fiercely defends Swarajya against Mughal Emperor Aurangzeb. Starring Vicky Kaushal, Rashmika Mandanna, Akshaye Khanna, Ashutosh Rana, Divya Dutta, Vineet Kumar Singh. Directed by Laxman Utekar, produced by Dinesh Vijan, music by A. R. Rahman. Streamed in 4K UHD via Peachify."
    },
    'maa': {
      title: 'MAA',
      hero: 'assets/images/maa_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 13m',
      desc: "In a cursed remote village shadowed by ancient demonic forces, a determined mother unleashes the fierce divine wrath of Goddess Kali to rescue her abducted daughter from a child-devouring entity. Starring Kajol, Ronit Roy, Indraneil Sengupta, Kherin Sharma, Jitin Gulati. Directed by Vishal Furia, produced by Ajay Devgn and Jyoti Deshpande. Streamed in 1080P HEVC via Peachify."
    },
    'retro': {
      title: 'RETRO (SURIYA 44)',
      hero: 'assets/images/retro_landscape.jpg',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 38m',
      desc: "A stylized retro action-gangster romance following a ruthless yet charismatic lone wolf driven by love, laughter, and relentless war. Starring Suriya, Pooja Hegde, Jayaram, Karunakaran, Joju George. Directed by Karthik Subbaraj, music composed by Santhosh Narayanan, produced by 2D Entertainment. Streamed in 4K UHD via Peachify."
    },
    'the_odyssey': {
      title: 'THE ODYSSEY',
      hero: 'assets/images/the_odyssey_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 16+',
      dur: '3h 10m',
      desc: "Christopher Nolan's monumental cinematic vision of Homer's ancient Greek mythological epic. Odysseus, King of Ithaca, embarks on a treacherous, decade-long voyage home across perilous seas following the fall of Troy, confronting mythical beasts, seductive enchantresses, and the wrath of Poseidon. Produced by Universal Pictures and Syncopy. Streamed in 4K UHD via Peachify."
    },
    'goat': {
      title: 'GOAT (2026)',
      hero: 'assets/images/goat_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 7+',
      dur: '1h 45m',
      desc: "A groundbreaking animated sports adventure comedy produced by Sony Pictures Animation and Stephen Curry's Unanimous Media. A small, underdog kid with oversized hoop dreams overcomes massive odds to rise through the ranks of streetball and prove greatness comes from heart and grit. Directed by Tyree Dillihay. Streamed in 4K UHD via Peachify."
    },
    'scary_movie_6': {
      title: 'SCARY MOVIE 6',
      hero: 'assets/images/scary_movie_6_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'A 18+',
      dur: '1h 36m',
      desc: "The legendary Wayans Brothers (Marlon, Shawn, and Keenen Ivory Wayans) reunite alongside franchise icons Anna Faris (Cindy Campbell) and Regina Hall (Brenda Meeks) to resurrect the premier horror parody franchise. Skewering modern horror sensations (M3GAN, Smile, Longlegs, Talk to Me, Hereditary), Scary Movie 6 unleashes side-splitting, unfiltered slapstick mayhem. Produced by Miramax. Streamed in 1080P HEVC via Peachify."
    },
    'coolie': {
      title: 'COOLIE',
      hero: 'assets/images/coolie_landscape.jpg?v=20261120_v110_clean_art',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 50m',
      desc: "Superstar Rajinikanth stars as Deva, a legendary harbor kingpin and gold smuggler in an adrenaline-charged action crime thriller set against Chennai's port underworld. Directed by Lokesh Kanagaraj, featuring an ensemble cast including Nagarjuna, Soubin Shahir, Shruti Haasan, Sathyaraj, and Upendra, with explosive musical score by Anirudh Ravichander. Produced by Sun Pictures. Streamed in 4K UHD via Peachify."
    },
    'dhurandhar': {
      title: 'DHURANDHAR',
      hero: 'assets/images/dhurandhar_landscape.jpg?v=20261120_v110_clean_art',
      year: '2025',
      age: 'U/A 16+',
      dur: '2h 45m',
      desc: "National Award-winning director Aditya Dhar (Uri: The Surgical Strike) helms a high-octane geopolitical spy action saga based on real covert espionage missions conducted by Indian intelligence. Starring Ranveer Singh as a daring undercover operative, alongside Sanjay Dutt, R. Madhavan, Akshaye Khanna, and Arjun Rampal. Produced by Jio Studios and B62 Studios. Streamed in 4K UHD via Peachify."
    },
    'jailer_2': {
      title: 'JAILER 2 (HUKUM)',
      hero: 'assets/images/jailer_2_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 55m',
      desc: "Tiger Muthuvel Pandian (Superstar Rajinikanth) returns in Nelson Dilipkumar's high-octane sequel to the global blockbuster Jailer. Forced out of retirement when an international syndicate targets his family and alliances, the lethal retired jailer unleashes his trademark calm ruthlessness to dismantle criminal syndicates across borders. Music by Anirudh Ravichander, produced by Sun Pictures. Streamed in 4K UHD via Peachify."
    },
    'disclosure_day': {
      title: 'DISCLOSURE DAY',
      hero: 'assets/images/disclosure_day_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 35m',
      desc: "A gripping science-fiction thriller directed by Steven Spielberg and written by David Koepp. When undeniable proof of extraterrestrial existence surfaces, a resilient television meteorologist and an intrepid cybersecurity analyst brave a deadly government pursuit to disclose the epochal truth to seven billion people. Starring Emily Blunt, Josh O'Connor, Colin Firth, Eve Hewson, Colman Domingo. Universal Pictures & Amblin. Streamed in 4K UHD via Peachify."
    },
    'wuthering_heights': {
      title: 'WUTHERING HEIGHTS',
      hero: 'assets/images/wuthering_heights_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 25m',
      desc: "Academy Award winner Emerald Fennell directs a visceral, intoxicating reimagining of Emily Brontë's immortal gothic romance on the wind-swept Yorkshire moors. Catherine Earnshaw and Heathcliff's obsessive, all-consuming passion defies social hierarchy, vengeance, and mortality itself. Starring Margot Robbie and Jacob Elordi. Produced by LuckyChap Entertainment and Warner Bros. Pictures. Streamed in 4K UHD via Peachify."
    },
    'hoppers': {
      title: 'HOPPERS (2026)',
      hero: 'assets/images/hoppers_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 7+',
      dur: '1h 42m',
      desc: "A witty, heartwarming sci-fi comedy adventure from Disney and Pixar Animation Studios. An animal-loving college student Mabel utilizes revolutionary neuro-link science to hop her consciousness into an ultra-realistic robotic beaver. Infiltrating the wilderness, she befriends charismatic woodland creatures to protect their forest realm from ruthless urban expansion. Directed by Daniel Chong. Voices by Piper Curda, Bobby Moynihan, Jon Hamm. Streamed in 4K UHD via Peachify."
    },
    'michael': {
      title: 'MICHAEL (THE KING OF POP)',
      hero: 'assets/images/michael_landscape.jpg?v=20261120_v110_clean_art',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 50m',
      desc: "The monumental biographical musical drama directed by Antoine Fuqua and produced by Graham King (Bohemian Rhapsody). Chronicling the triumphant yet turbulent life and enduring legacy of global music icon Michael Jackson, from child prodigy in the Jackson 5 to the undisputed King of Pop. Starring nephew Jaafar Jackson in an electric tour-de-force performance alongside Colman Domingo, Nia Long, Miles Teller. Lionsgate & Universal Pictures. Streamed in 4K UHD via Peachify."
    },
    'mario_galaxy': {
      title: 'THE SUPER MARIO GALAXY MOVIE',
      hero: 'assets/images/mario_galaxy_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'U/A 7+',
      dur: '1h 40m',
      desc: "Nintendo and Illumination reunite for the spectacular galactic sequel to the billion-dollar blockbuster. Mario, Luigi, Princess Peach, and Toad launch into deep cosmos to protect Rosalina's Comet Observatory and rescue celestial Lumas from Bowser's cosmic conquest. Directed by Aaron Horvath and Michael Jelenic. Starring Chris Pratt, Charlie Day, Anya Taylor-Joy, Jack Black, Keegan-Michael Key. Streamed in 4K UHD via Peachify."
    },
    'minions_monsters': {
      title: 'MINIONS & MONSTERS',
      hero: 'assets/images/minions_monsters_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'U/A 7+',
      dur: '1h 35m',
      desc: "In 1920s Hollywood's golden age, Kevin, Stuart, and Bob set out to produce their own classic creature feature. Armed with hilarious makeshift special effects and slapstick chaos, the mischievous yellow henchmen accidentally awaken genuine mythical monsters across the movie backlot. Directed by Pierre Coffin. Produced by Chris Meledandri and Illumination. Streamed in 4K UHD via Peachify."
    },
    'mortal_kombat_2': {
      title: 'MORTAL KOMBAT II',
      hero: 'assets/images/mortal_kombat_2_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'A 18+',
      dur: '2h 05m',
      desc: "The ultimate martial arts tournament erupts as Earthrealm's champions stand on the precipice of obliteration against the menacing warlord Shao Kahn and Outworld forces. Cole Young, Sonya Blade, and Jax recruit arrogant action icon Johnny Cage to unleash his martial prowess alongside legendary rival warriors Scorpion and Sub-Zero. Directed by Simon McQuoid. Starring Karl Urban, Hiroyuki Sanada, Joe Taslim, Jessica McNamee, Lewis Tan. New Line Cinema & Warner Bros. Streamed in 4K UHD via Peachify."
    },
            'hanuman_ansh': {
      title: 'HANUMAN ANSH',
      hero: 'assets/images/hanuman_ansh_landscape.jpg?v=20261122_v113_recent_add',
      poster: 'assets/images/hanuman_ansh_poster.jpg?v=20261122_v113_recent_add',
      year: '2026',
      age: 'U/A 7+',
      dur: '2h 10m',
      desc: 'A grieving boy seeks God to meet his departed mother, and in finding the divine, learns to serve humanity through the eternal devotion and inspiration of Lord Hanuman. Starring Shobhinaw Satyaa, Vihaan Shedge, Chandan Anand, Purnima Tiwari, Anil Rastogi. Directed by Vishal Chaturvedi. Streamed in 4K UHD via Peachify.'
    },
    'kon_city': {
      title: 'KON CITY',
      hero: 'assets/images/kon_city_landscape.jpg?v=20261122_v113_recent_add',
      poster: 'assets/images/kon_city_poster.jpg?v=20261122_v113_recent_add',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 20m',
      desc: 'Saravana, Mithra, Jacky, and Janaki are skilled con artists hiding out as an ordinary family in Multan. Facing unexpected threats and gripping twists, they plan the ultimate heist. Starring Arjun Das, Anna Ben, Yogi Babu, Vadivukarasi, Thambi Ramaiah. Directed by Harish Durairaj. Streamed in 4K UHD via Peachify.'
    },
    'baththa': {
      title: 'BATHTHA',
      hero: 'assets/images/baththa_landscape.jpg?v=20261122_v112_new_trending',
      poster: 'assets/images/baththa_poster.jpg?v=20261122_v112_new_trending',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 15m',
      desc: 'In 1986 Madras, a timid eight-year-old boy accidentally traps a feared gangster inside a deserted school toilet. As tension mounts and the hunt for the missing gangster intensifies, an unlikely bond and a chain of chaotic events reshape their lives. Starring Vijay Sethupathi, Sai Prithviraj, Lijomol Jose, and Sahasra Sree. Directed by Balaji Tharaneetharan. Streamed in 4K UHD via Peachify.'
    },
    'haiku': {
      title: 'HAIKU',
      hero: 'assets/images/haiku_landscape.jpg?v=20261122_v112_new_trending',
      poster: 'assets/images/haiku_poster.jpg?v=20261122_v112_new_trending',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 10m',
      desc: 'A charismatic young man uses the delicate art of poetry to navigate the complex maze of modern romance and protect his fragile relationship against societal pressures. Starring Aegan, Sridevi Apalla, Femina George, and Adhirchi Arun. Directed by Yuvaraj Chinnasamy. Streamed in 4K UHD via Peachify.'
    },
    'gdn': {
      title: 'G.D.N',
      hero: 'assets/images/gdn_landscape.jpg?v=20261122_v112_new_trending',
      poster: 'assets/images/gdn_poster.jpg?v=20261122_v112_new_trending',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 20m',
      desc: 'The inspiring biopic of G.D. Naidu, the Edison of India, who overcame insurmountable challenges and defied a repressive colonial regime to create transformative inventions and industrial breakthroughs. Starring R. Madhavan, Priyamani, Sathyaraj, and Jayaram. Directed by Krishnakumar Ramakumar. Streamed in 4K UHD via Peachify.'
    },
    'movie_418': {
      title: '418',
      hero: 'assets/images/movie_418_landscape.jpg?v=20261122_v112_new_trending',
      poster: 'assets/images/movie_418_poster.jpg?v=20261122_v112_new_trending',
      year: '2026',
      age: 'A 18+',
      dur: '2h 05m',
      desc: 'Set in a medical college situated in a dread-stricken village, the gripping narrative confronts the rational science behind superstitions and the terrifying, superstitious truths lurking behind scientific reality. Starring Chaithra J Achar, Charan Lakkaraju, Preethi Pagadala, and Ramesh Indira. Directed by Kiran Nadagouda. Streamed in 4K UHD via Peachify.'
    },
    'steps': {
      title: 'STEPS',
      hero: 'assets/images/steps_landscape.jpg?v=20261122_v112_new_trending',
      poster: 'assets/images/steps_poster.jpg?v=20261122_v112_new_trending',
      year: '2026',
      age: 'U/A 7+',
      dur: '1h 45m',
      desc: 'After being blamed for disrupting the Royal Ball with a stolen magic wand, a misunderstood stepsister accidentally turns her world upside down and embarks on an unforgettable fantasy adventure to restore harmony. Starring the vocal talents of Ali Wong, Amanda Seyfried, Stephanie Hsu, and Nikki Glaser. Directed by Alyce Tzue. Streamed in 4K UHD via Peachify.'
    },
    'kartavya': {
      title: 'KARTAVYA',
      hero: 'assets/images/kartavya_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 49m',
      desc: "Local police officer Inspector Pawan Malik (Saif Ali Khan) is assigned to guard a fearless investigative journalist exposing a high-profile corruption racket tied to an influential spiritual cult. When the journalist is assassinated on his watch, Pawan must risk everything against political pressure and family threats to fulfill his sworn duty. Produced by Gauri Khan (Red Chillies Entertainment), directed by Pulkit. Starring Saif Ali Khan, Rasika Dugal, Sanjay Mishra. Streamed in 4K UHD via Peachify.",
      cast: 'Saif Ali Khan, Rasika Dugal, Sanjay Mishra, Zakir Hussain',
      director: 'Pulkit (Red Chillies Entertainment)',
      music: 'Shankar-Ehsaan-Loy',
      genres: 'Crime, Police Procedural, Drama, Thriller'
    },
    'gandhari': {
      title: 'GANDHARI',
      hero: 'assets/images/gandhari_landscape.jpg',
      year: '2026',
      age: 'A 18+',
      dur: '2h 10m',
      desc: "When her young daughter is abducted from a crowded railway platform, mother Bani (Taapsee Pannu) is left temporarily blinded in the assault. Channeling the fierce mythical spirit of Gandhari, she transforms into an unstoppable lethal force of maternal vengeance to crush an interstate child trafficking syndicate and reclaim her child. Written & produced by Kanika Dhillon, directed by Devashish Makhija. Starring Taapsee Pannu, Ishwak Singh, Swastika Mukherjee. Streamed in 4K UHD via Peachify.",
      cast: 'Taapsee Pannu, Ishwak Singh, Swastika Mukherjee, Chhaya Kadam',
      director: 'Devashish Makhija (Written by Kanika Dhillon)',
      music: 'Amit Trivedi',
      genres: 'Action, Maternal Revenge Thriller'
    },
    'toaster': {
      title: 'TOASTER',
      hero: 'assets/images/toaster_landscape.jpg',
      year: '2026',
      age: 'U/A 16+',
      dur: '1h 55m',
      desc: "A hilarious and dark comic thriller following Ramakant (Rajkummar Rao), a hilariously stingy man who goes to absurdly extreme lengths to retrieve a luxury toaster he gifted after a wedding is suddenly called off. His relentless obsession inadvertently lands him straight into a chaotic web of murder, extortion, and absurd criminal mayhem. Produced by Patralekhaa & Rajkummar Rao, directed by Vivek Das Chaudhary. Starring Rajkummar Rao, Sanya Malhotra, Abhishek Banerjee, Farah Khan. Streamed in 4K UHD via Peachify.",
      cast: 'Rajkummar Rao, Sanya Malhotra, Abhishek Banerjee, Farah Khan',
      director: 'Vivek Das Chaudhary (Produced by Patralekhaa)',
      music: 'Sachin-Jigar',
      genres: 'Dark Comedy, Crime, Mystery'
    },
    'man_with_the_bag': {
      title: 'THE MAN WITH THE BAG',
      hero: 'assets/images/man_with_the_bag_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U/A 13+',
      dur: '1h 58m',
      desc: "When Santa's magic bag is stolen, he turns to his naughty list to find Vance, a former thief, to help him get it back. Alongside his daughter, Santa, and a group of misfits, Vance will have to pull off the greatest heist of his life to save Christmas. Directed by Adam Shankman. Starring Arnold Schwarzenegger, Alan Ritchson, Awkwafina. Streamed in 4K UHD via Peachify.",
      cast: 'Arnold Schwarzenegger, Alan Ritchson, Awkwafina, Ken Jeong',
      director: 'Adam Shankman',
      genres: 'Action, Holiday Comedy, Heist'
    },
    'violent_night_2': {
      title: 'VIOLENT NIGHT 2',
      hero: 'assets/images/violent_night_2_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'A 18+',
      dur: '2h 02m',
      desc: 'Santa Claus returns for another brutal, high-octane holiday showdown when a ruthless new syndicate threatens Christmas Eve. Directed by Tommy Wirkola. Starring David Harbour, Kristen Bell, Jared Harris. Streamed in 4K UHD via Peachify.',
      cast: 'David Harbour, Kristen Bell, Jared Harris, Daniela Melchior',
      director: 'Tommy Wirkola',
      genres: 'Action, Dark Comedy, Thriller'
    },
    'jumanji_open_world': {
      title: 'JUMANJI: OPEN WORLD',
      hero: 'assets/images/jumanji_open_world_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 06m',
      desc: 'The Jumanji crew is pulled into a sprawling open-world realm where the rules of the game have evolved beyond anything they have ever survived. Streamed in 4K UHD via Peachify.',
      cast: 'Dwayne Johnson, Jack Black, Kevin Hart, Karen Gillan',
      director: 'Jake Kasdan',
      genres: 'Action, Adventure, Comedy'
    },
    'avengers_doomsday': {
      title: 'AVENGERS: DOOMSDAY',
      hero: 'assets/images/avengers_doomsday_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 45m',
      desc: 'Earth’s Mightiest Heroes, the Fantastic Four, and allies across the multiverse unite to confront Victor Von Doom in an unprecedented cinematic event. Directed by Anthony and Joe Russo. Starring Robert Downey Jr., Pedro Pascal, Chris Hemsworth. Streamed in 4K UHD via Peachify.',
      cast: 'Robert Downey Jr., Pedro Pascal, Vanessa Kirby, Chris Hemsworth, Anthony Mackie',
      director: 'Anthony & Joe Russo',
      genres: 'Action, Sci-Fi, Superhero Epic'
    },
    'dune_part_three': {
      title: 'DUNE: PART THREE',
      hero: 'assets/images/dune_part_three_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U/A 13+',
      dur: '2h 46m',
      desc: 'Denis Villeneuve concludes the monumental Arrakis saga as Emperor Paul Atreides faces political conspiracy, religious fervor, and the devastating consequences of his prescient vision. Starring Timothée Chalamet, Zendaya, Florence Pugh, Robert Pattinson. Streamed in 4K UHD via Peachify.',
      cast: 'Timothée Chalamet, Zendaya, Florence Pugh, Jason Momoa, Robert Pattinson',
      director: 'Denis Villeneuve',
      genres: 'Sci-Fi, Epic, Drama'
    },
    'angry_birds_3': {
      title: 'THE ANGRY BIRDS MOVIE 3',
      hero: 'assets/images/angry_birds_3_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U',
      dur: '1h 38m',
      desc: 'Red, Chuck, Bomb, and a new generation of feathered heroes embark on their wildest island-hopping adventure yet. Directed by John Rice. Featuring Jason Sudeikis, Josh Gad, Rachel Bloom, Emma Myers. Streamed in 4K UHD via Peachify.',
      cast: 'Jason Sudeikis, Josh Gad, Rachel Bloom, Danny McBride, Emma Myers',
      director: 'John Rice',
      genres: 'Animation, Family, Comedy'
    },
    'artificial': {
      title: 'ARTIFICIAL',
      hero: 'assets/images/artificial_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U/A 16+',
      dur: '2h 04m',
      desc: 'A razor-sharp tech drama directed by Luca Guadagnino exploring ambition, betrayal, and the race to control artificial intelligence. Starring Andrew Garfield, Yura Borisov, Monica Barbaro. Streamed in 4K UHD via Peachify.',
      cast: 'Andrew Garfield, Yura Borisov, Monica Barbaro, Mark Rylance',
      director: 'Luca Guadagnino',
      genres: 'Drama, Tech Thriller'
    },
    'mr_irrelevant': {
      title: 'MR. IRRELEVANT',
      hero: 'assets/images/mr_irrelevant_landscape.jpg?v=20261128_v184',
      year: '2026',
      age: 'U/A 13+',
      dur: '1h 56m',
      desc: 'The inspiring true underdog story of the final pick in the NFL Draft who defied every expectation. Directed by Jonathan Levine. Starring David Corenswet, Isabel May, Michael Shannon. Streamed in 4K UHD via Peachify.',
      cast: 'David Corenswet, Isabel May, Michael Shannon, David Krumholtz',
      director: 'Jonathan Levine',
      genres: 'Sports, Biography, Drama'
    },
    'shiva': {
      title: 'SHIVA DHANUSH: THE SACRED PINAKA',
      hero: 'assets/images/feature_banner_hd.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: 'Chapter 2',
      desc: "In the grand court of King Janaka at Mithila, mighty warriors fail to lift the celestial bow of Lord Shiva. Prince Rama effortlessly strings Pinaka, breaking it into two halves to fulfill the sacred prophecy."
    },
    'exile': {
      title: 'THE FOREST EXILE & PANCHAVATI',
      hero: 'assets/images/movie_cover_hd.jpg',
      year: '2026',
      age: 'U/A 13+',
      dur: 'Chapter 3',
      desc: "Lord Rama, Mata Sita, and Lakshmana begin their sacred 14-year exile in the mystical forests of Dandakaranya, establishing peace among hermits and confronting primeval demonic forces."
    }
,
    'spiderman_brand_new_day': {
      title: 'SPIDER-MAN: BRAND NEW DAY',
      hero: 'assets/images/spiderman_brand_new_day_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'PG-13',
      dur: 'Summer 2026',
      desc: 'Peter Parker begins a brand-new chapter navigating life after the worldwide memory wipe erased his civilian identity. As street-level crime escalates across New York City and formidable new adversaries emerge from the shadows, Spider-Man must forge unexpected alliances and discover what it truly costs to be a standalone hero.'
    },
    'clayface': {
      title: 'CLAYFACE',
      hero: 'assets/images/clayface_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'R',
      dur: 'Fall 2026',
      desc: 'A body-horror psychological noir exploring the tragic descent of Basil Karlo, a once-revered B-movie actor whose desperate quest for vanity and youth leads him to an experimental chemical treatment. Mutating into a monstrous, shape-shifting entity consumed by identity dysphoria, he wages a horrifying war against Gotham City\'s elite.'
    },
    'resident_evil_2026': {
      title: 'RESIDENT EVIL',
      hero: 'assets/images/resident_evil_2026_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'R',
      dur: 'Fall 2026',
      desc: 'A terrifying cinematic reboot returning to the claustrophobic survival-horror roots of Capcom\'s iconic franchise. Trapped deep inside the infected bio-weapons research complex of the Arklay Mountains, a specialized tactical team faces grotesque viral mutations and Umbrella Corporation\'s catastrophic bio-hazard cover-up.'
    },
    'street_fighter': {
      title: 'STREET FIGHTER',
      hero: 'assets/images/street_fighter_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'PG-13',
      dur: 'March 2026',
      desc: 'Legendary martial artists from across the globe converge to battle in the shadowy World Warrior Tournament orchestrated by M. Bison\'s Shadaloo syndicate. Ryu and Ken Masters must master the ancient power of Ansatsuken and overcome dark Hadou energy to prevent worldwide devastation.'
    },
    'toy_story_5': {
      title: 'TOY STORY 5',
      hero: 'assets/images/toy_story_5_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'G',
      dur: 'June 2026',
      desc: 'Woody, Buzz Lightyear, and the beloved toy crew face their ultimate 21st-century existential challenge: competing for children\'s devotion against modern digital screens, tablets, and interactive electronics. Together, they embark on a hilarious, heartwarming quest to prove the enduring magic of imagination and playtime.'
    },
    'supergirl_woman_of_tomorrow': {
      title: 'SUPERGIRL: WOMAN OF TOMORROW',
      hero: 'assets/images/supergirl_woman_of_tomorrow_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'PG-13',
      dur: 'June 2026',
      desc: 'Unlike her cousin Superman who was raised on Earth by loving parents, Kara Zor-El grew up on a chipped-off rock of Krypton, witnessing everyone around her die tragically. Hardened and accompanied by Krypto the Superdog, she embarks on an epic, interstellar revenge quest across the cosmos with an alien girl named Ruthye.'
    },
    'mandalorian_and_grogu': {
      title: 'STAR WARS: THE MANDALORIAN AND GROGU',
      hero: 'assets/images/mandalorian_and_grogu_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'PG-13',
      dur: 'May 2026',
      desc: 'The legendary Mandalorian bounty hunter Din Djarin and his Force-sensitive apprentice Grogu transition to the grand theatrical big screen. Partnering with the fledgling New Republic, they hunt Imperial remnants scheming in the dark corners of the outer rim galaxy to protect the fragile peace.'
    },
    'godzilla_minus_zero': {
      title: 'GODZILLA MINUS ZERO',
      hero: 'assets/images/godzilla_minus_zero_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'PG-13',
      dur: 'November 2026',
      desc: 'Following the Academy Award-winning global triumph of Godzilla Minus One, visionary director Takashi Yamazaki returns with the next colossal chapter in the Toho kaiju saga. As postwar Japan strives to rebuild, a terrifying atomic terror re-emerges from the oceanic abyss with catastrophic destructive fury.'
    },
    'project_hail_mary': {
      title: 'PROJECT HAIL MARY',
      hero: 'assets/images/project_hail_mary_landscape.jpg?v=20261120_v111_row7_fullcard',
      year: '2026',
      age: 'PG-13',
      dur: 'March 2026',
      desc: 'Ryland Grace, a middle-school science teacher turned lone survivor of an interstellar desperate mission, awakens from a coma with amnesia light-years from Earth. As our sun dies from an alien microbe, Grace must combine scientific deduction and an extraordinary interspecies friendship with an alien named Rocky to save humanity.'
    },
    'drishyam_the_conclusion': {
      title: 'DRISHYAM: THE CONCLUSION',
      hero: 'assets/images/drishyam_landscape.jpg',
      poster: 'assets/images/drishyam_poster.jpg',
      year: '2026', age: 'U/A 16+', dur: '2h 45m',
      desc: 'Vijay Salgaonkar (Ajay Devgn) faces the ultimate reckoning in the electrifying final chapter of the iconic crime saga. As the past resurfaces and the law closes in, Vijay goes to unprecedented lengths to shield his family once and for all. Directed by Abhishek Pathak, starring Ajay Devgn, Tabu, Shriya Saran, Jaideep Ahlawat.',
      cast: 'Ajay Devgn, Tabu, Shriya Saran, Jaideep Ahlawat, Rajat Kapoor, Ishita Dutta',
      director: 'Abhishek Pathak',
      genres: 'Crime, Thriller, Drama'
    },
    'scene': {
      title: 'SCENE',
      hero: 'assets/images/movies/scene_landscape.jpg',
      poster: 'assets/images/movies/scene_poster.jpg',
      year: '2026', age: 'U/A 16+', dur: '2h 25m',
      desc: 'Inbaraj, a retired police officer, is forced back into duty when a chilling new case mirrors one he closed years ago. Teamed up with a chaotic and unpredictable squad, the investigation spirals into high-stakes twists and dark secrets.',
      cast: 'Suriya, Nazriya Nazim, Naslen, Anandaraj, Lal',
      director: 'Jithu Madhavan',
      genres: 'Crime, Mystery, Thriller'
    },
    'mission_impossible_final_reckoning': {
      title: 'MISSION: IMPOSSIBLE – THE FINAL RECKONING',
      hero: 'assets/images/movies/mission_impossible_final_reckoning_landscape.jpg',
      poster: 'assets/images/movies/mission_impossible_final_reckoning_poster.jpg',
      year: '2025', age: 'U/A 13+', dur: '2h 49m',
      desc: 'Ethan Hunt (Tom Cruise) and the IMF team race against time across the globe in an explosive final showdown against a rogue artificial intelligence known as The Entity, where every choice carries ultimate consequences.',
      cast: 'Tom Cruise, Hayley Atwell, Ving Rhames, Simon Pegg, Esai Morales, Vanessa Kirby',
      director: 'Christopher McQuarrie',
      genres: 'Action, Spy Thriller, Adventure'
    },
    'chainsaw_reze_arc': {
      title: 'CHAINSAW MAN: REZE ARC',
      hero: 'assets/images/anime/chainsaw_reze_arc_landscape.jpg',
      year: '2025', age: 'A 18+', dur: '1h 45m',
      desc: 'Denji meets the mysterious café worker Reze, sparking an unexpected bond that soon erupts into explosive devil-hunter chaos.',
      genres: 'Anime, Dark Fantasy, Action'
    },
    'scarlet_anime': {
      title: 'SCARLET',
      hero: 'assets/images/anime/scarlet_landscape.jpg',
      year: '2026', age: 'U/A 13+', dur: '2h 00m',
      desc: 'From acclaimed director Mamoru Hosoda, a timeless fantasy anime following a princess who transcends time and space.',
      genres: 'Anime, Fantasy, Adventure'
    },
    'doraemon_undersea_devil': {
      title: 'DORAEMON: NOBITA AND THE NEW CASTLE OF THE UNDERSEA DEVIL',
      hero: 'assets/images/anime/doraemon_undersea_devil_landscape.jpg',
      year: '2026', age: 'U', dur: '1h 50m',
      desc: 'Doraemon, Nobita, and friends dive deep into the ocean for an epic underwater adventure against a mysterious sunken empire.',
      genres: 'Anime, Adventure, Family'
    },
    'naruto_blood_prison': {
      title: 'NARUTO SHIPPUDEN: BLOOD PRISON',
      hero: 'assets/images/anime/naruto_blood_prison_landscape.jpg',
      year: '2011', age: 'U/A 13+', dur: '1h 42m',
      desc: 'Wrongfully imprisoned at Hozuki Castle, Naruto Uzumaki must uncover a deadly conspiracy while fighting to survive without his chakra.',
      genres: 'Anime, Action, Martial Arts'
    },
    'naruto_road_to_ninja': {
      title: 'ROAD TO NINJA: NARUTO THE MOVIE',
      hero: 'assets/images/anime/naruto_road_to_ninja_landscape.jpg',
      year: '2012', age: 'U/A 13+', dur: '1h 49m',
      desc: 'Naruto and Sakura are pulled into an alternate reality by Tobi’s genjutsu, where everything they know about Konoha is reversed.',
      genres: 'Anime, Action, Adventure'
    },
    'mononoke_curse_of_serpent': {
      title: 'MONONOKE: THE CURSE OF THE SERPENT',
      hero: 'assets/images/anime/mononoke_curse_of_serpent_landscape.jpg',
      year: '2026', age: 'U/A 16+', dur: '1h 35m',
      desc: 'The Medicine Seller returns for the final chapter in the Ooku palace to confront the vengeful spirit behind the Curse of the Serpent.',
      genres: 'Anime, Horror, Mystery'
    },
    'the_ribbon_hero': {
      title: 'THE RIBBON HERO',
      hero: 'assets/images/anime/the_ribbon_hero_landscape.jpg',
      year: '2026', age: 'U/A 13+', dur: '1h 45m',
      desc: 'An inspiring anime feature about courage, sacrifice, and rising against overwhelming odds.',
      genres: 'Anime, Action, Drama'
    },
    'ak47': {
      title: 'AADARSHA KUTUMBAM HOUSE NO: 47 – AK47',
      hero: 'assets/images/ak47_landscape.jpg',
      poster: 'assets/images/ak47_poster.jpg',
      year: '2026', age: 'U/A 13+', dur: '2h 29m',
      desc: 'Chittibabu (Venkatesh), a debt-ridden family man, hits a sudden ₹100 crore lottery jackpot and moves into a luxurious villa at House No. 47. But when a ruthless dacoit gang targets their new home, Chitti must unleash wit and courage to protect his family. Directed by Trivikram Srinivas, starring Venkatesh Daggubati & Srinidhi Shetty.',
      cast: 'Venkatesh Daggubati, Srinidhi Shetty, Nara Rohith, Nivetha Pethuraj, Rao Ramesh',
      director: 'Trivikram Srinivas',
      genres: 'Action, Comedy, Family Drama'
    },
        'daayra': {
          title: 'DAAYRA',
          hero: 'assets/images/daayra_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/daayra_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '2h 21m',
          desc: 'Raman (Prithviraj Sukumaran), a seasoned police officer with a controversial record of staged encounters and harsh interrogations, finds himself locked in an intense psychological battle as Ajooni (Kareena Kapoor Khan) relentlessly challenges his methods at every step. Directed by Meghna Gulzar, produced by Junglee Pictures & Pen Studios. Streamed in 4K UHD via Peachify.',
          cast: 'Kareena Kapoor Khan, Prithviraj Sukumaran, Pragati Mishra, Prammod Sanghi, Sumali Khaniwale',
          director: 'Meghna Gulzar',
          genres: 'Crime, Drama'
        },
        'vishwanath_and_sons': {
          title: 'VISHWANATH & SONS',
          hero: 'assets/images/vishwanath_and_sons_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/vishwanath_and_sons_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '2h 41m',
          desc: 'A heartwarming and gripping drama chronicling the legacy of a distinguished family firm. When unexpected corporate rivals and interpersonal tensions threaten everything their patriarch built, a devoted son steps forward to reclaim honor and justice. Starring Suriya, Mamitha Baiju, Raveena Tandon. Directed by Venky Atluri. Streamed in 4K UHD via Peachify.',
          cast: 'Suriya, Mamitha Baiju, Radhika Sarathkumar, Raveena Tandon, Sunil',
          director: 'Venky Atluri',
          genres: 'Drama, Romance, Comedy'
        },
        'gajab_raat': {
          title: 'GAJAB RAAT',
          hero: 'assets/images/gajab_raat_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/gajab_raat_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '2h 4m',
          desc: 'A gripping nocturnal thriller where an unexpected chain of events plunges an ordinary town into a maze of crime, suspense, and dark revelations before sunrise. Starring Manoj Bajpayee, Divya Dutta, Akshay Oberoi, Saqib Saleem. Directed by Ritesh Shah. Streamed in 1080P HEVC via Peachify.',
          cast: 'Manoj Bajpayee, Divya Dutta, Akshay Oberoi, Saqib Saleem, Shraddha Das',
          director: 'Ritesh Shah',
          genres: 'Thriller, Crime'
        },
        'dilwali_diwali': {
          title: 'DILWALI DIWALI',
          hero: 'assets/images/dilwali_diwali_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/dilwali_diwali_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '1h 1m',
          desc: 'A lighthearted festive comedy exploring the chaotic, humorous, and emotional mishaps of a vibrant Indian family gathering for Diwali celebrations. Starring Mihir Ahuja, Manoj Pahwa, Neelu Kohli. Directed by Ritesh Menon. Streamed in 1080P HEVC via Peachify.',
          cast: 'Mihir Ahuja, Manoj Pahwa, Neelu Kohli, Aura Bhatnagar Badoni, Manmeet Singh Sawhney',
          director: 'Ritesh Menon',
          genres: 'Comedy'
        },
        'mahavatar_narsimha': {
          title: 'MAHAVATAR NARSIMHA',
          hero: 'assets/images/mahavatar_narsimha_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/mahavatar_narsimha_poster.jpg?v=20261120_v106_new_premieres',
          year: '2025', age: 'U/A 13+', dur: '2h 11m',
          desc: 'An epic animated cinematic saga portraying the divine avatar of Lord Vishnu—Narasimha—and his supreme manifestation to vanquish the demonic king Hiranyakashipu and protect his devout follower Prahlada. Directed by Ashwin Kumar. Streamed in 4K UHD via Peachify.',
          cast: 'Harjeet Walia, Aditya Raj Sharma, Haripriya Matta, Sanket Jaiswal, Priyanka Bhandari',
          director: 'Ashwin Kumar',
          genres: 'Animation, Action, Fantasy, Drama'
        },
        'border_2': {
          title: 'BORDER 2',
          hero: 'assets/images/border_2_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/border_2_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '3h 21m',
          desc: 'The grand military action sequel set against the backdrop of historical conflicts. A courageous battalion of Indian soldiers mounts an unyielding defense against overwhelming enemy forces, exemplifying ultimate valor, brotherhood, and patriotism. Starring Sunny Deol, Varun Dhawan, Diljit Dosanjh, Ahan Shetty. Directed by Anurag Singh. Streamed in 4K UHD via Peachify.',
          cast: 'Sunny Deol, Varun Dhawan, Diljit Dosanjh, Ahan Shetty, Mona Singh',
          director: 'Anurag Singh',
          genres: 'Action, Drama, War'
        },
        'ikkis': {
          title: 'IKKIS',
          hero: 'assets/images/ikkis_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/ikkis_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '2h 28m',
          desc: 'A deeply moving biographical war drama recounting the extraordinary bravery and sacrifice of Second Lieutenant Arun Khetarpal PVC, who fought heroically during the Battle of Basantar at the age of twenty-one. Starring Dharmendra, Jaideep Ahlawat, Agastya Nanda. Directed by Sriram Raghavan. Streamed in 1080P HEVC via Peachify.',
          cast: 'Dharmendra, Jaideep Ahlawat, Agastya Nanda, Simar Bhatia, Shree Bishnoi',
          director: 'Sriram Raghavan',
          genres: 'History, War, Drama'
        },
        'guarding_stars': {
          title: 'GUARDING STARS',
          hero: 'assets/images/guarding_stars_landscape.jpg?v=20261120_v106_new_premieres',
          poster: 'assets/images/guarding_stars_poster.jpg?v=20261120_v106_new_premieres',
          year: '2026', age: 'U/A 13+', dur: '1h 49m',
          desc: 'An engaging romantic comedy following a high-profile bodyguard tasked with protecting an eccentric international music star, only to find unexpected affection blossoming amidst chaos and spotlights. Starring Leighton Meester, Jared Padalecki, Andie MacDowell. Directed by Elizabeth Allen Rosenbaum. Streamed in 4K UHD via Peachify.',
          cast: 'Leighton Meester, Jared Padalecki, Andie MacDowell, Walker Hayes, Noah LaLonde',
          director: 'Elizabeth Allen Rosenbaum',
          genres: 'Romance, Comedy'
        },
  };

  let item = data[movieKey] || (window.SANDFLIX_EXTRA_DETAILS && window.SANDFLIX_EXTRA_DETAILS[movieKey]);
  if (!item && typeof sandflixCatalog !== 'undefined') {
    const cat = sandflixCatalog.find(c => c.key === movieKey || c.key === String(movieKey).toLowerCase());
    if (cat) {
      item = {
        title: cat.title,
        hero: cat.hero,
        poster: cat.poster,
        year: cat.year,
        age: cat.age,
        dur: cat.dur,
        desc: cat.desc,
        genres: Array.isArray(cat.genres) ? cat.genres.join(', ') : cat.genres,
        cast: 'Ensemble Cast',
        director: 'Acclaimed Director'
      };
    }
  }
  if (!item) {
    item = data['part1'];
  }
  const titleEl = document.getElementById('nModalTitle');
  const heroImg = document.getElementById('nModalHeroImg');
  const yearEl = document.getElementById('nModalYear');
  const ageEl = document.getElementById('nModalAge');
  const durEl = document.getElementById('nModalDur');
  const descEl = document.getElementById('nModalDesc');

  if (titleEl) titleEl.textContent = item.title;
  if (heroImg) heroImg.src = item.hero;
  if (yearEl) yearEl.textContent = item.year;
  if (ageEl) ageEl.textContent = item.age;
  if (durEl) durEl.textContent = item.dur;
  if (descEl) descEl.textContent = item.desc;

  const castEl = document.getElementById('nModalCast');
  const dirEl = document.getElementById('nModalDirector');
  const musicEl = document.getElementById('nModalMusic');
  const genEl = document.getElementById('nModalGenres');

  if (castEl) castEl.textContent = item.cast || (item.title === 'RAMAYANA: PART ONE' ? 'Ranbir Kapoor, Sai Pallavi, Yash, Sunny Deol' : 'Ensemble Cast');
  if (dirEl) dirEl.textContent = item.director || (item.title === 'RAMAYANA: PART ONE' ? 'Nitesh Tiwari' : 'Acclaimed Director');
  if (musicEl) musicEl.textContent = item.music || (item.title === 'RAMAYANA: PART ONE' ? 'Hans Zimmer & A. R. Rahman' : 'Original Motion Picture Score');
  if (genEl) genEl.textContent = item.genres || (item.title === 'RAMAYANA: PART ONE' ? 'Mythology, Action & Adventure, Period Drama' : 'Cinema, Drama');

  const epWrap = document.getElementById('nModalEpisodesWrap');
  const epGrid = document.getElementById('nModalEpisodesGrid');
  const epCount = document.getElementById('nModalEpisodesCount');
  if (epWrap && epGrid) {
    const embedInfo = (typeof SANDFLIX_EMBED_MOVIES !== 'undefined' && SANDFLIX_EMBED_MOVIES[movieKey]) || null;
    const tmdbKey = embedInfo ? String(embedInfo.tmdb) : '';
    const ytEntry = (tmdbKey && window.SANDFLIX_ANIME_YT_FALLBACKS && window.SANDFLIX_ANIME_YT_FALLBACKS[tmdbKey]) || null;
    const vids = (ytEntry && Array.isArray(ytEntry.videos)) ? ytEntry.videos : [];
    if (vids.length > 0) {
      epWrap.style.display = 'block';
      if (epCount) epCount.textContent = vids.length + ' Videos';
      epGrid.innerHTML = vids.map((v, idx) => {
        const safeT = String(v.title || ('Episode ' + (idx + 1))).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const durStr = formatNbpYtDur(v.dur);
        const thumb = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
        return `<button type="button" class="n-modal-ep-card" onclick="closeMovieDetailsModal(true); openCleanYouTubeAnimePlayer(window.SANDFLIX_ANIME_YT_FALLBACKS['${tmdbKey}'], '${String(item.title || '').replace(/'/g, "\\'")}', '${String(movieKey).replace(/'/g, "\\'")}', ${idx});">
          <div class="nbp-ep-thumb-wrap">
            <img src="${thumb}" alt="${safeT}" loading="lazy" decoding="async">
            <span class="nbp-ep-thumb-badge">EP ${idx + 1}</span>
            ${durStr ? `<span class="nbp-ep-thumb-dur">${durStr}</span>` : ''}
          </div>
          <div class="n-modal-ep-card-body">
            <div class="n-modal-ep-card-title">${safeT}</div>
          </div>
        </button>`;
      }).join('');
    } else {
      epWrap.style.display = 'none';
      epGrid.innerHTML = '';
    }
  }

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (!fromHistory) {
    const curPage = getCurrentActivePage();
    pushAppState({ type: 'movie-details', movieKey: movieKey, prevPage: curPage }, '#movie-info');
  }
}

function closeMovieDetailsModal(fromHistory) {
  if (!fromHistory && window.history && window.history.state && window.history.state.type === 'movie-details') {
    window.history.back();
    return;
  }

  const modal = document.getElementById('netflixMoreInfoModal');
  if (!modal) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  const blackModal = document.getElementById('netflixBlackPlayerModal');
  if (!blackModal || !blackModal.classList.contains('active')) {
    document.body.style.overflow = '';
  }

  if (!fromHistory && window.location.hash === '#movie-info') {
    const prevPage = (window.history.state && window.history.state.prevPage) || getCurrentActivePage();
    replaceAppState({ type: 'page', page: prevPage }, '#' + prevPage);
  }
}

window.initHomeBillboard = initHomeBillboard;
window.toggleBillboardAudio = toggleBillboardAudio;

// ============================================================================
// MOVIES PAGE BILLBOARD (Identical to Home Billboard)
// ============================================================================
let isMoviesBillboardAudioEnabled = false;

const MOVIES_BB_IDS = {
  btn: 'moviesBillboardAudioBtn',
  mute: 'moviesBBAudioMute',
  unmute: 'moviesBBAudioUnmute',
  reload: 'moviesBBReloadIcon'
};

function initMoviesBillboard(options) {
  const billboard = document.getElementById('moviesHeroBillboard');
  const video = document.getElementById('moviesBillboardVideo');
  const videoWrap = document.getElementById('moviesBillboardVideoWrap');

  if (!billboard || !video || !videoWrap) return;

  if (sessionMoviesBannerIdx === null) {
    if (sessionHomeBannerIdx === null) {
      sessionHomeBannerIdx = pickBannerMovieIndex('sandflix_home_bb_idx_v1');
    }
    sessionMoviesBannerIdx = pickBannerMovieIndex('sandflix_movies_bb_idx_v1', sessionHomeBannerIdx);
  }
  const movie = SANDFLIX_BANNER_MOVIES[sessionMoviesBannerIdx];
  applyBillboardMovie(billboard, movie, false);

  const posterSrc = window.innerWidth <= 768 ? movie.poster : movie.landscape;
  video.setAttribute('poster', posterSrc);
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.dataset.bbSrc = movie.video;

  setupBillboardVideoEvents(billboard, video, videoWrap, MOVIES_BB_IDS, () => isMoviesBillboardAudioEnabled);

  window.replayMoviesBillboard = function () {
    video.currentTime = 0;
    playBillboardVideo(video, videoWrap, MOVIES_BB_IDS, isMoviesBillboardAudioEnabled);
  };

  if (options && options.deferVideoLoad) {
    video.preload = 'none';
    updateBillboardAudioUI(MOVIES_BB_IDS, isMoviesBillboardAudioEnabled, 'audio');
    return;
  }

  playBillboardVideo(video, videoWrap, MOVIES_BB_IDS, isMoviesBillboardAudioEnabled);
}
window.initMoviesBillboard = initMoviesBillboard;

function toggleAnimeGenreDropdown() {
  const menu = document.getElementById('animeGenreDropdownMenu');
  if (menu) menu.classList.toggle('open');
}
window.toggleAnimeGenreDropdown = toggleAnimeGenreDropdown;

function selectAnimeGenre(category, label) {
  const labelEl = document.getElementById('currentAnimeGenreLabel');
  if (labelEl) labelEl.textContent = label || 'Genres';
  const menu = document.getElementById('animeGenreDropdownMenu');
  if (menu) menu.classList.remove('open');
  document.querySelectorAll('#anime-view .netflix-row').forEach(row => {
    const cat = row.getAttribute('data-anime-category');
    row.style.display = (category === 'all' || !cat || cat === category) ? '' : 'none';
  });
}
window.selectAnimeGenre = selectAnimeGenre;

function toggleMoviesBillboardAudio(event) {
  if (event) event.stopPropagation();
  const btn = document.getElementById(MOVIES_BB_IDS.btn);
  if (btn && btn.getAttribute('data-mode') === 'reload') {
    if (typeof window.replayMoviesBillboard === 'function') window.replayMoviesBillboard();
    return;
  }

  const video = document.getElementById('moviesBillboardVideo');
  const videoWrap = document.getElementById('moviesBillboardVideoWrap');
  if (!video) return;

  isMoviesBillboardAudioEnabled = !isMoviesBillboardAudioEnabled;
  video.muted = !isMoviesBillboardAudioEnabled;
  video.volume = 1.0;

  if (video.paused) {
    playBillboardVideo(video, videoWrap, MOVIES_BB_IDS, isMoviesBillboardAudioEnabled);
  } else {
    if (videoWrap) videoWrap.classList.add('playing');
    video.classList.add('is-front');
    updateBillboardAudioUI(MOVIES_BB_IDS, isMoviesBillboardAudioEnabled, 'audio');
  }
}
window.toggleMoviesBillboardAudio = toggleMoviesBillboardAudio;

window.scrollNetflixRow = scrollNetflixRow;
window.toggleMyList = toggleMyList;
window.openMovieDetailsModal = openMovieDetailsModal;
window.closeMovieDetailsModal = closeMovieDetailsModal;

// Auto-initialize on load (defer hidden Movies video so Home plays smoothly on mobile)
function initAllBillboards() {
  const moviesView = document.getElementById('movies-view');
  const isMoviesActive = !!(moviesView && moviesView.classList.contains('active'));
  initHomeBillboard({ deferVideoLoad: isMoviesActive });
  initMoviesBillboard({ deferVideoLoad: !isMoviesActive });
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const moviesView = document.getElementById('movies-view');
  const homeView = document.getElementById('home-view');
  if (moviesView && moviesView.classList.contains('active')) {
    initMoviesBillboard();
  } else if (!homeView || homeView.classList.contains('active')) {
    initHomeBillboard();
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAllBillboards);
} else {
  initAllBillboards();
}

// ============================================================================
// GLOBAL POPSTATE & DEVICE/HARDWARE BACK BUTTON NAVIGATION ENGINE
// Supports mobile phones (Android, iOS), tablets (iPad, Galaxy Tab) & desktop
// ============================================================================

window.addEventListener('popstate', function (event) {
  const state = event.state;

  // 1. Netflix Black Player Modal has highest priority
  const playerModal = document.getElementById('netflixBlackPlayerModal');
  if (playerModal && playerModal.classList.contains('active')) {
    closeNetflixBlackPlayer(true);
    return;
  }

  // 2. Movie Details / More Info Modal
  const movieDetailsModal = document.getElementById('netflixMoreInfoModal');
  if (movieDetailsModal && movieDetailsModal.classList.contains('active')) {
    closeMovieDetailsModal(true);
    return;
  }

  // 3. Coming Soon Trilogy Modal
  const comingSoonModal = document.getElementById('comingSoonModal');
  if (comingSoonModal && comingSoonModal.classList.contains('active')) {
    closeComingSoonModal(true);
    return;
  }

  // 3b. Podcast Watch Page (Device Back button returns cleanly to Podcasts list without blank screen)
  const podWatchView = document.getElementById('sandifyPodcastWatchView');
  if (podWatchView && podWatchView.style.display !== 'none' && !podWatchView.classList.contains('is-minimized')) {
    const shell = document.getElementById('sandifyWatchPlayerShell');
    if (shell && shell.classList.contains('is-mobile-landscape-fs')) {
      shell.classList.remove('is-mobile-landscape-fs');
    }
    if (typeof minimizeYouTubePodcast === 'function') {
      minimizeYouTubePodcast(true);
    }
    switchPage('gallery', true);
    switchSandifyTab('podcasts', true);
    return;
  }

  // 4. Sandify Tracks Sub-page (album view or Music/Audiobooks/Podcasts tab)
  const sandifySubpage = document.getElementById('sandifySubpageView');
  if (sandifySubpage && sandifySubpage.style.display !== 'none') {
    if (!state || state.type !== 'sandify-subpage') {
      sandifySubpage.style.display = 'none';
      sandifySubpage.classList.remove('fade-in-active');
      const targetTab = (state && state.type === 'sandify-tab')
        ? (state.tab || 'music')
        : (lastSandifyTabBeforeSubpage || 'music');
      switchPage('gallery', true);
      switchSandifyTab(targetTab, true);
      return;
    }
  }

  // 5. If state specifically says open a modal or subpage (Forward navigation or direct pop)
  if (state) {
    if (state.type === 'sandify-tab') {
      switchPage('gallery', true);
      switchSandifyTab(state.tab || 'home', true);
      return;
    }
    if (state.type === 'sandify-subpage') {
      switchPage('gallery', true);
      openSandifySubpage(state.albumKey || 'divine-symphony', true);
      return;
    }
    if (state.type === 'netflix-player') {
      openNetflixBlackPlayer(state.targetTime || 'act1', true);
      return;
    }
    if (state.type === 'movie-details') {
      openMovieDetailsModal(state.movieKey || 'part1', true);
      return;
    }
    if (state.type === 'coming-soon') {
      openComingSoonModal(state.partNum || 2, true);
      return;
    }
    if (state.type === 'page' && state.page) {
      switchPage(state.page, true);
      if (state.page === 'gallery') {
        switchSandifyTab('home', true);
      }
      return;
    }
  }

  // 6. Fallback based on URL hash
  const hash = (window.location.hash || '').replace('#', '');
  if (hash === 'movies' || hash === 'gallery' || hash === 'home') {
    switchPage(hash, true);
    if (hash === 'gallery') switchSandifyTab('home', true);
  } else if (hash === 'sandify-music' || hash === 'sandify-audiobooks' || hash === 'sandify-podcasts') {
    switchPage('gallery', true);
    switchSandifyTab(hash.replace('sandify-', ''), true);
  } else if (hash === 'sandify-tracks') {
    switchPage('gallery', true);
    openSandifySubpage('divine-symphony', true);
  } else {
    switchPage('home', true);
  }
});

// Initialize base state on load if not present
function initHistoryBaseState() {
  const hash = (window.location.hash || '').replace('#', '');
  const hasPartyParam = /(?:^|[?&])party=[A-Za-z0-9]{4,10}/i.test(window.location.search || '') || /^party=[A-Za-z0-9]{4,10}/i.test(hash);
  if (hasPartyParam) {
    // Preserve Watch Party invite URL so direct room join works 100% reliably
    return;
  }
  if (!window.history.state) {
    if (hash === 'sandify-tracks') {
      replaceAppState({ type: 'page', page: 'gallery' }, '#gallery');
      pushAppState({ type: 'sandify-subpage', page: 'gallery', albumKey: 'divine-symphony' }, '#sandify-tracks');
    } else if (hash === 'sandify-music' || hash === 'sandify-audiobooks' || hash === 'sandify-podcasts') {
      replaceAppState({ type: 'page', page: 'gallery' }, '#gallery');
      pushAppState({ type: 'sandify-tab', page: 'gallery', tab: hash.replace('sandify-', '') }, '#' + hash);
    } else if (hash === 'movies' || hash === 'gallery') {
      replaceAppState({ type: 'page', page: hash }, '#' + hash);
    } else {
      replaceAppState({ type: 'page', page: 'home' }, '#home');
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initHistoryBaseState();
    initNetflixCarouselAutoLoop();
  });
} else {
  initHistoryBaseState();
  initNetflixCarouselAutoLoop();
}

// =========================================================================
// AUTHENTIC NETFLIX HOVER EXPANSION (0.5-SECOND INTENTIONAL DWELL DELAY)
// Hovering a movie card waits exactly 0.5 seconds (500ms) before expanding.
// Moving cursor away before 0.5s cancels expansion immediately.
// Zero row freezing: seamlessly transitions between rows without layout thrashing.
// =========================================================================
(function initNetflixHover05sDelay() {
  let hoverTimer = null;
  let activeExpandedCard = null;
  const HOVER_DELAY_MS = 500; // Exact 0.5-second (500ms) gap requested by user

  function updateTransformOrigin(card) {
    if (!card) return;
    try {
      const rect = card.getBoundingClientRect();
      const windowWidth = window.innerWidth || document.documentElement.clientWidth;
      if (rect.left < 140) {
        card.style.transformOrigin = 'left center';
      } else if (windowWidth - rect.right < 140) {
        card.style.transformOrigin = 'right center';
      } else {
        card.style.transformOrigin = 'center center';
      }
    } catch (e) {}
  }

  document.addEventListener('mouseover', function(e) {
    const card = e.target.closest && e.target.closest('.n-card.compact, .n-card.official-master-card');
    
    // If moving outside of any card, cancel pending hover timer and collapse lingering cards
    if (!card) {
      if (hoverTimer) {
        clearTimeout(hoverTimer);
        hoverTimer = null;
      }
      if (activeExpandedCard && (!e.target || !e.target.closest || !e.target.closest('.n-card.is-hovered'))) {
        activeExpandedCard.classList.remove('is-hovered');
        activeExpandedCard = null;
      }
      return;
    }

    // If mouse is already within the currently expanded card, keep it active
    if (activeExpandedCard === card) return;

    // If moving between different cards, cancel pending timer for previous card
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }

    // Immediately collapse any previously expanded card across any row
    if (activeExpandedCard && activeExpandedCard !== card) {
      activeExpandedCard.classList.remove('is-hovered');
      activeExpandedCard = null;
    }
    // Safety check to ensure no other card across rows stays stuck
    document.querySelectorAll('.n-card.is-hovered').forEach(function(c) {
      if (c !== card) c.classList.remove('is-hovered');
    });

    // Start 0.5-second intentional hover countdown (zero layout thrashing during mouse move)
    hoverTimer = setTimeout(function() {
      if (card && card.matches(':hover')) {
        updateTransformOrigin(card);
        card.classList.add('is-hovered');
        activeExpandedCard = card;
      }
    }, HOVER_DELAY_MS);
  }, { passive: true });

  document.addEventListener('mouseout', function(e) {
    const card = e.target.closest && e.target.closest('.n-card.compact, .n-card.official-master-card');
    if (!card) return;

    // If moving into a child element of the same card (buttons, overlay, tags), stay expanded
    if (e.relatedTarget && card.contains(e.relatedTarget)) {
      return;
    }

    // Cursor exited card boundary: cancel pending timer
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }

    // Collapse card immediately
    if (card.classList.contains('is-hovered')) {
      card.classList.remove('is-hovered');
    }
    if (activeExpandedCard === card) {
      activeExpandedCard = null;
    }
  }, { passive: true });

  // Cancel pending timers & collapse when scrolling or losing window focus
  window.addEventListener('scroll', function() {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
  }, { passive: true });

  window.addEventListener('blur', function() {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    if (activeExpandedCard) {
      activeExpandedCard.classList.remove('is-hovered');
      activeExpandedCard = null;
    }
  });
})();




/* =========================================================================
   OFFICIAL NETFLIX REAL-TIME SEARCH ENGINE (DESKTOP & MOBILE)
   ========================================================================= */

const sandflixCatalog = [
  {
    "key": "part1",
    "title": "RAMAYANA: PART ONE",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "3h 12m",
    "desc": "Witness Maryada Purushottam Lord Rama in this grand mythological cinematic epic.",
    "hero": "assets/images/feature_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD"
  },
  {
    "key": "ranabaali",
    "title": "RANABAALI",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 59m",
    "desc": "Set in 19th-century British India, a fierce leader rises from a drought-stricken land to fight colonial oppression and brutal injustice. Starring Vijay Deverakonda, Rashmika Mandanna, directed by Rahul Sankrityan. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/ranabaali_landscape.jpg",
    "poster": "assets/images/ranabaali_poster.jpg",
    "genres": [
      "Action"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1389379"
  },
  {
    "key": "never-surrender",
    "title": "Never Surrender",
    "year": "2026",
    "age": "TV-MA",
    "dur": "2h 17m",
    "desc": "Hari (Lukman Sardi), an aging former special forces veteran living in a remote village, must protect his estranged grandchildren when a ruthless Jakarta crime syndicate storms their home seeking crucial evidence. Forced into survival, Hari unleashes his dormant combat skills to turn the house into an impenetrable fortress. Directed by Sidharta Tata, produced by Kimo Stamboel. Starring Lukman Sardi, Callista Arum, Donny Alamsyah, Derby Romero.",
    "hero": "assets/images/never_surrender_landscape.jpg?v=20261119_v105_real_nflx",
    "poster": "assets/images/never_surrender_poster.jpg?v=20261119_v105_real_nflx",
    "genres": [
      "Action",
      "Crime",
      "Thriller"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1616687"
  },
  {
    "key": "paradise",
    "title": "THE PARADISE",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 45m",
    "desc": "Set in 1980s Secunderabad, a marginalized group rises to fight against systemic oppression, discrimination, and brutal injustice for their identity and citizenship. Starring Nani, Mohan Babu, Kayadu Lohar, Sonali Kulkarni. Directed by Srikanth Odela. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/the_paradise_landscape.jpg",
    "poster": "assets/images/the_paradise_poster.jpg",
    "genres": [
      "Action"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1376856"
  },
  {
    "key": "alpha",
    "title": "ALPHA",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 38m",
    "desc": "Two elite female super-agents unite in the lethal espionage world of the YRF Spy Universe to execute a covert global counter-strike against a ruthless criminal cabal. Starring Alia Bhatt, Sharvari, Bobby Deol, Anil Kapoor. Directed by Shiv Rawail. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/alpha_landscape.jpg",
    "poster": "assets/images/alpha_poster.jpg",
    "genres": [
      "Thriller"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1122030"
  },
  {
    "key": "tereishkmein",
    "title": "TERE ISHK MEIN",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 42m",
    "desc": "From the world of Raanjhanaa, a fiery, unyielding saga of intense love, rebellion, and sacrifice in Varanasi. Shankar wages an all-consuming battle against destiny and societal divides for an eternal romance. Starring Dhanush, Kriti Sanon. Directed by Aanand L. Rai, music by A.R. Rahman. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/tere_ishk_mein_landscape.jpg",
    "poster": "assets/images/tere_ishk_mein_poster.jpg",
    "genres": [
      "Romance",
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1142921"
  },
  {
    "key": "pushpa2",
    "title": "PUSHPA 2: THE RULE",
    "year": "2024",
    "age": "U/A 16+",
    "dur": "3h 21m",
    "desc": "Pushpa Raj expands his red sandalwood smuggling empire across borders while fiercely defending his reign against SP Bhanwar Singh Shekhawat and rival syndicates in an explosive clash of power and dominance. Starring Allu Arjun, Rashmika Mandanna, Fahadh Faasil. Directed by Sukumar, music by Devi Sri Prasad. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/pushpa2_landscape.jpg",
    "poster": "assets/images/pushpa2_poster.jpg",
    "genres": [
      "Action",
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "857598"
  },
  {
    "key": "dorothy",
    "title": "DOROTHY",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 28m",
    "desc": "In a rural Tamil Nadu village shaped by traditional norms and toxic masculinity, the unexpected arrival of Dorothy (Keerthy Suresh) — a bold, independent woman — transforms the lives and worldview of two inseparable friends. Directed by Karthik Subbaraj with music by Maestro Ilaiyaraaja. World premiered at TIFF 2026. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/dorothy_landscape.jpg",
    "poster": "assets/images/dorothy_poster.jpg",
    "genres": [
      "Musical"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1578079"
  },
  {
    "key": "jurassic_rebirth",
    "title": "JURASSIC WORLD REBIRTH",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "2h 14m",
    "desc": "Five years after Jurassic World Dominion, covert operations expert Zora Bennett (Scarlett Johansson) leads an elite expedition into isolated equatorial biomes to extract genetic material from the planet",
    "hero": "assets/images/jurassic_rebirth_landscape.jpg",
    "poster": "assets/images/jurassic_rebirth_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1234821"
  },
  {
    "key": "adipurush",
    "title": "ADIPURUSH",
    "year": "2023",
    "age": "U/A 13+",
    "dur": "2h 59m",
    "desc": "7,000 years ago, Ayodhya",
    "hero": "assets/images/adipurush_landscape.jpg",
    "poster": "assets/images/adipurush_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "734253"
  },
  {
    "key": "maharaj",
    "title": "MAHARAJ",
    "year": "2024",
    "age": "U/A 16+",
    "dur": "2h 12m",
    "desc": "Set in pre-independence 1862 Bombay and based on the historic Maharaj Libel Case, fearless reformer and journalist Karsandas Mulji (Junaid Khan) bravely challenges the exploitation of female devotees by the venerated, untouchable religious figure Jadunath Maharaj (Jaideep Ahlawat) in an epic courtroom reckoning. Directed by Siddharth P. Malhotra, starring Junaid Khan, Jaideep Ahlawat, Sharvari, Shalini Pandey. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/maharaj_landscape.jpg",
    "poster": "assets/images/maharaj_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1171099"
  },
  {
    "key": "with_love",
    "title": "WITH LOVE",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 21m",
    "desc": "Sathya reluctantly agrees to a blind date arranged by his sister and meets Monisha. To their astonishment, they discover they attended the same high school years ago. Reminiscing over teenage crushes and nostalgia, their past sparks an endearing modern connection. Starring Abishan Jeevinth, Anaswara Rajan, Harish Kumar. Directed by Madhan. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/with_love_landscape.jpg",
    "poster": "assets/images/with_love_poster.jpg",
    "genres": [
      "Action"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1508564"
  },
  {
    "key": "never_surrender",
    "title": "NEVER SURRENDER",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 20m",
    "desc": "When a ruthless mercenary syndicate descends upon a remote mountain homestead, an estranged veteran with a haunted past and his grandchildren must unite their survival instincts to wage an uncompromising counter-offensive. Starring Lukman Sardi, Callista Arum, Sulthan Hamonangan, Derby Romero, Donny Alamsyah. Directed by Sidharta Tata. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/never_surrender_landscape.jpg?v=20261119_v105_real_nflx",
    "poster": "assets/images/never_surrender_poster.jpg?v=20261119_v105_real_nflx",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1616687"
  },
  {
    "key": "made_in_korea",
    "title": "MADE IN KOREA",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 53m",
    "desc": "An ambitious and spirited young woman from a small town in Tamil Nadu embarks on a life-changing journey to Seoul, South Korea — a land she has passionately dreamed of for years. Navigating language barriers, cultural shocks, and emotional highs, she discovers resilience, unexpected friendship, and belonging in an unfamiliar world. Starring Priyanka Arul Mohan, Rishikanth, Park Hye-jin, Baek Si-hun. Directed by Ra. Karthik. Streamed in 1080P HEVC via Autoembed IMDb tt38674977.",
    "hero": "assets/images/made_in_korea_landscape.jpg",
    "poster": "assets/images/made_in_korea_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1561687"
  },
  {
    "key": "peddi",
    "title": "PEDDI",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "3h 09m",
    "desc": "In an isolated, unmapped rural hinterland that does not officially exist on government records, a fierce laborer",
    "hero": "assets/images/peddi_landscape.jpg",
    "poster": "assets/images/peddi_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1057265"
  },
  {
    "key": "cocktail2",
    "title": "COCKTAIL 2",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 30m",
    "desc": "A bold, modern romantic dramedy exploring turbulent friendships, love triangles, and emotional vulnerabilities amidst high-stakes metropolitan life. Starring Shahid Kapoor, Kriti Sanon, Rashmika Mandanna. Directed by Homi Adajania, written by Imtiaz Ali. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/cocktail2_landscape.jpg",
    "poster": "assets/images/cocktail2_poster.jpg",
    "genres": [
      "Romance"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1392469"
  },
  {
    "key": "avarachan",
    "title": "AVARAACHAN & SONS",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 30m",
    "desc": "A humorous and heartwarming family drama chronicling the quirks, squabbles, and unyielding bonds within a traditional family business in Kerala. Starring Biju Menon, Sreenath Bhasi, Vinay Forrt, Grace Antony. Directed by Thamby. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/avarachan_landscape.jpg",
    "poster": "assets/images/avarachan_poster.jpg",
    "genres": [
      "Action",
      "Comedy",
      "Drama"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1290035"
  },
  {
    "key": "reporting_live",
    "title": "REPORTING LIVE",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 56m",
    "desc": "A gritty investigative crime thriller following an ambitious young reporter and her cynical cameraman whose routine coverage spirals into perilous territory when they uncover an illicit sand-mining cartel governed by dangerous political figures. Starring Parineeti Chopra, Deven Bhojani, Adil Hussain, Shekhar Suman, Amol Palekar, Nassar. Directed by Dhruv Tripathi. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/reporting_live_landscape.jpg",
    "poster": "assets/images/reporting_live_poster.jpg",
    "genres": [
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1389172"
  },
  {
    "key": "heartland",
    "title": "HEARTLAND",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 54m",
    "desc": "Former country music icon Misty Jones travels back into the intense Nashville music scene determined to unravel the elusive truth behind the sudden and mysterious disappearance of her rising-star niece. Starring Jessica Chastain, Carter Faith, Ross Lynch, John Hawkes, Garrett Hedlund, Norbert Leo Butz. Directed by Shana Feste. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/heartland_landscape.jpg",
    "poster": "assets/images/heartland_poster.jpg",
    "genres": [
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1543469"
  },
  {
    "key": "one_year_to_live",
    "title": "ONE YEAR TO LIVE, BUY A MAN",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 49m",
    "desc": "Given only a single year left to live, an intensely frugal 40-year-old woman decides to spend her hard-earned life savings on hiring a popular nightclub host Sena, sparking a profound emotional transformation that challenges both of their worlds. Starring Ko Shibasaki, Eiji Akaso, Michitaka Tsutsui, Naomi Nishida, Yui Narumi. Directed by Hiroki Kazama. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/one_year_to_live_landscape.jpg",
    "poster": "assets/images/one_year_to_live_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1654940"
  },
  {
    "key": "allen",
    "title": "ALLEN",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 47m",
    "desc": "Twenty years following a bizarre childhood encounter with an extra-terrestrial, Petey",
    "hero": "assets/images/allen_landscape.jpg",
    "poster": "assets/images/allen_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1518204"
  },
  {
    "key": "jolly_llb_3",
    "title": "JOLLY LLB 3",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "2h 36m",
    "desc": "The third part of the Jolly LLB trilogy brings back Jagdish Tyagi and Jagdishwar Mishra for the biggest courtroom showdown as penurious widow Janki Devi Solanki seeks justice against an arrogant industrialist in a sharp satire on the judiciary and social disparity. Starring Akshay Kumar, Arshad Warsi, Saurabh Shukla, Gajraj Rao, Amrita Rao, Huma Qureshi. Directed by Subhash Kapoor. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/jolly_llb_3_landscape.jpg",
    "poster": "assets/images/jolly_llb_3_poster.jpg",
    "genres": [
      "Action"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1015981"
  },
  {
    "key": "saiyaara",
    "title": "SAIYAARA",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "2h 30m",
    "desc": "Two artistic souls find soulful harmony through musical expression despite their starkly contrasting social backgrounds. As emotional bonds deepen, unexpected circumstances and social expectations test their connection. Starring Ahaan Panday, Aneet Padda, Alam Khan, Rajesh Kumar, Geeta Agrawal Sharma. Directed by Mohit Suri. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/saiyaara_landscape.jpg",
    "poster": "assets/images/saiyaara_poster.jpg",
    "genres": [
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1241634"
  },
  {
    "key": "the_last_house",
    "title": "THE LAST HOUSE",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 50m",
    "desc": "A family suddenly sealed inside their high-tech home must work together to survive against dwindling food, psychological tension, and the ominous menace keeping them trapped. Starring Greta Lee, Wagner Moura, Riley Chung, Noah Alexander Sosnowski, Emma Ho. Directed by Louis Leterrier. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/the_last_house_landscape.jpg",
    "poster": "assets/images/the_last_house_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1284041"
  },
  {
    "key": "brawlers",
    "title": "BRAWLERS (BAGARRE)",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 38m",
    "desc": "Naïm is gentle and warm in ordinary life, but possesses beast-like martial fury in combat. Desperate to finance medical care for his aging dog, he joins ",
    "hero": "assets/images/brawlers_landscape.jpg",
    "poster": "assets/images/brawlers_poster.jpg",
    "genres": [
      "Action"
    ],
    "title": "DHADAK 2",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 26m",
    "desc": "When Neelesh, an idealistic law student from an oppressed social background, enters an elite academic institution, he is confronted with institutional prejudice and systemic hierarchies. His profound relationship with Vidhi challenges caste divisions in a powerful fight for love and equality. Starring Siddhant Chaturvedi, Triptii Dimri, Saad Bilgrami, Saurabh Sachdeva, Vipin Sharma, Zakir Hussain. Directed by Shazia Iqbal, produced by Dharma Productions. Streamed in 1080P HEVC via CodeSpecters.",
    "hero": "assets/images/dhadak2_landscape.jpg",
    "poster": "assets/images/dhadak2_poster.jpg",
    "genres": [
      "Action",
      "Romance"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1213777"
  },
  {
    "key": "demon_slayer",
    "title": "DEMON SLAYER: KIMETSU NO YAIBA – INFINITY CASTLE",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 15m",
    "desc": "The Demon Slayer Corps plunges into the terrifying, dimension-warping Infinity Castle to confront Muzan Kibutsuji and the deadly Upper Rank demons in the climactic war of survival. Spectacular animation by ufotable, directed by Haruo Sotozaki, music by Yuki Kajiura and Go Shiina. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/demon_slayer_landscape.jpg",
    "poster": "assets/images/demon_slayer_poster.jpg",
    "genres": [
      "Action",
      "Animation",
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1311031"
  },
  {
    "key": "hi_papa",
    "title": "HI PAPA (HI NANNA)",
    "year": "2023",
    "age": "U/A 13+",
    "dur": "2h 35m",
    "desc": "A doting single father raising his precocious daughter begins narrating stories of her absent mother, unaware that serendipitous encounters with a compassionate woman are about to unravel buried memories and destiny. Starring Nani, Mrunal Thakur, Baby Kiara Khanna, Jayaram, Priyadarshi Pulikonda. Directed by Shouryuv, music by Hesham Abdul Wahab. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/hi_papa_landscape.jpg",
    "poster": "assets/images/hi_papa_poster.jpg",
    "genres": [
      "Action",
      "Musical"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1068452"
  },
  {
    "key": "dragon",
    "title": "DRAGON",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 32m",
    "desc": "A carefree, backbencher college student dubbed ",
    "hero": "assets/images/dragon_landscape.jpg",
    "poster": "assets/images/dragon_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1273049"
  },
  {
    "key": "youth",
    "title": "YOUTH",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 10m",
    "desc": "A fun-filled coming-of-age romantic comedy following 16-year-old carefree schoolboy Praveen and his tight-knit gang as they navigate school life, friendship, teenage romance, and heartfelt life lessons. Written, directed by, and starring Ken Karunas, alongside Anishma Anilkumar, Suraj Venjaramoodu, Devadarshini, Meenakshi Dinesh, Priyanshi Yadav. Music by G. V. Prakash Kumar. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/youth_landscape.jpg",
    "poster": "assets/images/youth_poster.jpg",
    "genres": [
      "Comedy",
      "Romance",
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1542352"
  },
  {
    "key": "chhaava",
    "title": "CHHAAVA",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 41m",
    "desc": "An epic historical action saga chronicling the valiant life and fearless battles of Chhatrapati Sambhaji Maharaj, the lion of the Maratha Empire, as he fiercely defends Swarajya against Mughal Emperor Aurangzeb. Starring Vicky Kaushal, Rashmika Mandanna, Akshaye Khanna, Ashutosh Rana, Divya Dutta, Vineet Kumar Singh. Directed by Laxman Utekar, produced by Dinesh Vijan, music by A. R. Rahman. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/chhaava_landscape.jpg",
    "poster": "assets/images/chhaava_poster.jpg",
    "genres": [
      "Action",
      "Musical"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1196943"
  },
  {
    "key": "maa",
    "title": "MAA",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 13m",
    "desc": "In a cursed remote village shadowed by ancient demonic forces, a determined mother unleashes the fierce divine wrath of Goddess Kali to rescue her abducted daughter from a child-devouring entity. Starring Kajol, Ronit Roy, Indraneil Sengupta, Kherin Sharma, Jitin Gulati. Directed by Vishal Furia, produced by Ajay Devgn and Jyoti Deshpande. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/maa_landscape.jpg",
    "poster": "assets/images/maa_poster.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1389158"
  },
  {
    "key": "retro",
    "title": "RETRO (SURIYA 44)",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 38m",
    "desc": "A stylized retro action-gangster romance following a ruthless yet charismatic lone wolf driven by love, laughter, and relentless war. Starring Suriya, Pooja Hegde, Jayaram, Karunakaran, Joju George. Directed by Karthik Subbaraj, music composed by Santhosh Narayanan, produced by 2D Entertainment. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/retro_landscape.jpg",
    "poster": "assets/images/retro_poster.jpg",
    "genres": [
      "Action",
      "Romance",
      "Musical"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1265827"
  },
  {
    "key": "the_odyssey",
    "title": "THE ODYSSEY",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "3h 10m",
    "desc": "Christopher Nolan",
    "hero": "assets/images/the_odyssey_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/the_odyssey_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1368337"
  },
  {
    "key": "goat",
    "title": "GOAT (2026)",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "1h 45m",
    "desc": "A groundbreaking animated sports adventure comedy produced by Sony Pictures Animation and Stephen Curry",
    "hero": "assets/images/goat_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/goat_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Comedy",
      "Animation"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1297842"
  },
  {
    "key": "scary_movie_6",
    "title": "SCARY MOVIE 6",
    "year": "2026",
    "age": "A 18+",
    "dur": "1h 36m",
    "desc": "The legendary Wayans Brothers (Marlon, Shawn, and Keenen Ivory Wayans) reunite alongside franchise icons Anna Faris (Cindy Campbell) and Regina Hall (Brenda Meeks) to resurrect the premier horror parody franchise. Skewering modern horror sensations (M3GAN, Smile, Longlegs, Talk to Me, Hereditary), Scary Movie 6 unleashes side-splitting, unfiltered slapstick mayhem. Produced by Miramax. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/scary_movie_6_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/scary_movie_6_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Horror"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1273221"
  },
  {
    "key": "coolie",
    "title": "COOLIE",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 50m",
    "desc": "Superstar Rajinikanth stars as Deva, a legendary harbor kingpin and gold smuggler in an adrenaline-charged action crime thriller set against Chennai",
    "hero": "assets/images/coolie_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/coolie_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Action",
      "Thriller"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1153399"
  },
  {
    "key": "dhurandhar",
    "title": "DHURANDHAR",
    "year": "2025",
    "age": "U/A 16+",
    "dur": "2h 45m",
    "desc": "National Award-winning director Aditya Dhar (Uri: The Surgical Strike) helms a high-octane geopolitical spy action saga based on real covert espionage missions conducted by Indian intelligence. Starring Ranveer Singh as a daring undercover operative, alongside Sanjay Dutt, R. Madhavan, Akshaye Khanna, and Arjun Rampal. Produced by Jio Studios and B62 Studios. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/dhurandhar_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/dhurandhar_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Action",
      "Thriller"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1291608"
  },
  {
    "key": "jailer_2",
    "title": "JAILER 2 (HUKUM)",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 55m",
    "desc": "Tiger Muthuvel Pandian (Superstar Rajinikanth) returns in Nelson Dilipkumar",
    "hero": "assets/images/jailer_2_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/jailer_2_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1234139"
  },
  {
    "key": "disclosure_day",
    "title": "DISCLOSURE DAY",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 35m",
    "desc": "A gripping science-fiction thriller directed by Steven Spielberg and written by David Koepp. When undeniable proof of extraterrestrial existence surfaces, a resilient television meteorologist and an intrepid cybersecurity analyst brave a deadly government pursuit to disclose the epochal truth to seven billion people. Starring Emily Blunt, Josh O",
    "hero": "assets/images/disclosure_day_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/disclosure_day_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Thriller",
      "Sci-Fi"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1275779"
  },
  {
    "key": "wuthering_heights",
    "title": "WUTHERING HEIGHTS",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 25m",
    "desc": "Academy Award winner Emerald Fennell directs a visceral, intoxicating reimagining of Emily Brontë",
    "hero": "assets/images/wuthering_heights_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/wuthering_heights_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Action"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1316092"
  },
  {
    "key": "hoppers",
    "title": "HOPPERS (2026)",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "1h 42m",
    "desc": "A witty, heartwarming sci-fi comedy adventure from Disney and Pixar Animation Studios. An animal-loving college student Mabel utilizes revolutionary neuro-link science to hop her consciousness into an ultra-realistic robotic beaver. Infiltrating the wilderness, she befriends charismatic woodland creatures to protect their forest realm from ruthless urban expansion. Directed by Daniel Chong. Voices by Piper Curda, Bobby Moynihan, Jon Hamm. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/hoppers_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/hoppers_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Action",
      "Comedy",
      "Animation"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1327819"
  },
  {
    "key": "michael",
    "title": "MICHAEL (THE KING OF POP)",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 50m",
    "desc": "The monumental biographical musical drama directed by Antoine Fuqua and produced by Graham King (Bohemian Rhapsody). Chronicling the triumphant yet turbulent life and enduring legacy of global music icon Michael Jackson, from child prodigy in the Jackson 5 to the undisputed King of Pop. Starring nephew Jaafar Jackson in an electric tour-de-force performance alongside Colman Domingo, Nia Long, Miles Teller. Lionsgate & Universal Pictures. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/michael_landscape.jpg?v=20261120_v110_clean_art",
    "poster": "assets/images/michael_poster.jpg?v=20261120_v110_clean_art",
    "genres": [
      "Drama",
      "Musical"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "936075"
  },
  {
    "key": "mario_galaxy",
    "title": "THE SUPER MARIO GALAXY MOVIE",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "1h 40m",
    "desc": "Nintendo and Illumination reunite for the spectacular galactic sequel to the billion-dollar blockbuster. Mario, Luigi, Princess Peach, and Toad launch into deep cosmos to protect Rosalina",
    "hero": "assets/images/mario_galaxy_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/mario_galaxy_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Animation"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1226863"
  },
  {
    "key": "minions_monsters",
    "title": "MINIONS & MONSTERS",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "1h 35m",
    "desc": "In 1920s Hollywood",
    "hero": "assets/images/minions_monsters_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/minions_monsters_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1315772"
  },
  {
    "key": "mortal_kombat_2",
    "title": "MORTAL KOMBAT II",
    "year": "2026",
    "age": "A 18+",
    "dur": "2h 05m",
    "desc": "The ultimate martial arts tournament erupts as Earthrealm",
    "hero": "assets/images/mortal_kombat_2_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/mortal_kombat_2_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Action"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "931285"
  },
  {
    "key": "kartavya",
    "title": "KARTAVYA",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 49m",
    "desc": "Local police officer Inspector Pawan Malik (Saif Ali Khan) is assigned to guard a fearless investigative journalist exposing a high-profile corruption racket tied to an influential spiritual cult. When the journalist is assassinated on his watch, Pawan must risk everything to fulfill his sworn duty. Produced by Red Chillies Entertainment.",
    "hero": "assets/images/kartavya_landscape.jpg",
    "poster": "assets/images/kartavya_poster.jpg",
    "genres": [
      "Action",
      "Crime",
      "Drama",
      "Thriller"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1628367"
  },
  {
    "key": "gandhari",
    "title": "GANDHARI",
    "year": "2026",
    "age": "A 18+",
    "dur": "2h 10m",
    "desc": "When her daughter is abducted from a railway platform and she is blinded in the assault, mother Bani (Taapsee Pannu) transforms into an unstoppable lethal force of maternal vengeance to crush a child trafficking syndicate. Written & produced by Kanika Dhillon, directed by Devashish Makhija.",
    "hero": "assets/images/gandhari_landscape.jpg",
    "poster": "assets/images/gandhari_poster.jpg",
    "genres": [
      "Action",
      "Thriller"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1355228"
  },
  {
    "key": "toaster",
    "title": "TOASTER",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "1h 55m",
    "desc": "A hilarious dark comic thriller following Ramakant (Rajkummar Rao), a stingy man whose desperate quest to retrieve a luxury wedding toaster accidentally drags him into murder, blackmail, and criminal chaos. Starring Rajkummar Rao and Sanya Malhotra.",
    "hero": "assets/images/toaster_landscape.jpg",
    "poster": "assets/images/toaster_poster.jpg",
    "genres": [
      "Comedy",
      "Crime",
      "Thriller"
    ],
    "industry": "Bollywood",
    "quality": "4K UHD",
    "tmdbId": "1416391"
  },
  {
    "key": "shiva",
    "title": "SHIVA DHANUSH: THE SACRED PINAKA",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "Chapter 2",
    "desc": "In the grand court of King Janaka at Mithila, mighty warriors fail to lift the celestial bow of Lord Shiva. Prince Rama effortlessly strings Pinaka, breaking it into two halves to fulfill the sacred prophecy.",
    "hero": "assets/images/feature_banner_hd.jpg",
    "poster": "assets/images/feature_banner_hd.jpg",
    "genres": [
      "Action",
      "Mythology"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD"
  },
  {
    "key": "exile",
    "title": "THE FOREST EXILE & PANCHAVATI",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "Chapter 3",
    "desc": "Lord Rama, Mata Sita, and Lakshmana begin their sacred 14-year exile in the mystical forests of Dandakaranya, establishing peace among hermits and confronting primeval demonic forces.",
    "hero": "assets/images/movie_cover_hd.jpg",
    "poster": "assets/images/movie_cover_hd.jpg",
    "genres": [
      "Cinema",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD"
  },
  {
    "key": "spiderman_brand_new_day",
    "title": "Spider-Man: Brand New Day",
    "year": "2026",
    "age": "PG-13",
    "dur": "Summer 2026",
    "desc": "Peter Parker begins a brand-new chapter navigating life after the worldwide memory wipe erased his civilian identity. As street-level crime escalates across New York City and formidable new adversaries emerge from the shadows, Spider-Man must forge unexpected alliances and discover what it truly costs to be a standalone hero.",
    "hero": "assets/images/spiderman_brand_new_day_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/spiderman_brand_new_day_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Action",
      "Sci-Fi",
      "Superhero"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "969681"
  },
  {
    "key": "clayface",
    "title": "Clayface",
    "year": "2026",
    "age": "R",
    "dur": "Fall 2026",
    "desc": "A body-horror psychological noir exploring the tragic descent of Basil Karlo, a once-revered B-movie actor whose desperate quest for vanity and youth leads him to an experimental chemical treatment. Mutating into a monstrous, shape-shifting entity consumed by identity dysphoria, he wages a horrifying war against Gotham City's elite.",
    "hero": "assets/images/clayface_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/clayface_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Horror",
      "Thriller",
      "DC Universe"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1400940"
  },
  {
    "key": "resident_evil_2026",
    "title": "Resident Evil",
    "year": "2026",
    "age": "R",
    "dur": "Fall 2026",
    "desc": "A terrifying cinematic reboot returning to the claustrophobic survival-horror roots of Capcom's iconic franchise. Trapped deep inside the infected bio-weapons research complex of the Arklay Mountains, a specialized tactical team faces grotesque viral mutations and Umbrella Corporation's catastrophic bio-hazard cover-up.",
    "hero": "assets/images/resident_evil_2026_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/resident_evil_2026_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Horror",
      "Action",
      "Sci-Fi"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1423191"
  },
  {
    "key": "street_fighter",
    "title": "Street Fighter",
    "year": "2026",
    "age": "PG-13",
    "dur": "March 2026",
    "desc": "Legendary martial artists from across the globe converge to battle in the shadowy World Warrior Tournament orchestrated by M. Bison's Shadaloo syndicate. Ryu and Ken Masters must master the ancient power of Ansatsuken and overcome dark Hadou energy to prevent worldwide devastation.",
    "hero": "assets/images/street_fighter_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/street_fighter_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Action",
      "Martial Arts"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1153576"
  },
  {
    "key": "toy_story_5",
    "title": "Toy Story 5",
    "year": "2026",
    "age": "G",
    "dur": "June 2026",
    "desc": "Woody, Buzz Lightyear, and the beloved toy crew face their ultimate 21st-century existential challenge: competing for children's devotion against modern digital screens, tablets, and interactive electronics. Together, they embark on a hilarious, heartwarming quest to prove the enduring magic of imagination and playtime.",
    "hero": "assets/images/toy_story_5_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/toy_story_5_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Animation",
      "Family",
      "Comedy"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1084244"
  },
  {
    "key": "supergirl_woman_of_tomorrow",
    "title": "Supergirl: Woman of Tomorrow",
    "year": "2026",
    "age": "PG-13",
    "dur": "June 2026",
    "desc": "Unlike her cousin Superman who was raised on Earth by loving parents, Kara Zor-El grew up on a chipped-off rock of Krypton, witnessing everyone around her die tragically. Hardened and accompanied by Krypto the Superdog, she embarks on an epic, interstellar revenge quest across the cosmos with an alien girl named Ruthye.",
    "hero": "assets/images/supergirl_woman_of_tomorrow_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/supergirl_woman_of_tomorrow_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Action",
      "Sci-Fi",
      "Superhero"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1081003"
  },
  {
    "key": "mandalorian_and_grogu",
    "title": "Star Wars: The Mandalorian and Grogu",
    "year": "2026",
    "age": "PG-13",
    "dur": "May 2026",
    "desc": "The legendary Mandalorian bounty hunter Din Djarin and his Force-sensitive apprentice Grogu transition to the grand theatrical big screen. Partnering with the fledgling New Republic, they hunt Imperial remnants scheming in the dark corners of the outer rim galaxy to protect the fragile peace.",
    "hero": "assets/images/mandalorian_and_grogu_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/mandalorian_and_grogu_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Action",
      "Sci-Fi",
      "Adventure"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1228710"
  },
  {
    "key": "godzilla_minus_zero",
    "title": "Godzilla Minus Zero",
    "year": "2026",
    "age": "PG-13",
    "dur": "November 2026",
    "desc": "Following the Academy Award-winning global triumph of Godzilla Minus One, visionary director Takashi Yamazaki returns with the next colossal chapter in the Toho kaiju saga. As postwar Japan strives to rebuild, a terrifying atomic terror re-emerges from the oceanic abyss with catastrophic destructive fury.",
    "hero": "assets/images/godzilla_minus_zero_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/godzilla_minus_zero_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Action",
      "Sci-Fi",
      "Drama"
    ],
    "industry": "International Cinema",
    "quality": "4K UHD",
    "tmdbId": "1381071"
  },
  {
    "key": "project_hail_mary",
    "title": "Project Hail Mary",
    "year": "2026",
    "age": "PG-13",
    "dur": "March 2026",
    "desc": "Ryland Grace, a middle-school science teacher turned lone survivor of an interstellar desperate mission, awakens from a coma with amnesia light-years from Earth. As our sun dies from an alien microbe, Grace must combine scientific deduction and an extraordinary interspecies friendship with an alien named Rocky to save humanity.",
    "hero": "assets/images/project_hail_mary_landscape.jpg?v=20261120_v111_row7_fullcard",
    "poster": "assets/images/project_hail_mary_poster.jpg?v=20261120_v111_row7_fullcard",
    "genres": [
      "Sci-Fi",
      "Adventure",
      "Drama"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "687163"
  },
  {
    "key": "hanuman_ansh",
    "title": "Hanuman Ansh",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "2h 10m",
    "desc": "A grieving boy seeks God to meet his departed mother, and in finding the divine, learns to serve humanity through the eternal devotion and inspiration of Lord Hanuman. Starring Shobhinaw Satyaa, Vihaan Shedge, Chandan Anand, Purnima Tiwari, Anil Rastogi. Directed by Vishal Chaturvedi. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/hanuman_ansh_landscape.jpg?v=20261122_v113_recent_add",
    "poster": "assets/images/hanuman_ansh_poster.jpg?v=20261122_v113_recent_add",
    "genres": [
      "Family",
      "Drama",
      "Devotional"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1709391"
  },
  {
    "key": "kon_city",
    "title": "KON CITY",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 20m",
    "desc": "Saravana, Mithra, Jacky, and Janaki are skilled con artists hiding out as an ordinary family in Multan. Facing unexpected threats and gripping twists, they plan the ultimate heist. Starring Arjun Das, Anna Ben, Yogi Babu, Vadivukarasi, Thambi Ramaiah. Directed by Harish Durairaj. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/kon_city_landscape.jpg?v=20261122_v113_recent_add",
    "poster": "assets/images/kon_city_poster.jpg?v=20261122_v113_recent_add",
    "genres": [
      "Comedy",
      "Crime",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1596008"
  },
  {
    "key": "baththa",
    "title": "Baththa",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "In 1986 Madras, a timid eight-year-old boy accidentally traps a feared gangster inside a deserted school toilet. As tension mounts and the hunt for the missing gangster intensifies, an unlikely bond and a chain of chaotic events reshape their lives. Starring Vijay Sethupathi, Sai Prithviraj, Lijomol Jose, and Sahasra Sree. Directed by Balaji Tharaneetharan. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/baththa_landscape.jpg?v=20261122_v112_new_trending",
    "poster": "assets/images/baththa_poster.jpg?v=20261122_v112_new_trending",
    "genres": [
      "Action",
      "Comedy",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1515692"
  },
  {
    "key": "haiku",
    "title": "Haiku",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 10m",
    "desc": "A charismatic young man uses the delicate art of poetry to navigate the complex maze of modern romance and protect his fragile relationship against societal pressures. Starring Aegan, Sridevi Apalla, Femina George, and Adhirchi Arun. Directed by Yuvaraj Chinnasamy. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/haiku_landscape.jpg?v=20261122_v112_new_trending",
    "poster": "assets/images/haiku_poster.jpg?v=20261122_v112_new_trending",
    "genres": [
      "Romance",
      "Comedy"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1593350"
  },
  {
    "key": "gdn",
    "title": "G.D.N",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 20m",
    "desc": "The inspiring biopic of G.D. Naidu, the Edison of India, who overcame insurmountable challenges and defied a repressive colonial regime to create transformative inventions and industrial breakthroughs. Starring R. Madhavan, Priyamani, Sathyaraj, and Jayaram. Directed by Krishnakumar Ramakumar. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/gdn_landscape.jpg?v=20261122_v112_new_trending",
    "poster": "assets/images/gdn_poster.jpg?v=20261122_v112_new_trending",
    "genres": [
      "Biopic",
      "Drama",
      "History"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1489543"
  },
  {
    "key": "movie_418",
    "title": "418",
    "year": "2026",
    "age": "A 18+",
    "dur": "2h 05m",
    "desc": "Set in a medical college situated in a dread-stricken village, the gripping narrative confronts the rational science behind superstitions and the terrifying, superstitious truths lurking behind scientific reality. Starring Chaithra J Achar, Charan Lakkaraju, Preethi Pagadala, and Ramesh Indira. Directed by Kiran Nadagouda. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/movie_418_landscape.jpg?v=20261122_v112_new_trending",
    "poster": "assets/images/movie_418_poster.jpg?v=20261122_v112_new_trending",
    "genres": [
      "Horror",
      "Mystery",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1606527"
  },
  {
    "key": "steps",
    "title": "Steps",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "1h 45m",
    "desc": "After being blamed for disrupting the Royal Ball with a stolen magic wand, a misunderstood stepsister accidentally turns her world upside down and embarks on an unforgettable fantasy adventure to restore harmony. Starring the vocal talents of Ali Wong, Amanda Seyfried, Stephanie Hsu, and Nikki Glaser. Directed by Alyce Tzue. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/steps_landscape.jpg?v=20261122_v112_new_trending",
    "poster": "assets/images/steps_poster.jpg?v=20261122_v112_new_trending",
    "genres": [
      "Animation",
      "Fantasy",
      "Comedy"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "1595124"
  },
  {
    "key": "drishyam_the_conclusion",
    "title": "Drishyam: The Conclusion",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 45m",
    "desc": "Vijay Salgaonkar (Ajay Devgn) faces the ultimate reckoning in the electrifying final chapter of the iconic crime saga. As the past resurfaces and the law closes in, Vijay goes to unprecedented lengths to shield his family once and for all. Directed by Abhishek Pathak, starring Ajay Devgn, Tabu, Shriya Saran, Jaideep Ahlawat.",
    "hero": "assets/images/drishyam_landscape.jpg",
    "poster": "assets/images/drishyam_poster.jpg",
    "genres": [
      "Crime",
      "Thriller",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1269325"
  },
  {
    "key": "scene",
    "title": "Scene",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 25m",
    "desc": "Inbaraj, a retired police officer, is forced back into duty when a chilling new case mirrors one he closed years ago. Teamed up with a chaotic and unpredictable squad, the investigation spirals into high-stakes twists and dark secrets. Starring Suriya, Nazriya Nazim & Naslen.",
    "hero": "assets/images/movies/scene_landscape.jpg",
    "poster": "assets/images/movies/scene_poster.jpg",
    "genres": [
      "Crime",
      "Mystery",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1402181"
  },
  {
    "key": "mission_impossible_final_reckoning",
    "title": "Mission: Impossible – The Final Reckoning",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "2h 49m",
    "desc": "Ethan Hunt (Tom Cruise) and the IMF team race against time across the globe in an explosive final showdown against The Entity, where every choice carries ultimate consequences.",
    "hero": "assets/images/movies/mission_impossible_final_reckoning_landscape.jpg",
    "poster": "assets/images/movies/mission_impossible_final_reckoning_poster.jpg",
    "genres": [
      "Action",
      "Spy Thriller",
      "Adventure"
    ],
    "industry": "Hollywood Cinema",
    "quality": "4K UHD",
    "tmdbId": "575265"
  },
  {
    "key": "ak47",
    "title": "Aadarsha Kutumbam House No: 47 – AK47",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 29m",
    "desc": "Chittibabu (Venkatesh), a debt-ridden family man, hits a sudden ₹100 crore lottery jackpot and moves into a luxurious villa at House No. 47. But when a ruthless dacoit gang targets their new home, Chitti must unleash wit and courage to protect his family. Directed by Trivikram Srinivas, starring Venkatesh Daggubati & Srinidhi Shetty.",
    "hero": "assets/images/ak47_landscape.jpg",
    "poster": "assets/images/ak47_poster.jpg",
    "genres": [
      "Action",
      "Comedy",
      "Family Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1496785"
  },
  {
    "key": "daayra",
    "title": "Daayra",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 21m",
    "desc": "Raman (Prithviraj Sukumaran), a seasoned police officer with a controversial record of staged encounters and harsh interrogations, finds himself locked in an intense psychological battle as Ajooni (Kareena Kapoor Khan) relentlessly challenges his methods at every step. Directed by Meghna Gulzar, produced by Junglee Pictures & Pen Studios. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/daayra_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/daayra_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Crime",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1215889"
  },
  {
    "key": "vishwanath_and_sons",
    "title": "Vishwanath & Sons",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 41m",
    "desc": "A heartwarming and gripping drama chronicling the legacy of a distinguished family firm. When unexpected corporate rivals and interpersonal tensions threaten everything their patriarch built, a devoted son steps forward to reclaim honor and justice. Starring Suriya, Mamitha Baiju, Raveena Tandon. Directed by Venky Atluri. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/vishwanath_and_sons_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/vishwanath_and_sons_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Drama",
      "Romance",
      "Comedy"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1408162"
  },
  {
    "key": "gajab_raat",
    "title": "Gajab Raat",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 4m",
    "desc": "A gripping nocturnal thriller where an unexpected chain of events plunges an ordinary town into a maze of crime, suspense, and dark revelations before sunrise. Starring Manoj Bajpayee, Divya Dutta, Akshay Oberoi, Saqib Saleem. Directed by Ritesh Shah. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/gajab_raat_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/gajab_raat_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Thriller",
      "Crime"
    ],
    "industry": "Indian Cinema",
    "quality": "1080P HEVC",
    "tmdbId": "1453407"
  },
  {
    "key": "dilwali_diwali",
    "title": "Dilwali Diwali",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 1m",
    "desc": "A lighthearted festive comedy exploring the chaotic, humorous, and emotional mishaps of a vibrant Indian family gathering for Diwali celebrations. Starring Mihir Ahuja, Manoj Pahwa, Neelu Kohli. Directed by Ritesh Menon. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/dilwali_diwali_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/dilwali_diwali_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Comedy"
    ],
    "industry": "Indian Cinema",
    "quality": "1080P HEVC",
    "tmdbId": "1810711"
  },
  {
    "key": "mahavatar_narsimha",
    "title": "Mahavatar Narsimha",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "2h 11m",
    "desc": "An epic animated cinematic saga portraying the divine avatar of Lord Vishnu—Narasimha—and his supreme manifestation to vanquish the demonic king Hiranyakashipu and protect his devout follower Prahlada. Directed by Ashwin Kumar. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/mahavatar_narsimha_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/mahavatar_narsimha_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Animation",
      "Action",
      "Fantasy",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1383072"
  },
  {
    "key": "border_2",
    "title": "Border 2",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "3h 21m",
    "desc": "The grand military action sequel set against the backdrop of historical conflicts. A courageous battalion of Indian soldiers mounts an unyielding defense against overwhelming enemy forces, exemplifying ultimate valor, brotherhood, and patriotism. Starring Sunny Deol, Varun Dhawan, Diljit Dosanjh, Ahan Shetty. Directed by Anurag Singh. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/border_2_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/border_2_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Action",
      "Drama",
      "War"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1213898"
  },
  {
    "key": "ikkis",
    "title": "Ikkis",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 28m",
    "desc": "A deeply moving biographical war drama recounting the extraordinary bravery and sacrifice of Second Lieutenant Arun Khetarpal PVC, who fought heroically during the Battle of Basantar at the age of twenty-one. Starring Dharmendra, Jaideep Ahlawat, Agastya Nanda. Directed by Sriram Raghavan. Streamed in 1080P HEVC via Peachify.",
    "hero": "assets/images/ikkis_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/ikkis_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "History",
      "War",
      "Drama"
    ],
    "industry": "Indian Cinema",
    "quality": "1080P HEVC",
    "tmdbId": "1196946"
  },
  {
    "key": "guarding_stars",
    "title": "Guarding Stars",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 49m",
    "desc": "An engaging romantic comedy following a high-profile bodyguard tasked with protecting an eccentric international music star, only to find unexpected affection blossoming amidst chaos and spotlights. Starring Leighton Meester, Jared Padalecki, Andie MacDowell. Directed by Elizabeth Allen Rosenbaum. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/guarding_stars_landscape.jpg?v=20261120_v106_new_premieres",
    "poster": "assets/images/guarding_stars_poster.jpg?v=20261120_v106_new_premieres",
    "genres": [
      "Romance",
      "Comedy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1551025"
  },
  {
    "key": "verity",
    "title": "Verity",
    "year": "2026",
    "age": "A 18+",
    "dur": "1h 57m",
    "desc": "Lowen Ashleigh, hired to ghostwrite for best-selling author Verity Crawford, uncovers Verity's autobiographical notes, and becomes involved in what may prove to be a lethal conspiracy. Starring Dakota Johnson, Anne Hathaway, Josh Hartnett, Brady Wagner. Directed by Michael Showalter. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/verity_landscape.jpg",
    "poster": "assets/images/verity_poster.jpg",
    "genres": [
      "Mystery",
      "Thriller",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1283515"
  },
  {
    "key": "devil_wears_prada_2",
    "title": "The Devil Wears Prada 2",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 59m",
    "desc": "Andy Sachs returns to Runway as Miranda Priestly navigates a new media landscape and Runway's position within. The duo reconnect with former assistant Emily Charlton, now the head of a luxury brand that possesses funding which could ensure Runway's survival. Starring Meryl Streep, Anne Hathaway, Emily Blunt, Stanley Tucci. Directed by David Frankel. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/devil_wears_prada_2_landscape.jpg",
    "poster": "assets/images/devil_wears_prada_2_poster.jpg",
    "genres": [
      "Comedy",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1314481"
  },
  {
    "key": "obsession",
    "title": "Obsession",
    "year": "2026",
    "age": "A 18+",
    "dur": "1h 49m",
    "desc": "After breaking the mysterious 'One Wish Willow' to win his crush's heart, a hopeless romantic finds himself getting exactly what he asked for but soon discovers that some desires come at a dark, sinister price. Starring Michael Johnston, Inde Navarrette, Cooper Tomlinson, Megan Lawless. Directed by Curry Barker. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/obsession_landscape.jpg",
    "poster": "assets/images/obsession_poster.jpg",
    "genres": [
      "Horror",
      "Thriller"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1339713"
  },
  {
    "key": "backrooms",
    "title": "Backrooms",
    "year": "2026",
    "age": "A 18+",
    "dur": "1h 51m",
    "desc": "A strange doorway appears in the basement of a furniture showroom, leading into an endless maze of eerie, yellow-wallpapered corridors and sinister liminal spaces. Starring Chiwetel Ejiofor, Renate Reinsve, Finn Bennett, Lukita Maxwell. Directed by Kane Parsons. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/backrooms_landscape.jpg",
    "poster": "assets/images/backrooms_poster.jpg",
    "genres": [
      "Horror",
      "Mystery",
      "Sci-Fi"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1083381"
  },
  {
    "key": "moana",
    "title": "Moana",
    "year": "2026",
    "age": "U/A 7+",
    "dur": "1h 55m",
    "desc": "Teenage Moana answers the Ocean's call and, for the first time, voyages beyond the reef of her island of Motunui with infamous demigod Maui on an unforgettable journey to restore prosperity to her people. Starring Catherine Lagaʻaia, Dwayne Johnson, Rena Owen, John Tui. Directed by Thomas Kail. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/moana_landscape.jpg",
    "poster": "assets/images/moana_poster.jpg",
    "genres": [
      "Family",
      "Fantasy",
      "Adventure",
      "Comedy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1108427"
  },
  {
    "key": "scream_7",
    "title": "Scream 7",
    "year": "2026",
    "age": "A 18+",
    "dur": "1h 54m",
    "desc": "When a new Ghostface killer emerges in the quiet town where Sidney Prescott has built a new life, her darkest fears are realized as her daughter becomes the next target. Determined to protect her family, Sidney must face the horrors of her past to put an end to the bloodshed once and for all. Starring Neve Campbell, Isabel May, Courteney Cox, Jasmin Savoy Brown. Directed by Kevin Williamson. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/scream_7_landscape.jpg",
    "poster": "assets/images/scream_7_poster.jpg",
    "genres": [
      "Horror",
      "Mystery",
      "Crime"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1159559"
  },
  {
    "key": "man_with_the_bag",
    "title": "The Man with the Bag",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 58m",
    "desc": "Santa teams up with a former thief to pull off the greatest heist of his life and save Christmas. Starring Arnold Schwarzenegger, Alan Ritchson, Awkwafina. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/man_with_the_bag_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/man_with_the_bag_landscape.jpg?v=20261128_v184",
    "genres": [
      "Action",
      "Comedies"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1137888"
  },
  {
    "key": "violent_night_2",
    "title": "Violent Night 2",
    "year": "2026",
    "age": "A 18+",
    "dur": "2h 02m",
    "desc": "Santa Claus returns for another brutal holiday showdown. Starring David Harbour and Kristen Bell. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/violent_night_2_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/violent_night_2_landscape.jpg?v=20261128_v184",
    "genres": [
      "Action",
      "Thrillers",
      "Comedies"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1078446"
  },
  {
    "key": "jumanji_open_world",
    "title": "Jumanji: Open World",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 06m",
    "desc": "The Jumanji crew enters a sprawling new open-world realm. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/jumanji_open_world_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/jumanji_open_world_landscape.jpg?v=20261128_v184",
    "genres": [
      "Action",
      "Comedies",
      "Fantasy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1260649"
  },
  {
    "key": "avengers_doomsday",
    "title": "Avengers: Doomsday",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 45m",
    "desc": "Earth's Mightiest Heroes unite across the multiverse to face Victor Von Doom. Directed by the Russo Brothers. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/avengers_doomsday_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/avengers_doomsday_landscape.jpg?v=20261128_v184",
    "genres": [
      "Action",
      "Sci-Fi"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1003596"
  },
  {
    "key": "dune_part_three",
    "title": "Dune: Part Three",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 46m",
    "desc": "Denis Villeneuve concludes the Arrakis saga starring Timothée Chalamet and Zendaya. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/dune_part_three_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/dune_part_three_landscape.jpg?v=20261128_v184",
    "genres": [
      "Sci-Fi",
      "Dramas"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1170608"
  },
  {
    "key": "angry_birds_3",
    "title": "The Angry Birds Movie 3",
    "year": "2026",
    "age": "U",
    "dur": "1h 38m",
    "desc": "Red, Chuck, and Bomb embark on a brand-new animated family adventure. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/angry_birds_3_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/angry_birds_3_landscape.jpg?v=20261128_v184",
    "genres": [
      "Anime",
      "Children & Family",
      "Comedies"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1300926"
  },
  {
    "key": "artificial",
    "title": "Artificial",
    "year": "2026",
    "age": "U/A 16+",
    "dur": "2h 04m",
    "desc": "A gripping tech drama directed by Luca Guadagnino starring Andrew Garfield. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/artificial_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/artificial_landscape.jpg?v=20261128_v184",
    "genres": [
      "Dramas",
      "Thrillers"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1492198"
  },
  {
    "key": "mr_irrelevant",
    "title": "Mr. Irrelevant",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 56m",
    "desc": "The inspiring underdog sports drama starring David Corenswet. Streamed in 4K UHD via Peachify.",
    "hero": "assets/images/mr_irrelevant_landscape.jpg?v=20261128_v184",
    "poster": "assets/images/mr_irrelevant_landscape.jpg?v=20261128_v184",
    "genres": [
      "Sports",
      "Dramas"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1372443"
  },
  {
    "key": "dogs_christmas",
    "title": "A Dog's Perfect Christmas",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "A Dog's Perfect Christmas (2026) — Holiday, Family Comedy, Drama. Streamed in 1080P HEVC on Sandflix.",
    "hero": "assets/images/dogs_christmas_landscape.jpg",
    "poster": "assets/images/dogs_christmas_landscape.jpg",
    "genres": [
      "Holiday",
      "Family Comedy",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "1080P HEVC",
    "tmdbId": "1570488"
  },
  {
    "key": "dont_trouble",
    "title": "Don't Trouble the Trouble",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Don't Trouble the Trouble (2026) — Fantasy Comedy, Drama, Magic Adventure. Streamed in 1080P HEVC on Sandflix.",
    "hero": "assets/images/dont_trouble_landscape.jpg",
    "poster": "assets/images/dont_trouble_landscape.jpg",
    "genres": [
      "Fantasy Comedy",
      "Drama",
      "Magic Adventure"
    ],
    "industry": "Hollywood",
    "quality": "1080P HEVC",
    "tmdbId": "1261763"
  },
  {
    "key": "ramayana_rise_of_a_legend",
    "title": "Ramayana: Rise of a Legend",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Ramayana: Rise of a Legend (2026) — Mythology, Epic, Action. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/ramayana_rise_of_a_legend_landscape.jpg",
    "poster": "assets/images/movies/ramayana_rise_of_a_legend_poster.jpg",
    "genres": [
      "Mythology",
      "Epic",
      "Action"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "656908"
  },
  {
    "key": "mookuthi_amman_2",
    "title": "Mookuthi Amman 2",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Mookuthi Amman 2 (2026) — Fantasy, Comedy, Devotional. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/mookuthi_amman_2_landscape.jpg",
    "poster": "assets/images/movies/mookuthi_amman_2_poster.jpg",
    "genres": [
      "Fantasy",
      "Comedy",
      "Devotional"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1327835"
  },
  {
    "key": "om_chapter_1_udhiram",
    "title": "OM: Chapter 1 – Udhiram",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "OM: Chapter 1 – Udhiram (2026) — Action, Spy Thriller, Dhanush. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/om_chapter_1_udhiram_landscape.jpg",
    "poster": "assets/images/movies/om_chapter_1_udhiram_poster.jpg",
    "genres": [
      "Action",
      "Spy Thriller",
      "Dhanush"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1384528"
  },
  {
    "key": "mysaa",
    "title": "Mysaa",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Mysaa (2026) — Action, Drama, Rashmika Mandanna. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/mysaa_landscape.jpg",
    "poster": "assets/images/movies/mysaa_poster.jpg",
    "genres": [
      "Action",
      "Drama",
      "Rashmika Mandanna"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1504630"
  },
  {
    "key": "gunmaaster_g9",
    "title": "Gunmaaster G9",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Gunmaaster G9 (2026) — Action, Thriller, Emraan Hashmi. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/gunmaaster_g9_landscape.jpg",
    "poster": "assets/images/movies/gunmaaster_g9_poster.jpg",
    "genres": [
      "Action",
      "Thriller",
      "Emraan Hashmi"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1510775"
  },
  {
    "key": "mirzapur_the_movie",
    "title": "Mirzapur: The Movie",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Mirzapur: The Movie (2026) — Crime, Action, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/mirzapur_the_movie_landscape.jpg",
    "poster": "assets/images/movies/mirzapur_the_movie_poster.jpg",
    "genres": [
      "Crime",
      "Action",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1378537"
  },
  {
    "key": "bharat_desh_hai_mera",
    "title": "Bharat Desh Hai Mera",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Bharat Desh Hai Mera (2026) — Drama, Patriotic, Hindi. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/bharat_desh_hai_mera_landscape.jpg",
    "poster": "assets/images/movies/bharat_desh_hai_mera_poster.jpg",
    "genres": [
      "Drama",
      "Patriotic",
      "Hindi"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1774411"
  },
  {
    "key": "yeh_prem_mol_liya",
    "title": "Yeh Prem Mol Liya",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Yeh Prem Mol Liya (2026) — Romance, Drama, Hindi. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/yeh_prem_mol_liya_landscape.jpg",
    "poster": "assets/images/movies/yeh_prem_mol_liya_poster.jpg",
    "genres": [
      "Romance",
      "Drama",
      "Hindi"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1209723"
  },
  {
    "key": "hunger_games_sunrise",
    "title": "The Hunger Games: Sunrise on the Reaping",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Hunger Games: Sunrise on the Reaping (2026) — Sci-Fi, Action, Adventure. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/hunger_games_sunrise_landscape.jpg",
    "poster": "assets/images/movies/hunger_games_sunrise_poster.jpg",
    "genres": [
      "Sci-Fi",
      "Action",
      "Adventure"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1300968"
  },
  {
    "key": "social_reckoning",
    "title": "The Social Reckoning",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Social Reckoning (2026) — Drama, Biography, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/social_reckoning_landscape.jpg",
    "poster": "assets/images/movies/social_reckoning_poster.jpg",
    "genres": [
      "Drama",
      "Biography",
      "Thriller"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1281331"
  },
  {
    "key": "cat_in_the_hat",
    "title": "The Cat in the Hat",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Cat in the Hat (2026) — Animation, Family, Comedy. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies/cat_in_the_hat_landscape.png",
    "poster": "assets/images/movies/cat_in_the_hat_poster.png",
    "genres": [
      "Animation",
      "Family",
      "Comedy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1117898"
  },
  {
    "key": "beekeeper_2",
    "title": "The Beekeeper 2",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Beekeeper 2 (2027) — Action, Thriller, Jason Statham. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/beekeeper_2_landscape.jpg",
    "poster": "assets/images/movies2027/beekeeper_2_poster.jpg",
    "genres": [
      "Action",
      "Thriller",
      "Jason Statham"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1440769"
  },
  {
    "key": "children_of_blood_and_bone",
    "title": "Children of Blood and Bone",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Children of Blood and Bone (2027) — Fantasy, Adventure, Epic. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/children_of_blood_and_bone_landscape.jpg",
    "poster": "assets/images/movies2027/children_of_blood_and_bone_poster.jpg",
    "genres": [
      "Fantasy",
      "Adventure",
      "Epic"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "621304"
  },
  {
    "key": "golmaal_5",
    "title": "Golmaal 5",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Golmaal 5 (2027) — Comedy, Action, Rohit Shetty. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/golmaal_5_landscape.jpg",
    "poster": "assets/images/movies2027/golmaal_5_poster.jpg",
    "genres": [
      "Comedy",
      "Action",
      "Rohit Shetty"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1214368"
  },
  {
    "key": "mahakali",
    "title": "Mahakali",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Mahakali (2027) — Mythology, Superhero, PVCU. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/mahakali_landscape.jpg",
    "poster": "assets/images/movies2027/mahakali_poster.jpg",
    "genres": [
      "Mythology",
      "Superhero",
      "PVCU"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1370456"
  },
  {
    "key": "pride_of_bharat_shivaji",
    "title": "The Pride of Bharat: Chhatrapati Shivaji Maharaj",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Pride of Bharat: Chhatrapati Shivaji Maharaj (2027) — Historical, Epic, Action. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/pride_of_bharat_shivaji_landscape.jpg",
    "poster": "assets/images/movies2027/pride_of_bharat_shivaji_poster.jpg",
    "genres": [
      "Historical",
      "Epic",
      "Action"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1263040"
  },
  {
    "key": "love_and_war",
    "title": "Love & War",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Love & War (2027) — Romance, Drama, Sanjay Leela Bhansali. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/love_and_war_landscape.jpg",
    "poster": "assets/images/movies2027/love_and_war_poster.jpg",
    "genres": [
      "Romance",
      "Drama",
      "Sanjay Leela Bhansali"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1235057"
  },
  {
    "key": "operation_tral",
    "title": "Operation Tral",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Operation Tral (2027) — Action, Military, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/operation_tral_landscape.jpg",
    "poster": "assets/images/movies2027/operation_tral_poster.jpg",
    "genres": [
      "Action",
      "Military",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1652778"
  },
  {
    "key": "maserati_the_brothers",
    "title": "Maserati: The Brothers",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Maserati: The Brothers (2027) — Biography, Drama, Racing. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/maserati_the_brothers_landscape.jpg",
    "poster": "assets/images/movies2027/maserati_the_brothers_poster.jpg",
    "genres": [
      "Biography",
      "Drama",
      "Racing"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1096831"
  },
  {
    "key": "silaa",
    "title": "Silaa",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Silaa (2027) — Action, Romance, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/silaa_landscape.jpg",
    "poster": "assets/images/movies2027/silaa_poster.jpg",
    "genres": [
      "Action",
      "Romance",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1489402"
  },
  {
    "key": "g2_goodachari_2",
    "title": "G2 (Goodachari 2)",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "G2 (Goodachari 2) (2027) — Spy Thriller, Action, Adivi Sesh. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/g2_goodachari_2_landscape.jpg",
    "poster": "assets/images/movies2027/g2_goodachari_2_poster.jpg",
    "genres": [
      "Spy Thriller",
      "Action",
      "Adivi Sesh"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "811946"
  },
  {
    "key": "ice_age_boiling_point",
    "title": "Ice Age: Boiling Point",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Ice Age: Boiling Point (2027) — Animation, Adventure, Comedy. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/ice_age_boiling_point_landscape.jpg",
    "poster": "assets/images/movies2027/ice_age_boiling_point_poster.jpg",
    "genres": [
      "Animation",
      "Adventure",
      "Comedy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1384758"
  },
  {
    "key": "narnia_magicians_nephew",
    "title": "Narnia: The Magician's Nephew",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Narnia: The Magician's Nephew (2027) — Fantasy, Adventure, Greta Gerwig. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/narnia_magicians_nephew_landscape.jpg",
    "poster": "assets/images/movies2027/narnia_magicians_nephew_poster.jpg",
    "genres": [
      "Fantasy",
      "Adventure",
      "Greta Gerwig"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1147572"
  },
  {
    "key": "naagzilla",
    "title": "Naagzilla",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Naagzilla (2027) — Fantasy, Comedy, Kartik Aaryan. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/naagzilla_landscape.jpg",
    "poster": "assets/images/movies2027/naagzilla_poster.jpg",
    "genres": [
      "Fantasy",
      "Comedy",
      "Kartik Aaryan"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1411327"
  },
  {
    "key": "cocomelon_the_movie",
    "title": "Cocomelon: The Movie",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Cocomelon: The Movie (2027) — Animation, Family, Musical. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/cocomelon_the_movie_landscape.jpg",
    "poster": "assets/images/movies2027/cocomelon_the_movie_poster.jpg",
    "genres": [
      "Animation",
      "Family",
      "Musical"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1480503"
  },
  {
    "key": "mupapa",
    "title": "Mupapa",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Mupapa (2027) — Drama, Comedy. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/mupapa_landscape.jpg",
    "poster": "assets/images/movies2027/mupapa_poster.jpg",
    "genres": [
      "Drama",
      "Comedy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1423254"
  },
  {
    "key": "thomas_crown_affair",
    "title": "The Thomas Crown Affair",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Thomas Crown Affair (2027) — Heist, Thriller, Romance. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/thomas_crown_affair_landscape.jpg",
    "poster": "assets/images/movies2027/thomas_crown_affair_poster.jpg",
    "genres": [
      "Heist",
      "Thriller",
      "Romance"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "615121"
  },
  {
    "key": "force_3",
    "title": "Force 3",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Force 3 (2027) — Action, Thriller, John Abraham. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/force_3_landscape.jpg",
    "poster": "assets/images/movies2027/force_3_poster.jpg",
    "genres": [
      "Action",
      "Thriller",
      "John Abraham"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1540136"
  },
  {
    "key": "fauzi",
    "title": "Fauzi",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Fauzi (2027) — Period Action, Drama, Prabhas. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/fauzi_landscape.jpg",
    "poster": "assets/images/movies2027/fauzi_poster.jpg",
    "genres": [
      "Period Action",
      "Drama",
      "Prabhas"
    ],
    "industry": "South Indian",
    "quality": "4K UHD",
    "tmdbId": "1257973"
  },
  {
    "key": "sonic_4",
    "title": "Sonic the Hedgehog 4",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Sonic the Hedgehog 4 (2027) — Action, Adventure, Family. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/sonic_4_landscape.jpg",
    "poster": "assets/images/movies2027/sonic_4_poster.jpg",
    "genres": [
      "Action",
      "Adventure",
      "Family"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1401586"
  },
  {
    "key": "godzilla_x_kong_supernova",
    "title": "Godzilla x Kong: Supernova",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Godzilla x Kong: Supernova (2027) — Sci-Fi, Monster, Action. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/godzilla_x_kong_supernova_landscape.jpg",
    "poster": "assets/images/movies2027/godzilla_x_kong_supernova_poster.jpg",
    "genres": [
      "Sci-Fi",
      "Monster",
      "Action"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1288438"
  },
  {
    "key": "beparwah",
    "title": "Beparwah",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Beparwah (2027) — Action, Drama, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/beparwah_landscape.jpg",
    "poster": "assets/images/movies2027/beparwah_poster.jpg",
    "genres": [
      "Action",
      "Drama",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1554131"
  },
  {
    "key": "legend_of_zelda",
    "title": "The Legend of Zelda",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Legend of Zelda (2027) — Fantasy, Adventure, Nintendo. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/legend_of_zelda_landscape.jpg",
    "poster": "assets/images/movies2027/legend_of_zelda_poster.jpg",
    "genres": [
      "Fantasy",
      "Adventure",
      "Nintendo"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1177369"
  },
  {
    "key": "not_alone",
    "title": "Not Alone",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Not Alone (2027) — Thriller, Sci-Fi, Drama. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/not_alone_landscape.jpg",
    "poster": "assets/images/movies2027/not_alone_poster.jpg",
    "genres": [
      "Thriller",
      "Sci-Fi",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1718699"
  },
  {
    "key": "dada_sourav_ganguly",
    "title": "Dada: The Sourav Ganguly Story",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Dada: The Sourav Ganguly Story (2027) — Biography, Sports, Cricket. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/dada_sourav_ganguly_landscape.jpg",
    "poster": "assets/images/movies2027/dada_sourav_ganguly_poster.jpg",
    "genres": [
      "Biography",
      "Sports",
      "Cricket"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1134437"
  },
  {
    "key": "star_wars_starfighter",
    "title": "Star Wars: Starfighter",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Star Wars: Starfighter (2027) — Sci-Fi, Action, Star Wars. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/star_wars_starfighter_landscape.jpg",
    "poster": "assets/images/movies2027/star_wars_starfighter_poster.jpg",
    "genres": [
      "Sci-Fi",
      "Action",
      "Star Wars"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1417668"
  },
  {
    "key": "samuk",
    "title": "Samuk",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Samuk (2027) — Drama, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/samuk_landscape.jpg",
    "poster": "assets/images/movies2027/samuk_poster.jpg",
    "genres": [
      "Drama",
      "Thriller"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1701275"
  },
  {
    "key": "how_to_train_your_dragon_2",
    "title": "How to Train Your Dragon 2",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "How to Train Your Dragon 2 (2027) — Fantasy, Adventure, Family. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/how_to_train_your_dragon_2_landscape.jpg",
    "poster": "assets/images/movies2027/how_to_train_your_dragon_2_poster.jpg",
    "genres": [
      "Fantasy",
      "Adventure",
      "Family"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1458319"
  },
  {
    "key": "spiderman_beyond_spiderverse",
    "title": "Spider-Man: Beyond the Spider-Verse",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Spider-Man: Beyond the Spider-Verse (2027) — Animation, Action, Marvel. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/spiderman_beyond_spiderverse_landscape.jpg",
    "poster": "assets/images/movies2027/spiderman_beyond_spiderverse_poster.jpg",
    "genres": [
      "Animation",
      "Action",
      "Marvel"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "911916"
  },
  {
    "key": "shrek_5",
    "title": "Shrek 5",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Shrek 5 (2027) — Animation, Comedy, Family. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/shrek_5_landscape.jpg",
    "poster": "assets/images/movies2027/shrek_5_poster.jpg",
    "genres": [
      "Animation",
      "Comedy",
      "Family"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "421892"
  },
  {
    "key": "superman_man_of_tomorrow",
    "title": "Superman: Man of Tomorrow",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Superman: Man of Tomorrow (2027) — Action, Sci-Fi, DC Studios. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/superman_man_of_tomorrow_landscape.jpg",
    "poster": "assets/images/movies2027/superman_man_of_tomorrow_poster.jpg",
    "genres": [
      "Action",
      "Sci-Fi",
      "DC Studios"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1523140"
  },
  {
    "key": "a_quiet_place_part_3",
    "title": "A Quiet Place Part III",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "A Quiet Place Part III (2027) — Horror, Sci-Fi, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/a_quiet_place_part_3_landscape.jpg",
    "poster": "assets/images/movies2027/a_quiet_place_part_3_poster.jpg",
    "genres": [
      "Horror",
      "Sci-Fi",
      "Thriller"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1324923"
  },
  {
    "key": "minecraft_movie_squared",
    "title": "A Minecraft Movie Squared",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "A Minecraft Movie Squared (2027) — Adventure, Comedy, Family. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/minecraft_movie_squared_landscape.jpg",
    "poster": "assets/images/movies2027/minecraft_movie_squared_poster.jpg",
    "genres": [
      "Adventure",
      "Comedy",
      "Family"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1461519"
  },
  {
    "key": "bluey_the_movie",
    "title": "Bluey: The Movie",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Bluey: The Movie (2027) — Animation, Family, Comedy. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/bluey_the_movie_landscape.jpg",
    "poster": "assets/images/movies2027/bluey_the_movie_poster.jpg",
    "genres": [
      "Animation",
      "Family",
      "Comedy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1403836"
  },
  {
    "key": "the_great_beyond",
    "title": "The Great Beyond",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Great Beyond (2027) — Sci-Fi, Adventure, Drama. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/the_great_beyond_landscape.jpg",
    "poster": "assets/images/movies2027/the_great_beyond_poster.jpg",
    "genres": [
      "Sci-Fi",
      "Adventure",
      "Drama"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1288211"
  },
  {
    "key": "chauhaan",
    "title": "Chauhaan",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Chauhaan (2027) — Historical, Action, Epic. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/chauhaan_landscape.jpg",
    "poster": "assets/images/movies2027/chauhaan_poster.jpg",
    "genres": [
      "Historical",
      "Action",
      "Epic"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1720742"
  },
  {
    "key": "spirit_2027",
    "title": "Spirit",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Spirit (2027) — Action, Crime, Prabhas. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/spirit_2027_landscape.jpg",
    "poster": "assets/images/movies2027/spirit_2027_poster.jpg",
    "genres": [
      "Action",
      "Crime",
      "Prabhas"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "881903"
  },
  {
    "key": "frozen_3",
    "title": "Frozen III",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Frozen III (2027) — Animation, Fantasy, Disney. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/frozen_3_landscape.jpg",
    "poster": "assets/images/movies2027/frozen_3_poster.jpg",
    "genres": [
      "Animation",
      "Fantasy",
      "Disney"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1024604"
  },
  {
    "key": "gremlins_3",
    "title": "Gremlins 3",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Gremlins 3 (2027) — Horror, Comedy, Fantasy. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/gremlins_3_landscape.jpg",
    "poster": "assets/images/movies2027/gremlins_3_poster.jpg",
    "genres": [
      "Horror",
      "Comedy",
      "Fantasy"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1423577"
  },
  {
    "key": "tumbbad_2",
    "title": "Tumbbad 2",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Tumbbad 2 (2027) — Horror, Mythology, Thriller. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/tumbbad_2_landscape.jpg",
    "poster": "assets/images/movies2027/tumbbad_2_poster.jpg",
    "genres": [
      "Horror",
      "Mythology",
      "Thriller"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1356563"
  },
  {
    "key": "avengers_secret_wars",
    "title": "Avengers: Secret Wars",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Avengers: Secret Wars (2027) — Action, Sci-Fi, Marvel Studios. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/avengers_secret_wars_landscape.jpg",
    "poster": "assets/images/movies2027/avengers_secret_wars_poster.jpg",
    "genres": [
      "Action",
      "Sci-Fi",
      "Marvel Studios"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1003598"
  },
  {
    "key": "lotr_hunt_for_gollum",
    "title": "The Lord of the Rings: The Hunt for Gollum",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "The Lord of the Rings: The Hunt for Gollum (2027) — Fantasy, Adventure, Epic. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/lotr_hunt_for_gollum_landscape.jpg",
    "poster": "assets/images/movies2027/lotr_hunt_for_gollum_poster.jpg",
    "genres": [
      "Fantasy",
      "Adventure",
      "Epic"
    ],
    "industry": "Hollywood",
    "quality": "4K UHD",
    "tmdbId": "1090869"
  },
  {
    "key": "maha_munjya",
    "title": "Maha Munjya",
    "year": "2027",
    "age": "U/A 13+",
    "dur": "2h 15m",
    "desc": "Maha Munjya (2027) — Horror, Comedy, Maddock. Streamed in 4K UHD on Sandflix.",
    "hero": "assets/images/movies2027/maha_munjya_landscape.jpg",
    "poster": "assets/images/movies2027/maha_munjya_poster.jpg",
    "genres": [
      "Horror",
      "Comedy",
      "Maddock"
    ],
    "industry": "Indian Cinema",
    "quality": "4K UHD",
    "tmdbId": "1382950"
  },
  {
    "key": "chainsaw_reze_arc",
    "title": "Chainsaw Man: Reze Arc",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "Chainsaw Man: Reze Arc (2025) — Anime, Action, Dark Fantasy. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Action",
      "Dark Fantasy"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "1218925"
  },
  {
    "key": "scarlet_anime",
    "title": "Scarlet",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "Scarlet (2025) — Anime, Fantasy, Adventure. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Fantasy",
      "Adventure"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "1406657"
  },
  {
    "key": "doraemon_undersea_devil",
    "title": "Doraemon: Nobita and the New Castle of the Undersea Devil",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "Doraemon: Nobita and the New Castle of the Undersea Devil (2026) — Anime, Family, Adventure. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Family",
      "Adventure"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "1542261"
  },
  {
    "key": "naruto_blood_prison",
    "title": "Naruto Shippuden: Blood Prison",
    "year": "2011",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "Naruto Shippuden: Blood Prison (2011) — Anime, Action, Adventure. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Action",
      "Adventure"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "75624"
  },
  {
    "key": "naruto_road_to_ninja",
    "title": "Road to Ninja: Naruto the Movie",
    "year": "2012",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "Road to Ninja: Naruto the Movie (2012) — Anime, Action, Fantasy. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Action",
      "Fantasy"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "118406"
  },
  {
    "key": "mononoke_curse_of_serpent",
    "title": "Mononoke: The Curse of the Serpent",
    "year": "2025",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "Mononoke: The Curse of the Serpent (2025) — Anime, Mystery, Horror. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Mystery",
      "Horror"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "1322562"
  },
  {
    "key": "the_ribbon_hero",
    "title": "The Ribbon Hero",
    "year": "2026",
    "age": "U/A 13+",
    "dur": "1h 55m",
    "desc": "The Ribbon Hero (2026) — Anime, Action, Adventure. Streamed in HD / 4K UHD on Sandflix.",
    "hero": "assets/images/hero_banner_hd.jpg",
    "poster": "assets/images/hero_banner_hd.jpg",
    "genres": [
      "Anime",
      "Action",
      "Adventure"
    ],
    "industry": "Anime",
    "quality": "4K UHD",
    "tmdbId": "1679730"
  }
];
window.sandflixCatalog = sandflixCatalog;

/* =========================================================================
   SANDFLIX INDEPENDENT DUAL SEARCH ENGINES (PC & MOBILE)
   PC/Laptop: Official Netflix Navbar Search Widget + Expandable Canvas
   Mobile: Dedicated Mobile Search Page with Sticky Hero Bar & Instant 2-Col Grid
   ========================================================================= */

// --- Unified Search Catalog Builder (Movies + Shows + Anime) ---
function getUnifiedSearchCatalog() {
  const list = [];
  const seen = new Set();

  // 1. All Movies (155+ titles from sandflixCatalog)
  if (Array.isArray(sandflixCatalog)) {
    sandflixCatalog.forEach((m) => {
      if (!m || !m.key || seen.has('m:' + m.key)) return;
      seen.add('m:' + m.key);
      const isAnime = (m.industry === 'Anime') || (Array.isArray(m.genres) && m.genres.some(g => /anime/i.test(g)));
      list.push(Object.assign({ kind: isAnime ? 'anime' : 'movie' }, m));
    });
  }

  // 2. All TV Shows & Web Series (from window.SANDFLIX_SHOWS_DB)
  const showsDb = window.SANDFLIX_SHOWS_DB || {};
  Object.keys(showsDb).forEach((sKey) => {
    const s = showsDb[sKey];
    if (!s || !s.key || seen.has('s:' + s.key)) return;
    seen.add('s:' + s.key);
    const genresArr = String(s.genres || 'TV Show • Drama').split('•').map(g => g.trim()).filter(Boolean);
    list.push({
      key: s.key,
      tmdbId: String(s.tmdb || ''),
      season: s.season || 1,
      embedType: s.embedType || 'tv',
      kind: 'show',
      title: s.shortTitle || s.title,
      year: String(s.year || '2026'),
      age: s.age || 'U/A 13+',
      dur: s.seasonLabel || 'TV Series',
      desc: s.desc || (s.title + ' — Stream full seasons on Sandflix Shows.'),
      hero: s.landscape || s.poster || 'assets/images/drishyam_landscape.jpg',
      poster: s.poster || s.landscape || 'assets/images/drishyam_poster.jpg',
      genres: genresArr.length ? genresArr : ['TV Show'],
      industry: 'TV Shows',
      quality: '4K UHD'
    });
  });

  // 3. All Anime Titles (from window.SANDFLIX_ANIME_SEARCH_ITEMS)
  const animeItems = Array.isArray(window.SANDFLIX_ANIME_SEARCH_ITEMS) ? window.SANDFLIX_ANIME_SEARCH_ITEMS : [];
  animeItems.forEach((a) => {
    if (!a || !a.key || seen.has('m:' + a.key) || seen.has('a:' + a.key)) return;
    seen.add('a:' + a.key);
    list.push(Object.assign({ kind: 'anime' }, a));
  });

  return list;
}
window.getUnifiedSearchCatalog = getUnifiedSearchCatalog;

// --- Shared Search Card HTML Builder (Movies, Shows & Anime) ---
function escSearchAttr(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}
function escSearchHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSearchCardHtml(item) {
  const safeTitle = escSearchHtml(item.title || 'Title');
  const jsKey = escSearchAttr(item.key || '');
  const jsTitle = escSearchAttr((item.title || '') + (item.year ? ` (${item.year})` : ''));
  const genresText = Array.isArray(item.genres) ? item.genres.join(' • ') : String(item.genres || 'Cinema');
  const isShow = item.kind === 'show';

  let playAction = `openNetflixBlackPlayer('${jsKey}')`;
  let infoAction = `openMovieDetailsModal('${jsKey}')`;
  if (isShow) {
    if (item.embedType === 'movie' && item.tmdbId) {
      playAction = `openEmbedPlayer('${escSearchAttr(item.tmdbId)}', '${jsTitle}', 1, '${jsKey}')`;
    } else if (item.tmdbId && typeof window.openShowEpisodePlayer === 'function') {
      playAction = `openShowEpisodePlayer('${escSearchAttr(item.tmdbId)}', ${parseInt(item.season, 10) || 1}, 1, '${jsTitle} — S${parseInt(item.season, 10) || 1} E1')`;
    } else {
      playAction = `openShowDetailsModal('${jsKey}')`;
    }
    infoAction = `openShowDetailsModal('${jsKey}')`;
  } else if (item.key !== 'part1' && item.tmdbId) {
    const srv = (typeof SANDFLIX_EMBED_MOVIES !== 'undefined' && SANDFLIX_EMBED_MOVIES[item.key] && SANDFLIX_EMBED_MOVIES[item.key].embedUrl) ? 1 : 1;
    playAction = `openEmbedPlayer('${escSearchAttr(item.tmdbId)}', '${jsTitle}', ${srv}, '${jsKey}')`;
  }

  const tagLabel = isShow ? 'SHOW' : (item.kind === 'anime' ? 'ANIME' : (item.quality || '4K UHD'));

  return `
    <article class="n-card compact search-card official-master-card" onclick="${playAction}" title="Play ${safeTitle} (${escSearchHtml(item.year || '2026')})">
      <div class="n-card-thumb">
        <img src="${escSearchHtml(item.hero || '')}" data-poster="${escSearchHtml(item.poster || item.hero || '')}" alt="${safeTitle}" loading="lazy" decoding="async" />
        <span class="n-card-quality-tag">${escSearchHtml(tagLabel)}</span>

        <div class="n-card-overlay">
          <div class="n-card-actions">
            <button class="n-btn-circle play" onclick="event.stopPropagation(); ${playAction};" title="Play">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>
            </button>
            <button class="n-btn-circle" onclick="event.stopPropagation(); toggleMyList(this);" title="My List">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
            <button class="n-btn-circle" onclick="event.stopPropagation(); alert('Added to Liked list!');" title="Like">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
            </button>
            <button class="n-btn-circle chevron" onclick="event.stopPropagation(); ${infoAction};" title="More Info">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <div class="n-card-info">
            <h4 class="n-movie-name">${safeTitle}</h4>
            <p class="n-card-genres">${escSearchHtml(genresText)} &bull; ${escSearchHtml(item.year || '2026')}</p>
          </div>
        </div>
      </div>
    </article>
  `;
}

// --- DESKTOP SEARCH STATE & FUNCTIONS ---
let desktopSearchQuery = '';
let desktopSearchPill = 'all';
let prevPageBeforeDesktopSearch = 'home';

function filterMoviesList(catalog, query, category) {
  let list = Array.isArray(catalog) ? catalog : [];
  const hasGenre = (m, rx) => Array.isArray(m.genres) && m.genres.some(g => rx.test(String(g || '')));
  const txt = (m) => `${m.title || ''} ${m.desc || ''} ${m.industry || ''} ${m.quality || ''}`.toLowerCase();

  if (category === 'trending') {
    list = list.filter(m => [
      'part1', 'coolie', 'dhurandhar', 'jailer_2', 'the_odyssey',
      'michael', 'mario_galaxy', 'minions_monsters', 'mortal_kombat_2',
      'kartavya', 'gandhari', 'toaster',
      'disclosure_day', 'pushpa2', 'chhaava', 'drishyam_the_conclusion', 'ranabaali', 'from_s4', 'kapil_show_s5'
    ].includes(m.key));
  } else if (category === 'shows') {
    list = list.filter(m => m.kind === 'show');
  } else if (category === 'anime') {
    list = list.filter(m => m.kind === 'anime' || m.industry === 'Anime' || hasGenre(m, /anime/i));
  } else if (category === 'action') {
    list = list.filter(m => hasGenre(m, /action/i) || /action|mass/.test(txt(m)));
  } else if (category === 'hollywood') {
    list = list.filter(m => (m.industry || '').toLowerCase().includes('hollywood') || /hollywood|universal|warner/.test(txt(m)));
  } else if (category === 'south') {
    list = list.filter(m => (m.industry || '').toLowerCase().includes('south') || /south indian|tamil|telugu/.test(txt(m)));
  } else if (category === '4k') {
    list = list.filter(m => m.quality === '4K UHD' || txt(m).includes('4k'));
  } else if (category === 'animation') {
    list = list.filter(m => hasGenre(m, /animation|anime/i) || /animation|pixar|nintendo|anime/.test(txt(m)));
  } else if (category === 'comedy') {
    list = list.filter(m => hasGenre(m, /comed/i) || txt(m).includes('comedy'));
  }

  if (query) {
    const q = String(query).toLowerCase();
    list = list.filter(m => {
      return String(m.title || '').toLowerCase().includes(q) ||
             String(m.desc || '').toLowerCase().includes(q) ||
             (Array.isArray(m.genres) && m.genres.some(g => String(g || '').toLowerCase().includes(q))) ||
             String(m.year || '').includes(q) ||
             String(m.industry || '').toLowerCase().includes(q) ||
             String(m.kind || '').toLowerCase().includes(q);
    });
  }
  return list;
}

function handleDesktopSearchInput(val) {
  desktopSearchQuery = (val || '').trim();

  const dInput = document.getElementById('desktopSearchInput');
  const dClear = document.getElementById('desktopSearchClear');

  const hasVal = desktopSearchQuery.length > 0;
  if (dClear) dClear.style.display = hasVal ? 'flex' : 'none';

  // If user types on desktop navbar, open search view
  if (hasVal) {
    const cur = getCurrentActivePage();
    if (cur !== 'search') {
      prevPageBeforeDesktopSearch = cur;
      switchPage('search');
      if (dInput) setTimeout(() => dInput.focus(), 60);
    }
  }

  applyDesktopSearchFilter();
}

function clearDesktopSearch() {
  desktopSearchQuery = '';
  const dInput = document.getElementById('desktopSearchInput');
  const dClear = document.getElementById('desktopSearchClear');

  if (dInput) {
    dInput.value = '';
    dInput.focus();
  }
  if (dClear) dClear.style.display = 'none';

  applyDesktopSearchFilter();
}

function filterDesktopSearchByPill(pill, btnEl) {
  desktopSearchPill = pill;
  document.querySelectorAll('#desktopSearchFilterPills .n-search-pill').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  applyDesktopSearchFilter();
}

function quickDesktopSearchTag(tagName) {
  const dInput = document.getElementById('desktopSearchInput');
  if (dInput) dInput.value = tagName;
  handleDesktopSearchInput(tagName);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyDesktopSearchFilter() {
  const results = filterMoviesList(getUnifiedSearchCatalog(), desktopSearchQuery, desktopSearchPill);
  renderDesktopSearchResults(results, desktopSearchQuery);
}

function renderDesktopSearchResults(results, query) {
  const grid = document.getElementById('desktopSearchResultsGrid');
  const heading = document.getElementById('desktopSearchResultsHeading');
  const badge = document.getElementById('desktopSearchResultsBadge');
  const emptyState = document.getElementById('desktopSearchEmptyState');
  const highlight = document.getElementById('desktopEmptyQueryHighlight');

  if (heading && badge) {
    if (query) {
      heading.textContent = `Results for "${query}"`;
      badge.textContent = `${results.length} ${results.length === 1 ? 'Title' : 'Titles'}`;
    } else {
      heading.textContent = desktopSearchPill === 'all' ? 'All Titles' : `${desktopSearchPill.toUpperCase()} Titles`;
      badge.textContent = `${results.length} Titles`;
    }
  }

  if (results.length === 0) {
    if (grid) grid.style.display = 'none';
    if (emptyState) {
      emptyState.style.display = 'flex';
      if (highlight) highlight.textContent = `"${query}"`;
    }
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (grid) {
    grid.style.display = 'grid';
    grid.innerHTML = results.map(item => buildSearchCardHtml(item)).join('');
  }
}

function toggleNetflixSearch(event) {
  if (event) event.stopPropagation();
  const widget = document.getElementById('netflixSearchWidget');
  const dInput = document.getElementById('desktopSearchInput');
  if (!widget) return;

  if (widget.classList.contains('open')) {
    if (dInput && dInput.value.trim() !== '') {
      switchPage('search');
    } else {
      widget.classList.remove('open');
    }
  } else {
    widget.classList.add('open');
    if (dInput) {
      setTimeout(() => dInput.focus(), 150);
    }
    const curActive = getCurrentActivePage();
    if (curActive !== 'search') prevPageBeforeDesktopSearch = curActive;
  }
}

function handleDesktopSearchKeyDown(event) {
  if (event.key === 'Escape') {
    const widget = document.getElementById('netflixSearchWidget');
    const dInput = document.getElementById('desktopSearchInput');
    if (dInput) dInput.value = '';
    if (widget) widget.classList.remove('open');
    clearDesktopSearch();
    if (prevPageBeforeDesktopSearch && prevPageBeforeDesktopSearch !== 'search') {
      switchPage(prevPageBeforeDesktopSearch);
    }
  } else if (event.key === 'Enter') {
    event.preventDefault();
    switchPage('search');
  }
}

// --- MOBILE SEARCH STATE & FUNCTIONS ---
let mobileSearchQuery = '';
let mobileSearchCategory = 'all';

function handleMobileSearchInput(val) {
  mobileSearchQuery = (val || '').trim();
  const mClear = document.getElementById('mobileSearchClear');
  if (mClear) mClear.style.display = mobileSearchQuery ? 'flex' : 'none';
  applyMobileSearchFilter();
}

function clearMobileSearch() {
  mobileSearchQuery = '';
  const mInput = document.getElementById('mobileSearchInput');
  const mClear = document.getElementById('mobileSearchClear');
  if (mInput) {
    mInput.value = '';
    mInput.focus();
  }
  if (mClear) mClear.style.display = 'none';
  applyMobileSearchFilter();
}

function filterMobileSearchCategory(cat, btnEl) {
  mobileSearchCategory = cat;
  document.querySelectorAll('#mobileSearchFilterPills .s-pill').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  applyMobileSearchFilter();
}

function applyMobileSearchFilter() {
  const results = filterMoviesList(getUnifiedSearchCatalog(), mobileSearchQuery, mobileSearchCategory);
  renderMobileSearchResults(results, mobileSearchQuery);
}

function renderMobileSearchResults(results, query) {
  const grid = document.getElementById('mobileSearchResultsGrid');
  const title = document.getElementById('mobileSearchStatusTitle');
  const badge = document.getElementById('mobileSearchStatusBadge');
  const emptyState = document.getElementById('mobileSearchEmptyState');
  const emptyHeading = document.getElementById('mobileSearchEmptyHeading');
  const emptyText = document.getElementById('mobileSearchEmptyText');

  if (title && badge) {
    if (query) {
      title.textContent = `Results for "${query}"`;
      badge.textContent = `${results.length} ${results.length === 1 ? 'Title' : 'Titles'}`;
    } else {
      if (mobileSearchCategory === 'all') {
        title.textContent = 'All Available Movies & Sagas';
      } else if (mobileSearchCategory === 'trending') {
        title.textContent = '🔥 Trending Searches';
      } else {
        title.textContent = mobileSearchCategory.toUpperCase() + ' Cinema';
      }
      badge.textContent = `${results.length} Titles`;
    }
  }

  if (results.length === 0) {
    if (grid) grid.style.display = 'none';
    if (emptyState) {
      emptyState.style.display = 'flex';
      if (emptyHeading) emptyHeading.textContent = `No movies found matching "${query}"`;
      if (emptyText) emptyText.textContent = 'Try searching by title (e.g. Ramayana, Coolie, Dhurandhar, The Odyssey) or actor name.';
    }
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (grid) {
    grid.style.display = 'grid';
    grid.innerHTML = results.map(item => buildSearchCardHtml(item)).join('');
  }
}

// --- MASTER INITIALIZATION ---
function initDualSearchEngines() {
  const curPage = typeof getCurrentActivePage === 'function' ? getCurrentActivePage() : 'home';
  if (curPage === 'search') {
    applyDesktopSearchFilter();
    applyMobileSearchFilter();
  } else {
    // Render search grid smoothly after initial paint so Search is ALWAYS ready and never blank!
    setTimeout(() => {
      applyDesktopSearchFilter();
      applyMobileSearchFilter();
    }, 120);
  }

  // Desktop click outside listener to collapse search bar if empty (keeps open if on search page)
  document.addEventListener('click', function(e) {
    const widget = document.getElementById('netflixSearchWidget');
    const dInput = document.getElementById('desktopSearchInput');
    if (widget && !widget.contains(e.target)) {
      if (dInput && dInput.value.trim() === '') {
        const curActive = typeof getCurrentActivePage === 'function' ? getCurrentActivePage() : '';
        if (curActive !== 'search') {
          widget.classList.remove('open');
        }
      }
    }
  });

  // Shortcut '/' for PC desktop search
  document.addEventListener('keydown', function(e) {
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      const widget = document.getElementById('netflixSearchWidget');
      const dInput = document.getElementById('desktopSearchInput');
      if (widget) widget.classList.add('open');
      if (dInput) dInput.focus();
    }
  });
}

document.addEventListener('DOMContentLoaded', function() {
  initDualSearchEngines();
});

// Compatibility Aliases so no external call can fail
function handleNetflixSearchInput(val, src) {
  if (src === 'desktop') handleDesktopSearchInput(val);
  else handleMobileSearchInput(val);
}
function clearNetflixSearch(src) {
  if (src === 'desktop') clearDesktopSearch();
  else clearMobileSearch();
}
function filterSearchByPill(cat, el) { filterDesktopSearchByPill(cat, el); }
function handleNetflixSearchKeyDown(e) { handleDesktopSearchKeyDown(e); }
function handleUnifiedSearch(val, src) { handleNetflixSearchInput(val, src); }
function clearUnifiedSearch(src) { clearNetflixSearch(src); }
function filterSearchCategory(cat, el) { filterMobileSearchCategory(cat, el); }
function initUnifiedSearchEngine() { initDualSearchEngines(); }
function initNetflixSearch() { initDualSearchEngines(); }

/* ==========================================================================
   MUSIC BANNER SPOTIFY STUDIO FEATURES (100% Native Sound-Safe, Zero Audio Hijack)
   ========================================================================== */
(function initSandflixMusicProFeatures() {
  const LIKED_KEY = 'sandflix_liked_tracks';
  const RECENT_KEY = 'sandflix_recent_tracks';
  const SPEED_STEPS = [1.0, 1.25, 1.5, 0.85];
  const SLEEP_MINS = [0, 15, 30, 45, 60];

  let speedIdx = 0;
  let sleepIdx = 0;
  let sleepInterval = null;
  let sleepRemainSec = 0;
  let autoplayEnabled = true;

  function loadIds(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  }
  function saveIds(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch {}
  }

  function getActiveTrack() {
    if (typeof OST_TRACKS === 'undefined' || !OST_TRACKS.length) return null;
    const idx = (typeof currentOSTIndex === 'number' && currentOSTIndex >= 0 && currentOSTIndex < OST_TRACKS.length) ? currentOSTIndex : 0;
    return OST_TRACKS[idx];
  }

  function updateLikedBadge() {
    const liked = loadIds(LIKED_KEY);
    const lbl = document.getElementById('sfFeatLikeLabel');
    const saveBtn = document.getElementById('sfFeatLikeBtn');
    const saveText = document.getElementById('sfFeatSaveText');
    if (lbl) lbl.textContent = `Liked (${liked.length})`;
    const cur = getActiveTrack();
    const isLiked = !!(cur && liked.includes(cur.id));
    if (saveBtn) saveBtn.classList.toggle('is-active', isLiked);
    if (saveText) saveText.textContent = isLiked ? 'Saved' : 'Save Song';
  }

  window.toggleLikeCurrentOST = function() {
    const cur = getActiveTrack();
    if (!cur) return;
    const liked = loadIds(LIKED_KEY);
    const pos = liked.indexOf(cur.id);
    if (pos === -1) liked.unshift(cur.id);
    else liked.splice(pos, 1);
    saveIds(LIKED_KEY, liked);
    updateLikedBadge();
  };

  window.cycleMusicSleepTimer = function() {
    sleepIdx = (sleepIdx + 1) % SLEEP_MINS.length;
    const mins = SLEEP_MINS[sleepIdx];
    clearInterval(sleepInterval);
    const lbl = document.getElementById('sfFeatTimerLabel');
    const btn = document.getElementById('sfFeatTimerBtn');
    if (!mins) {
      sleepRemainSec = 0;
      if (lbl) lbl.textContent = 'Sleep: Off';
      if (btn) btn.classList.remove('is-active');
      return;
    }
    sleepRemainSec = mins * 60;
    if (btn) btn.classList.add('is-active');
    const render = () => {
      const m = Math.floor(sleepRemainSec / 60);
      const s = sleepRemainSec % 60;
      if (lbl) lbl.textContent = `Sleep: ${m}:${s < 10 ? '0' : ''}${s}`;
    };
    render();
    sleepInterval = setInterval(() => {
      sleepRemainSec--;
      if (sleepRemainSec <= 0) {
        clearInterval(sleepInterval);
        sleepIdx = 0;
        if (typeof ostAudio !== 'undefined' && ostAudio && !ostAudio.paused) ostAudio.pause();
        if (lbl) lbl.textContent = 'Sleep: Off';
        if (btn) btn.classList.remove('is-active');
      } else {
        render();
      }
    }, 1000);
  };

  window.cycleMusicPlaybackSpeed = function() {
    speedIdx = (speedIdx + 1) % SPEED_STEPS.length;
    const rate = SPEED_STEPS[speedIdx];
    if (typeof ostAudio !== 'undefined' && ostAudio) {
      try { ostAudio.playbackRate = rate; } catch {}
    }
    const lbl = document.getElementById('sfFeatSpeedLabel');
    const btn = document.getElementById('sfFeatSpeedBtn');
    if (lbl) lbl.textContent = rate === 0.85 ? 'Speed: 0.85x Lo-Fi' : `Speed: ${rate}x`;
    if (btn) btn.classList.toggle('is-active', rate !== 1.0);
  };

  window.toggleMusicBannerLoop = function() {
    if (typeof toggleOSTLoop === 'function') toggleOSTLoop();
    const on = typeof isOSTLoop !== 'undefined' && isOSTLoop;
    const lbl = document.getElementById('sfFeatLoopLabel');
    const btn = document.getElementById('sfFeatLoopBtn');
    if (lbl) lbl.textContent = on ? 'Repeat: One' : 'Repeat: Off';
    if (btn) btn.classList.toggle('is-active', on);
  };

  window.toggleMusicAutoplay = function() {
    autoplayEnabled = !autoplayEnabled;
    const lbl = document.getElementById('sfFeatAutoplayLabel');
    const btn = document.getElementById('sfFeatAutoplayBtn');
    if (lbl) lbl.textContent = autoplayEnabled ? 'Autoplay: ON' : 'Autoplay: OFF';
    if (btn) btn.classList.toggle('is-active', autoplayEnabled);
  };

  window.playRandomMusicTrack = function() {
    if (typeof OST_TRACKS === 'undefined' || !OST_TRACKS.length) return;
    const rand = OST_TRACKS[Math.floor(Math.random() * OST_TRACKS.length)];
    if (rand && typeof window.playOSTTrack === 'function') window.playOSTTrack(rand.id);
  };

  window.openMusicSongInfoModal = function() {
    const cur = getActiveTrack();
    if (!cur) return;
    const modal = document.getElementById('sfMusicFeatureModal');
    const listEl = document.getElementById('sfMusicModalList');
    const titleEl = document.getElementById('sfMusicModalTitle');
    if (!modal || !listEl) return;
    modal.style.display = 'flex';
    if (titleEl) titleEl.textContent = 'Now Playing • Song Info';
    const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const albumSlug = cur.album || 'divine-symphony';
    listEl.innerHTML = `
      <div style="display:flex;gap:16px;align-items:center;padding:10px 4px;flex-wrap:wrap;">
        <img src="${esc(cur.banner || cur.cover || 'assets/images/movie_poster_hd.jpg')}" alt="${esc(cur.title)}" style="width:110px;height:110px;border-radius:14px;object-fit:cover;box-shadow:0 12px 30px rgba(0,0,0,0.65);">
        <div style="flex:1;min-width:200px;">
          <h4 style="margin:0 0 6px;color:#fff;font-size:18px;">${esc(cur.title)}</h4>
          <p style="margin:0 0 6px;color:#cbd5e1;font-size:14px;">Artist: ${esc(cur.artist)}</p>
          <p style="margin:0 0 14px;color:#94a3b8;font-size:12px;">Duration: ${esc(cur.duration || '3:30')} &bull; 320kbps Studio Audio</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="sandify-cta-glass sf-feat-btn is-active" onclick="playOSTTrack(${cur.id});">Play Now</button>
            <button class="sandify-cta-glass sf-feat-btn" onclick="closeMusicFeatureModal(); openSandifySubpage('${esc(albumSlug)}');">Open Full Album</button>
          </div>
        </div>
      </div>
    `;
  };

  window.openMusicQueueModal = function(tab) {
    const modal = document.getElementById('sfMusicFeatureModal');
    const listEl = document.getElementById('sfMusicModalList');
    const titleEl = document.getElementById('sfMusicModalTitle');
    if (!modal || !listEl || typeof OST_TRACKS === 'undefined') return;
    modal.style.display = 'flex';
    ['Liked', 'Recent', 'Queue'].forEach(k => {
      const b = document.getElementById(`sfModalTab${k}`);
      if (b) b.classList.toggle('is-active', k.toLowerCase() === tab);
    });

    let tracks = [];
    if (tab === 'liked') {
      if (titleEl) titleEl.textContent = 'Liked Songs';
      const ids = loadIds(LIKED_KEY);
      tracks = ids.map(id => OST_TRACKS.find(t => t.id === id)).filter(Boolean);
    } else if (tab === 'recent') {
      if (titleEl) titleEl.textContent = 'Recently Played';
      const ids = loadIds(RECENT_KEY);
      tracks = ids.map(id => OST_TRACKS.find(t => t.id === id)).filter(Boolean);
    } else {
      if (titleEl) titleEl.textContent = 'Up Next Queue';
      const start = (typeof currentOSTIndex === 'number' && currentOSTIndex >= 0) ? currentOSTIndex : 0;
      tracks = OST_TRACKS.slice(start, start + 30);
    }

    if (!tracks.length) {
      listEl.innerHTML = `<p style="color:#94a3b8;text-align:center;padding:28px 10px;">No tracks here yet. Play or Save any song to see it here!</p>`;
      return;
    }

    const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    listEl.innerHTML = tracks.map(t => `
      <div class="sf-modal-track-row" onclick="playOSTTrack(${t.id}); closeMusicFeatureModal();">
        <img src="${esc(t.banner || t.cover || 'assets/images/movie_poster_hd.jpg')}" alt="${esc(t.title)}" loading="lazy">
        <div class="sf-modal-track-meta">
          <h4>${esc(t.title)}</h4>
          <p>${esc(t.artist)} &bull; ${esc(t.duration || '3:30')}</p>
        </div>
      </div>
    `).join('');
  };

  window.closeMusicFeatureModal = function() {
    const modal = document.getElementById('sfMusicFeatureModal');
    if (modal) modal.style.display = 'none';
  };

  function syncZenUI() {
    const cur = getActiveTrack();
    if (!cur) return;
    const art = document.getElementById('sfZenArt');
    const ttl = document.getElementById('sfZenTitle');
    const artName = document.getElementById('sfZenArtist');
    if (art) art.src = cur.banner || cur.cover || 'assets/images/movie_poster_hd.jpg';
    if (ttl) ttl.textContent = cur.title || 'Now Playing';
    if (artName) artName.innerHTML = cur.artist || 'Sandflix Music';
  }

  window.toggleMusicZenMode = function() {
    const ov = document.getElementById('sfZenOverlay');
    if (!ov) return;
    const opening = ov.style.display === 'none';
    ov.style.display = opening ? 'flex' : 'none';
    if (opening) syncZenUI();
  };

  if (typeof window.playOSTTrack === 'function') {
    const origPlay = window.playOSTTrack;
    window.playOSTTrack = function(trackId) {
      if (typeof ostAudio !== 'undefined' && ostAudio) {
        if (typeof isOSTMuted === 'undefined' || !isOSTMuted) ostAudio.muted = false;
        if (ostAudio.volume === 0) ostAudio.volume = 1;
      }
      origPlay(trackId);
      const recent = loadIds(RECENT_KEY).filter(id => id !== trackId);
      recent.unshift(trackId);
      saveIds(RECENT_KEY, recent.slice(0, 30));
      if (typeof ostAudio !== 'undefined' && ostAudio && SPEED_STEPS[speedIdx] !== 1.0) {
        try { ostAudio.playbackRate = SPEED_STEPS[speedIdx]; } catch {}
      }
      updateLikedBadge();
      syncZenUI();
    };
  }

  if (typeof ostAudio !== 'undefined' && ostAudio) {
    ostAudio.addEventListener('ended', () => {
      if (!autoplayEnabled && typeof isOSTLoop !== 'undefined' && !isOSTLoop) {
        ostAudio.pause();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', updateLikedBadge);
})();

// ============================================================================
// SANDIFY SPOTIFY-INSPIRED HOME HUB (12 Rich Dynamic Catalog Shelves • Red Theme)
// ============================================================================
function escHomeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderAlbumShelfCardHtml(a, extraClass) {
  if (!a) return '';
  const t = escHomeHtml(a.title);
  const sub = escHomeHtml(a.artist1 || a.subtitle || 'Album');
  const cov = escHomeHtml(a.cover || 'assets/images/movie_poster_hd.jpg');
  const slug = escHomeHtml(a.slug);
  const st = a.startTrack || 1;
  return (
    `<article class="spotify-music-card ${extraClass || ''}" onclick="openSandifySubpage('${slug}')">` +
      `<div class="spotify-card-art-box">` +
        `<img src="${cov}" alt="${t}" class="spotify-card-img" loading="lazy" decoding="async">` +
        `<button type="button" class="spotify-card-play" onclick="event.stopPropagation(); playOSTTrack(${st});" aria-label="Play ${t}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>` +
      `</div>` +
      `<h3 class="spotify-card-name">${t}</h3>` +
      `<p class="spotify-card-artists">${sub}</p>` +
    `</article>`
  );
}

function renderTrackShelfCardHtml(t) {
  if (!t) return '';
  const title = escHomeHtml(t.title);
  const art = escHomeHtml(t.artist || t.tag || 'Audio');
  const img = escHomeHtml(t.cover || t.thumb || t.banner || 'assets/images/audiobooks/book_01.jpg');
  return (
    `<article class="spotify-music-card" onclick="playOSTTrack(${t.id})">` +
      `<div class="spotify-card-art-box">` +
        `<img src="${img}" alt="${title}" class="spotify-card-img" loading="lazy" decoding="async">` +
        `<button type="button" class="spotify-card-play" onclick="event.stopPropagation(); playOSTTrack(${t.id});" aria-label="Play ${title}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>` +
      `</div>` +
      `<h3 class="spotify-card-name">${title}</h3>` +
      `<p class="spotify-card-artists">${art}</p>` +
    `</article>`
  );
}

function renderPodShelfCardHtml(ep) {
  if (!ep || !ep.videoId) return '';
  const title = escHomeHtml(ep.title);
  const art = escHomeHtml(ep.artist || ep.show || 'Podcast');
  const img = escHomeHtml(ep.banner || ('https://i.ytimg.com/vi/' + ep.videoId + '/hqdefault.jpg'));
  return (
    `<article class="spotify-music-card podcast-card" onclick="playYouTubePodcast('${ep.videoId}', null, null, this)">` +
      `<div class="spotify-card-art-box">` +
        `<img src="${img}" alt="${title}" class="spotify-card-img" loading="lazy" decoding="async">` +
        `<button type="button" class="spotify-card-play" onclick="event.stopPropagation(); playYouTubePodcast('${ep.videoId}', null, null, this.closest('.podcast-card'));" aria-label="Play ${title}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>` +
      `</div>` +
      `<h3 class="spotify-card-name">${title}</h3>` +
      `<p class="spotify-card-artists">${art}</p>` +
    `</article>`
  );
}

function buildHomeSectionHtml(id, title, kind, seeAllTab, cardsHtml, catFilter, catLabel) {
  if (!cardsHtml) return '';
  const seeAllFn = catFilter
    ? `switchSandifyTab('music'); selectMusicCategory('${catFilter}', '${catLabel || catFilter}');`
    : `switchSandifyTab('${seeAllTab || 'music'}')`;
  return (
    `<section class="sandify-home-section" data-home-section="${kind}">` +
      `<div class="sandify-sec-head-row">` +
        `<div><h2 class="sandify-sec-title">${title}</h2></div>` +
        `<div class="sandify-shelf-nav">` +
          `<button type="button" class="sandify-see-all-link" onclick="${seeAllFn}">Show all</button>` +
          `<button type="button" class="sandify-shelf-arrow" onclick="scrollSandifyShelf('${id}', -1)" aria-label="Scroll left">&#8249;</button>` +
          `<button type="button" class="sandify-shelf-arrow" onclick="scrollSandifyShelf('${id}', 1)" aria-label="Scroll right">&#8250;</button>` +
        `</div>` +
      `</div>` +
      `<div class="sandify-sp-hscroll" id="${id}">${cardsHtml}</div>` +
    `</section>`
  );
}

function buildSandifySpotifyHomeShelves() {
  const host = document.getElementById('sandifyDynamicHomeShelves');
  if (!host || host.dataset.built === '1') return;
  host.dataset.built = '1';

  const sectionsHtml = [];

  // 1. Made For You: 8 Daily Mixes (Sandflix Crimson / Gold Theme)
  const mixes = [
    { key: 'hindi', cls: 'mix-crimson', badge: 'DAILY MIX 01', name: 'Daily Mix 01', desc: 'Arijit Singh, Pritam & 2025–26 Hindi', img: 'assets/images/arijit_singh_hd.jpg' },
    { key: 'punjabi', cls: 'mix-gold', badge: 'DAILY MIX 02', name: 'Daily Mix 02', desc: 'Sidhu Moose Wala, Karan Aujla & Diljit', img: 'assets/images/moosetape_cover_hd.jpg' },
    { key: 'sanatan', cls: 'mix-amber', badge: 'DAILY MIX 03', name: 'Daily Mix 03', desc: 'Ramayana OST, Hanuman Chalisa & Bhakti', img: 'assets/images/hanuman_meditation_hd.jpg' },
    { key: 'english', cls: 'mix-rose', badge: 'DAILY MIX 04', name: 'Daily Mix 04', desc: 'Global Top 100, Pop & Trending 2026', img: 'assets/images/stronger_soul_album.jpg' },
    { key: 'rajasthani', cls: 'mix-crimson', badge: 'DAILY MIX 05', name: 'Daily Mix 05', desc: 'Nusrat Fateh Ali Khan, Sufi & Marwari', img: 'assets/images/nusrat_fateh_ali_khan_hd.jpg' },
    { key: 'haryanvi', cls: 'mix-gold', badge: 'DAILY MIX 06', name: 'Daily Mix 06', desc: 'Masoom Sharma, Dhanda Nyoliwala & MC Square', img: 'assets/images/haryanvi_artists/dhanda-nyoliwala.jpg' },
    { key: 'romance', cls: 'mix-rose', badge: 'DAILY MIX 07', name: 'Love & Lo-Fi Mix', desc: 'Romantic Melodies & Late Night Vibes', img: 'assets/images/sidhu_hits_hd.jpg' },
    { key: 'workout', cls: 'mix-amber', badge: 'DAILY MIX 08', name: 'Beast Mode Mix', desc: 'High-Energy Hip-Hop & Motivation', img: 'assets/images/pbx1_album.jpg' }
  ];
  const mixCards = mixes.map(m =>
    `<article class="spotify-music-card sandify-mix-card ${m.cls}" onclick="playSandifyDailyMix('${m.key}')">` +
      `<div class="spotify-card-art-box">` +
        `<img src="${m.img}" alt="${m.name}" class="spotify-card-img" loading="lazy" decoding="async">` +
        `<span class="sandify-mix-badge">${m.badge}</span>` +
        `<button type="button" class="spotify-card-play" onclick="event.stopPropagation(); playSandifyDailyMix('${m.key}');" aria-label="Play ${m.name}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>` +
      `</div>` +
      `<h3 class="spotify-card-name">${m.name}</h3>` +
      `<p class="spotify-card-artists">${m.desc}</p>` +
    `</article>`
  ).join('');
  sectionsHtml.push(buildHomeSectionHtml('sandifyDailyMixShelf', 'Made For You', 'music', 'music', mixCards));

  // 2. 2025-2026 New Releases (All 40 Albums)
  const rel2526 = Array.isArray(window.SANDFLIX_2025_2026_ALBUMS) ? window.SANDFLIX_2025_2026_ALBUMS : [];
  if (rel2526.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHome2526Shelf', 'Fresh 2025–2026 Releases', 'music', 'music', rel2526.map(a => renderAlbumShelfCardHtml(a)).join('')));
  }

  // 3. Popular Artists (24 Circular Cards across Industries)
  const artistPools = []
    .concat(Array.isArray(window.SANDFLIX_PUNJABI_ALBUMS) ? window.SANDFLIX_PUNJABI_ALBUMS.slice(0, 6) : [])
    .concat(Array.isArray(window.SANDFLIX_HARYANVI_ALBUMS) ? window.SANDFLIX_HARYANVI_ALBUMS.slice(0, 4) : [])
    .concat(Array.isArray(window.SANDFLIX_SANATAN_ALBUMS) ? window.SANDFLIX_SANATAN_ALBUMS.slice(0, 4) : [])
    .concat(Array.isArray(window.SANDFLIX_GLOBAL_TOP100_ALBUMS) ? window.SANDFLIX_GLOBAL_TOP100_ALBUMS.slice(0, 6) : [])
    .concat(Array.isArray(window.SANDFLIX_RAJASTHANI_ALBUMS) ? window.SANDFLIX_RAJASTHANI_ALBUMS.slice(0, 4) : []);
  if (artistPools.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeArtistsShelf', 'Popular Artists', 'music', 'music', artistPools.map(a => renderAlbumShelfCardHtml(a, 'sandify-artist-circle-card')).join('')));
  }

  // 4. Original Studio Albums (All 10 Manual Albums)
  const studioSlugs = ['divine-symphony', 'hanuman-divine', 'arijit-singh', 'moosetape', 'sidhu-classics', 'nusrat-fateh-ali-khan', 'no-name', 'pbx-1', 'sidhu-singles', 'stronger-soul'];
  if (typeof SANDIFY_ALBUMS !== 'undefined') {
    const studioCards = studioSlugs.map(slug => {
      const al = SANDIFY_ALBUMS[slug];
      if (!al) return '';
      return renderAlbumShelfCardHtml(Object.assign({ slug }, al));
    }).join('');
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeStudioShelf', 'Original Studio Collections', 'music', 'music', studioCards));
  }

  // 5. Audiobooks: Best-Selling Hindi (30 Books)
  const books500 = Array.isArray(window.SANDFLIX_500_AUDIOBOOKS) ? window.SANDFLIX_500_AUDIOBOOKS : [];
  const hindiBooks = books500.filter(b => b.lang === 'hindi').slice(0, 30);
  if (hindiBooks.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeHindiBooksShelf', 'Audiobooks: Hindi Bestsellers', 'audiobooks', 'audiobooks', hindiBooks.map(renderTrackShelfCardHtml).join('')));
  }

  // 6. Audiobooks: Global English Bestsellers (30 Books)
  const engBooks = books500.filter(b => b.lang === 'english').slice(0, 30);
  if (engBooks.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeEngBooksShelf', 'Audiobooks: Global English Hits', 'audiobooks', 'audiobooks', engBooks.map(renderTrackShelfCardHtml).join('')));
  }

  // 7. Audiobooks: Mythology, Gita & Mindset (24 Books + Built-in Classics)
  const builtInBooks = (typeof OST_TRACKS !== 'undefined') ? OST_TRACKS.filter(t => t.album === 'audiobookss' && t.id >= 306 && t.id <= 321) : [];
  const mythBooks = books500.filter(b => b.genre === 'mythology' || b.genre === 'self-help').slice(0, 20);
  const curatedBooks = builtInBooks.concat(mythBooks);
  if (curatedBooks.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeWisdomBooksShelf', 'Mindset, Wisdom & Mythology Audiobooks', 'audiobooks', 'audiobooks', curatedBooks.map(renderTrackShelfCardHtml).join('')));
  }

  // 8. Trending Podcasts & Conversations (OST Podcasts + Raj Shamani + Curated Sections)
  const ostPods = (typeof OST_TRACKS !== 'undefined') ? OST_TRACKS.filter(t => t.id >= 322 && t.id <= 335) : [];
  const shamaniPods = (typeof RAJ_SHAMANI_YT_PODCASTS !== 'undefined' && Array.isArray(RAJ_SHAMANI_YT_PODCASTS)) ? RAJ_SHAMANI_YT_PODCASTS.slice(0, 12) : [];
  const podHtml1 = ostPods.map(renderTrackShelfCardHtml).join('') + shamaniPods.map(renderPodShelfCardHtml).join('');
  if (podHtml1) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomePodsShelf', 'Trending Podcasts & Talk Shows', 'podcasts', 'podcasts', podHtml1));
  }

  // 9. Podcasts: Spirituality, Business & Deep Dives (From PODCAST_CATEGORY_SECTIONS)
  if (Array.isArray(window.PODCAST_CATEGORY_SECTIONS)) {
    const deepEps = window.PODCAST_CATEGORY_SECTIONS.flatMap(sec => (sec.shows || []).flatMap(sh => (sh.episodes || []).slice(0, 2))).slice(0, 28);
    if (deepEps.length) {
      sectionsHtml.push(buildHomeSectionHtml('sandifyHomeDeepPodsShelf', 'Top Episodes: Spirituality, Business & Tech', 'podcasts', 'podcasts', deepEps.map(renderPodShelfCardHtml).join('')));
    }
  }

  // 10. Punjabi & Haryanvi Powerhouse (30 Albums)
  const punjHary = []
    .concat(Array.isArray(window.SANDFLIX_PUNJABI_ALBUMS) ? window.SANDFLIX_PUNJABI_ALBUMS.slice(0, 20) : [])
    .concat(Array.isArray(window.SANDFLIX_HARYANVI_ALBUMS) ? window.SANDFLIX_HARYANVI_ALBUMS.slice(0, 10) : []);
  if (punjHary.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomePunjabiShelf', 'Punjabi & Haryanvi Powerhouse', 'music', 'music', punjHary.map(a => renderAlbumShelfCardHtml(a)).join(''), 'punjabi', 'Punjabi'));
  }

  // 11. Sanatan & Devotional Peace (28 Albums)
  const sanatan = Array.isArray(window.SANDFLIX_SANATAN_ALBUMS) ? window.SANDFLIX_SANATAN_ALBUMS.slice(0, 28) : [];
  if (sanatan.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeSanatanShelf', 'Sanatan Dharma & Bhajan Collection', 'music', 'music', sanatan.map(a => renderAlbumShelfCardHtml(a)).join(''), 'sanatan', 'Sanatan &amp; Devotional'));
  }

  // 12. Global Top 100 & Regional Icons (40 Albums)
  const globalReg = []
    .concat(Array.isArray(window.SANDFLIX_GLOBAL_TOP100_ALBUMS) ? window.SANDFLIX_GLOBAL_TOP100_ALBUMS.slice(0, 24) : [])
    .concat(Array.isArray(window.SANDFLIX_RAJASTHANI_ALBUMS) ? window.SANDFLIX_RAJASTHANI_ALBUMS.slice(0, 12) : [])
    .concat(Array.isArray(window.SANDFLIX_REGIONAL_INDIA_ALBUMS) ? window.SANDFLIX_REGIONAL_INDIA_ALBUMS.slice(0, 14) : []);
  if (globalReg.length) {
    sectionsHtml.push(buildHomeSectionHtml('sandifyHomeGlobalShelf', 'Global Top 100, Rajasthani & Regional Icons', 'music', 'music', globalReg.map(a => renderAlbumShelfCardHtml(a)).join('')));
  }

  host.innerHTML = sectionsHtml.join('');
}

function populateSandifyAudiobooksBanner() {
  const wall = document.getElementById('sandifyAudiobooksBannerWall');
  if (!wall || wall.dataset.hydrated === '1') return;
  const books = Array.isArray(window.SANDFLIX_500_AUDIOBOOKS) ? window.SANDFLIX_500_AUDIOBOOKS : [];
  if (!books.length) return;
  const seen = new Set();
  const covers = [];
  const hindi = books.filter(b => b.lang === 'hindi');
  const english = books.filter(b => b.lang !== 'hindi');
  const maxLen = Math.max(hindi.length, english.length);
  for (let i = 0; i < maxLen && covers.length < 16; i++) {
    [hindi[i], english[i]].forEach(b => {
      if (!b || covers.length >= 16) return;
      const src = b.thumb || b.banner || b.cover;
      if (src && !seen.has(src)) {
        seen.add(src);
        covers.push({ src, title: b.title || 'Audiobook' });
      }
    });
  }
  if (!covers.length) return;
  const imgs = wall.querySelectorAll('img');
  imgs.forEach((img, idx) => {
    const item = covers[idx % covers.length];
    img.src = item.src;
    img.alt = item.title;
  });
  wall.dataset.hydrated = '1';
}

function populateSandifyPodcastsBanner() {
  const wall = document.getElementById('sandifyPodcastsBannerWall');
  if (!wall || wall.dataset.hydrated === '1') return;
  const seen = new Set();
  const thumbs = [];
  const podSecs = Array.isArray(window.PODCAST_CATEGORY_SECTIONS) ? window.PODCAST_CATEGORY_SECTIONS : [];
  podSecs.forEach(sec => {
    if (!Array.isArray(sec.shows)) return;
    sec.shows.forEach(sh => {
      const ep = Array.isArray(sh.episodes) && sh.episodes[0];
      const src = ep && (ep.banner || ep.thumb);
      if (src && !seen.has(src)) {
        seen.add(src);
        thumbs.push({ src, title: sh.show || ep.title || 'Podcast' });
      }
    });
  });
  if (typeof RAJ_SHAMANI_YT_PODCASTS !== 'undefined' && Array.isArray(RAJ_SHAMANI_YT_PODCASTS)) {
    RAJ_SHAMANI_YT_PODCASTS.forEach(p => {
      const src = p.banner || p.thumb;
      if (src && !seen.has(src)) {
        seen.add(src);
        thumbs.push({ src, title: p.title || 'Podcast' });
      }
    });
  }
  if (!thumbs.length) return;
  const imgs = wall.querySelectorAll('img');
  imgs.forEach((img, idx) => {
    const item = thumbs[idx % thumbs.length];
    img.src = item.src;
    img.alt = item.title;
  });
  wall.dataset.hydrated = '1';
}

function initSandifySpotifyHome() {
  const greetEl = document.getElementById('sandifyHomeGreeting');
  if (greetEl) {
    const hr = new Date().getHours();
    greetEl.textContent = hr < 12 ? 'Good Morning' : (hr < 17 ? 'Good Afternoon' : 'Good Evening');
  }

  buildSandifySpotifyHomeShelves();
  populateSandifyAudiobooksBanner();
  populateSandifyPodcastsBanner();

  const ambientEl = document.getElementById('sandifyHomeAmbient');
  const quickGrid = document.getElementById('sandifyHomeQuickGrid');
  if (ambientEl && quickGrid && !quickGrid.dataset.ambientBound) {
    quickGrid.dataset.ambientBound = '1';
    quickGrid.querySelectorAll('.sandify-sp-quick-tile').forEach(tile => {
      tile.addEventListener('mouseenter', () => {
        ambientEl.setAttribute('data-tone', tile.getAttribute('data-ambient') || 'crimson');
      });
    });
  }
}

function filterSandifyHome(kind, btnEl) {
  kind = kind || 'all';
  document.querySelectorAll('#sandifyHomeFilterPills .sandify-home-pill').forEach(b => {
    b.classList.toggle('active', b === btnEl || b.getAttribute('data-home-filter') === kind);
  });
  const searchInput = document.getElementById('sandifyHomeSearchInput');
  if (searchInput && String(searchInput.value || '').trim()) {
    searchSandifyHome(searchInput.value);
    return;
  }
  document.querySelectorAll('#sandifyHomeView .sandify-home-section[data-home-section]:not(#sandifyHomeSearchResults)').forEach(sec => {
    const secType = sec.getAttribute('data-home-section');
    sec.style.display = (kind === 'all' || secType === 'all' || secType === kind) ? '' : 'none';
  });
}

function scrollSandifyShelf(shelfId, dir) {
  const el = document.getElementById(shelfId);
  if (!el) return;
  const dist = Math.max(280, Math.floor(el.clientWidth * 0.72));
  el.scrollBy({ left: dir * dist, behavior: 'smooth' });
}

function playSandifyDailyMix(mixKey) {
  if (typeof OST_TRACKS === 'undefined' || !OST_TRACKS.length) return;
  const matchers = {
    hindi: t => t.cat === 'hindi' || (t.album && t.album.indexOf('arijit') !== -1),
    punjabi: t => t.cat === 'punjabi' || (t.album && (t.album.indexOf('moosetape') !== -1 || t.album.indexOf('sidhu') !== -1)),
    haryanvi: t => t.cat === 'haryanvi',
    sanatan: t => t.cat === 'devotional' || t.cat === 'sanatan' || (t.album && (t.album.indexOf('divine') !== -1 || t.album.indexOf('hanuman') !== -1)),
    english: t => t.cat === 'english' || (t.album && t.album.indexOf('top100') !== -1),
    rajasthani: t => t.cat === 'rajasthani' || (t.album && t.album.indexOf('nusrat') !== -1),
    romance: t => t.cat === 'hindi' || t.cat === 'devotional',
    workout: t => t.cat === 'punjabi' || t.cat === 'haryanvi' || (t.album && t.album.indexOf('stronger-soul') !== -1)
  };
  const fn = matchers[mixKey];
  const pool = fn ? OST_TRACKS.filter(fn) : OST_TRACKS;
  const chosen = pool.length ? pool[Math.floor(Math.random() * Math.min(pool.length, 40))] : OST_TRACKS[0];
  if (chosen && typeof playOSTTrack === 'function') {
    playOSTTrack(chosen.id);
  }
}

let sandifyHomeSearchTimer = null;

function handleSandifyHomeSearchInput(rawVal) {
  const clearBtn = document.getElementById('sandifyHomeSearchClear');
  const q = String(rawVal || '').trim();
  if (clearBtn) clearBtn.style.display = q ? 'inline-flex' : 'none';
  if (sandifyHomeSearchTimer) clearTimeout(sandifyHomeSearchTimer);
  sandifyHomeSearchTimer = setTimeout(() => {
    searchSandifyHome(q);
  }, 110);
}

function getAllSandifyHomeAlbumsForSearch() {
  const seen = new Set();
  const list = [];
  const pushAlbum = (al, slugOverride) => {
    if (!al) return;
    const slug = slugOverride || al.slug;
    if (!slug || seen.has(slug)) return;
    seen.add(slug);
    list.push(Object.assign({ slug }, al));
  };
  if (typeof SANDIFY_ALBUMS !== 'undefined' && SANDIFY_ALBUMS) {
    Object.keys(SANDIFY_ALBUMS).forEach(slug => pushAlbum(SANDIFY_ALBUMS[slug], slug));
  }
  [
    window.SANDFLIX_2025_2026_ALBUMS,
    window.SANDFLIX_PUNJABI_ALBUMS,
    window.SANDFLIX_HARYANVI_ALBUMS,
    window.SANDFLIX_SANATAN_ALBUMS,
    window.SANDFLIX_RAJASTHANI_ALBUMS,
    window.SANDFLIX_GLOBAL_TOP100_ALBUMS,
    window.SANDFLIX_REGIONAL_ALBUMS
  ].forEach(arr => {
    if (Array.isArray(arr)) arr.forEach(a => pushAlbum(a));
  });
  return list;
}

function injectSearchTypeBadge(cardHtml, label) {
  return cardHtml.replace('<div class="spotify-card-art-box">', `<div class="spotify-card-art-box"><span class="sandify-search-type-badge">${label}</span>`);
}

function searchSandifyHome(rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  const resSec = document.getElementById('sandifyHomeSearchResults');
  const gridEl = document.getElementById('sandifyHomeSearchGrid');
  const headEl = document.getElementById('sandifyHomeSearchHeading');
  const subEl = document.getElementById('sandifyHomeSearchSub');
  const dynHost = document.getElementById('sandifyDynamicHomeShelves');
  const staticSecs = document.querySelectorAll('#sandifyHomeView > .sandify-sp-home-shell > .sandify-home-section:not(#sandifyHomeSearchResults)');
  if (!resSec || !gridEl) return;

  if (!q) {
    resSec.style.display = 'none';
    gridEl.innerHTML = '';
    if (dynHost) dynHost.style.display = '';
    const activePill = document.querySelector('#sandifyHomeFilterPills .sandify-home-pill.active');
    const activeKind = activePill ? (activePill.getAttribute('data-home-filter') || 'all') : 'all';
    staticSecs.forEach(sec => { sec.style.display = ''; });
    filterSandifyHome(activeKind, activePill);
    return;
  }

  if (dynHost) dynHost.style.display = 'none';
  staticSecs.forEach(sec => { sec.style.display = 'none'; });
  resSec.style.display = 'block';

  const activePill = document.querySelector('#sandifyHomeFilterPills .sandify-home-pill.active');
  const activeKind = activePill ? (activePill.getAttribute('data-home-filter') || 'all') : 'all';
  const matches = [];
  const MAX_RESULTS = 48;

  if (activeKind === 'all' || activeKind === 'music') {
    const albums = getAllSandifyHomeAlbumsForSearch();
    for (let i = 0; i < albums.length && matches.length < 18; i++) {
      const a = albums[i];
      const hay = `${a.title || ''} ${a.artist1 || ''} ${a.subtitle || ''}`.toLowerCase();
      if (hay.indexOf(q) !== -1) {
        matches.push(injectSearchTypeBadge(renderAlbumShelfCardHtml(a), 'Album'));
      }
    }
  }

  if ((activeKind === 'all' || activeKind === 'music' || activeKind === 'audiobooks') && typeof OST_TRACKS !== 'undefined' && Array.isArray(OST_TRACKS)) {
    for (let i = 0; i < OST_TRACKS.length && matches.length < MAX_RESULTS; i++) {
      const t = OST_TRACKS[i];
      if (!t) continue;
      const isBook = t.cat === 'audiobook' || t.album === 'audiobookss' || (t.tag && t.tag.toLowerCase().indexOf('audiobook') !== -1);
      if (activeKind === 'audiobooks' && !isBook) continue;
      if (activeKind === 'music' && isBook) continue;
      const hay = `${t.title || ''} ${t.artist || ''} ${t.tag || ''} ${t.album || ''}`.toLowerCase();
      if (hay.indexOf(q) !== -1) {
        matches.push(injectSearchTypeBadge(renderTrackShelfCardHtml(t), isBook ? 'Audiobook' : 'Song'));
      }
    }
  }

  if ((activeKind === 'all' || activeKind === 'podcasts') && matches.length < MAX_RESULTS) {
    const seenVid = new Set();
    const podSecs = Array.isArray(window.PODCAST_CATEGORY_SECTIONS) ? window.PODCAST_CATEGORY_SECTIONS : [];
    for (let s = 0; s < podSecs.length && matches.length < MAX_RESULTS; s++) {
      const shows = Array.isArray(podSecs[s].shows) ? podSecs[s].shows : [];
      for (let j = 0; j < shows.length && matches.length < MAX_RESULTS; j++) {
        const eps = Array.isArray(shows[j].episodes) ? shows[j].episodes : [];
        for (let k = 0; k < eps.length && matches.length < MAX_RESULTS; k++) {
          const ep = eps[k];
          if (!ep || !ep.videoId || seenVid.has(ep.videoId)) continue;
          const hay = `${ep.title || ''} ${ep.artist || ''} ${ep.show || shows[j].show || ''}`.toLowerCase();
          if (hay.indexOf(q) !== -1) {
            seenVid.add(ep.videoId);
            matches.push(injectSearchTypeBadge(renderPodShelfCardHtml(ep), 'Podcast'));
          }
        }
      }
    }
    if (typeof RAJ_SHAMANI_YT_PODCASTS !== 'undefined' && Array.isArray(RAJ_SHAMANI_YT_PODCASTS)) {
      for (let r = 0; r < RAJ_SHAMANI_YT_PODCASTS.length && matches.length < MAX_RESULTS; r++) {
        const ep = RAJ_SHAMANI_YT_PODCASTS[r];
        if (!ep || !ep.videoId || seenVid.has(ep.videoId)) continue;
        const hay = `${ep.title || ''} ${ep.artist || ''}`.toLowerCase();
        if (hay.indexOf(q) !== -1) {
          seenVid.add(ep.videoId);
          matches.push(injectSearchTypeBadge(renderPodShelfCardHtml(ep), 'Podcast'));
        }
      }
    }
  }

  if (headEl) headEl.textContent = `Search Results for "${rawQuery.trim()}"`;
  if (subEl) subEl.textContent = matches.length ? `${matches.length} top matches across Sandify` : 'No matching songs, albums, audiobooks, or podcasts found';
  gridEl.innerHTML = matches.length
    ? matches.join('')
    : `<div class="sandify-home-search-empty">No results found for "<strong>${escHomeHtml(rawQuery.trim())}</strong>". Try another artist, song, audiobook, or podcast name.</div>`;
}

function clearSandifyHomeSearch() {
  const inputEl = document.getElementById('sandifyHomeSearchInput');
  const clearBtn = document.getElementById('sandifyHomeSearchClear');
  if (inputEl) inputEl.value = '';
  if (clearBtn) clearBtn.style.display = 'none';
  searchSandifyHome('');
}

window.handleSandifyHomeSearchInput = handleSandifyHomeSearchInput;
window.searchSandifyHome = searchSandifyHome;
window.clearSandifyHomeSearch = clearSandifyHomeSearch;
window.filterSandifyHome = filterSandifyHome;
window.scrollSandifyShelf = scrollSandifyShelf;
window.playSandifyDailyMix = playSandifyDailyMix;
window.initSandifySpotifyHome = initSandifySpotifyHome;
window.buildSandifySpotifyHomeShelves = buildSandifySpotifyHomeShelves;

// =========================================================================
// ON-DEMAND PARALLEL LOADER FOR SANDIFY MUSIC / PODCASTS / AUDIOBOOKS (6.8 MB)
// Keeps Home, Movies, Shows, Anime & Search lightning-fast on initial load!
// =========================================================================
(function setupSandifyLazyLoader() {
  const SANDIFY_BUNDLE_SCRIPTS = [
    'js/tracks-data.js?v=20261220_search_music_seo_v1',
    'js/podcasts-categories-data.js?v=20261201_v221_top10_50_cards_loop',
    'js/punjabi-albums-data.js?v=20261209_punjabi_female_v4',
    'js/music-categories-data.js?v=20261209_music_cats_v1',
    'js/rajasthani-albums-data.js?v=20261209_rajasthani_v2',
    'js/global-top100-albums-data.js?v=20261209_global100_v4',
    'js/haryanvi-albums-data.js?v=20261209_haryanvi_v1',
    'js/regional-india-albums-data.js?v=20261209_regional11_v1',
    'js/world-artists-albums-data.js?v=20261209_world141_v1',
    'js/sanatan-albums-data.js?v=20261209_sanatan50_v1',
    'js/albums-2025-2026-data.js?v=20261210_albums2526_v1',
    'js/audiobooks-500-data.js?v=20261210_audiobooks500_v1'
  ];

  let sandifyLoadPromise = null;
  window.__sandifyDataReady = false;

  function loadScriptAsync(src) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  function hydrateSandifyAfterLoad() {
    window.__sandifyDataReady = true;
    try { if (typeof window.renderSandifyTracks === 'function') window.renderSandifyTracks(); } catch (e) {}
    try { if (typeof window.registerAllSandifyExternalAlbums === 'function') window.registerAllSandifyExternalAlbums(); } catch (e) {}
    try { if (typeof window.renderAudiobooksList === 'function') window.renderAudiobooksList('all'); } catch (e) {}
    try { if (typeof window.renderPodcastsList === 'function') window.renderPodcastsList('all'); } catch (e) {}
    try { if (typeof window.initSandifySpotifyHome === 'function') window.initSandifySpotifyHome(); } catch (e) {}
    try { if (typeof window.fetchLatestYouTubePodcasts === 'function') window.fetchLatestYouTubePodcasts(); } catch (e) {}
    try { if (typeof window.invalidateSandflixAiCatalogCache === 'function') window.invalidateSandflixAiCatalogCache(); } catch (e) {}
  }

  function ensureSandifyDataLoaded() {
    if (window.__sandifyDataReady) return Promise.resolve(true);
    if (sandifyLoadPromise) return sandifyLoadPromise;

    const shelvesEl = document.getElementById('sandifyHomeShelves');
    if (shelvesEl && !shelvesEl.innerHTML.trim()) {
      shelvesEl.innerHTML = '<div style="padding:32px 16px;text-align:center;color:rgba(255,255,255,0.75);font-size:0.95rem;">Loading Sandify Music, Podcasts &amp; Audiobooks...</div>';
    }

    // Load tracks-data.js first so #spotifyTracksList base rows exist before album scripts append theirs
    const [baseTracksScript, ...restScripts] = SANDIFY_BUNDLE_SCRIPTS;
    sandifyLoadPromise = loadScriptAsync(baseTracksScript)
      .then(() => Promise.all(restScripts.map(loadScriptAsync)))
      .then(() => {
        hydrateSandifyAfterLoad();
        return true;
      });
    return sandifyLoadPromise;
  }

  window.ensureSandifyDataLoaded = ensureSandifyDataLoaded;

  // Prefetch on hover/focus of Sandify or AI nav tabs for zero-wait click feel
  function bindSandifyPrefetch() {
    const triggers = document.querySelectorAll('[data-target="gallery-view"], [data-target="ai-talk-view"]');
    triggers.forEach((el) => {
      el.addEventListener('pointerenter', () => ensureSandifyDataLoaded(), { once: true, passive: true });
    });
    if (window.location && (window.location.hash === '#gallery' || window.location.hash === '#ai-talk')) {
      ensureSandifyDataLoaded();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindSandifyPrefetch);
  } else {
    bindSandifyPrefetch();
  }
})();

// =========================================================================
// ON-DEMAND LAZY LOADER FOR SANDFLIX WATCH PARTY (Zero Home Load Impact)
// Supports both ?party=CODE query links and #party=CODE hash links!
// =========================================================================
(function setupWatchPartyBootstrapper() {
  let wpLoadPromise = null;

  function extractPartyCodeFromUrl() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const qCode = (sp.get('party') || '').trim();
      if (/^[A-Za-z0-9]{4,10}$/.test(qCode)) return qCode.toUpperCase();
    } catch (e) {}
    const hash = window.location.hash || '';
    const m = hash.match(/^#party=([A-Za-z0-9]{4,10})/i);
    return (m && m[1]) ? m[1].toUpperCase() : '';
  }

  // Capture invite code immediately before any router/history code touches the URL
  const initialPartyInviteCode = extractPartyCodeFromUrl();

  function loadWatchPartyAssets() {
    if (window.__sandflixWatchPartyLoaded && typeof window.openWatchPartyHub === 'function') {
      return Promise.resolve(true);
    }
    if (wpLoadPromise) return wpLoadPromise;

    wpLoadPromise = new Promise((resolve, reject) => {
      if (!document.getElementById('wpStylesheet')) {
        const link = document.createElement('link');
        link.id = 'wpStylesheet';
        link.rel = 'stylesheet';
        link.href = 'css/watch-party.css?v=20261216_watch_party_v4';
        document.head.appendChild(link);
      }
      const script = document.createElement('script');
      script.src = 'js/watch-party.js?v=20261216_watch_party_v5';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        wpLoadPromise = null;
        reject(new Error('Failed to load Watch Party module'));
      };
      document.head.appendChild(script);
    });
    return wpLoadPromise;
  }

  window.launchSandflixWatchParty = function (movieKey, prefillJoinCode) {
    loadWatchPartyAssets().then(() => {
      if (typeof window.openWatchPartyHub === 'function') {
        window.openWatchPartyHub(movieKey || null, prefillJoinCode || null);
      }
    }).catch(() => {
      alert('Unable to load Watch Party right now. Please refresh and try again.');
    });
  };

  window.startCurrentModalWatchParty = function () {
    const key = typeof window.getCurrentModalMovieKey === 'function' ? window.getCurrentModalMovieKey() : 'part1';
    if (typeof closeMovieDetailsModal === 'function') closeMovieDetailsModal(true);
    window.launchSandflixWatchParty(key);
  };

  window.handlePlayerPartyBtn = function () {
    loadWatchPartyAssets().then(() => {
      if (typeof window.isWatchPartyActive === 'function' && window.isWatchPartyActive()) {
        if (typeof window.toggleWatchPartyPanel === 'function') window.toggleWatchPartyPanel();
      } else if (typeof window.openWatchPartyHub === 'function') {
        const curKey = window.__sandflixCurrentMovie ? window.__sandflixCurrentMovie.key : null;
        window.openWatchPartyHub(curKey);
      }
    }).catch(() => {});
  };

  // =========================================================================
  // PREMIUM BRAND LAUNCH POPUP — "INTRODUCING SANDFLIX WATCH PARTY"
  // Shown once cleanly on normal site visit (never interrupts Direct Invite Links)
  // =========================================================================
  const WP_INTRO_SEEN_KEY = 'sandflix_wp_intro_seen_v1';

  function dismissWatchPartyIntro(openHubAfter) {
    try { localStorage.setItem(WP_INTRO_SEEN_KEY, '1'); } catch (e) {}
    const el = document.getElementById('wpFeatureIntroModal');
    if (el) {
      el.classList.remove('active');
      el.setAttribute('aria-hidden', 'true');
    }
    if (openHubAfter) {
      window.launchSandflixWatchParty();
    }
  }
  window.dismissWatchPartyIntro = dismissWatchPartyIntro;

  function showWatchPartyFeatureIntro(forceShow) {
    if (!forceShow) {
      try {
        if (localStorage.getItem(WP_INTRO_SEEN_KEY) === '1') return;
      } catch (e) {}
    }
    if (typeof window.isWatchPartyActive === 'function' && window.isWatchPartyActive()) return;

    let backdrop = document.getElementById('wpFeatureIntroModal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'wpFeatureIntroModal';
      backdrop.className = 'wp-intro-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.onclick = (e) => { if (e.target === backdrop) dismissWatchPartyIntro(false); };
      backdrop.innerHTML = `
        <div class="wp-intro-card" role="dialog" aria-modal="true" aria-labelledby="wpIntroHeadline" onclick="event.stopPropagation()">
          <button type="button" class="wp-intro-close" onclick="dismissWatchPartyIntro(false)" aria-label="Close">&times;</button>

          <div class="wp-intro-eyebrow">
            <span class="wp-intro-eyebrow-dot"></span>
            <span>New Feature &bull; Sandflix Cinema</span>
          </div>

          <h2 class="wp-intro-headline" id="wpIntroHeadline">Introducing Sandflix Watch Party</h2>
          <p class="wp-intro-sub">
            Watch your favourite movies solo anytime — or invite up to <strong>6 friends</strong> into a private cinema room with crystal-clear live voice, reactions &amp; synced playback.
          </p>

          <div class="wp-intro-stage" aria-hidden="true">
            <div class="wp-intro-avatars">
              <span class="wp-intro-av speaking">🎬</span>
              <span class="wp-intro-av">🍿</span>
              <span class="wp-intro-av">😎</span>
              <span class="wp-intro-av">🔥</span>
            </div>
            <div class="wp-intro-wave-wrap">
              <div class="wp-intro-eq"><span></span><span></span><span></span><span></span></div>
              <div class="wp-intro-wave-label">
                Live Group Voice
                <small>4 friends watching together</small>
              </div>
            </div>
            <div class="wp-intro-reactions-pill">🔥 😂 ❤️</div>
          </div>

          <div class="wp-intro-grid">
            <div class="wp-intro-feat">
              <span class="wp-intro-feat-icon">🎙️</span>
              <h4>Game-Style Live Voice</h4>
              <p>Two-way voice for up to 6 friends with individual &amp; self mute controls.</p>
            </div>
            <div class="wp-intro-feat">
              <span class="wp-intro-feat-icon">🔒</span>
              <h4>Private &amp; PIN Protected</h4>
              <p>Set an optional Room Password, Lock your room, or manage guests anytime.</p>
            </div>
            <div class="wp-intro-feat">
              <span class="wp-intro-feat-icon">⚡</span>
              <h4>Sync &amp; Live Reactions</h4>
              <p>3-2-1 Sync Countdown, Live Chat &amp; floating emojis right over the movie.</p>
            </div>
            <div class="wp-intro-feat">
              <span class="wp-intro-feat-icon">🔗</span>
              <h4>1-Tap Invite Link</h4>
              <p>Share directly via WhatsApp or link — smooth on Mobile, Tablet &amp; PC.</p>
            </div>
          </div>

          <div class="wp-intro-actions">
            <button type="button" class="wp-intro-cta-primary" onclick="dismissWatchPartyIntro(true)">
              Try Watch Party Now &rarr;
            </button>
            <button type="button" class="wp-intro-cta-secondary" onclick="dismissWatchPartyIntro(false)">
              Explore Sandflix Solo
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && backdrop.classList.contains('active')) {
          dismissWatchPartyIntro(false);
        }
      });
    }

    backdrop.classList.add('active');
    backdrop.setAttribute('aria-hidden', 'false');
  }
  window.showWatchPartyFeatureIntro = showWatchPartyFeatureIntro;

  function checkPartyInviteOnLoad() {
    const code = extractPartyCodeFromUrl() || initialPartyInviteCode;
    if (code) {
      window.launchSandflixWatchParty(null, code);
    } else {
      setTimeout(() => showWatchPartyFeatureIntro(false), 650);
    }
  }

  window.addEventListener('hashchange', () => {
    const code = extractPartyCodeFromUrl();
    if (code && !(typeof window.isWatchPartyActive === 'function' && window.isWatchPartyActive())) {
      window.launchSandflixWatchParty(null, code);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkPartyInviteOnLoad);
  } else {
    checkPartyInviteOnLoad();
  }
})();
