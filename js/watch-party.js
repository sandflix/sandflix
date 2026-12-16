/* ==========================================================================
   SANDFLIX WATCH PARTY ENGINE v4 (True Two-Way Game-Style WebRTC Voice)
   - Full bidirectional audio mesh (separate outgoing/incoming calls) so every
     participant hears every other participant reliably (up to 6 friends)
   - Self Mic Mute/Unmute + Master Speaker Toggle + Per-Friend Local Mute/Unmute
   - Room Password Protection + Host Lock/Unlock + Kick + Mute All
   - Clean Website URL: Normal visitors ALWAYS stay on individual Sandflix site;
     rooms only appear inside Watch Party or when opening an explicit Invite Link
   ========================================================================== */
(function () {
  if (window.__sandflixWatchPartyLoaded) return;
  window.__sandflixWatchPartyLoaded = true;

  const MAX_PARTICIPANTS = 6;
  const PEER_PREFIX = 'sandflix-wp-v1-';
  const AVATARS = ['🎬', '🍿', '🔥', '😎', '🦁', '🎧', '👑', '⚡'];
  const EMOJIS = ['🔥', '😂', '😱', '❤️', '👏', '🍿'];
  const SERVER_NAMES = { 1: 'S1', 2: 'S2', 3: 'S3', 4: 'S4' };
  const ACTIVE_ROOMS_STORAGE_KEY = 'sandflix_wp_active_rooms_v1';

  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };

  const state = {
    active: false,
    isHost: false,
    roomCode: '',
    roomPassword: '',
    roomLocked: false,
    hasPassword: false,
    myPeerId: '',
    myName: localStorage.getItem('sandflix_wp_name') || '',
    myAvatar: localStorage.getItem('sandflix_wp_avatar') || '🎬',
    selectedMovie: null,
    currentServer: 1,
    peer: null,
    hostConn: null,
    guestConns: new Map(),
    peers: new Map(),
    outgoingCalls: new Map(),     // peerId -> MediaConnection I initiated
    incomingCalls: new Map(),     // peerId -> MediaConnection they initiated
    remoteAudios: new Map(),      // peerId -> mounted <audio> element
    locallyMutedPeers: new Set(), // peerIds that I locally muted on my end
    speakingNodes: new Map(),
    localStream: null,
    micEnabled: false,
    speakerMuted: false,
    voiceVolume: 0.95,
    panelCollapsed: false,
    unreadCount: 0,
    suppressVideoSync: false,
    videoSyncBound: false,
    heartbeatTimer: null
  };

  let peerJsPromise = null;

  function loadPeerJS() {
    if (typeof window.Peer === 'function') return Promise.resolve(window.Peer);
    if (peerJsPromise) return peerJsPromise;

    const cdns = [
      'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
      'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
    ];

    peerJsPromise = new Promise((resolve, reject) => {
      let idx = 0;
      function tryNext() {
        if (idx >= cdns.length) {
          peerJsPromise = null;
          reject(new Error('Could not load WebRTC networking library. Please check internet connection.'));
          return;
        }
        const s = document.createElement('script');
        s.src = cdns[idx++];
        s.async = true;
        s.onload = () => {
          if (typeof window.Peer === 'function') resolve(window.Peer);
          else tryNext();
        };
        s.onerror = tryNext;
        document.head.appendChild(s);
      }
      tryNext();
    });
    return peerJsPromise;
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function resolveMovieInfo(movieKey) {
    const catalog = Array.isArray(window.sandflixCatalog) ? window.sandflixCatalog : [];
    const embeds = window.SANDFLIX_EMBED_MOVIES || {};
    if (movieKey) {
      const k = String(movieKey).trim();
      const cat = catalog.find(c => c.key === k || c.key.toLowerCase() === k.toLowerCase());
      const emb = embeds[cat ? cat.key : k];
      if (cat) {
        return {
          key: cat.key,
          title: cat.title,
          year: cat.year || '2026',
          tmdb: cat.tmdbId || (emb && emb.tmdb) || '',
          embedUrl: (emb && emb.embedUrl) || '',
          hero: cat.hero || 'assets/images/hero_banner_hd.jpg'
        };
      }
      if (emb) {
        return {
          key: k,
          title: emb.title,
          year: '2026',
          tmdb: emb.tmdb || '',
          embedUrl: emb.embedUrl || '',
          hero: 'assets/images/hero_banner_hd.jpg'
        };
      }
    }
    if (window.__sandflixCurrentMovie && window.__sandflixCurrentMovie.key) {
      return resolveMovieInfo(window.__sandflixCurrentMovie.key);
    }
    const first = catalog.find(c => c.key === 'drishyam_the_conclusion') || catalog[0];
    if (first) {
      const emb = embeds[first.key];
      return {
        key: first.key,
        title: first.title,
        year: first.year || '2026',
        tmdb: first.tmdbId || (emb && emb.tmdb) || '',
        embedUrl: (emb && emb.embedUrl) || '',
        hero: first.hero || 'assets/images/hero_banner_hd.jpg'
      };
    }
    return {
      key: 'part1',
      title: 'Ramayana: Part One',
      year: '2026',
      tmdb: '',
      embedUrl: '',
      hero: 'assets/images/hero_banner_hd.jpg'
    };
  }

  function getInviteUrl() {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?party=${encodeURIComponent(state.roomCode)}`;
  }

  // Keep browser address bar clean so normal site visits / refreshes NEVER force a room popup!
  function cleanPartyParamFromUrl() {
    try {
      const hasQuery = /(?:^|[?&])party=/i.test(window.location.search || '');
      const hasHash = /^#party=/i.test(window.location.hash || '');
      if (hasQuery || hasHash) {
        const cleanUrl = `${window.location.origin}${window.location.pathname}#home`;
        window.history.replaceState({ type: 'page', page: 'home' }, '', cleanUrl);
      }
    } catch (e) {}
  }

  // Track active rooms ONLY inside Watch Party Hub (never shown on main site!)
  function publishActiveRoomListing() {
    if (!state.active || !state.isHost || !state.roomCode) return;
    try {
      const now = Date.now();
      const list = JSON.parse(localStorage.getItem(ACTIVE_ROOMS_STORAGE_KEY) || '[]')
        .filter(r => r && (now - (r.updatedAt || 0)) < 45000 && r.code !== state.roomCode);
      if (!state.roomLocked) {
        list.unshift({
          code: state.roomCode,
          host: state.myName,
          movie: state.selectedMovie ? state.selectedMovie.title : 'Movie',
          count: state.peers.size,
          hasPassword: state.hasPassword,
          updatedAt: now
        });
      }
      localStorage.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(list.slice(0, 8)));
    } catch (e) {}
  }

  function removeActiveRoomListing(code) {
    if (!code) return;
    try {
      const list = JSON.parse(localStorage.getItem(ACTIVE_ROOMS_STORAGE_KEY) || '[]')
        .filter(r => r && r.code !== code);
      localStorage.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function renderActiveRoomsInsideHub() {
    const box = document.getElementById('wpActiveRoomsBox');
    const listEl = document.getElementById('wpActiveRoomsList');
    if (!box || !listEl) return;
    let rooms = [];
    try {
      const now = Date.now();
      rooms = JSON.parse(localStorage.getItem(ACTIVE_ROOMS_STORAGE_KEY) || '[]')
        .filter(r => r && (now - (r.updatedAt || 0)) < 45000);
    } catch (e) {}

    if (!rooms.length) {
      box.style.display = 'none';
      listEl.innerHTML = '';
      return;
    }
    box.style.display = 'block';
    listEl.innerHTML = rooms.map(r => `
      <button type="button" class="wp-room-list-item" data-room-code="${escHtml(r.code)}">
        <span>
          <strong>${escHtml(r.code)}</strong> ${r.hasPassword ? '🔒' : ''}
          <span style="opacity:.75;">&bull; ${escHtml(r.movie)}</span>
        </span>
        <span style="font-size:.75rem;color:#86efac;font-weight:700;">${r.count || 1}/${MAX_PARTICIPANTS} Join &rarr;</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.wp-room-list-item').forEach(btn => {
      btn.onclick = () => {
        const c = btn.getAttribute('data-room-code');
        const inp = document.getElementById('wpJoinCodeInput');
        if (inp) inp.value = c;
        joinPartyRoom(0);
      };
    });
  }

  function updateGlobalLiveDots() {
    const dot1 = document.getElementById('wpHeaderLiveDot');
    const dot2 = document.getElementById('wpMobLiveDot');
    const playerBtn = document.getElementById('nbpPartyBtn');
    const pillBadge = document.getElementById('wpPillUnreadBadge');

    if (dot1) dot1.style.display = state.active ? 'block' : 'none';
    if (dot2) dot2.style.display = state.active ? 'block' : 'none';
    if (playerBtn) {
      playerBtn.classList.toggle('is-live', state.active);
      const lbl = playerBtn.querySelector('.nbp-party-label');
      if (lbl) {
        if (!state.active) lbl.textContent = 'Party';
        else lbl.textContent = state.unreadCount > 0 ? `Party (${state.peers.size}) • ${state.unreadCount}` : `Party (${state.peers.size})`;
      }
    }
    if (pillBadge) {
      pillBadge.textContent = state.unreadCount > 9 ? '9+' : String(state.unreadCount);
      pillBadge.classList.toggle('show', state.unreadCount > 0);
    }
  }

  function updateLockUi() {
    const lockBadge = document.getElementById('wpLockPill');
    const lockBtn = document.getElementById('wpLockRoomBtn');
    if (lockBadge) {
      if (state.roomLocked) {
        lockBadge.textContent = '🔒 Locked';
        lockBadge.classList.add('show');
      } else if (state.hasPassword) {
        lockBadge.textContent = '🔑 PIN';
        lockBadge.classList.add('show');
      } else {
        lockBadge.classList.remove('show');
      }
    }
    if (lockBtn) {
      lockBtn.classList.toggle('is-locked', state.roomLocked);
      lockBtn.textContent = state.roomLocked ? '🔓 Unlock' : '🔒 Lock';
    }
  }

  // ---------- 1. Build DOM Once ----------
  function ensurePartyDom() {
    if (!document.getElementById('wpAudioPool')) {
      const pool = document.createElement('div');
      pool.id = 'wpAudioPool';
      pool.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
      document.body.appendChild(pool);
    }

    if (!document.getElementById('wpHubModal')) {
      const hub = document.createElement('div');
      hub.id = 'wpHubModal';
      hub.className = 'wp-hub-modal';
      hub.setAttribute('aria-hidden', 'true');
      hub.onclick = (e) => { if (e.target === hub) closeWatchPartyHub(); };
      hub.innerHTML = `
        <div class="wp-hub-dialog" onclick="event.stopPropagation()">
          <button type="button" class="wp-hub-close" id="wpHubCloseBtn" aria-label="Close Watch Party">&times;</button>
          <div class="wp-hub-head">
            <div class="wp-hub-badge-icon">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div>
              <h3 class="wp-hub-title">Sandflix Watch Party</h3>
              <p class="wp-hub-sub">Watch together with up to 6 friends &bull; Live Voice &amp; Chat</p>
            </div>
          </div>

          <div class="wp-invite-banner" id="wpInviteBanner">
            <span>🎉</span>
            <span id="wpInviteBannerText">You're invited to join a Watch Party room!</span>
          </div>

          <div class="wp-hub-tabs">
            <button type="button" class="wp-hub-tab active" data-wp-tab="create">Create Room</button>
            <button type="button" class="wp-hub-tab" data-wp-tab="join">Join Room</button>
          </div>

          <div class="wp-field-group">
            <label class="wp-label" for="wpNameInput">Your Name</label>
            <input type="text" id="wpNameInput" class="wp-input" maxlength="20" placeholder="Enter your nickname (e.g. Rahul)" autocomplete="off" />
          </div>

          <div class="wp-field-group">
            <label class="wp-label">Pick Avatar</label>
            <div class="wp-avatar-row" id="wpAvatarRow">
              ${AVATARS.map(a => `<button type="button" class="wp-avatar-opt" data-avatar="${a}">${a}</button>`).join('')}
            </div>
          </div>

          <div id="wpCreatePane">
            <div class="wp-field-group">
              <label class="wp-label" for="wpCreatePassInput">🔒 Room Password (Optional — Keeps Room Private)</label>
              <div class="wp-pass-wrap">
                <input type="password" id="wpCreatePassInput" class="wp-input" maxlength="24" placeholder="Leave blank for open room, or set a PIN/password" autocomplete="new-password" />
                <button type="button" class="wp-pass-eye" id="wpCreatePassEye" title="Show/Hide Password">👁️</button>
              </div>
            </div>

            <div class="wp-field-group">
              <label class="wp-label">Selected Movie</label>
              <div class="wp-movie-preview-card" id="wpSelectedMovieCard"></div>
              <input type="text" id="wpMovieSearchInput" class="wp-input" placeholder="Change movie — search all 155 Sandflix movies..." autocomplete="off" />
              <div class="wp-movie-picker-results" id="wpMoviePickerResults"></div>
            </div>
            <button type="button" class="wp-primary-btn" id="wpCreateRoomBtn">
              <span>Create Watch Party &amp; Turn On Voice</span>
            </button>
          </div>

          <div id="wpJoinPane" style="display:none;">
            <div class="wp-active-rooms-box" id="wpActiveRoomsBox" style="display:none;">
              <p class="wp-active-rooms-title">🟢 Active Watch Party Rooms</p>
              <div id="wpActiveRoomsList"></div>
            </div>
            <div class="wp-field-group">
              <label class="wp-label" for="wpJoinCodeInput">6-Digit Room Code</label>
              <input type="text" id="wpJoinCodeInput" class="wp-input wp-code-input" maxlength="8" placeholder="E.g. SF8K2M" autocomplete="off" />
            </div>
            <div class="wp-field-group" id="wpJoinPassGroup">
              <label class="wp-label" for="wpJoinPassInput">🔑 Room Password (If Protected)</label>
              <div class="wp-pass-wrap">
                <input type="password" id="wpJoinPassInput" class="wp-input" maxlength="24" placeholder="Enter room password (leave blank if none)" autocomplete="off" />
                <button type="button" class="wp-pass-eye" id="wpJoinPassEye" title="Show/Hide Password">👁️</button>
              </div>
            </div>
            <button type="button" class="wp-primary-btn" id="wpJoinRoomBtn">
              <span>Join Watch Party &amp; Voice</span>
            </button>
          </div>

          <div class="wp-status-msg" id="wpHubStatus"></div>
        </div>
      `;
      document.body.appendChild(hub);

      document.getElementById('wpHubCloseBtn').onclick = closeWatchPartyHub;
      hub.querySelectorAll('.wp-hub-tab').forEach(btn => {
        btn.onclick = () => switchHubTab(btn.getAttribute('data-wp-tab'));
      });
      hub.querySelectorAll('.wp-avatar-opt').forEach(btn => {
        btn.onclick = () => {
          state.myAvatar = btn.getAttribute('data-avatar');
          localStorage.setItem('sandflix_wp_avatar', state.myAvatar);
          renderAvatarSelection();
        };
      });

      bindPassEye('wpCreatePassEye', 'wpCreatePassInput');
      bindPassEye('wpJoinPassEye', 'wpJoinPassInput');

      const movieSearch = document.getElementById('wpMovieSearchInput');
      const movieResults = document.getElementById('wpMoviePickerResults');
      movieSearch.oninput = () => renderMoviePickerList(movieSearch.value, movieResults, (movie) => {
        state.selectedMovie = movie;
        renderSelectedMoviePreview();
        movieSearch.value = '';
        movieResults.classList.remove('show');
      });

      document.getElementById('wpCreateRoomBtn').onclick = createPartyRoom;
      document.getElementById('wpJoinRoomBtn').onclick = () => joinPartyRoom(0);
      document.getElementById('wpJoinPassInput').onkeydown = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); joinPartyRoom(0); }
      };
    }

    const playerModal = document.getElementById('netflixBlackPlayerModal');
    if (playerModal && !document.getElementById('wpSidePanel')) {
      const panel = document.createElement('aside');
      panel.id = 'wpSidePanel';
      panel.className = 'wp-side-panel';
      panel.style.display = 'none';
      panel.onclick = (e) => {
        e.stopPropagation();
        unlockAllRemoteAudios();
      };
      panel.innerHTML = `
        <div class="wp-panel-head">
          <div class="wp-room-badge">
            <span class="wp-live-dot"></span>
            <span class="wp-room-code-text" id="wpRoomCodeDisplay">------</span>
            <span class="wp-room-count" id="wpRoomCountDisplay">1/6</span>
            <span class="wp-lock-pill" id="wpLockPill"></span>
          </div>
          <div class="wp-head-actions">
            <button type="button" class="wp-mini-btn" id="wpHidePanelBtn" title="Hide Panel">Hide</button>
            <button type="button" class="wp-mini-btn danger" id="wpLeaveRoomBtn" title="Leave Party">Leave</button>
          </div>
        </div>

        <div class="wp-voice-section">
          <div class="wp-peers-strip" id="wpPeersStrip"></div>
          <div class="wp-voice-controls">
            <button type="button" class="wp-mic-btn muted" id="wpMicToggleBtn" title="Mute / Unmute your Mic">
              <span id="wpMicBtnLabel">🎙️ Mic Off</span>
            </button>
            <button type="button" class="wp-spk-btn" id="wpSpeakerToggleBtn" title="Mute / Unmute all friends' voice">
              <span id="wpSpeakerBtnLabel">🔊 Voice On</span>
            </button>
            <button type="button" class="wp-mini-btn accent" id="wpCopyInviteBtn" title="Copy Direct Join Link">🔗 Invite</button>
            <button type="button" class="wp-mini-btn" id="wpWaInviteBtn" title="Share Invite on WhatsApp">WA</button>
          </div>
          <button type="button" class="wp-audio-unlock-bar" id="wpAudioUnlockBtn">
            🔊 Tap here to hear your friends' voice
          </button>
          <div class="wp-vol-wrap">
            <span>🔊 Friends Vol</span>
            <input type="range" id="wpVoiceVolSlider" min="0" max="100" value="95" aria-label="Friends Voice Volume" />
          </div>
        </div>

        <div class="wp-tools-strip" id="wpHostToolsStrip">
          <button type="button" class="wp-mini-btn accent" id="wpSyncBtn" title="3-2-1 Sync Countdown for everyone">⚡ 3-2-1</button>
          <button type="button" class="wp-mini-btn" id="wpSwitchMovieBtn" title="Switch Movie for everyone">🎬 Movie</button>
          <button type="button" class="wp-mini-btn" id="wpLockRoomBtn" title="Lock/Unlock Room">🔒 Lock</button>
          <button type="button" class="wp-mini-btn" id="wpMuteAllBtn" title="Mute all guests">🔇 Mute All</button>
        </div>

        <div class="wp-tools-strip" style="padding-top:4px;padding-bottom:6px;">
          <button type="button" class="wp-mini-btn" id="wpServerCycleBtn" title="Switch Backup Video Server if player shows error">🔄 Server: S1</button>
          <button type="button" class="wp-mini-btn" id="wpShareTimeBtn" title="Broadcast current timestamp to room">📍 Share Time</button>
          <button type="button" class="wp-mini-btn" id="wpNativeShareBtn" title="Share Room Link">📤 Share</button>
        </div>

        <div class="wp-switch-box" id="wpSwitchMovieBox">
          <input type="text" id="wpInRoomMovieSearch" class="wp-input" style="padding:8px 10px;font-size:0.82rem;" placeholder="Search movie to switch room..." autocomplete="off" />
          <div class="wp-movie-picker-results" id="wpInRoomMovieResults"></div>
        </div>

        <div class="wp-chat-messages" id="wpChatMessages"></div>

        <div class="wp-emoji-bar">
          ${EMOJIS.map(em => `<button type="button" class="wp-emoji-btn" data-emoji="${em}">${em}</button>`).join('')}
        </div>

        <form class="wp-chat-form" id="wpChatForm">
          <input type="text" id="wpChatInput" class="wp-chat-input" maxlength="240" placeholder="Chat with friends..." autocomplete="off" />
          <button type="submit" class="wp-chat-send" aria-label="Send">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
      `;
      playerModal.appendChild(panel);

      const pill = document.createElement('div');
      pill.id = 'wpFloatingPill';
      pill.className = 'wp-floating-pill';
      pill.onclick = (e) => {
        e.stopPropagation();
        unlockAllRemoteAudios();
      };
      pill.innerHTML = `
        <button type="button" class="wp-pill-btn" id="wpPillMicBtn">🎙️ Mic</button>
        <button type="button" class="wp-pill-btn" id="wpPillSpkBtn">🔊</button>
        <button type="button" class="wp-pill-btn" id="wpPillReactBtn">🔥</button>
        <button type="button" class="wp-pill-btn" id="wpPillExpandBtn">💬 Party <span class="wp-unread-badge" id="wpPillUnreadBadge">0</span></button>
      `;
      playerModal.appendChild(pill);

      document.getElementById('wpHidePanelBtn').onclick = () => setPanelCollapsed(true);
      document.getElementById('wpPillExpandBtn').onclick = () => setPanelCollapsed(false);
      document.getElementById('wpLeaveRoomBtn').onclick = () => leaveWatchParty(true);
      document.getElementById('wpMicToggleBtn').onclick = toggleLocalMic;
      document.getElementById('wpPillMicBtn').onclick = toggleLocalMic;
      document.getElementById('wpSpeakerToggleBtn').onclick = toggleGlobalSpeaker;
      document.getElementById('wpPillSpkBtn').onclick = toggleGlobalSpeaker;
      document.getElementById('wpAudioUnlockBtn').onclick = unlockAllRemoteAudios;
      document.getElementById('wpPillReactBtn').onclick = () => sendEmojiReaction('🔥');
      document.getElementById('wpCopyInviteBtn').onclick = copyInviteLink;
      document.getElementById('wpWaInviteBtn').onclick = shareInviteWhatsApp;
      document.getElementById('wpNativeShareBtn').onclick = shareInviteNative;
      document.getElementById('wpSyncBtn').onclick = triggerSyncCountdown;
      document.getElementById('wpLockRoomBtn').onclick = toggleRoomLock;
      document.getElementById('wpMuteAllBtn').onclick = hostMuteAllGuests;
      document.getElementById('wpServerCycleBtn').onclick = cyclePartyEmbedServer;
      document.getElementById('wpShareTimeBtn').onclick = shareCurrentTimestamp;

      document.getElementById('wpSwitchMovieBtn').onclick = () => {
        const box = document.getElementById('wpSwitchMovieBox');
        if (box) box.classList.toggle('open');
      };

      const inRoomSearch = document.getElementById('wpInRoomMovieSearch');
      const inRoomResults = document.getElementById('wpInRoomMovieResults');
      inRoomSearch.oninput = () => renderMoviePickerList(inRoomSearch.value, inRoomResults, (movie) => {
        hostSwitchMovie(movie);
        inRoomSearch.value = '';
        inRoomResults.classList.remove('show');
        const box = document.getElementById('wpSwitchMovieBox');
        if (box) box.classList.remove('open');
      });

      document.getElementById('wpVoiceVolSlider').oninput = (e) => {
        state.voiceVolume = Math.max(0, Math.min(1, Number(e.target.value) / 100));
        applyRemoteAudioMuteAndVolume();
      };

      panel.querySelectorAll('.wp-emoji-btn').forEach(btn => {
        btn.onclick = () => sendEmojiReaction(btn.getAttribute('data-emoji'));
      });

      document.getElementById('wpChatForm').onsubmit = (e) => {
        e.preventDefault();
        const inp = document.getElementById('wpChatInput');
        const txt = (inp.value || '').trim();
        if (!txt) return;
        inp.value = '';
        sendChatMessage(txt);
      };
    }

    if (!document.getElementById('wpFloatLayer')) {
      const fl = document.createElement('div');
      fl.id = 'wpFloatLayer';
      fl.className = 'wp-float-layer';
      document.body.appendChild(fl);
    }

    if (!document.getElementById('wpSyncCountdown')) {
      const cd = document.createElement('div');
      cd.id = 'wpSyncCountdown';
      cd.className = 'wp-sync-countdown';
      cd.innerHTML = `<div class="wp-sync-num" id="wpSyncNum">3</div><div class="wp-sync-label" id="wpSyncLabel">Get Ready to Press Play Together!</div>`;
      document.body.appendChild(cd);
    }
  }

  function bindPassEye(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const inp = document.getElementById(inputId);
    if (!btn || !inp) return;
    btn.onclick = () => {
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      btn.textContent = isPwd ? '🙈' : '👁️';
    };
  }

  function renderAvatarSelection() {
    const row = document.getElementById('wpAvatarRow');
    if (!row) return;
    row.querySelectorAll('.wp-avatar-opt').forEach(b => {
      b.classList.toggle('selected', b.getAttribute('data-avatar') === state.myAvatar);
    });
  }

  function renderSelectedMoviePreview() {
    const card = document.getElementById('wpSelectedMovieCard');
    if (!card || !state.selectedMovie) return;
    card.innerHTML = `
      <img src="${escHtml(state.selectedMovie.hero)}" alt="${escHtml(state.selectedMovie.title)}" />
      <div>
        <p class="wp-movie-preview-title">${escHtml(state.selectedMovie.title)}</p>
        <p class="wp-movie-preview-meta">${escHtml(state.selectedMovie.year || '2026')} &bull; Ready for Watch Party</p>
      </div>
    `;
  }

  function renderMoviePickerList(query, containerEl, onPick) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) {
      containerEl.classList.remove('show');
      containerEl.innerHTML = '';
      return;
    }
    const catalog = Array.isArray(window.sandflixCatalog) ? window.sandflixCatalog : [];
    const matches = catalog.filter(c =>
      c.title.toLowerCase().includes(q) ||
      (c.year && c.year.includes(q)) ||
      (c.industry && c.industry.toLowerCase().includes(q))
    ).slice(0, 12);

    if (!matches.length) {
      containerEl.innerHTML = `<div style="padding:10px;font-size:0.8rem;color:rgba(255,255,255,0.55);">No matching movie found</div>`;
      containerEl.classList.add('show');
      return;
    }
    containerEl.innerHTML = matches.map(m => `
      <button type="button" class="wp-movie-pick-item" data-key="${escHtml(m.key)}">
        <img src="${escHtml(m.hero)}" alt="${escHtml(m.title)}" />
        <span><strong>${escHtml(m.title)}</strong> <small style="opacity:.6">(${escHtml(m.year || '2026')})</small></span>
      </button>
    `).join('');
    containerEl.classList.add('show');
    containerEl.querySelectorAll('.wp-movie-pick-item').forEach(btn => {
      btn.onclick = () => onPick(resolveMovieInfo(btn.getAttribute('data-key')));
    });
  }

  function switchHubTab(tab) {
    const createPane = document.getElementById('wpCreatePane');
    const joinPane = document.getElementById('wpJoinPane');
    const modal = document.getElementById('wpHubModal');
    if (!modal) return;
    modal.querySelectorAll('.wp-hub-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-wp-tab') === tab);
    });
    if (createPane) createPane.style.display = tab === 'create' ? 'block' : 'none';
    if (joinPane) joinPane.style.display = tab === 'join' ? 'block' : 'none';
    const banner = document.getElementById('wpInviteBanner');
    if (banner && tab === 'create') banner.classList.remove('show');
    if (tab === 'join') renderActiveRoomsInsideHub();
    setHubStatus('');
  }

  function setHubStatus(text, cls) {
    const el = document.getElementById('wpHubStatus');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'wp-status-msg' + (cls ? ' ' + cls : '');
  }

  function openWatchPartyHub(movieKey, prefillJoinCode) {
    ensurePartyDom();
    if (state.active) {
      launchMovieInPlayer(state.selectedMovie);
      setPanelCollapsed(false);
      return;
    }
    state.selectedMovie = resolveMovieInfo(movieKey);
    const nameInp = document.getElementById('wpNameInput');
    if (nameInp) nameInp.value = state.myName || '';
    renderAvatarSelection();
    renderSelectedMoviePreview();
    renderActiveRoomsInsideHub();

    const banner = document.getElementById('wpInviteBanner');
    const bannerTxt = document.getElementById('wpInviteBannerText');

    if (prefillJoinCode) {
      const cleanCode = String(prefillJoinCode).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      cleanPartyParamFromUrl(); // Clean URL bar immediately so refresh returns to normal Sandflix Home
      switchHubTab('join');
      const codeInp = document.getElementById('wpJoinCodeInput');
      if (codeInp) codeInp.value = cleanCode;
      if (banner && bannerTxt) {
        bannerTxt.innerHTML = `Direct Invite Link for Room <strong>${escHtml(cleanCode)}</strong>! Enter your name &amp; tap Join.`;
        banner.classList.add('show');
      }
    } else {
      if (banner) banner.classList.remove('show');
      switchHubTab('create');
    }

    const modal = document.getElementById('wpHubModal');
    if (modal) {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeWatchPartyHub() {
    const modal = document.getElementById('wpHubModal');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  function readUserName() {
    const inp = document.getElementById('wpNameInput');
    let name = (inp ? inp.value : state.myName || '').trim();
    if (!name) name = 'Friend ' + Math.floor(10 + Math.random() * 89);
    state.myName = name.slice(0, 20);
    localStorage.setItem('sandflix_wp_name', state.myName);
    return state.myName;
  }

  // ---------- 2. Launch Movie & Activate Party UI ----------
  function inferDefaultServer(movie) {
    if (!movie) return 1;
    if (movie.server) return movie.server;
    if (movie.embedUrl) {
      if (movie.embedUrl.includes('embedmaster.link')) return 3;
      if (movie.embedUrl.includes('codespecters.com')) return 2;
      if (movie.embedUrl.includes('autoembed.co')) return 4;
    }
    return 1;
  }

  function launchMovieInPlayer(movie) {
    if (!movie) return;
    state.selectedMovie = movie;
    state.currentServer = inferDefaultServer(movie);
    window.__sandflixCurrentMovie = movie;

    if (movie.key === 'part1') {
      if (typeof window.openNetflixBlackPlayer === 'function') {
        window.openNetflixBlackPlayer('part1');
      }
    } else if (movie.tmdb && typeof window.openEmbedPlayer === 'function') {
      window.openEmbedPlayer(movie.tmdb, `${movie.title} (${movie.year || '2026'})`, state.currentServer, movie.key);
    } else if (typeof window.openNetflixBlackPlayer === 'function') {
      window.openNetflixBlackPlayer(movie.key);
    }

    const srvBtn = document.getElementById('wpServerCycleBtn');
    if (srvBtn) {
      srvBtn.style.display = movie.key === 'part1' ? 'none' : 'inline-flex';
      srvBtn.textContent = `🔄 Server: ${SERVER_NAMES[state.currentServer] || 'S1'}`;
    }

    const modal = document.getElementById('netflixBlackPlayerModal');
    const panel = document.getElementById('wpSidePanel');
    if (modal && state.active) {
      modal.classList.add('wp-active-mode');
      modal.classList.toggle('wp-panel-collapsed', state.panelCollapsed);
    }
    if (panel && state.active) {
      panel.style.display = 'flex';
    }
    bindNativeVideoSync();
  }

  function cyclePartyEmbedServer() {
    if (!state.selectedMovie || state.selectedMovie.key === 'part1' || !state.selectedMovie.tmdb) return;
    state.currentServer = (state.currentServer % 4) + 1;
    if (typeof window.switchEmbedServer === 'function') {
      window.switchEmbedServer(state.currentServer);
    }
    const srvBtn = document.getElementById('wpServerCycleBtn');
    if (srvBtn) srvBtn.textContent = `🔄 Server: ${SERVER_NAMES[state.currentServer]}`;
    appendSystemMsg(`🔄 Switched your video player to Backup Server ${SERVER_NAMES[state.currentServer]}`);
  }

  function setPanelCollapsed(collapsed) {
    state.panelCollapsed = !!collapsed;
    if (!state.panelCollapsed) {
      state.unreadCount = 0;
      updateGlobalLiveDots();
    }
    const modal = document.getElementById('netflixBlackPlayerModal');
    if (modal) modal.classList.toggle('wp-panel-collapsed', state.panelCollapsed);
  }

  function toggleWatchPartyPanel() {
    if (!state.active) {
      openWatchPartyHub(window.__sandflixCurrentMovie ? window.__sandflixCurrentMovie.key : null);
      return;
    }
    setPanelCollapsed(!state.panelCollapsed);
  }

  // ---------- 3. Heartbeat Keepalive ----------
  function startHeartbeat() {
    stopHeartbeat();
    state.heartbeatTimer = setInterval(() => {
      if (!state.active) return;
      if (state.isHost) {
        publishActiveRoomListing();
        broadcastFromHost({ type: 'ping', ts: Date.now() });
      } else if (state.hostConn && state.hostConn.open) {
        try { state.hostConn.send({ type: 'ping', ts: Date.now() }); } catch (e) {}
      }
    }, 12000);
  }

  function stopHeartbeat() {
    if (state.heartbeatTimer) {
      clearInterval(state.heartbeatTimer);
      state.heartbeatTimer = null;
    }
  }

  // ---------- 4. Acquire Microphone Cleanly (Inside User Gesture!) ----------
  async function acquireLocalMicStream(startEnabled) {
    if (state.localStream) {
      state.micEnabled = !!startEnabled;
      state.localStream.getAudioTracks().forEach(t => { t.enabled = state.micEnabled; });
      return state.localStream;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false
      });
      state.localStream = stream;
      state.micEnabled = !!startEnabled;
      stream.getAudioTracks().forEach(t => { t.enabled = state.micEnabled; });
      return stream;
    } catch (e) {
      state.micEnabled = false;
      return null;
    }
  }

  // ---------- 5. PeerJS Room Create & Secure Join ----------
  async function createPartyRoom() {
    const btn = document.getElementById('wpCreateRoomBtn');
    const name = readUserName();
    const passInp = document.getElementById('wpCreatePassInput');
    const rawPass = (passInp ? passInp.value : '').trim();

    setHubStatus('Starting microphone & creating Watch Party room...', '');
    if (btn) btn.disabled = true;

    // Request mic inside trusted click gesture so 2-way voice works immediately like online games!
    await acquireLocalMicStream(true);

    try {
      const PeerCtor = await loadPeerJS();
      const code = generateRoomCode();
      const hostPeerId = PEER_PREFIX + code;

      if (state.peer) {
        try { state.peer.destroy(); } catch (e) {}
        state.peer = null;
      }

      const peer = new PeerCtor(hostPeerId, { config: ICE_CONFIG, debug: 1 });
      state.peer = peer;

      peer.on('open', (id) => {
        state.active = true;
        state.isHost = true;
        state.roomCode = code;
        state.roomPassword = rawPass;
        state.hasPassword = rawPass.length > 0;
        state.roomLocked = false;
        state.myPeerId = id;
        state.unreadCount = 0;
        state.peers.clear();
        state.peers.set(id, { peerId: id, name, avatar: state.myAvatar, isHost: true, muted: !state.micEnabled });

        if (state.localStream) monitorSpeaking(id, state.localStream);
        if (btn) btn.disabled = false;
        setHubStatus('');
        closeWatchPartyHub();
        enterActivePartyUI();
        launchMovieInPlayer(state.selectedMovie);
        startHeartbeat();
        publishActiveRoomListing();
        cleanPartyParamFromUrl();
        appendSystemMsg(
          state.hasPassword
            ? `🔒 Private Room ${code} created (Password Protected)! Voice is ${state.micEnabled ? 'LIVE 🎙️' : 'OFF'}. Share invite link with friends.`
            : `🎬 Room ${code} created! Voice is ${state.micEnabled ? 'LIVE 🎙️' : 'OFF'}. Share invite link with up to 5 friends.`
        );
      });

      peer.on('connection', (conn) => handleHostIncomingConn(conn));
      peer.on('call', (call) => handleIncomingVoiceCall(call));
      peer.on('error', (err) => {
        if (btn) btn.disabled = false;
        setHubStatus('Connection issue: ' + (err && err.type ? err.type : 'Please try again'), 'error');
      });
    } catch (err) {
      if (btn) btn.disabled = false;
      setHubStatus(err.message || 'Could not start Watch Party', 'error');
    }
  }

  async function joinPartyRoom(retryAttempt) {
    retryAttempt = retryAttempt || 0;
    const btn = document.getElementById('wpJoinRoomBtn');
    const codeInp = document.getElementById('wpJoinCodeInput');
    const passInp = document.getElementById('wpJoinPassInput');
    const code = (codeInp ? codeInp.value : '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const password = (passInp ? passInp.value : '').trim();

    if (code.length < 4) {
      setHubStatus('Please enter a valid 6-digit Room Code.', 'error');
      return;
    }
    const name = readUserName();
    setHubStatus(retryAttempt > 0 ? `Retrying connection to room ${code}...` : `Enabling voice & joining room ${code}...`, '');
    if (btn) btn.disabled = true;

    // Request mic inside trusted click gesture so two-way voice starts immediately!
    if (retryAttempt === 0) {
      await acquireLocalMicStream(true);
    }

    if (state.hostConn && state.hostConn.open && !state.active) {
      state.hostConn.send({
        type: 'join',
        peerId: state.myPeerId,
        name,
        avatar: state.myAvatar,
        password,
        muted: !state.micEnabled
      });
      return;
    }

    try {
      const PeerCtor = await loadPeerJS();
      if (state.peer) {
        try { state.peer.destroy(); } catch (e) {}
        state.peer = null;
      }

      const peer = new PeerCtor(undefined, { config: ICE_CONFIG, debug: 1 });
      state.peer = peer;
      let settled = false;

      peer.on('open', (myId) => {
        state.myPeerId = myId;
        const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
        state.hostConn = conn;

        const joinTimeout = setTimeout(() => {
          if (!settled && !state.active) {
            settled = true;
            if (retryAttempt < 1) {
              joinPartyRoom(retryAttempt + 1);
            } else {
              if (btn) btn.disabled = false;
              setHubStatus(`Room ${code} not reachable. Make sure the Host's Watch Party is open.`, 'error');
            }
          }
        }, 8500);

        conn.on('open', () => {
          conn.send({
            type: 'join',
            peerId: myId,
            name,
            avatar: state.myAvatar,
            password,
            muted: !state.micEnabled
          });
        });

        conn.on('data', (msg) => {
          if (msg && ['welcome', 'password-required', 'rejected'].includes(msg.type)) {
            settled = true;
            clearTimeout(joinTimeout);
          }
          handleGuestIncomingData(msg, code, btn);
        });

        conn.on('close', () => {
          if (state.active) {
            appendSystemMsg('Disconnected from Watch Party (Host ended room or you were removed).');
            setTimeout(() => leaveWatchParty(false), 1800);
          }
        });

        conn.on('error', () => {
          clearTimeout(joinTimeout);
          if (!settled && retryAttempt < 1) {
            settled = true;
            joinPartyRoom(retryAttempt + 1);
          } else if (!settled) {
            settled = true;
            if (btn) btn.disabled = false;
            setHubStatus(`Could not connect to Room ${code}.`, 'error');
          }
        });
      });

      peer.on('call', (call) => handleIncomingVoiceCall(call));
      peer.on('error', (err) => {
        if (err && err.type === 'peer-unavailable') {
          settled = true;
          if (btn) btn.disabled = false;
          setHubStatus(`Room ${code} does not exist or Host has closed it.`, 'error');
          return;
        }
        if (!settled) {
          settled = true;
          if (btn) btn.disabled = false;
          setHubStatus('Room error: ' + (err && err.type ? err.type : 'Check room code'), 'error');
        }
      });
    } catch (err) {
      if (btn) btn.disabled = false;
      setHubStatus(err.message || 'Could not join Watch Party', 'error');
    }
  }

  function enterActivePartyUI() {
    const codeEl = document.getElementById('wpRoomCodeDisplay');
    const toolsEl = document.getElementById('wpHostToolsStrip');
    const shareTimeBtn = document.getElementById('wpShareTimeBtn');
    if (codeEl) codeEl.textContent = state.roomCode;
    if (toolsEl) toolsEl.style.display = state.isHost ? 'flex' : 'none';
    if (shareTimeBtn) shareTimeBtn.style.display = state.isHost ? 'inline-flex' : 'none';
    state.panelCollapsed = false;
    updateMicUi();
    updateSpeakerUi();
    renderPeersStrip();
    updateLockUi();
    updateGlobalLiveDots();
  }

  // ---------- 6. Host Data Relay, Security & Voice Signaling ----------
  function handleHostIncomingConn(conn) {
    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'ping') return;

      if (msg.type === 'join') {
        if (state.roomLocked) {
          conn.send({ type: 'rejected', reason: '🔒 This Watch Party room is locked by the Host.' });
          setTimeout(() => { try { conn.close(); } catch (e) {} }, 350);
          return;
        }
        if (state.peers.size >= MAX_PARTICIPANTS) {
          conn.send({ type: 'rejected', reason: 'Room is full (maximum 6 participants allowed).' });
          setTimeout(() => { try { conn.close(); } catch (e) {} }, 350);
          return;
        }
        if (state.roomPassword) {
          const submitted = String(msg.password || '').trim();
          if (!submitted) {
            conn.send({ type: 'password-required', wrong: false });
            return;
          }
          if (submitted !== state.roomPassword) {
            conn.send({ type: 'password-required', wrong: true });
            return;
          }
        }

        const peerInfo = {
          peerId: msg.peerId || conn.peer,
          name: String(msg.name || 'Friend').slice(0, 20),
          avatar: msg.avatar || '🍿',
          isHost: false,
          muted: msg.muted !== undefined ? !!msg.muted : true
        };
        state.guestConns.set(peerInfo.peerId, conn);
        state.peers.set(peerInfo.peerId, peerInfo);

        const video = document.getElementById('nbpVideo');
        const nativeSync = (state.selectedMovie && state.selectedMovie.key === 'part1' && video)
          ? { time: video.currentTime || 0, paused: !!video.paused }
          : null;

        conn.send({
          type: 'welcome',
          roomCode: state.roomCode,
          hasPassword: state.hasPassword,
          roomLocked: state.roomLocked,
          movie: Object.assign({}, state.selectedMovie, { server: state.currentServer }),
          roster: Array.from(state.peers.values()),
          nativeSync
        });

        broadcastFromHost({
          type: 'roster',
          roster: Array.from(state.peers.values())
        });
        broadcastFromHost({
          type: 'system',
          text: `${peerInfo.avatar} ${peerInfo.name} joined the Watch Party!`
        });
        publishActiveRoomListing();
        renderPeersStrip();
        appendSystemMsg(`${peerInfo.avatar} ${peerInfo.name} joined the Watch Party!`);

        // Call new guest from Host with Host's voice stream
        if (state.localStream) {
          setTimeout(() => ensureOutgoingVoiceCall(peerInfo.peerId), 300);
        }
      } else if (msg.type === 'voice-ready') {
        // Relay voice-ready so all existing peers call this peer AND we call them
        if (state.localStream) ensureOutgoingVoiceCall(conn.peer);
        broadcastFromHost({ type: 'voice-ready', peerId: conn.peer }, conn.peer);
      } else if (msg.type === 'chat') {
        if (!state.peers.has(conn.peer)) return;
        const sender = state.peers.get(conn.peer);
        const packet = {
          type: 'chat',
          peerId: conn.peer,
          name: sender ? sender.name : 'Friend',
          avatar: sender ? sender.avatar : '🍿',
          text: String(msg.text || '').slice(0, 240)
        };
        appendChatMsg(packet, false);
        broadcastFromHost(packet, conn.peer);
      } else if (msg.type === 'emoji') {
        if (!state.peers.has(conn.peer)) return;
        const em = String(msg.emoji || '🔥').slice(0, 4);
        spawnFloatingEmoji(em);
        broadcastFromHost({ type: 'emoji', emoji: em }, conn.peer);
      } else if (msg.type === 'mute-state') {
        const p = state.peers.get(conn.peer);
        if (p) {
          p.muted = !!msg.muted;
          renderPeersStrip();
          broadcastFromHost({ type: 'roster', roster: Array.from(state.peers.values()) });
        }
      }
    });

    conn.on('close', () => {
      const left = state.peers.get(conn.peer);
      state.guestConns.delete(conn.peer);
      state.peers.delete(conn.peer);
      cleanupPeerAudio(conn.peer);
      publishActiveRoomListing();
      if (left) {
        renderPeersStrip();
        appendSystemMsg(`${left.name} left the party.`);
        broadcastFromHost({ type: 'roster', roster: Array.from(state.peers.values()) });
        broadcastFromHost({ type: 'system', text: `${left.name} left the party.` });
      }
    });
  }

  function broadcastFromHost(payload, excludePeerId) {
    state.guestConns.forEach((c, pid) => {
      if (pid === excludePeerId) return;
      try { if (c.open) c.send(payload); } catch (e) {}
    });
  }

  function toggleRoomLock() {
    if (!state.isHost) return;
    state.roomLocked = !state.roomLocked;
    updateLockUi();
    publishActiveRoomListing();
    const note = state.roomLocked ? '🔒 Host locked the room (no new guests can join).' : '🔓 Host unlocked the room.';
    appendSystemMsg(note);
    broadcastFromHost({ type: 'room-lock', locked: state.roomLocked });
    broadcastFromHost({ type: 'system', text: note });
  }

  function hostKickPeer(targetPeerId) {
    if (!state.isHost || targetPeerId === state.myPeerId) return;
    const victim = state.peers.get(targetPeerId);
    const conn = state.guestConns.get(targetPeerId);
    if (conn) {
      try { conn.send({ type: 'kicked', reason: 'You were removed from the Watch Party by the Host.' }); } catch (e) {}
      setTimeout(() => { try { conn.close(); } catch (e) {} }, 250);
    }
    state.guestConns.delete(targetPeerId);
    state.peers.delete(targetPeerId);
    cleanupPeerAudio(targetPeerId);
    publishActiveRoomListing();
    renderPeersStrip();
    if (victim) {
      const note = `👢 ${victim.name} was removed by Host.`;
      appendSystemMsg(note);
      broadcastFromHost({ type: 'roster', roster: Array.from(state.peers.values()) });
      broadcastFromHost({ type: 'system', text: note });
    }
  }

  function hostMuteAllGuests() {
    if (!state.isHost) return;
    broadcastFromHost({ type: 'force-mute' });
    appendSystemMsg('🔇 Host muted all guests.');
    broadcastFromHost({ type: 'system', text: '🔇 Host muted all guests.' });
  }

  function shareCurrentTimestamp() {
    if (!state.isHost) return;
    const video = document.getElementById('nbpVideo');
    let timeStr = '';
    if (state.selectedMovie && state.selectedMovie.key === 'part1' && video && !isNaN(video.currentTime)) {
      const sec = Math.floor(video.currentTime);
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    } else {
      timeStr = window.prompt('Enter your current movie timestamp (e.g. 00:42:15):', '00:15:00') || '';
      timeStr = timeStr.trim();
      if (!timeStr) return;
    }
    const text = `📍 Host Timestamp: ${timeStr} — Sync your player here!`;
    appendTimestampBanner(text);
    broadcastFromHost({ type: 'timestamp-banner', text });
  }

  function handleGuestIncomingData(msg, code, joinBtn) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'ping') return;

    if (msg.type === 'password-required') {
      if (joinBtn) joinBtn.disabled = false;
      const passInp = document.getElementById('wpJoinPassInput');
      if (passInp) {
        passInp.classList.remove('wp-input-shake');
        void passInp.offsetWidth;
        passInp.classList.add('wp-input-shake');
        passInp.focus();
      }
      setHubStatus(
        msg.wrong ? '❌ Wrong Room Password! Please try again.' : '🔒 This room is password-protected. Enter password & tap Join.',
        'error'
      );
      return;
    }

    if (msg.type === 'rejected') {
      if (joinBtn) joinBtn.disabled = false;
      setHubStatus(msg.reason || 'Could not join room.', 'error');
      return;
    }

    if (msg.type === 'kicked') {
      appendSystemMsg(msg.reason || 'You were removed by Host.');
      setTimeout(() => leaveWatchParty(true), 1400);
      return;
    }

    if (msg.type === 'force-mute') {
      if (state.localStream && state.micEnabled) {
        state.micEnabled = false;
        state.localStream.getAudioTracks().forEach(t => { t.enabled = false; });
        updateMicUi();
        syncMyMuteState();
      }
      return;
    }

    if (msg.type === 'room-lock') {
      state.roomLocked = !!msg.locked;
      updateLockUi();
      return;
    }

    if (msg.type === 'welcome') {
      state.active = true;
      state.isHost = false;
      state.roomCode = msg.roomCode || code;
      state.hasPassword = !!msg.hasPassword;
      state.roomLocked = !!msg.roomLocked;
      state.unreadCount = 0;
      state.peers.clear();
      (msg.roster || []).forEach(p => state.peers.set(p.peerId, p));

      if (state.localStream) monitorSpeaking(state.myPeerId, state.localStream);
      if (joinBtn) joinBtn.disabled = false;
      setHubStatus('');
      closeWatchPartyHub();
      enterActivePartyUI();
      launchMovieInPlayer(msg.movie);
      startHeartbeat();
      cleanPartyParamFromUrl();
      appendSystemMsg(`Joined Room ${state.roomCode}! Voice is ${state.micEnabled ? 'LIVE 🎙️' : 'OFF (tap Mic to speak)'}.`);
      if (msg.nativeSync) applyNativeVideoSync(msg.nativeSync);

      // Immediately establish outgoing voice calls to EVERY peer in the room!
      if (state.localStream) {
        callAllPeersWithVoice();
        notifyVoiceReady();
      }
    } else if (msg.type === 'roster') {
      state.peers.clear();
      (msg.roster || []).forEach(p => state.peers.set(p.peerId, p));
      renderPeersStrip();
      // Ensure we call any newly joined peer if we have mic stream
      if (state.localStream) {
        callAllPeersWithVoice();
      }
    } else if (msg.type === 'voice-ready' && msg.peerId) {
      if (state.localStream && msg.peerId !== state.myPeerId) {
        ensureOutgoingVoiceCall(msg.peerId);
      }
    } else if (msg.type === 'chat') {
      appendChatMsg(msg, msg.peerId === state.myPeerId);
    } else if (msg.type === 'system') {
      appendSystemMsg(msg.text);
    } else if (msg.type === 'timestamp-banner') {
      appendTimestampBanner(msg.text);
    } else if (msg.type === 'emoji') {
      spawnFloatingEmoji(msg.emoji);
    } else if (msg.type === 'switch-movie' && msg.movie) {
      launchMovieInPlayer(msg.movie);
      appendSystemMsg(`🎬 Host switched movie to ${msg.movie.title}`);
    } else if (msg.type === 'sync-countdown') {
      runLocalCountdown();
    } else if (msg.type === 'sync-native') {
      applyNativeVideoSync(msg);
    }
  }

  // ---------- 7. True Two-Way WebRTC Voice Mesh + Game-Style Mute Controls ----------
  function notifyVoiceReady() {
    if (state.isHost) {
      broadcastFromHost({ type: 'voice-ready', peerId: state.myPeerId });
    } else if (state.hostConn && state.hostConn.open) {
      try { state.hostConn.send({ type: 'voice-ready', peerId: state.myPeerId }); } catch (e) {}
    }
  }

  function callAllPeersWithVoice() {
    if (!state.peer || !state.localStream) return;
    state.peers.forEach((p, pid) => {
      if (pid !== state.myPeerId) {
        ensureOutgoingVoiceCall(pid);
      }
    });
  }

  function ensureOutgoingVoiceCall(targetPeerId) {
    if (!state.peer || !state.localStream || !targetPeerId || targetPeerId === state.myPeerId) return;
    const existing = state.outgoingCalls.get(targetPeerId);
    if (existing && existing.open) return;

    try {
      const call = state.peer.call(targetPeerId, state.localStream);
      if (!call) return;
      state.outgoingCalls.set(targetPeerId, call);
      call.on('stream', (remoteStream) => attachRemoteAudioStream(targetPeerId, remoteStream));
      call.on('close', () => {
        if (state.outgoingCalls.get(targetPeerId) === call) state.outgoingCalls.delete(targetPeerId);
      });
      call.on('error', () => {
        if (state.outgoingCalls.get(targetPeerId) === call) state.outgoingCalls.delete(targetPeerId);
      });
    } catch (e) {}
  }

  function handleIncomingVoiceCall(call) {
    if (!state.active || !call) return;
    const remotePeerId = call.peer;
    try {
      // Answer WITH our localStream if we have one (true 2-way!), otherwise receive-only
      if (state.localStream) call.answer(state.localStream);
      else call.answer();

      state.incomingCalls.set(remotePeerId, call);
      call.on('stream', (remoteStream) => attachRemoteAudioStream(remotePeerId, remoteStream));
      call.on('close', () => {
        if (state.incomingCalls.get(remotePeerId) === call) state.incomingCalls.delete(remotePeerId);
      });
      call.on('error', () => {
        if (state.incomingCalls.get(remotePeerId) === call) state.incomingCalls.delete(remotePeerId);
      });
    } catch (e) {}
  }

  function attachRemoteAudioStream(remotePeerId, remoteStream) {
    if (!remoteStream || remotePeerId === state.myPeerId) return;
    const pool = document.getElementById('wpAudioPool') || document.body;
    let audio = state.remoteAudios.get(remotePeerId);
    if (!audio) {
      audio = document.createElement('audio');
      audio.autoplay = true;
      audio.playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('data-peer-audio', remotePeerId);
      pool.appendChild(audio);
      state.remoteAudios.set(remotePeerId, audio);
    }
    if (audio.srcObject !== remoteStream) {
      audio.srcObject = remoteStream;
    }
    applyRemoteAudioMuteAndVolume();
    const p = audio.play();
    if (p && p.catch) {
      p.catch(() => {
        const unlockBtn = document.getElementById('wpAudioUnlockBtn');
        if (unlockBtn) unlockBtn.classList.add('show');
      });
    }
    monitorSpeaking(remotePeerId, remoteStream);
  }

  function unlockAllRemoteAudios() {
    let anyBlocked = false;
    state.remoteAudios.forEach((audio) => {
      if (audio.paused && audio.srcObject) {
        const p = audio.play();
        if (p && p.catch) {
          p.catch(() => { anyBlocked = true; });
        }
      }
    });
    const unlockBtn = document.getElementById('wpAudioUnlockBtn');
    if (unlockBtn && !anyBlocked) unlockBtn.classList.remove('show');
  }

  function applyRemoteAudioMuteAndVolume() {
    state.remoteAudios.forEach((audio, pid) => {
      const isMutedForMe = state.speakerMuted || state.locallyMutedPeers.has(pid);
      audio.muted = isMutedForMe;
      audio.volume = state.voiceVolume;
    });
  }

  async function toggleLocalMic() {
    if (!state.active) return;
    unlockAllRemoteAudios();

    if (!state.localStream) {
      const stream = await acquireLocalMicStream(true);
      if (!stream) {
        appendSystemMsg('Microphone permission denied. Please allow mic access in browser settings.');
        return;
      }
      monitorSpeaking(state.myPeerId, stream);
      callAllPeersWithVoice();
      notifyVoiceReady();
      appendSystemMsg('🎙️ Mic is LIVE! Your friends can hear you now.');
    } else {
      state.micEnabled = !state.micEnabled;
      state.localStream.getAudioTracks().forEach(t => { t.enabled = state.micEnabled; });
      if (state.micEnabled) {
        callAllPeersWithVoice();
        notifyVoiceReady();
      }
    }

    updateMicUi();
    syncMyMuteState();
  }

  function toggleGlobalSpeaker() {
    state.speakerMuted = !state.speakerMuted;
    applyRemoteAudioMuteAndVolume();
    updateSpeakerUi();
    if (!state.speakerMuted) unlockAllRemoteAudios();
  }

  function toggleLocalMuteForPeer(targetPeerId) {
    if (!targetPeerId || targetPeerId === state.myPeerId) return;
    if (state.locallyMutedPeers.has(targetPeerId)) {
      state.locallyMutedPeers.delete(targetPeerId);
    } else {
      state.locallyMutedPeers.add(targetPeerId);
    }
    applyRemoteAudioMuteAndVolume();
    renderPeersStrip();
  }

  function updateMicUi() {
    const btn = document.getElementById('wpMicToggleBtn');
    const lbl = document.getElementById('wpMicBtnLabel');
    const pillBtn = document.getElementById('wpPillMicBtn');
    if (btn && lbl) {
      btn.classList.toggle('live', state.micEnabled);
      btn.classList.toggle('muted', !state.micEnabled);
      lbl.textContent = state.micEnabled ? '🎙️ Mic On' : '🔇 Mic Off';
    }
    if (pillBtn) {
      pillBtn.classList.toggle('mic-on', state.micEnabled);
      pillBtn.textContent = state.micEnabled ? '🎙️ On' : '🔇 Off';
    }
  }

  function updateSpeakerUi() {
    const btn = document.getElementById('wpSpeakerToggleBtn');
    const lbl = document.getElementById('wpSpeakerBtnLabel');
    const pillBtn = document.getElementById('wpPillSpkBtn');
    if (btn && lbl) {
      btn.classList.toggle('muted', state.speakerMuted);
      lbl.textContent = state.speakerMuted ? '🔇 Voice Off' : '🔊 Voice On';
    }
    if (pillBtn) {
      pillBtn.textContent = state.speakerMuted ? '🔇' : '🔊';
    }
  }

  function syncMyMuteState() {
    const me = state.peers.get(state.myPeerId);
    if (me) me.muted = !state.micEnabled;
    renderPeersStrip();
    if (state.isHost) {
      broadcastFromHost({ type: 'roster', roster: Array.from(state.peers.values()) });
    } else if (state.hostConn && state.hostConn.open) {
      state.hostConn.send({ type: 'mute-state', muted: !state.micEnabled });
    }
  }

  function monitorSpeaking(peerId, stream) {
    try {
      const existing = state.speakingNodes.get(peerId);
      if (existing) {
        cancelAnimationFrame(existing.raf);
        try { existing.ctx.close(); } catch (e) {}
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const node = { ctx, analyser, raf: 0 };
      state.speakingNodes.set(peerId, node);

      function tick() {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const isSpeaking = avg > 14 && !(peerId === state.myPeerId && !state.micEnabled);
        const chip = document.querySelector(`.wp-peer-chip[data-peer="${CSS.escape(peerId)}"]`);
        if (chip) chip.classList.toggle('speaking', isSpeaking);
        node.raf = requestAnimationFrame(tick);
      }
      node.raf = requestAnimationFrame(tick);
    } catch (e) {}
  }

  function cleanupPeerAudio(peerId) {
    const outCall = state.outgoingCalls.get(peerId);
    if (outCall) {
      try { outCall.close(); } catch (e) {}
      state.outgoingCalls.delete(peerId);
    }
    const inCall = state.incomingCalls.get(peerId);
    if (inCall) {
      try { inCall.close(); } catch (e) {}
      state.incomingCalls.delete(peerId);
    }
    const audio = state.remoteAudios.get(peerId);
    if (audio) {
      try { audio.pause(); audio.srcObject = null; audio.remove(); } catch (e) {}
      state.remoteAudios.delete(peerId);
    }
    state.locallyMutedPeers.delete(peerId);
    const sp = state.speakingNodes.get(peerId);
    if (sp) {
      cancelAnimationFrame(sp.raf);
      try { sp.ctx.close(); } catch (e) {}
      state.speakingNodes.delete(peerId);
    }
  }

  // ---------- 8. Peers Strip (With Per-Friend Local Mute + Host Kick), Chat & Sync ----------
  function renderPeersStrip() {
    const strip = document.getElementById('wpPeersStrip');
    const countEl = document.getElementById('wpRoomCountDisplay');
    if (countEl) countEl.textContent = `${state.peers.size}/${MAX_PARTICIPANTS}`;
    if (!strip) return;

    strip.innerHTML = Array.from(state.peers.values()).map(p => {
      const isMe = p.peerId === state.myPeerId;
      const canKick = state.isHost && !isMe;
      const isLocalMuted = !isMe && state.locallyMutedPeers.has(p.peerId);
      return `
        <div class="wp-peer-chip${isLocalMuted ? ' local-muted' : ''}" data-peer="${escHtml(p.peerId)}">
          ${p.isHost && isMe ? '<span class="wp-peer-host-crown" title="Host">👑</span>' : ''}
          ${canKick ? `<button type="button" class="wp-peer-kick" data-kick="${escHtml(p.peerId)}" title="Remove ${escHtml(p.name)}">&times;</button>` : ''}
          ${!isMe ? `<button type="button" class="wp-peer-vol-btn${isLocalMuted ? ' is-local-muted' : ''}" data-local-mute="${escHtml(p.peerId)}" title="${isLocalMuted ? 'Unmute ' + escHtml(p.name) + ' for me' : 'Mute ' + escHtml(p.name) + ' for me'}">${isLocalMuted ? '🔇' : '🔊'}</button>` : ''}
          <div class="wp-peer-avatar">
            <span>${escHtml(p.avatar || '🎬')}</span>
            <span class="wp-peer-mic-badge">${p.muted ? '🔇' : '🎙️'}</span>
          </div>
          <span class="wp-peer-name">${p.isHost && !isMe ? '👑 ' : ''}${escHtml(p.name)}${isMe ? ' (You)' : ''}</span>
        </div>
      `;
    }).join('');

    strip.querySelectorAll('.wp-peer-kick').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        hostKickPeer(btn.getAttribute('data-kick'));
      };
    });
    strip.querySelectorAll('.wp-peer-vol-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        toggleLocalMuteForPeer(btn.getAttribute('data-local-mute'));
      };
    });
    updateGlobalLiveDots();
  }

  function sendChatMessage(text) {
    const packet = {
      type: 'chat',
      peerId: state.myPeerId,
      name: state.myName,
      avatar: state.myAvatar,
      text
    };
    appendChatMsg(packet, true);
    if (state.isHost) {
      broadcastFromHost(packet);
    } else if (state.hostConn && state.hostConn.open) {
      state.hostConn.send({ type: 'chat', text });
    }
  }

  function appendChatMsg(msg, isMe) {
    const box = document.getElementById('wpChatMessages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = 'wp-chat-msg' + (isMe ? ' me' : '');
    div.innerHTML = `<span class="wp-chat-author">${escHtml(msg.avatar || '')} ${escHtml(msg.name || 'Friend')}:</span>${escHtml(msg.text)}`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;

    if (!isMe && state.panelCollapsed) {
      state.unreadCount++;
      updateGlobalLiveDots();
    }
  }

  function appendSystemMsg(text) {
    const box = document.getElementById('wpChatMessages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = 'wp-chat-msg system';
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function appendTimestampBanner(text) {
    const box = document.getElementById('wpChatMessages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = 'wp-chat-msg timestamp-banner';
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function sendEmojiReaction(emoji) {
    spawnFloatingEmoji(emoji);
    if (state.isHost) {
      broadcastFromHost({ type: 'emoji', emoji });
    } else if (state.hostConn && state.hostConn.open) {
      state.hostConn.send({ type: 'emoji', emoji });
    }
  }

  function spawnFloatingEmoji(emoji) {
    const layer = document.getElementById('wpFloatLayer');
    if (!layer) return;
    const el = document.createElement('span');
    el.className = 'wp-float-emoji';
    el.textContent = emoji;
    el.style.left = (15 + Math.random() * 55) + '%';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2350);
  }

  function triggerSyncCountdown() {
    if (!state.isHost) return;
    runLocalCountdown();
    broadcastFromHost({ type: 'sync-countdown' });
    appendSystemMsg('⚡ Host started 3-2-1 Sync Countdown!');
  }

  function runLocalCountdown() {
    const box = document.getElementById('wpSyncCountdown');
    const numEl = document.getElementById('wpSyncNum');
    const lblEl = document.getElementById('wpSyncLabel');
    if (!box || !numEl || !lblEl) return;

    let count = 3;
    box.classList.add('show');
    numEl.textContent = '3';
    lblEl.textContent = 'Press Play Together in...';

    const iv = setInterval(() => {
      count--;
      if (count > 0) {
        numEl.textContent = String(count);
      } else if (count === 0) {
        numEl.textContent = 'PLAY!';
        lblEl.textContent = 'Enjoy the movie together 🍿';
        const video = document.getElementById('nbpVideo');
        if (video && state.selectedMovie && state.selectedMovie.key === 'part1') {
          try { video.play(); } catch (e) {}
        }
      } else {
        clearInterval(iv);
        box.classList.remove('show');
      }
    }, 950);
  }

  function hostSwitchMovie(movie) {
    if (!state.isHost || !movie) return;
    launchMovieInPlayer(movie);
    publishActiveRoomListing();
    broadcastFromHost({ type: 'switch-movie', movie: Object.assign({}, movie, { server: state.currentServer }) });
    appendSystemMsg(`🎬 Switched room movie to ${movie.title}`);
  }

  function bindNativeVideoSync() {
    if (state.videoSyncBound) return;
    const video = document.getElementById('nbpVideo');
    if (!video) return;
    state.videoSyncBound = true;

    const sendSync = () => {
      if (!state.active || !state.isHost || state.suppressVideoSync) return;
      if (!state.selectedMovie || state.selectedMovie.key !== 'part1') return;
      broadcastFromHost({
        type: 'sync-native',
        time: video.currentTime || 0,
        paused: !!video.paused
      });
    };

    video.addEventListener('play', sendSync);
    video.addEventListener('pause', sendSync);
    video.addEventListener('seeked', sendSync);
  }

  function applyNativeVideoSync(sync) {
    const video = document.getElementById('nbpVideo');
    if (!video || !sync) return;
    state.suppressVideoSync = true;
    try {
      if (typeof sync.time === 'number' && Math.abs((video.currentTime || 0) - sync.time) > 1.2) {
        video.currentTime = sync.time;
      }
      if (sync.paused) video.pause();
      else video.play().catch(() => {});
    } catch (e) {}
    setTimeout(() => { state.suppressVideoSync = false; }, 450);
  }

  // ---------- 9. Universal Invite Sharing ----------
  function buildShareText() {
    const url = getInviteUrl();
    const movieName = state.selectedMovie ? state.selectedMovie.title : 'a movie';
    const passLine = (state.isHost && state.roomPassword) ? `\n🔒 Password: ${state.roomPassword}` : '';
    return `🍿 Join my Sandflix Watch Party!\n🎬 Watching: ${movieName}\n🔑 Room Code: ${state.roomCode}${passLine}\n👉 Direct Join Link: ${url}`;
  }

  function copyInviteLink() {
    const url = getInviteUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        appendSystemMsg(
          (state.isHost && state.roomPassword)
            ? `🔗 Direct join link copied! (Password: ${state.roomPassword})`
            : '🔗 Direct join link copied! Send it to your friends to join directly.'
        );
      }).catch(() => {
        window.prompt('Copy Watch Party Direct Link:', url);
      });
    } else {
      window.prompt('Copy Watch Party Direct Link:', url);
    }
  }

  function shareInviteWhatsApp() {
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(buildShareText());
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function shareInviteNative() {
    const url = getInviteUrl();
    if (navigator.share) {
      navigator.share({
        title: `Sandflix Watch Party — ${state.selectedMovie ? state.selectedMovie.title : 'Movies'}`,
        text: buildShareText(),
        url
      }).catch(() => {});
    } else {
      copyInviteLink();
    }
  }

  function leaveWatchParty(alsoClosePlayer) {
    const oldCode = state.roomCode;
    stopHeartbeat();
    if (state.isHost && oldCode) removeActiveRoomListing(oldCode);

    state.active = false;
    state.isHost = false;
    state.roomCode = '';
    state.roomPassword = '';
    state.hasPassword = false;
    state.roomLocked = false;
    state.micEnabled = false;
    state.speakerMuted = false;
    state.unreadCount = 0;

    if (state.localStream) {
      state.localStream.getTracks().forEach(t => t.stop());
      state.localStream = null;
    }
    const allPeerIds = new Set([
      ...state.outgoingCalls.keys(),
      ...state.incomingCalls.keys(),
      ...state.remoteAudios.keys(),
      state.myPeerId
    ]);
    allPeerIds.forEach(cleanupPeerAudio);
    state.locallyMutedPeers.clear();

    state.guestConns.forEach(c => { try { c.close(); } catch (e) {} });
    state.guestConns.clear();
    if (state.hostConn) {
      try { state.hostConn.close(); } catch (e) {}
      state.hostConn = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (e) {}
      state.peer = null;
    }
    state.peers.clear();

    const modal = document.getElementById('netflixBlackPlayerModal');
    const panel = document.getElementById('wpSidePanel');
    const unlockBtn = document.getElementById('wpAudioUnlockBtn');
    if (modal) modal.classList.remove('wp-active-mode', 'wp-panel-collapsed');
    if (panel) panel.style.display = 'none';
    if (unlockBtn) unlockBtn.classList.remove('show');
    const chatBox = document.getElementById('wpChatMessages');
    if (chatBox) chatBox.innerHTML = '';

    updateMicUi();
    updateSpeakerUi();
    updateLockUi();
    updateGlobalLiveDots();
    cleanPartyParamFromUrl();

    if (alsoClosePlayer && typeof window.closeNetflixBlackPlayer === 'function') {
      window.closeNetflixBlackPlayer();
    }
  }

  window.addEventListener('beforeunload', () => {
    if (state.isHost && state.roomCode) removeActiveRoomListing(state.roomCode);
  });

  window.openWatchPartyHub = openWatchPartyHub;
  window.closeWatchPartyHub = closeWatchPartyHub;
  window.toggleWatchPartyPanel = toggleWatchPartyPanel;
  window.leaveWatchParty = leaveWatchParty;
  window.isWatchPartyActive = () => state.active;
})();
