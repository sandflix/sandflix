/* ==========================================================================
   SANDFLIX WATCH PARTY ENGINE (WebRTC Group Voice + Live Chat + Sync)
   Lazy-loaded on demand — Zero impact on initial page load speed!
   Supports up to 6 participants across PC, Laptop, Tablet & Mobile.
   ========================================================================== */
(function () {
  if (window.__sandflixWatchPartyLoaded) return;
  window.__sandflixWatchPartyLoaded = true;

  const MAX_PARTICIPANTS = 6;
  const PEER_PREFIX = 'sandflix-wp-v1-';
  const AVATARS = ['🎬', '🍿', '🔥', '😎', '🦁', '🎧', '👑', '⚡'];
  const EMOJIS = ['🔥', '😂', '😱', '❤️', '👏', '🍿'];

  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };

  // Runtime State
  const state = {
    active: false,
    isHost: false,
    roomCode: '',
    myPeerId: '',
    myName: localStorage.getItem('sandflix_wp_name') || '',
    myAvatar: localStorage.getItem('sandflix_wp_avatar') || '🎬',
    selectedMovie: null, // { key, title, tmdb, year, hero }
    peer: null,
    hostConn: null,           // Guest -> Host DataConnection
    guestConns: new Map(),    // Host -> Map(peerId, DataConnection)
    peers: new Map(),         // peerId -> { peerId, name, avatar, isHost, muted }
    mediaCalls: new Map(),    // peerId -> MediaConnection
    remoteAudios: new Map(),  // peerId -> HTMLAudioElement
    speakingNodes: new Map(), // peerId -> { ctx, analyser, raf }
    localStream: null,
    micEnabled: false,
    voiceVolume: 0.9,
    panelCollapsed: false,
    suppressVideoSync: false,
    videoSyncBound: false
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
      if (cat) {
        return {
          key: cat.key,
          title: cat.title,
          year: cat.year || '2026',
          tmdb: cat.tmdbId || (embeds[cat.key] && embeds[cat.key].tmdb) || '',
          hero: cat.hero || 'assets/images/hero_banner_hd.jpg'
        };
      }
      if (embeds[k]) {
        return {
          key: k,
          title: embeds[k].title,
          year: '2026',
          tmdb: embeds[k].tmdb,
          hero: 'assets/images/hero_banner_hd.jpg'
        };
      }
    }
    if (window.__sandflixCurrentMovie && window.__sandflixCurrentMovie.key) {
      return resolveMovieInfo(window.__sandflixCurrentMovie.key);
    }
    const first = catalog.find(c => c.key === 'drishyam_the_conclusion') || catalog[0];
    if (first) {
      return {
        key: first.key,
        title: first.title,
        year: first.year || '2026',
        tmdb: first.tmdbId || (embeds[first.key] && embeds[first.key].tmdb) || '',
        hero: first.hero || 'assets/images/hero_banner_hd.jpg'
      };
    }
    return {
      key: 'part1',
      title: 'Ramayana: Part One',
      year: '2026',
      tmdb: '',
      hero: 'assets/images/hero_banner_hd.jpg'
    };
  }

  function getInviteUrl() {
    return `${window.location.origin}${window.location.pathname}#party=${state.roomCode}`;
  }

  function updateGlobalLiveDots() {
    const dot1 = document.getElementById('wpHeaderLiveDot');
    const dot2 = document.getElementById('wpMobLiveDot');
    const playerBtn = document.getElementById('nbpPartyBtn');
    if (dot1) dot1.style.display = state.active ? 'block' : 'none';
    if (dot2) dot2.style.display = state.active ? 'block' : 'none';
    if (playerBtn) {
      playerBtn.classList.toggle('is-live', state.active);
      const lbl = playerBtn.querySelector('.nbp-party-label');
      if (lbl) lbl.textContent = state.active ? `Party (${state.peers.size})` : 'Party';
    }
  }

  // ---------- 1. Build DOM Once (Hub Modal + Player Side Panel + Overlays) ----------
  function ensurePartyDom() {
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
              <p class="wp-hub-sub">Watch movies together with up to 6 friends + Live Voice &amp; Chat</p>
            </div>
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
              <label class="wp-label">Selected Movie</label>
              <div class="wp-movie-preview-card" id="wpSelectedMovieCard"></div>
              <input type="text" id="wpMovieSearchInput" class="wp-input" placeholder="Change movie — search all 155 Sandflix movies..." autocomplete="off" />
              <div class="wp-movie-picker-results" id="wpMoviePickerResults"></div>
            </div>
            <button type="button" class="wp-primary-btn" id="wpCreateRoomBtn">
              <span>Start Watch Party &amp; Get Invite Link</span>
            </button>
          </div>

          <div id="wpJoinPane" style="display:none;">
            <div class="wp-field-group">
              <label class="wp-label" for="wpJoinCodeInput">6-Digit Room Code</label>
              <input type="text" id="wpJoinCodeInput" class="wp-input wp-code-input" maxlength="8" placeholder="E.g. SF8K2M" autocomplete="off" />
            </div>
            <button type="button" class="wp-primary-btn" id="wpJoinRoomBtn">
              <span>Join Watch Party</span>
            </button>
          </div>

          <div class="wp-status-msg" id="wpHubStatus"></div>
        </div>
      `;
      document.body.appendChild(hub);

      // Bind Hub Events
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

      const movieSearch = document.getElementById('wpMovieSearchInput');
      const movieResults = document.getElementById('wpMoviePickerResults');
      movieSearch.oninput = () => renderMoviePickerList(movieSearch.value, movieResults, (movie) => {
        state.selectedMovie = movie;
        renderSelectedMoviePreview();
        movieSearch.value = '';
        movieResults.classList.remove('show');
      });

      document.getElementById('wpCreateRoomBtn').onclick = createPartyRoom;
      document.getElementById('wpJoinRoomBtn').onclick = joinPartyRoom;
    }

    // Player Side Panel + Floating Pill
    const playerModal = document.getElementById('netflixBlackPlayerModal');
    if (playerModal && !document.getElementById('wpSidePanel')) {
      const panel = document.createElement('aside');
      panel.id = 'wpSidePanel';
      panel.className = 'wp-side-panel';
      panel.style.display = 'none';
      panel.onclick = (e) => e.stopPropagation();
      panel.innerHTML = `
        <div class="wp-panel-head">
          <div class="wp-room-badge">
            <span class="wp-live-dot"></span>
            <span class="wp-room-code-text" id="wpRoomCodeDisplay">------</span>
            <span class="wp-room-count" id="wpRoomCountDisplay">1/6</span>
          </div>
          <div class="wp-head-actions">
            <button type="button" class="wp-mini-btn" id="wpHidePanelBtn" title="Hide Panel">Hide</button>
            <button type="button" class="wp-mini-btn danger" id="wpLeaveRoomBtn" title="Leave Party">Leave</button>
          </div>
        </div>

        <div class="wp-voice-section">
          <div class="wp-peers-strip" id="wpPeersStrip"></div>
          <div class="wp-voice-controls">
            <button type="button" class="wp-mic-btn muted" id="wpMicToggleBtn">
              <span id="wpMicBtnLabel">🎙️ Join Voice (Mic Off)</span>
            </button>
            <button type="button" class="wp-mini-btn accent" id="wpCopyInviteBtn" title="Copy Invite Link">🔗 Copy</button>
            <button type="button" class="wp-mini-btn" id="wpWaInviteBtn" title="Share on WhatsApp">WhatsApp</button>
          </div>
          <div class="wp-vol-wrap">
            <span>🔊 Friends Vol</span>
            <input type="range" id="wpVoiceVolSlider" min="0" max="100" value="90" aria-label="Friends Voice Volume" />
          </div>
        </div>

        <div class="wp-tools-strip" id="wpHostToolsStrip">
          <button type="button" class="wp-mini-btn accent" id="wpSyncBtn" title="3-2-1 Sync Countdown for everyone">⚡ 3-2-1 Sync</button>
          <button type="button" class="wp-mini-btn" id="wpSwitchMovieBtn" title="Switch Movie for everyone">🎬 Switch Movie</button>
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

      // Floating collapsed pill
      const pill = document.createElement('div');
      pill.id = 'wpFloatingPill';
      pill.className = 'wp-floating-pill';
      pill.onclick = (e) => e.stopPropagation();
      pill.innerHTML = `
        <button type="button" class="wp-pill-btn" id="wpPillMicBtn">🎙️ Mic</button>
        <button type="button" class="wp-pill-btn" id="wpPillReactBtn">🔥</button>
        <button type="button" class="wp-pill-btn" id="wpPillExpandBtn">💬 Party</button>
      `;
      playerModal.appendChild(pill);

      // Bind Panel Events
      document.getElementById('wpHidePanelBtn').onclick = () => setPanelCollapsed(true);
      document.getElementById('wpPillExpandBtn').onclick = () => setPanelCollapsed(false);
      document.getElementById('wpLeaveRoomBtn').onclick = () => leaveWatchParty(true);
      document.getElementById('wpMicToggleBtn').onclick = toggleLocalMic;
      document.getElementById('wpPillMicBtn').onclick = toggleLocalMic;
      document.getElementById('wpPillReactBtn').onclick = () => sendEmojiReaction('🔥');
      document.getElementById('wpCopyInviteBtn').onclick = copyInviteLink;
      document.getElementById('wpWaInviteBtn').onclick = shareInviteWhatsApp;
      document.getElementById('wpSyncBtn').onclick = triggerSyncCountdown;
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
        state.remoteAudios.forEach(a => { a.volume = state.voiceVolume; });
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
      // Already in a party — open the player and expand party panel
      launchMovieInPlayer(state.selectedMovie);
      setPanelCollapsed(false);
      return;
    }
    state.selectedMovie = resolveMovieInfo(movieKey);
    const nameInp = document.getElementById('wpNameInput');
    if (nameInp) nameInp.value = state.myName || '';
    renderAvatarSelection();
    renderSelectedMoviePreview();

    if (prefillJoinCode) {
      switchHubTab('join');
      const codeInp = document.getElementById('wpJoinCodeInput');
      if (codeInp) codeInp.value = String(prefillJoinCode).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    } else {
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
  function launchMovieInPlayer(movie) {
    if (!movie) return;
    state.selectedMovie = movie;
    window.__sandflixCurrentMovie = movie;

    if (movie.key === 'part1') {
      if (typeof window.openNetflixBlackPlayer === 'function') {
        window.openNetflixBlackPlayer('part1');
      }
    } else if (movie.tmdb && typeof window.openEmbedPlayer === 'function') {
      window.openEmbedPlayer(movie.tmdb, `${movie.title} (${movie.year || '2026'})`, 1, movie.key);
    } else if (typeof window.openNetflixBlackPlayer === 'function') {
      window.openNetflixBlackPlayer(movie.key);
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

  function setPanelCollapsed(collapsed) {
    state.panelCollapsed = !!collapsed;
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

  // ---------- 3. PeerJS Room Create & Join ----------
  async function createPartyRoom() {
    const btn = document.getElementById('wpCreateRoomBtn');
    const name = readUserName();
    setHubStatus('Connecting Watch Party server...', '');
    if (btn) btn.disabled = true;

    try {
      const PeerCtor = await loadPeerJS();
      const code = generateRoomCode();
      const hostPeerId = PEER_PREFIX + code;

      const peer = new PeerCtor(hostPeerId, { config: ICE_CONFIG, debug: 1 });
      state.peer = peer;

      peer.on('open', (id) => {
        state.active = true;
        state.isHost = true;
        state.roomCode = code;
        state.myPeerId = id;
        state.peers.clear();
        state.peers.set(id, { peerId: id, name, avatar: state.myAvatar, isHost: true, muted: true });

        if (btn) btn.disabled = false;
        setHubStatus('');
        closeWatchPartyHub();
        enterActivePartyUI();
        launchMovieInPlayer(state.selectedMovie);
        appendSystemMsg(`Room ${code} created! Share invite link with up to 5 friends.`);
        try { window.history.replaceState(null, '', '#party=' + code); } catch (e) {}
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

  async function joinPartyRoom() {
    const btn = document.getElementById('wpJoinRoomBtn');
    const codeInp = document.getElementById('wpJoinCodeInput');
    const code = (codeInp ? codeInp.value : '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) {
      setHubStatus('Please enter a valid 6-digit Room Code.', 'error');
      return;
    }
    const name = readUserName();
    setHubStatus(`Joining room ${code}...`, '');
    if (btn) btn.disabled = true;

    try {
      const PeerCtor = await loadPeerJS();
      const peer = new PeerCtor(undefined, { config: ICE_CONFIG, debug: 1 });
      state.peer = peer;

      peer.on('open', (myId) => {
        state.myPeerId = myId;
        const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
        state.hostConn = conn;

        const joinTimeout = setTimeout(() => {
          if (!state.active) {
            if (btn) btn.disabled = false;
            setHubStatus(`Room ${code} not found or Host is offline.`, 'error');
          }
        }, 9000);

        conn.on('open', () => {
          conn.send({
            type: 'join',
            peerId: myId,
            name,
            avatar: state.myAvatar
          });
        });

        conn.on('data', (msg) => {
          if (msg && msg.type === 'welcome') clearTimeout(joinTimeout);
          handleGuestIncomingData(msg, code, btn);
        });

        conn.on('close', () => {
          if (state.active) {
            appendSystemMsg('Host ended the Watch Party.');
            setTimeout(() => leaveWatchParty(false), 1800);
          }
        });

        conn.on('error', () => {
          clearTimeout(joinTimeout);
          if (btn) btn.disabled = false;
          setHubStatus(`Could not connect to Room ${code}.`, 'error');
        });
      });

      peer.on('call', (call) => handleIncomingVoiceCall(call));
      peer.on('error', (err) => {
        if (btn) btn.disabled = false;
        setHubStatus('Room error: ' + (err && err.type ? err.type : 'Check room code'), 'error');
      });
    } catch (err) {
      if (btn) btn.disabled = false;
      setHubStatus(err.message || 'Could not join Watch Party', 'error');
    }
  }

  function enterActivePartyUI() {
    const codeEl = document.getElementById('wpRoomCodeDisplay');
    const toolsEl = document.getElementById('wpHostToolsStrip');
    if (codeEl) codeEl.textContent = state.roomCode;
    if (toolsEl) toolsEl.style.display = state.isHost ? 'flex' : 'none';
    state.panelCollapsed = false;
    renderPeersStrip();
    updateGlobalLiveDots();
  }

  // ---------- 4. Host Data Relay & State Management ----------
  function handleHostIncomingConn(conn) {
    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'join') {
        if (state.peers.size >= MAX_PARTICIPANTS) {
          conn.send({ type: 'rejected', reason: 'Room is full (max 6 people).' });
          setTimeout(() => conn.close(), 300);
          return;
        }
        const peerInfo = {
          peerId: msg.peerId || conn.peer,
          name: String(msg.name || 'Friend').slice(0, 20),
          avatar: msg.avatar || '🍿',
          isHost: false,
          muted: true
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
          movie: state.selectedMovie,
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
        renderPeersStrip();
        appendSystemMsg(`${peerInfo.avatar} ${peerInfo.name} joined the Watch Party!`);

        // If host already has mic live, call the new peer
        if (state.localStream) {
          callPeerAudio(peerInfo.peerId);
        }
      } else if (msg.type === 'chat') {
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

  function handleGuestIncomingData(msg, code, joinBtn) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'rejected') {
      if (joinBtn) joinBtn.disabled = false;
      setHubStatus(msg.reason || 'Could not join room.', 'error');
      return;
    }
    if (msg.type === 'welcome') {
      state.active = true;
      state.isHost = false;
      state.roomCode = msg.roomCode || code;
      state.peers.clear();
      (msg.roster || []).forEach(p => state.peers.set(p.peerId, p));

      if (joinBtn) joinBtn.disabled = false;
      setHubStatus('');
      closeWatchPartyHub();
      enterActivePartyUI();
      launchMovieInPlayer(msg.movie);
      appendSystemMsg(`Joined Room ${state.roomCode}! Tap "Join Voice" to talk with friends.`);
      if (msg.nativeSync) applyNativeVideoSync(msg.nativeSync);
      try { window.history.replaceState(null, '', '#party=' + state.roomCode); } catch (e) {}
    } else if (msg.type === 'roster') {
      const prevIds = new Set(state.peers.keys());
      state.peers.clear();
      (msg.roster || []).forEach(p => state.peers.set(p.peerId, p));
      renderPeersStrip();
      // If our mic is live, call any brand new peer who joined
      if (state.localStream) {
        state.peers.forEach((p, pid) => {
          if (pid !== state.myPeerId && !prevIds.has(pid) && !state.mediaCalls.has(pid)) {
            callPeerAudio(pid);
          }
        });
      }
    } else if (msg.type === 'chat') {
      appendChatMsg(msg, msg.peerId === state.myPeerId);
    } else if (msg.type === 'system') {
      appendSystemMsg(msg.text);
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

  // ---------- 5. WebRTC Live Voice Mesh (Up to 6 Participants) ----------
  async function toggleLocalMic() {
    if (!state.active) return;

    if (!state.localStream) {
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
        state.micEnabled = true;
        monitorSpeaking(state.myPeerId, stream);
        // Call all peers currently in the room
        state.peers.forEach((p, pid) => {
          if (pid !== state.myPeerId) callPeerAudio(pid);
        });
        appendSystemMsg('🎙️ Voice connected! You can now talk with your friends.');
      } catch (err) {
        appendSystemMsg('Microphone permission denied. Please allow mic access in browser settings.');
        return;
      }
    } else {
      state.micEnabled = !state.micEnabled;
      state.localStream.getAudioTracks().forEach(t => { t.enabled = state.micEnabled; });
    }

    updateMicUi();
    syncMyMuteState();
  }

  function updateMicUi() {
    const btn = document.getElementById('wpMicToggleBtn');
    const lbl = document.getElementById('wpMicBtnLabel');
    const pillBtn = document.getElementById('wpPillMicBtn');
    if (btn && lbl) {
      btn.classList.toggle('live', state.micEnabled);
      btn.classList.toggle('muted', !state.micEnabled);
      lbl.textContent = state.micEnabled ? '🎙️ Mic Live (Tap to Mute)' : '🔇 Muted (Tap to Talk)';
    }
    if (pillBtn) {
      pillBtn.classList.toggle('mic-on', state.micEnabled);
      pillBtn.textContent = state.micEnabled ? '🎙️ Live' : '🔇 Muted';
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

  function callPeerAudio(targetPeerId) {
    if (!state.peer || !state.localStream || targetPeerId === state.myPeerId) return;
    if (state.mediaCalls.has(targetPeerId)) return;
    try {
      const call = state.peer.call(targetPeerId, state.localStream);
      attachMediaCallHandlers(call, targetPeerId);
    } catch (e) {}
  }

  function handleIncomingVoiceCall(call) {
    if (!state.active) return;
    try {
      if (state.localStream) {
        call.answer(state.localStream);
      } else {
        call.answer(); // Receive-only audio even if guest hasn't enabled their own mic yet!
      }
      attachMediaCallHandlers(call, call.peer);
    } catch (e) {}
  }

  function attachMediaCallHandlers(call, remotePeerId) {
    state.mediaCalls.set(remotePeerId, call);
    call.on('stream', (remoteStream) => {
      let audio = state.remoteAudios.get(remotePeerId);
      if (!audio) {
        audio = new Audio();
        audio.autoplay = true;
        audio.playsInline = true;
        state.remoteAudios.set(remotePeerId, audio);
      }
      audio.srcObject = remoteStream;
      audio.volume = state.voiceVolume;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
      monitorSpeaking(remotePeerId, remoteStream);
    });
    call.on('close', () => cleanupPeerAudio(remotePeerId));
    call.on('error', () => cleanupPeerAudio(remotePeerId));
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
        const isSpeaking = avg > 16 && !(peerId === state.myPeerId && !state.micEnabled);
        const chip = document.querySelector(`.wp-peer-chip[data-peer="${CSS.escape(peerId)}"]`);
        if (chip) chip.classList.toggle('speaking', isSpeaking);
        node.raf = requestAnimationFrame(tick);
      }
      node.raf = requestAnimationFrame(tick);
    } catch (e) {}
  }

  function cleanupPeerAudio(peerId) {
    const call = state.mediaCalls.get(peerId);
    if (call) {
      try { call.close(); } catch (e) {}
      state.mediaCalls.delete(peerId);
    }
    const audio = state.remoteAudios.get(peerId);
    if (audio) {
      try { audio.pause(); audio.srcObject = null; } catch (e) {}
      state.remoteAudios.delete(peerId);
    }
    const sp = state.speakingNodes.get(peerId);
    if (sp) {
      cancelAnimationFrame(sp.raf);
      try { sp.ctx.close(); } catch (e) {}
      state.speakingNodes.delete(peerId);
    }
  }

  // ---------- 6. Chat, Floating Emojis, Sync & Movie Switch ----------
  function renderPeersStrip() {
    const strip = document.getElementById('wpPeersStrip');
    const countEl = document.getElementById('wpRoomCountDisplay');
    if (countEl) countEl.textContent = `${state.peers.size}/${MAX_PARTICIPANTS}`;
    if (!strip) return;

    strip.innerHTML = Array.from(state.peers.values()).map(p => `
      <div class="wp-peer-chip" data-peer="${escHtml(p.peerId)}">
        ${p.isHost ? '<span class="wp-peer-host-crown" title="Host">👑</span>' : ''}
        <div class="wp-peer-avatar">
          <span>${escHtml(p.avatar || '🎬')}</span>
          <span class="wp-peer-mic-badge">${p.muted ? '🔇' : '🎙️'}</span>
        </div>
        <span class="wp-peer-name">${escHtml(p.name)}${p.peerId === state.myPeerId ? ' (You)' : ''}</span>
      </div>
    `).join('');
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
    broadcastFromHost({ type: 'switch-movie', movie });
    appendSystemMsg(`🎬 Switched room movie to ${movie.title}`);
  }

  // Exact Native Video Sync (for Ramayana: Part One <video>)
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

  // ---------- 7. Invite Sharing & Clean Leave ----------
  function copyInviteLink() {
    const url = getInviteUrl();
    const msg = `Join my Sandflix Watch Party! Movie: ${state.selectedMovie ? state.selectedMovie.title : 'Sandflix'} | Room Code: ${state.roomCode} | Link: ${url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        appendSystemMsg('🔗 Invite link copied! Send it to your friends.');
      }).catch(() => {
        window.prompt('Copy Watch Party Invite Link:', url);
      });
    } else {
      window.prompt('Copy Watch Party Invite Link:', msg);
    }
  }

  function shareInviteWhatsApp() {
    const url = getInviteUrl();
    const movieName = state.selectedMovie ? state.selectedMovie.title : 'a movie';
    const text = `🍿 Join my Sandflix Watch Party!\n🎬 Watching: *${movieName}*\n🔑 Room Code: *${state.roomCode}*\n👉 Join here: ${url}`;
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(text);
    // Open via temporary anchor (works even with AdShield window.open blocker!)
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function leaveWatchParty(alsoClosePlayer) {
    state.active = false;
    state.isHost = false;
    state.roomCode = '';
    state.micEnabled = false;

    if (state.localStream) {
      state.localStream.getTracks().forEach(t => t.stop());
      state.localStream = null;
    }
    Array.from(state.mediaCalls.keys()).forEach(cleanupPeerAudio);
    cleanupPeerAudio(state.myPeerId);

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
    if (modal) {
      modal.classList.remove('wp-active-mode', 'wp-panel-collapsed');
    }
    if (panel) panel.style.display = 'none';
    const chatBox = document.getElementById('wpChatMessages');
    if (chatBox) chatBox.innerHTML = '';

    updateMicUi();
    updateGlobalLiveDots();

    if (window.location.hash && window.location.hash.startsWith('#party=')) {
      try { window.history.replaceState(null, '', '#home'); } catch (e) {}
    }
    if (alsoClosePlayer && typeof window.closeNetflixBlackPlayer === 'function') {
      window.closeNetflixBlackPlayer();
    }
  }

  // Export Public API
  window.openWatchPartyHub = openWatchPartyHub;
  window.closeWatchPartyHub = closeWatchPartyHub;
  window.toggleWatchPartyPanel = toggleWatchPartyPanel;
  window.leaveWatchParty = leaveWatchParty;
  window.isWatchPartyActive = () => state.active;
})();
