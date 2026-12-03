// Sandflix Header Tools: QR Scanner Modal & ChatGPT/Gemini-Style AI Talk Platform
(function () {
  var isAutoSpeakEnabled = true;
  var recognition = null;
  var isListening = false;

  // =========================================================================
  // 1. SANDFLIX QR SCANNER MODAL
  // =========================================================================
  function openSandflixScannerModal() {
    var modal = document.getElementById('sandflixScannerModal');
    if (!modal) return;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  window.openSandflixScannerModal = openSandflixScannerModal;

  function closeSandflixScannerModal() {
    var modal = document.getElementById('sandflixScannerModal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  window.closeSandflixScannerModal = closeSandflixScannerModal;

  function copySandflixSiteLink() {
    var url = window.location.origin + window.location.pathname;
    var labels = [
      document.getElementById('copySiteLinkLabel'),
      document.getElementById('scannerPageCopyLabel')
    ];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        labels.forEach(function (lbl) {
          if (lbl) {
            lbl.textContent = 'Copied!';
            setTimeout(function () { lbl.textContent = 'Copy Site Link'; }, 1800);
          }
        });
      });
    } else {
      labels.forEach(function (lbl) {
        if (lbl) lbl.textContent = url;
      });
    }
  }
  window.copySandflixSiteLink = copySandflixSiteLink;

  // =========================================================================
  // 1B. SCANNER PAGE SERVICES ROWS RENDERER
  // =========================================================================
  function buildServiceCard(item) {
    return (
      '<article class="n-card compact official-master-card" onclick="' + item.action + '" title="' + item.title + '">' +
        '<div class="n-card-thumb">' +
          '<img src="' + item.img + '" alt="' + item.title + '" loading="lazy" decoding="async">' +
          '<div class="n-card-overlay">' +
            '<div class="n-card-actions">' +
              '<button class="n-btn-circle play" onclick="event.stopPropagation(); ' + item.action + '" title="' + item.title + '">' +
                '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>' +
              '</button>' +
            '</div>' +
            '<div class="n-card-info">' +
              '<h4 class="n-movie-name">' + item.title + '</h4>' +
              '<p class="n-card-genres">' + item.meta + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderScannerServicesPage() {
    // 1. Movies Trending (clone top trending cards from #rowTrackTrending if available)
    var moviesTarget = document.getElementById('scannerRowMovies');
    var homeMoviesTrack = document.getElementById('rowTrackTrending');
    if (moviesTarget && homeMoviesTrack && homeMoviesTrack.children.length > 0) {
      moviesTarget.innerHTML = Array.prototype.slice.call(homeMoviesTrack.children, 0, 8)
        .map(function (node) { return node.outerHTML; })
        .join('');
    }

    // 2. TV Shows & Series Trending (clone from #showsRowTrackTrending if available)
    var showsTarget = document.getElementById('scannerRowShows');
    var showsTrack = document.getElementById('showsRowTrackTrending');
    if (showsTarget && showsTrack && showsTrack.children.length > 0) {
      showsTarget.innerHTML = Array.prototype.slice.call(showsTrack.children, 0, 9)
        .map(function (node) { return node.outerHTML; })
        .join('');
    }

    // 3. Songs / Music (Real Sandify Tracks with Direct Play)
    var musicTarget = document.getElementById('scannerRowMusic');
    if (musicTarget) {
      var musicItems = [
        { title: 'Dharthi Hai Ambar', meta: 'Song • A.R. Rahman × Hans Zimmer', img: 'assets/images/tracks/track_01.jpg', action: 'playOSTTrack(1)' },
        { title: 'Shree Hanuman Chalisa', meta: 'Song • A.R. Rahman × Shankar Mahadevan', img: 'assets/images/tracks/track_07.jpg', action: 'playOSTTrack(7)' },
        { title: 'Main Ram (Dasharath Suta)', meta: 'Song • Sachet Tandon • Kumar Vishwas', img: 'assets/images/tracks/track_08.jpg', action: 'playOSTTrack(8)' },
        { title: 'Breathless Hanuman Chalisa', meta: 'Song • Shankar Mahadevan', img: 'assets/images/tracks/track_24.jpg', action: 'playOSTTrack(24)' },
        { title: 'Shiv Tandav Stotram (16D)', meta: 'Song • Sacred Mantras', img: 'assets/images/tracks/track_32.jpg', action: 'playOSTTrack(32)' },
        { title: 'Arijit Singh Essential Hits', meta: 'Song Collection • Romantic & Soulful', img: 'assets/images/arijit_singh_hd.jpg', action: "switchPage('gallery'); switchSandifyTab('music');" },
        { title: 'Sidhu Moose Wala Anthems', meta: 'Song Collection • Punjabi Hip-Hop', img: 'assets/images/sidhu_hits_hd.jpg', action: "switchPage('gallery'); switchSandifyTab('music');" },
        { title: 'Nusrat Fateh Ali Khan', meta: 'Song Collection • Sufi & Qawwali', img: 'assets/images/nusrat_fateh_ali_khan_hd.jpg', action: "switchPage('gallery'); switchSandifyTab('music');" }
      ];
      musicTarget.innerHTML = musicItems.map(buildServiceCard).join('');
    }

    // 4. Podcasts (Real Episodes from PODCAST_CATEGORY_SECTIONS with Direct Play)
    var podTarget = document.getElementById('scannerRowPodcasts');
    if (podTarget) {
      var podItems = [];
      var sections = Array.isArray(window.PODCAST_CATEGORY_SECTIONS) ? window.PODCAST_CATEGORY_SECTIONS : [];
      for (var si = 0; si < sections.length && podItems.length < 8; si++) {
        var shows = sections[si].shows || [];
        for (var shi = 0; shi < shows.length && podItems.length < 8; shi++) {
          var eps = shows[shi].episodes || [];
          if (eps.length > 0) {
            var ep = eps[0];
            podItems.push({
              title: ep.title,
              meta: 'Podcast • ' + (ep.show || ep.artist || 'Featured'),
              img: ep.banner || ('https://i.ytimg.com/vi/' + ep.videoId + '/hqdefault.jpg'),
              action: "playYouTubePodcast('" + ep.videoId + "', null, null, this)"
            });
          }
        }
      }
      if (podItems.length === 0) {
        podItems = [
          { title: 'संपूर्ण गीता | Bhagawad Geeta', meta: 'Podcast • सनातन – Eternal Way of Life', img: 'https://i.ytimg.com/vi/28sptQICKCk/hqdefault.jpg', action: "playYouTubePodcast('28sptQICKCk', null, null, this)" },
          { title: 'RAMAYAN KE RAHASYA | Akshat Gupta', meta: 'Podcast • TRS', img: 'https://i.ytimg.com/vi/Byjh0Og_XVs/hqdefault.jpg', action: "playYouTubePodcast('Byjh0Og_XVs', null, null, this)" },
          { title: 'Unplugged ft. Sudhanshu Trivedi', meta: 'Podcast • Hinduism', img: 'https://i.ytimg.com/vi/Ma7G842vHlc/hqdefault.jpg', action: "playYouTubePodcast('Ma7G842vHlc', null, null, this)" },
          { title: 'Rasraj Ji Maharaj | Hanuman Chalisa', meta: 'Podcast • TRS', img: 'https://i.ytimg.com/vi/ZFb-W1PAcnI/hqdefault.jpg', action: "playYouTubePodcast('ZFb-W1PAcnI', null, null, this)" }
        ];
      }
      podTarget.innerHTML = podItems.map(buildServiceCard).join('');
    }

    // 5. Audiobooks (Real Books from Library with Direct Play)
    var bookTarget = document.getElementById('scannerRowAudiobooks');
    if (bookTarget) {
      var bookItems = [
        { title: 'The 7 Habits of Highly Effective People', meta: 'Audiobook • Stephen R. Covey', img: 'assets/images/audiobooks/book_01.jpg', action: 'playOSTTrack(306)' },
        { title: 'The Subtle Art of Not Giving a F*ck', meta: 'Audiobook • Mark Manson', img: 'assets/images/audiobooks/book_02.jpg', action: 'playOSTTrack(307)' },
        { title: 'Sapiens: A Brief History of Humankind', meta: 'Audiobook • Yuval Noah Harari', img: 'assets/images/audiobooks/book_03.jpg', action: 'playOSTTrack(308)' },
        { title: 'Think Like a Monk', meta: 'Audiobook • Jay Shetty', img: 'assets/images/audiobooks/book_04.jpg', action: 'playOSTTrack(309)' },
        { title: 'How to Talk to the Universe', meta: 'Audiobook • Manifestation Series', img: 'assets/images/audiobooks/book_05.jpg', action: 'playOSTTrack(310)' },
        { title: 'Rich Dad Poor Dad', meta: 'Audiobook • Personal Finance', img: 'assets/images/audiobooks/book_06.jpg', action: 'playOSTTrack(311)' },
        { title: 'Atomic Habits', meta: 'Audiobook • Habit Mastery', img: 'assets/images/audiobooks/book_07.jpg', action: 'playOSTTrack(312)' },
        { title: 'The Psychology of Money', meta: 'Audiobook • Wealth & Mindset', img: 'assets/images/audiobooks/book_08.jpg', action: 'playOSTTrack(313)' }
      ];
      bookTarget.innerHTML = bookItems.map(buildServiceCard).join('');
    }
  }
  window.renderScannerServicesPage = renderScannerServicesPage;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderScannerServicesPage);
  } else {
    renderScannerServicesPage();
  }

  // =========================================================================
  // 3. DEDICATED AI TALK PAGE (#ai-talk-view) — Chat + Continuous Live Voice
  // =========================================================================
  var aitLiveActive = false;
  var aitPageRec = null;
  var aitPageListening = false;
  var aitChatHistory = [];

  var AIT_STORAGE_KEY = 'sandflix_aitalk_history_v1';

  function saveAiChatHistory() {
    try {
      localStorage.setItem(AIT_STORAGE_KEY, JSON.stringify(aitChatHistory.slice(-20)));
    } catch (e) {}
  }

  function initAiTalkPageGreeting() {
    var list = document.getElementById('aitPageMessages');
    if (!list || list.children.length > 0) return;
    try {
      var saved = JSON.parse(localStorage.getItem(AIT_STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        aitChatHistory = saved.slice(-20);
        aitChatHistory.forEach(function (m) {
          appendAiTalkPageMessage(m.role === 'user' ? 'user' : 'assistant', m.content, []);
        });
        return;
      }
    } catch (e) {}
    appendAiTalkPageMessage(
      'assistant',
      'नमस्ते! मैं Sandflix AI हूँ। आप मुझसे Movies, Shows, Songs, Podcasts या Audiobooks के बारे में सीधे पूछ सकते हैं या Live Voice में बात कर सकते हैं।',
      [
        { label: 'Start Live Voice', action: "switchAiTalkPageMode('voice'); toggleAiTalkLiveCall();" },
        { label: 'Browse Shows', action: "switchPage('shows');" }
      ]
    );
  }

  function showAiTypingIndicator() {
    var list = document.getElementById('aitPageMessages');
    if (!list || document.getElementById('aitTypingRow')) return;
    var row = document.createElement('div');
    row.id = 'aitTypingRow';
    row.className = 'ai-msg-row assistant';
    row.innerHTML =
      '<div class="ai-msg-avatar">AI</div>' +
      '<div class="ai-msg-bubble assistant"><span class="ait-typing-dots"><span></span><span></span><span></span></span></div>';
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
  }

  function hideAiTypingIndicator() {
    var el = document.getElementById('aitTypingRow');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function copyAiMsgText(btn) {
    var bubble = btn && btn.closest ? btn.closest('.ai-msg-bubble') : null;
    var textNode = bubble ? bubble.querySelector('.ai-msg-text-body') : null;
    var txt = textNode ? textNode.textContent : '';
    if (txt && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
      });
    }
  }
  window.copyAiMsgText = copyAiMsgText;

  function replayAiMsgAudio(btn) {
    unlockMobileAudio();
    var bubble = btn && btn.closest ? btn.closest('.ai-msg-bubble') : null;
    var textNode = bubble ? bubble.querySelector('.ai-msg-text-body') : null;
    var txt = textNode ? textNode.textContent : '';
    if (txt) speakAiTalkPage(txt);
  }
  window.replayAiMsgAudio = replayAiMsgAudio;

  function appendAiTalkPageMessage(role, text, actions) {
    hideAiTypingIndicator();
    var list = document.getElementById('aitPageMessages');
    if (!list) return;
    var row = document.createElement('div');
    row.className = 'ai-msg-row ' + role;
    if (role === 'user') {
      row.innerHTML = '<div class="ai-msg-bubble user">' + escapeHtml(text) + '</div>';
    } else {
      var actionsHtml = '';
      if (actions && actions.length) {
        actionsHtml = '<div class="ai-msg-actions">' + actions.map(function (a) {
          return '<button type="button" class="ai-action-chip" onclick="' + a.action + '">' + escapeHtml(a.label) + '</button>';
        }).join('') + '</div>';
      }
      var utilsHtml =
        '<div class="ai-msg-utils">' +
          '<button type="button" class="ai-util-btn" onclick="replayAiMsgAudio(this)" title="Listen">Listen</button>' +
          '<button type="button" class="ai-util-btn" onclick="copyAiMsgText(this)" title="Copy">Copy</button>' +
        '</div>';
      row.innerHTML =
        '<div class="ai-msg-avatar">AI</div>' +
        '<div class="ai-msg-bubble assistant"><div class="ai-msg-text-body">' + formatAiText(text) + '</div>' + actionsHtml + utilsHtml + '</div>';
    }
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
  }

  function switchAiTalkPageMode(mode) {
    var chatPanel = document.getElementById('aitChatPanel');
    var voicePanel = document.getElementById('aitVoicePanel');
    var chatBtn = document.getElementById('aitModeChatBtn');
    var voiceBtn = document.getElementById('aitModeVoiceBtn');
    if (mode === 'voice') {
      if (chatPanel) chatPanel.classList.remove('active');
      if (voicePanel) voicePanel.classList.add('active');
      if (chatBtn) chatBtn.classList.remove('active');
      if (voiceBtn) voiceBtn.classList.add('active');
    } else {
      stopAiTalkLiveCall();
      if (voicePanel) voicePanel.classList.remove('active');
      if (chatPanel) chatPanel.classList.add('active');
      if (voiceBtn) voiceBtn.classList.remove('active');
      if (chatBtn) chatBtn.classList.add('active');
    }
  }
  window.switchAiTalkPageMode = switchAiTalkPageMode;

  function resetAiTalkPageChat() {
    aitChatHistory = [];
    try { localStorage.removeItem(AIT_STORAGE_KEY); } catch (e) {}
    var list = document.getElementById('aitPageMessages');
    if (list) list.innerHTML = '';
    stopAllAiSpeech();
    initAiTalkPageGreeting();
  }
  window.resetAiTalkPageChat = resetAiTalkPageChat;

  var activeTtsAudio = null;
  var aitSilenceTimer = null;
  var aitTtsWatchdog = null;
  var aitCatalogCache = null;

  function buildSandflixCatalogIndex() {
    if (aitCatalogCache) return aitCatalogCache;
    var items = [];

    // 1. Shows & Series (from SANDFLIX_SHOWS_DB)
    var showsDb = window.SANDFLIX_SHOWS_DB || {};
    Object.keys(showsDb).forEach(function (key) {
      var s = showsDb[key];
      if (!s) return;
      items.push({
        kind: 'show',
        title: s.shortTitle || s.title,
        fullTitle: s.title,
        meta: s.seasonLabel + ' • ' + s.episodeCountLabel + ' • ' + s.genres,
        playFn: function () {
          if (s.embedType === 'movie') {
            if (typeof window.openEmbedPlayer === 'function') window.openEmbedPlayer(s.tmdb, s.title, 1, s.key);
          } else if (typeof window.openShowEpisodePlayer === 'function') {
            window.openShowEpisodePlayer(s.tmdb, s.season, 1, (s.shortTitle || s.title) + ' — S' + s.season + ' E1');
          }
        },
        openFn: function () {
          if (typeof window.switchPage === 'function') window.switchPage('shows');
          if (typeof window.openShowDetailsModal === 'function') window.openShowDetailsModal(s.key);
        }
      });
    });

    // 2. Movies (from #rowTrackTrending & #movies-view cards)
    var seenMovies = {};
    var movieCards = document.querySelectorAll('#rowTrackTrending .n-card, #movies-view .n-card');
    movieCards.forEach(function (card) {
      var nameEl = card.querySelector('.n-movie-name');
      var title = nameEl ? nameEl.textContent.trim() : '';
      if (!title || seenMovies[title.toLowerCase()]) return;
      seenMovies[title.toLowerCase()] = true;
      var genreEl = card.querySelector('.n-card-genres');
      items.push({
        kind: 'movie',
        title: title,
        fullTitle: title,
        meta: genreEl ? genreEl.textContent.trim() : 'Movie',
        playFn: function () {
          var playBtn = card.querySelector('.n-btn-circle.play');
          if (playBtn) playBtn.click();
          else card.click();
        },
        openFn: function () {
          var infoBtn = card.querySelector('.n-btn-circle.chevron');
          if (infoBtn) infoBtn.click();
          else if (typeof window.switchPage === 'function') window.switchPage('movies');
        }
      });
    });

    // 3. Songs & Audiobooks (from .spotify-row[data-track-id])
    var trackRows = document.querySelectorAll('.spotify-row[data-track-id]');
    trackRows.forEach(function (row) {
      var tid = parseInt(row.getAttribute('data-track-id'), 10);
      var nameEl = row.querySelector('.s-track-name');
      var artistEl = row.querySelector('.s-track-artist');
      var album = row.getAttribute('data-album') || '';
      var title = nameEl ? nameEl.textContent.trim() : '';
      if (!tid || !title) return;
      items.push({
        kind: album === 'audiobookss' || tid >= 306 ? 'audiobook' : 'song',
        title: title,
        fullTitle: title,
        meta: artistEl ? artistEl.textContent.trim() : 'Sandify Track',
        playFn: function () {
          if (typeof window.playOSTTrack === 'function') window.playOSTTrack(tid);
        },
        openFn: function () {
          if (typeof window.switchPage === 'function') window.switchPage('gallery');
          if (typeof window.switchSandifyTab === 'function') window.switchSandifyTab(tid >= 306 ? 'audiobooks' : 'music');
        }
      });
    });

    // 4. Podcasts (from PODCAST_CATEGORY_SECTIONS)
    var sections = Array.isArray(window.PODCAST_CATEGORY_SECTIONS) ? window.PODCAST_CATEGORY_SECTIONS : [];
    sections.forEach(function (sec) {
      (sec.shows || []).forEach(function (sh) {
        (sh.episodes || []).forEach(function (ep) {
          if (!ep || !ep.videoId || !ep.title) return;
          items.push({
            kind: 'podcast',
            title: ep.title,
            fullTitle: ep.title,
            meta: ep.show || ep.artist || sec.title || 'Podcast',
            playFn: function () {
              if (typeof window.playYouTubePodcast === 'function') window.playYouTubePodcast(ep.videoId, null, null, null);
            },
            openFn: function () {
              if (typeof window.switchPage === 'function') window.switchPage('gallery');
              if (typeof window.switchSandifyTab === 'function') window.switchSandifyTab('podcasts');
            }
          });
        });
      });
    });

    aitCatalogCache = items;
    return items;
  }

  function findCatalogMatch(query) {
    var q = String(query || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').trim();
    if (!q) return null;
    var items = buildSandflixCatalogIndex();
    var cleanedQuery = q.replace(/\b(play|watch|listen|open|start|chalao|chala|bajao|sunao|dikhao|movie|show|series|song|audiobook|podcast|sandflix|please|karo)\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (cleanedQuery.length < 3) return null;

    var best = null;
    var bestScore = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var t = it.title.toLowerCase();
      if (t === cleanedQuery) return it;
      if (t.indexOf(cleanedQuery) !== -1 || cleanedQuery.indexOf(t) !== -1) {
        var score = Math.min(t.length, cleanedQuery.length) / Math.max(t.length, cleanedQuery.length) + 0.5;
        if (score > bestScore) {
          bestScore = score;
          best = it;
        }
      }
    }
    return bestScore >= 0.55 ? best : null;
  }

  var aitPersistentAudio = (typeof Audio !== 'undefined') ? new Audio() : null;
  var aitAudioUnlocked = false;
  var aitCachedVoices = [];

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      aitCachedVoices = window.speechSynthesis.getVoices() || [];
      window.speechSynthesis.onvoiceschanged = function () {
        aitCachedVoices = window.speechSynthesis.getVoices() || [];
      };
    } catch (e) {}
  }

  function unlockMobileAudio() {
    if (aitAudioUnlocked) return;
    aitAudioUnlocked = true;
    if (aitPersistentAudio) {
      try {
        aitPersistentAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        var p = aitPersistentAudio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try { aitCachedVoices = window.speechSynthesis.getVoices() || aitCachedVoices; } catch (e) {}
    }
  }

  function stopAllAiSpeech() {
    if (aitTtsWatchdog) {
      clearTimeout(aitTtsWatchdog);
      aitTtsWatchdog = null;
    }
    if (activeTtsAudio) {
      try {
        activeTtsAudio.pause();
        activeTtsAudio.onended = null;
        activeTtsAudio.onerror = null;
      } catch (e) {}
      activeTtsAudio = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function pickBestFemaleBrowserVoice(hasHindi) {
    if (!('speechSynthesis' in window)) return null;
    var voices = (aitCachedVoices && aitCachedVoices.length) ? aitCachedVoices : (window.speechSynthesis.getVoices() || []);
    var femalePattern = /swara|neerja|lekha|veena|heera|kalpana|ava|aria|jenny|samantha|google हिन्दी|google uk english female|female/i;
    var malePattern = /\b(david|mark|prabhat|madhur|ravi|george|daniel|alex|rishi)\b/i;

    if (hasHindi) {
      var hiNatural = voices.find(function (v) {
        return /^hi/i.test(v.lang) && /natural|neural|google|online|swara|lekha|heera|kalpana/i.test(v.name) && !malePattern.test(v.name);
      });
      if (hiNatural) return hiNatural;
      var anyHi = voices.find(function (v) { return /^hi/i.test(v.lang) && !malePattern.test(v.name); });
      if (anyHi) return anyHi;
    }

    var inNatural = voices.find(function (v) {
      return /^en-IN/i.test(v.lang) && femalePattern.test(v.name) && !malePattern.test(v.name);
    });
    if (inNatural) return inNatural;

    var naturalFemale = voices.find(function (v) {
      return /natural|neural|google|online/i.test(v.name) && femalePattern.test(v.name) && !malePattern.test(v.name);
    });
    if (naturalFemale) return naturalFemale;

    return voices.find(function (v) {
      return femalePattern.test(v.name) && !malePattern.test(v.name) && /^(hi|en)/i.test(v.lang);
    }) || null;
  }

  function splitSpeechChunks(text) {
    var parts = String(text || '').match(/[^.!?।]+[.!?।]*/g) || [text];
    var chunks = [];
    var buf = '';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim();
      if (!p) continue;
      if ((buf + ' ' + p).length > 160 && buf) {
        chunks.push(buf.trim());
        buf = p;
      } else {
        buf = buf ? (buf + ' ' + p) : p;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
    return chunks.length ? chunks : [text];
  }

  function speakWithBrowserFallback(clean, safeDone) {
    if (!('speechSynthesis' in window)) {
      safeDone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var hasHindi = /[\u0900-\u097F]/.test(clean);
      var bestVoice = pickBestFemaleBrowserVoice(hasHindi);
      var chunks = splitSpeechChunks(clean);
      var idx = 0;

      var estMs = Math.min(28000, Math.max(5000, clean.length * 95));
      aitTtsWatchdog = setTimeout(function () {
        try { window.speechSynthesis.cancel(); } catch (e) {}
        safeDone();
      }, estMs);

      function speakNextChunk() {
        if (idx >= chunks.length) {
          safeDone();
          return;
        }
        var utter = new SpeechSynthesisUtterance(chunks[idx++]);
        utter.lang = hasHindi ? 'hi-IN' : 'en-IN';
        if (bestVoice) utter.voice = bestVoice;
        utter.rate = 0.98;
        utter.pitch = 1.05;
        utter.onend = speakNextChunk;
        utter.onerror = safeDone;
        window.speechSynthesis.speak(utter);
      }
      speakNextChunk();
    } catch (e) {
      safeDone();
    }
  }

  function previewSelectedAiVoice() {
    unlockMobileAudio();
    speakAiTalkPage('Hey! कैसे हो तुम? आज Sandflix पर साथ में कौनसी movie या show देखें?');
  }
  window.previewSelectedAiVoice = previewSelectedAiVoice;

  function speakAiTalkPage(text, onDone) {
    stopAllAiSpeech();
    var doneCalled = false;
    function safeDone() {
      if (doneCalled) return;
      doneCalled = true;
      if (aitTtsWatchdog) {
        clearTimeout(aitTtsWatchdog);
        aitTtsWatchdog = null;
      }
      if (onDone) onDone();
    }

    var clean = String(text || '')
      .replace(/[*_#`~<>]/g, '')
      .replace(/\bTMDB\b/gi, 'Sandflix')
      .replace(/\n+/g, ' ')
      .trim();
    if (!clean) {
      safeDone();
      return;
    }

    var canUseNeuralTts = location.hostname !== 'sandflix.github.io' && location.protocol.indexOf('http') === 0;
    if (!canUseNeuralTts) {
      speakWithBrowserFallback(clean, safeDone);
      return;
    }

    var voiceChoice = 'cgSgspJ2msm6clMCkdW9';
    var ttsCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var ttsTimer = ttsCtrl ? setTimeout(function () { ttsCtrl.abort(); }, 8000) : null;

    fetch('/api/tts', {
      method: 'POST',
      signal: ttsCtrl ? ttsCtrl.signal : undefined,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean, voice: voiceChoice })
    })
      .then(function (r) {
        if (ttsTimer) clearTimeout(ttsTimer);
        if (!r.ok) throw new Error('TTS HTTP ' + r.status);
        return r.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var audio = aitPersistentAudio || new Audio();
        audio.src = url;
        activeTtsAudio = audio;
        var estMs = Math.min(28000, Math.max(5000, clean.length * 95));
        aitTtsWatchdog = setTimeout(safeDone, estMs);

        audio.onended = function () {
          URL.revokeObjectURL(url);
          if (activeTtsAudio === audio) activeTtsAudio = null;
          safeDone();
        };
        audio.onerror = function () {
          URL.revokeObjectURL(url);
          if (activeTtsAudio === audio) activeTtsAudio = null;
          speakWithBrowserFallback(clean, safeDone);
        };
        var playPromise = audio.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () {
            URL.revokeObjectURL(url);
            speakWithBrowserFallback(clean, safeDone);
          });
        }
      })
      .catch(function () {
        if (ttsTimer) clearTimeout(ttsTimer);
        speakWithBrowserFallback(clean, safeDone);
      });
  }

  function processAiTalkPageTurn(cleanText, isVoiceMode) {
    var statusEl = document.getElementById('aitLiveStatus');
    var orbEl = document.getElementById('aitLiveOrb');

    if (isVoiceMode && statusEl) statusEl.textContent = 'Thinking...';
    if (orbEl) {
      orbEl.classList.remove('is-listening');
      orbEl.classList.add('is-thinking');
    }

    if (!isVoiceMode) showAiTypingIndicator();

    // Direct page navigation commands
    if (/^(open|go to|show|kholo)\s+(movies?|shows?|scanner|music|podcasts?|audiobooks?)/i.test(cleanText)) {
      var ql = cleanText.toLowerCase();
      var navMsg = 'Opening that section on Sandflix now.';
      if (ql.indexOf('movie') !== -1 && typeof window.switchPage === 'function') { window.switchPage('movies'); navMsg = 'Movies section khol diya hai.'; }
      else if (ql.indexOf('show') !== -1 && typeof window.switchPage === 'function') { window.switchPage('shows'); navMsg = 'Shows section khol diya hai.'; }
      else if (ql.indexOf('scanner') !== -1 && typeof window.switchPage === 'function') { window.switchPage('scanner'); navMsg = 'Scanner & Services page khol diya hai.'; }
      else if (ql.indexOf('music') !== -1 && typeof window.switchPage === 'function') { window.switchPage('gallery'); if (window.switchSandifyTab) window.switchSandifyTab('music'); navMsg = 'Sandify Music open kar diya hai.'; }
      else if (ql.indexOf('podcast') !== -1 && typeof window.switchPage === 'function') { window.switchPage('gallery'); if (window.switchSandifyTab) window.switchSandifyTab('podcasts'); navMsg = 'Podcasts open kar diya hai.'; }
      else if (ql.indexOf('audiobook') !== -1 && typeof window.switchPage === 'function') { window.switchPage('gallery'); if (window.switchSandifyTab) window.switchSandifyTab('audiobooks'); navMsg = 'Audiobooks open kar diya hai.'; }
      finishAiTalkTurn(cleanText, navMsg, [], isVoiceMode);
      return;
    }

    // Check for direct Sandflix playback request or catalog match
    var wantsPlay = /\b(play|watch|listen|start|chalao|chala|bajao|sunao|dikhao)\b/i.test(cleanText);
    var matchedItem = findCatalogMatch(cleanText);
    if (wantsPlay && matchedItem) {
      var playReply = 'Sure! Starting Sandflix playback for ' + matchedItem.title + '.';
      var playActions = [
        { label: 'Play Now', action: "sendAiTalkPagePrompt('play " + matchedItem.title.replace(/'/g, "\\'") + "')" }
      ];
      try { matchedItem.playFn(); } catch (e) {}
      finishAiTalkTurn(cleanText, playReply, playActions, isVoiceMode);
      return;
    }

    var endpoint = window.SANDFLIX_AI_ENDPOINT || (location.hostname !== 'sandflix.github.io' && location.protocol.indexOf('http') === 0 ? '/api/ai-talk' : '');
    if (endpoint) {
      var catalog = buildSandflixCatalogIndex();
      var summaryHint = ' [Sandflix Catalog: ' + catalog.slice(0, 28).map(function (c) { return c.title + ' (' + c.kind + ')'; }).join(', ') + ']';
      var aiCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var aiTimer = aiCtrl ? setTimeout(function () { aiCtrl.abort(); }, 10000) : null;

      fetch(endpoint, {
        method: 'POST',
        signal: aiCtrl ? aiCtrl.signal : undefined,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanText + (aitChatHistory.length === 0 ? summaryHint : ''), history: aitChatHistory })
      })
        .then(function (r) {
          if (aiTimer) clearTimeout(aiTimer);
          return r.ok ? r.json() : Promise.reject(r.status);
        })
        .then(function (data) {
          var rawReply = data && data.reply ? data.reply : generateSandflixAiReply(cleanText).text;
          var sanitized = String(rawReply).replace(/\bTMDB\b/gi, 'Sandflix');
          finishAiTalkTurn(cleanText, sanitized, [], isVoiceMode);
        })
        .catch(function () {
          if (aiTimer) clearTimeout(aiTimer);
          var fallback = generateSandflixAiReply(cleanText);
          finishAiTalkTurn(cleanText, fallback.text, fallback.actions, isVoiceMode);
        });
    } else {
      setTimeout(function () {
        var reply = generateSandflixAiReply(cleanText);
        finishAiTalkTurn(cleanText, reply.text, reply.actions, isVoiceMode);
      }, 220);
    }
  }

  function finishAiTalkTurn(userText, replyText, actions, isVoiceMode) {
    aitChatHistory.push({ role: 'user', content: userText });
    aitChatHistory.push({ role: 'assistant', content: replyText });
    saveAiChatHistory();

    appendAiTalkPageMessage('assistant', replyText, actions);

    var statusEl = document.getElementById('aitLiveStatus');
    var captionEl = document.getElementById('aitLiveCaption');
    var orbEl = document.getElementById('aitLiveOrb');

    if (orbEl) {
      orbEl.classList.remove('is-thinking');
      orbEl.classList.add('is-speaking');
    }
    if (isVoiceMode && statusEl) statusEl.textContent = 'Speaking...';
    if (isVoiceMode && captionEl) captionEl.textContent = replyText.replace(/\*\*/g, '');

    if (isVoiceMode || isAutoSpeakEnabled) {
      speakAiTalkPage(replyText, function () {
        if (orbEl) orbEl.classList.remove('is-speaking');
        if (aitLiveActive) {
          startAiTalkLiveListen();
        } else if (statusEl) {
          statusEl.textContent = 'Tap the orb to start Live Voice';
        }
      });
    } else if (orbEl) {
      orbEl.classList.remove('is-speaking');
    }
  }

  function sendAiTalkPagePrompt(text) {
    unlockMobileAudio();
    var clean = String(text || '').trim();
    if (!clean) return;
    initAiTalkPageGreeting();
    appendAiTalkPageMessage('user', clean);
    processAiTalkPageTurn(clean, false);
  }
  window.sendAiTalkPagePrompt = sendAiTalkPagePrompt;

  function handleAiTalkPageSubmit(event) {
    if (event) event.preventDefault();
    var input = document.getElementById('aitPageInput');
    if (!input) return;
    var val = input.value.trim();
    if (!val) return;
    input.value = '';
    sendAiTalkPagePrompt(val);
  }
  window.handleAiTalkPageSubmit = handleAiTalkPageSubmit;

  var aitWhisperRecorder = null;

  function startWhisperMicFallback(btnEl) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      initAiTalkPageGreeting();
      appendAiTalkPageMessage('assistant', 'Is browser me Voice Mic supported nahi hai. Aap neeche type karke baat kar sakte hain.', []);
      return;
    }
    if (aitWhisperRecorder && aitWhisperRecorder.state === 'recording') {
      try { aitWhisperRecorder.stop(); } catch (e) {}
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = [];
      var rec = new MediaRecorder(stream);
      aitWhisperRecorder = rec;
      if (btnEl) btnEl.classList.add('listening');

      rec.ondataavailable = function (ev) {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = function () {
        if (btnEl) btnEl.classList.remove('listening');
        stream.getTracks().forEach(function (t) { t.stop(); });
        var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        var reader = new FileReader();
        reader.onloadend = function () {
          var b64 = String(reader.result || '').split(',')[1] || '';
          if (!b64) return;
          fetch('/api/stt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: b64, mimeType: blob.type })
          })
            .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
            .then(function (data) {
              if (data && data.text) sendAiTalkPagePrompt(data.text);
            })
            .catch(function () {});
        };
        reader.readAsDataURL(blob);
      };
      rec.start();
      setTimeout(function () {
        if (rec.state === 'recording') {
          try { rec.stop(); } catch (e) {}
        }
      }, 7000);
    }).catch(function () {
      if (btnEl) btnEl.classList.remove('listening');
    });
  }

  function toggleAiTalkPageMic() {
    unlockMobileAudio();
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      startWhisperMicFallback(document.getElementById('aitPageMicBtn'));
      return;
    }
    if (aitPageListening && aitPageRec) {
      try { aitPageRec.stop(); } catch (e) {}
      aitPageListening = false;
      var btn = document.getElementById('aitPageMicBtn');
      if (btn) btn.classList.remove('listening');
      return;
    }
    try {
      aitPageRec = new SpeechRec();
      aitPageRec.lang = 'en-IN';
      aitPageRec.interimResults = false;
      aitPageListening = true;
      var btn = document.getElementById('aitPageMicBtn');
      if (btn) btn.classList.add('listening');
      aitPageRec.onresult = function (e) {
        var tr = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
        aitPageListening = false;
        if (btn) btn.classList.remove('listening');
        if (tr) sendAiTalkPagePrompt(tr);
      };
      aitPageRec.onerror = function () {
        aitPageListening = false;
        if (btn) btn.classList.remove('listening');
      };
      aitPageRec.onend = function () {
        aitPageListening = false;
        if (btn) btn.classList.remove('listening');
      };
      aitPageRec.start();
    } catch (e) {
      aitPageListening = false;
    }
  }
  window.toggleAiTalkPageMic = toggleAiTalkPageMic;

  function startAiTalkLiveListen() {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    var statusEl = document.getElementById('aitLiveStatus');
    var captionEl = document.getElementById('aitLiveCaption');
    var orbEl = document.getElementById('aitLiveOrb');
    if (!SpeechRec) {
      if (statusEl) statusEl.textContent = 'Voice Mic not supported in this browser';
      aitLiveActive = false;
      return;
    }
    if (aitSilenceTimer) {
      clearTimeout(aitSilenceTimer);
      aitSilenceTimer = null;
    }
    if (aitPageRec) {
      try {
        aitPageRec.onresult = null;
        aitPageRec.onerror = null;
        aitPageRec.onend = null;
        aitPageRec.abort();
      } catch (e) {}
      aitPageRec = null;
    }

    try {
      var rec = new SpeechRec();
      aitPageRec = rec;
      rec.lang = 'en-IN';
      rec.continuous = false;
      rec.interimResults = true;

      var latestTranscript = '';
      var submitted = false;

      if (orbEl) orbEl.classList.add('is-listening');
      if (statusEl) statusEl.textContent = 'Listening... Speak now';
      if (captionEl) captionEl.textContent = 'Speak in Hindi, Hinglish, or English';

      function submitTranscript(txt) {
        if (submitted) return;
        var clean = String(txt || '').replace(/\s+/g, ' ').trim();
        if (!clean || !aitLiveActive) return;
        submitted = true;
        if (orbEl) orbEl.classList.remove('is-listening');
        if (captionEl) captionEl.textContent = 'You: "' + clean + '"';
        initAiTalkPageGreeting();
        appendAiTalkPageMessage('user', clean);
        processAiTalkPageTurn(clean, true);
      }

      rec.onresult = function (e) {
        if (!aitLiveActive || submitted) return;
        var combined = '';
        var isFinal = false;
        for (var i = 0; i < e.results.length; i++) {
          var res = e.results[i];
          if (res[0] && res[0].transcript) combined += res[0].transcript + ' ';
          if (res.isFinal) isFinal = true;
        }
        latestTranscript = combined.trim();
        if (latestTranscript && captionEl) {
          captionEl.textContent = 'You: "' + latestTranscript + '"';
        }
        if (isFinal && latestTranscript) {
          try { rec.stop(); } catch (err) {}
          submitTranscript(latestTranscript);
        }
      };

      rec.onerror = function (ev) {
        if (orbEl) orbEl.classList.remove('is-listening');
        if (!submitted && aitLiveActive) {
          var errCode = ev && ev.error ? ev.error : '';
          if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            stopAiTalkLiveCall();
            if (statusEl) statusEl.textContent = 'Microphone permission denied';
          } else {
            // Calmly pause instead of flickering on/off
            if (statusEl) statusEl.textContent = 'Tap orb to speak';
          }
        }
      };

      rec.onend = function () {
        if (orbEl) orbEl.classList.remove('is-listening');
        if (!submitted && aitLiveActive) {
          if (latestTranscript) {
            submitTranscript(latestTranscript);
          } else {
            if (statusEl) statusEl.textContent = 'Tap orb to speak';
          }
        }
      };

      rec.start();
    } catch (e) {
      if (orbEl) orbEl.classList.remove('is-listening');
      if (statusEl) statusEl.textContent = 'Tap orb to speak';
    }
  }

  var aitGeminiWs = null;
  var aitGeminiActive = false;
  var aitGeminiAudioCtx = null;
  var aitGeminiMicStream = null;
  var aitGeminiProcessor = null;
  var aitGeminiSource = null;
  var aitGeminiNextPlayTime = 0;
  var aitGeminiActiveSources = [];
  var aitGeminiUserTranscript = '';
  var aitGeminiAiTranscript = '';

  function stopGeminiLivePlayback() {
    for (var i = 0; i < aitGeminiActiveSources.length; i++) {
      try { aitGeminiActiveSources[i].stop(); } catch (e) {}
    }
    aitGeminiActiveSources = [];
    if (aitGeminiAudioCtx) {
      aitGeminiNextPlayTime = aitGeminiAudioCtx.currentTime;
    } else {
      aitGeminiNextPlayTime = 0;
    }
  }

  function stopGeminiLiveSession() {
    aitGeminiActive = false;
    stopGeminiLivePlayback();
    if (aitGeminiProcessor) {
      try { aitGeminiProcessor.disconnect(); } catch (e) {}
      aitGeminiProcessor.onaudioprocess = null;
      aitGeminiProcessor = null;
    }
    if (aitGeminiSource) {
      try { aitGeminiSource.disconnect(); } catch (e) {}
      aitGeminiSource = null;
    }
    if (aitGeminiMicStream) {
      try {
        aitGeminiMicStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) {}
      aitGeminiMicStream = null;
    }
    if (aitGeminiWs) {
      try { aitGeminiWs.close(); } catch (e) {}
      aitGeminiWs = null;
    }
    if (aitGeminiAudioCtx) {
      try { aitGeminiAudioCtx.close(); } catch (e) {}
      aitGeminiAudioCtx = null;
    }
    aitGeminiUserTranscript = '';
    aitGeminiAiTranscript = '';
  }

  function downsampleTo16kPcmBase64(float32Arr, inputSampleRate) {
    var targetRate = 16000;
    var ratio = inputSampleRate / targetRate;
    var outLen = ratio > 1 ? Math.floor(float32Arr.length / ratio) : float32Arr.length;
    var pcmBytes = new Uint8Array(outLen * 2);
    var view = new DataView(pcmBytes.buffer);
    for (var i = 0; i < outLen; i++) {
      var idx = ratio > 1 ? Math.min(float32Arr.length - 1, Math.floor(i * ratio)) : i;
      var s = Math.max(-1, Math.min(1, float32Arr[idx]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    var bin = '';
    for (var j = 0; j < pcmBytes.length; j += 0x8000) {
      bin += String.fromCharCode.apply(null, pcmBytes.subarray(j, j + 0x8000));
    }
    return btoa(bin);
  }

  function scheduleGeminiPcm24kAudio(base64Pcm) {
    if (!aitGeminiAudioCtx || !aitGeminiActive) return;
    var binStr = atob(base64Pcm);
    var len = binStr.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    var sampleCount = Math.floor(bytes.length / 2);
    if (sampleCount <= 0) return;
    var view = new DataView(bytes.buffer);
    var floatBuf = new Float32Array(sampleCount);
    for (var j = 0; j < sampleCount; j++) {
      floatBuf[j] = view.getInt16(j * 2, true) / 32768;
    }
    var audioBuf = aitGeminiAudioCtx.createBuffer(1, sampleCount, 24000);
    audioBuf.getChannelData(0).set(floatBuf);
    var src = aitGeminiAudioCtx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(aitGeminiAudioCtx.destination);
    var startAt = Math.max(aitGeminiAudioCtx.currentTime + 0.02, aitGeminiNextPlayTime);
    aitGeminiNextPlayTime = startAt + audioBuf.duration;
    aitGeminiActiveSources.push(src);

    var orbEl = document.getElementById('aitLiveOrb');
    var statusEl = document.getElementById('aitLiveStatus');
    if (orbEl) {
      orbEl.classList.remove('is-listening', 'is-thinking');
      orbEl.classList.add('is-speaking');
    }
    if (statusEl) statusEl.textContent = 'Jessica is speaking...';

    src.onended = function () {
      var idx = aitGeminiActiveSources.indexOf(src);
      if (idx !== -1) aitGeminiActiveSources.splice(idx, 1);
      if (aitGeminiActive && aitGeminiActiveSources.length === 0) {
        if (orbEl) {
          orbEl.classList.remove('is-speaking');
          orbEl.classList.add('is-listening');
        }
        if (statusEl) statusEl.textContent = 'Listening... Speak now';
      }
    };
    src.start(startAt);
  }

  async function startGeminiLiveSession() {
    if (location.hostname === 'sandflix.github.io' || location.protocol.indexOf('http') !== 0) {
      return false;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.WebSocket) {
      return false;
    }
    var orbEl = document.getElementById('aitLiveOrb');
    var statusEl = document.getElementById('aitLiveStatus');
    var captionEl = document.getElementById('aitLiveCaption');

    try {
      if (statusEl) statusEl.textContent = 'Connecting Gemini Live Voice...';
      var tokenRes = await fetch('/api/gemini-live-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!tokenRes.ok) {
        return false;
      }
      var tokenData = await tokenRes.json();
      if (!tokenData || !tokenData.token || !tokenData.wsBaseUrl) {
        return false;
      }

      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      aitGeminiAudioCtx = new AudioCtx();
      if (aitGeminiAudioCtx.state === 'suspended') {
        await aitGeminiAudioCtx.resume();
      }

      aitGeminiMicStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });

      var wsUrl = tokenData.wsBaseUrl + '?access_token=' + encodeURIComponent(tokenData.token);
      var ws = new WebSocket(wsUrl);
      aitGeminiWs = ws;
      aitGeminiActive = true;
      aitGeminiNextPlayTime = aitGeminiAudioCtx.currentTime;
      aitGeminiUserTranscript = '';
      aitGeminiAiTranscript = '';

      ws.onopen = function () {
        if (!aitGeminiActive) return;
        ws.send(JSON.stringify({
          setup: {
            model: tokenData.model || 'models/gemini-3.8-live',
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: 'Aoede'
                  }
                }
              }
            },
            systemInstruction: {
              parts: [{
                text: 'You are Jessica, a warm, lovely, expressive female AI companion on Sandflix (movies, TV shows, music, podcasts, and audiobooks). Speak naturally like a real friendly human with genuine warmth and emotion, never robotic. Fluently understand and reply in Hindi, Hinglish, or English matching the user\'s language and vibe. Keep replies concise and engaging (1-3 sentences).'
              }]
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {}
          }
        }));
      };

      ws.onmessage = async function (event) {
        if (!aitGeminiActive) return;
        try {
          var rawText = typeof event.data === 'string'
            ? event.data
            : (event.data instanceof Blob ? await event.data.text() : '');
          if (!rawText) return;
          var msg = JSON.parse(rawText);

          if (msg.setupComplete) {
            if (orbEl) {
              orbEl.classList.remove('is-thinking', 'is-speaking');
              orbEl.classList.add('is-listening');
            }
            if (statusEl) statusEl.textContent = 'Live Voice Connected — Speak now';
            if (captionEl) captionEl.textContent = 'Speak naturally in Hindi, Hinglish, or English';

            aitGeminiSource = aitGeminiAudioCtx.createMediaStreamSource(aitGeminiMicStream);
            aitGeminiProcessor = aitGeminiAudioCtx.createScriptProcessor(4096, 1, 1);
            aitGeminiProcessor.onaudioprocess = function (ev) {
              if (!aitGeminiActive || !aitGeminiWs || aitGeminiWs.readyState !== 1) return;
              var inputData = ev.inputBuffer.getChannelData(0);
              var b64 = downsampleTo16kPcmBase64(inputData, aitGeminiAudioCtx.sampleRate);
              aitGeminiWs.send(JSON.stringify({
                realtimeInput: {
                  audio: {
                    mimeType: 'audio/pcm;rate=16000',
                    data: b64
                  }
                }
              }));
            };
            aitGeminiSource.connect(aitGeminiProcessor);
            aitGeminiProcessor.connect(aitGeminiAudioCtx.destination);
            return;
          }

          var sc = msg.serverContent;
          if (!sc) return;

          if (sc.interrupted) {
            stopGeminiLivePlayback();
            if (orbEl) {
              orbEl.classList.remove('is-speaking');
              orbEl.classList.add('is-listening');
            }
            if (statusEl) statusEl.textContent = 'Listening... Speak now';
            return;
          }

          if (sc.inputTranscription && sc.inputTranscription.text) {
            aitGeminiUserTranscript += sc.inputTranscription.text;
            if (captionEl) captionEl.textContent = 'You: "' + aitGeminiUserTranscript.trim() + '"';
          }

          if (sc.outputTranscription && sc.outputTranscription.text) {
            aitGeminiAiTranscript += sc.outputTranscription.text;
            if (captionEl) captionEl.textContent = 'Jessica: ' + aitGeminiAiTranscript.trim();
          }

          if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
            if (aitGeminiUserTranscript.trim()) {
              initAiTalkPageGreeting();
              appendAiTalkPageMessage('user', aitGeminiUserTranscript.trim());
              aitGeminiUserTranscript = '';
            }
            for (var p = 0; p < sc.modelTurn.parts.length; p++) {
              var part = sc.modelTurn.parts[p];
              if (part && part.inlineData && part.inlineData.data) {
                scheduleGeminiPcm24kAudio(part.inlineData.data);
              }
            }
          }

          if (sc.turnComplete && aitGeminiAiTranscript.trim()) {
            initAiTalkPageGreeting();
            appendAiTalkPageMessage('assistant', aitGeminiAiTranscript.trim());
            aitGeminiAiTranscript = '';
          }
        } catch (err) {}
      };

      ws.onerror = function () {
        if (aitGeminiActive) {
          stopGeminiLiveSession();
          if (aitLiveActive) startAiTalkLiveListen();
        }
      };

      ws.onclose = function () {
        var wasActive = aitGeminiActive;
        stopGeminiLiveSession();
        if (wasActive && aitLiveActive) {
          if (statusEl) statusEl.textContent = 'Tap orb to reconnect';
        }
      };

      return true;
    } catch (e) {
      stopGeminiLiveSession();
      return false;
    }
  }

  function stopAiTalkLiveCall() {
    aitLiveActive = false;
    stopGeminiLiveSession();
    if (aitSilenceTimer) {
      clearTimeout(aitSilenceTimer);
      aitSilenceTimer = null;
    }
    var orbEl = document.getElementById('aitLiveOrb');
    var statusEl = document.getElementById('aitLiveStatus');
    var callBtn = document.getElementById('aitLiveCallBtn');
    var callLabel = document.getElementById('aitLiveCallLabel');
    if (orbEl) orbEl.classList.remove('is-listening', 'is-thinking', 'is-speaking');
    if (statusEl) statusEl.textContent = 'Tap the orb to start Live Voice';
    if (callBtn) callBtn.classList.remove('active');
    if (callLabel) callLabel.textContent = 'Start Live Talk';
    if (aitPageRec) {
      try {
        aitPageRec.onresult = null;
        aitPageRec.onerror = null;
        aitPageRec.onend = null;
        aitPageRec.abort();
      } catch (e) {}
      aitPageRec = null;
    }
    stopAllAiSpeech();
  }

  function toggleAiTalkLiveCall() {
    unlockMobileAudio();
    var orbEl = document.getElementById('aitLiveOrb');
    // Barge-in: if Gemini Live is speaking, stop playback immediately and keep mic streaming
    if (aitLiveActive && aitGeminiActive && orbEl && orbEl.classList.contains('is-speaking')) {
      stopGeminiLivePlayback();
      orbEl.classList.remove('is-speaking');
      orbEl.classList.add('is-listening');
      return;
    }
    // Barge-in: if fallback TTS is speaking, interrupt and immediately listen again
    if (aitLiveActive && orbEl && orbEl.classList.contains('is-speaking')) {
      stopAllAiSpeech();
      orbEl.classList.remove('is-speaking');
      startAiTalkLiveListen();
      return;
    }
    // If call is active but paused ("Tap orb to speak"), resume listening instead of ending
    if (aitLiveActive && !aitGeminiActive && orbEl && !orbEl.classList.contains('is-listening') && !orbEl.classList.contains('is-thinking')) {
      startAiTalkLiveListen();
      return;
    }
    if (aitLiveActive) {
      stopAiTalkLiveCall();
      return;
    }
    aitLiveActive = true;
    var callBtn = document.getElementById('aitLiveCallBtn');
    var callLabel = document.getElementById('aitLiveCallLabel');
    if (callBtn) callBtn.classList.add('active');
    if (callLabel) callLabel.textContent = 'End Live Talk';
    startGeminiLiveSession().then(function (connected) {
      if (!connected && aitLiveActive) {
        startAiTalkLiveListen();
      }
    });
  }
  window.toggleAiTalkLiveCall = toggleAiTalkLiveCall;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAiTalkPageGreeting);
  } else {
    initAiTalkPageGreeting();
  }

  // =========================================================================
  // 2. SANDFLIX AI TALK PLATFORM (Chat & Voice)
  // =========================================================================
  function openSandflixAiTalkModal() {
    var modal = document.getElementById('sandflixAiTalkModal');
    if (!modal) return;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    var list = document.getElementById('aiTalkMessages');
    if (list && list.children.length === 0) {
      appendAiMessage(
        'Hi! Main **Sandflix AI** hoon. Aap mujhse Movies, Shows & Series, Episodes, ya Sandify Tracks (Music, Audiobooks, Podcasts) ke baare me pooch sakte hain — type karein ya **Mic** dabakar voice me baat karein!',
        [
          { label: 'Browse Shows', action: "closeSandflixAiTalkModal(); switchPage('shows');" },
          { label: 'Browse Movies', action: "closeSandflixAiTalkModal(); switchPage('movies');" }
        ]
      );
    }

    var input = document.getElementById('aiTalkInput');
    if (input && window.innerWidth > 768) {
      setTimeout(function () { input.focus(); }, 100);
    }
  }
  window.openSandflixAiTalkModal = openSandflixAiTalkModal;

  function closeSandflixAiTalkModal() {
    var modal = document.getElementById('sandflixAiTalkModal');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
    stopAiTalkMic();
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    document.body.style.overflow = '';
  }
  window.closeSandflixAiTalkModal = closeSandflixAiTalkModal;

  function resetSandflixAiChat() {
    var list = document.getElementById('aiTalkMessages');
    if (list) list.innerHTML = '';
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    appendAiMessage(
      'Naya chat shuru ho gaya hai! Boliye, aaj aapko kya dekhna ya sunna hai?',
      []
    );
  }
  window.resetSandflixAiChat = resetSandflixAiChat;

  function toggleAiTalkAutoSpeak() {
    isAutoSpeakEnabled = !isAutoSpeakEnabled;
    var btn = document.getElementById('aiTalkVoiceToggle');
    var label = document.getElementById('aiTalkVoiceToggleLabel');
    if (btn) btn.classList.toggle('active', isAutoSpeakEnabled);
    if (label) label.textContent = isAutoSpeakEnabled ? 'Voice On' : 'Voice Off';
    if (!isAutoSpeakEnabled && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }
  window.toggleAiTalkAutoSpeak = toggleAiTalkAutoSpeak;

  function speakAiText(text) {
    if (!isAutoSpeakEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var clean = String(text).replace(/\*\*/g, '').replace(/\n/g, ' ');
      var utter = new SpeechSynthesisUtterance(clean);
      utter.rate = 1.02;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatAiText(text) {
    return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }

  function appendUserMessage(text) {
    var list = document.getElementById('aiTalkMessages');
    if (!list) return;
    var row = document.createElement('div');
    row.className = 'ai-msg-row user';
    row.innerHTML = '<div class="ai-msg-bubble user">' + escapeHtml(text) + '</div>';
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
  }

  function appendAiMessage(text, actions) {
    var list = document.getElementById('aiTalkMessages');
    if (!list) return;
    var row = document.createElement('div');
    row.className = 'ai-msg-row assistant';
    var actionsHtml = '';
    if (actions && actions.length) {
      actionsHtml = '<div class="ai-msg-actions">' + actions.map(function (a) {
        return '<button type="button" class="ai-action-chip" onclick="' + a.action + '">' + escapeHtml(a.label) + '</button>';
      }).join('') + '</div>';
    }
    row.innerHTML =
      '<div class="ai-msg-avatar">AI</div>' +
      '<div class="ai-msg-bubble assistant">' +
        '<div>' + formatAiText(text) + '</div>' +
        actionsHtml +
      '</div>';
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
  }

  function generateSandflixAiReply(rawQuery) {
    var q = rawQuery.toLowerCase().trim();
    var showsDb = window.SANDFLIX_SHOWS_DB || {};
    var showKeys = Object.keys(showsDb);

    // 1. Direct match against any Show / Series in SANDFLIX_SHOWS_DB
    for (var i = 0; i < showKeys.length; i++) {
      var s = showsDb[showKeys[i]];
      var nameLower = (s.shortTitle || s.title).toLowerCase();
      if (q.indexOf(nameLower) !== -1 || (nameLower === 'from' && /\bfrom\b/.test(q)) || (q.indexOf('kapil') !== -1 && nameLower.indexOf('kapil') !== -1) || (q.indexOf('survivor') !== -1 && nameLower.indexOf('survivor') !== -1) || (q.indexOf('roadies') !== -1 && nameLower.indexOf('roadies') !== -1)) {
        return {
          text: '**' + s.title + '** (' + s.seasonLabel + ' • ' + s.episodeCountLabel + ')\n' + s.desc,
          actions: [
            { label: 'View Episodes & Play', action: "closeSandflixAiTalkModal(); switchPage('shows'); openShowDetailsModal('" + s.key + "');" },
            { label: 'Open Shows Page', action: "closeSandflixAiTalkModal(); switchPage('shows');" }
          ]
        };
      }
    }

    // 2. Thriller / Horror / Mystery
    if (/thriller|horror|mystery|scary|suspense|sci-fi/.test(q)) {
      return {
        text: 'Thriller & Mystery ke liye Sandflix Shows par ye top picks available hain:\n• **FROM** (Season 4 • 10 Episodes)\n• **Akka** (Season 1 • 5 Episodes)\n• **The Body** (Season 1 • 8 Episodes)\n• **The Blue Road** (Season 1 • 8 Episodes)',
        actions: [
          { label: 'Play FROM S4', action: "closeSandflixAiTalkModal(); switchPage('shows'); openShowDetailsModal('from_s4');" },
          { label: 'Open Shows Page', action: "closeSandflixAiTalkModal(); switchPage('shows');" }
        ]
      };
    }

    // 3. Comedy / Kapil / Dhindora
    if (/comedy|funny|laugh|hasna|standup/.test(q)) {
      return {
        text: 'Comedy ke liye aap **The Great Indian Kapil Show** (Season 5 • 10/13 Episodes) aur **Dhindora** (Season 2 • 8 Episodes) dekh sakte hain!',
        actions: [
          { label: 'Kapil Show S5', action: "closeSandflixAiTalkModal(); switchPage('shows'); openShowDetailsModal('kapil_show_s5');" },
          { label: 'Dhindora S2', action: "closeSandflixAiTalkModal(); switchPage('shows'); openShowDetailsModal('dhindora_s2');" }
        ]
      };
    }

    // 4. Ramayana / Movies
    if (/ramayana|movie|film|cinema|418|pushpa|drishyam/.test(q)) {
      return {
        text: 'Movies section me **Ramayana: Part One**, **418**, **Drishyam: The Conclusion**, **Pushpa 2**, **Alpha** aur bahut saari 4K/HD films available hain. Aap abhi stream shuru kar sakte hain!',
        actions: [
          { label: 'Watch Ramayana', action: "closeSandflixAiTalkModal(); openNetflixBlackPlayer('part1');" },
          { label: 'Open Movies Page', action: "closeSandflixAiTalkModal(); switchPage('movies');" }
        ]
      };
    }

    // 5. Music / Podcasts / Audiobooks / Sandify
    if (/music|song|gaana|audio|podcast|audiobook|sandify|arijit|sidhu|nusrat/.test(q)) {
      return {
        text: '**Sandify Tracks** me aap Arijit Singh, Sidhu Moose Wala, Nusrat Fateh Ali Khan ke tracks, **Audiobooks**, aur **Podcasts** ek hi jagah sun sakte hain.',
        actions: [
          { label: 'Open Sandify Tracks', action: "closeSandflixAiTalkModal(); switchPage('gallery');" }
        ]
      };
    }

    // 6. Shows / Series list
    if (/show|series|episode|wwe|manglik|akka/.test(q)) {
      return {
        text: 'Shows page par **FROM**, **The Great Indian Kapil Show**, **Dhindora**, **Akka**, **WWE Survivor Series: WarGames**, **MTV Roadies – Rebirth**, **The Body**, **The Blue Road**, aur **Manglik** episode-wise playback ke saath available hain.',
        actions: [
          { label: 'Open Shows Page', action: "closeSandflixAiTalkModal(); switchPage('shows');" }
        ]
      };
    }

    // 7. Greeting / General conversation
    if (/^(hi|hello|hey|namaste|hlo|kaise|kya haal)/.test(q)) {
      return {
        text: 'Namaste! Main bilkul badhiya hoon. Bataiye aaj aap kaunsi **Movie**, **Show/Series**, ya **Music/Podcast** explore karna chahenge?',
        actions: [
          { label: 'Movies', action: "closeSandflixAiTalkModal(); switchPage('movies');" },
          { label: 'Shows', action: "closeSandflixAiTalkModal(); switchPage('shows');" },
          { label: 'Sandify Tracks', action: "closeSandflixAiTalkModal(); switchPage('gallery');" }
        ]
      };
    }

    var catalogHit = findCatalogMatch(rawQuery);
    if (catalogHit) {
      return {
        text: '**' + catalogHit.title + '** (' + catalogHit.kind.toUpperCase() + ' • ' + catalogHit.meta + ') Sandflix streaming par available hai.',
        actions: [
          { label: 'Play on Sandflix', action: "sendAiTalkPagePrompt('play " + catalogHit.title.replace(/'/g, "\\'") + "')" }
        ]
      };
    }

    // Default helpful response (direct, never echoing what user said)
    return {
      text: 'Sandflix पर आप Movies, Shows & Series, Music, Podcasts और Audiobooks देख और सुन सकते हैं। किसी भी title का नाम बोलें या नीचे से section चुनें!',
      actions: [
        { label: 'Explore Movies', action: "switchPage('movies');" },
        { label: 'Explore Shows', action: "switchPage('shows');" },
        { label: 'Sandify Tracks', action: "switchPage('gallery');" }
      ]
    };
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && aitLiveActive) {
      stopAiTalkLiveCall();
    }
  });

  function sendAiTalkPrompt(text) {
    var clean = String(text || '').trim();
    if (!clean) return;
    appendUserMessage(clean);
    var statusEl = document.getElementById('aiTalkStatusText');
    var orb = document.getElementById('aiTalkOrb');
    if (statusEl) statusEl.textContent = 'Thinking...';
    if (orb) orb.classList.add('is-thinking');

    setTimeout(function () {
      var reply = generateSandflixAiReply(clean);
      appendAiMessage(reply.text, reply.actions);
      if (statusEl) statusEl.textContent = 'Chat & Voice Assistant';
      if (orb) orb.classList.remove('is-thinking');
      speakAiText(reply.text);
    }, 280);
  }
  window.sendAiTalkPrompt = sendAiTalkPrompt;

  function handleAiTalkSubmit(event) {
    if (event) event.preventDefault();
    var input = document.getElementById('aiTalkInput');
    if (!input) return;
    var val = input.value.trim();
    if (!val) return;
    input.value = '';
    sendAiTalkPrompt(val);
  }
  window.handleAiTalkSubmit = handleAiTalkSubmit;

  function stopAiTalkMic() {
    isListening = false;
    var micBtn = document.getElementById('aiTalkMicBtn');
    var statusEl = document.getElementById('aiTalkStatusText');
    var orb = document.getElementById('aiTalkOrb');
    if (micBtn) micBtn.classList.remove('listening');
    if (orb) orb.classList.remove('is-listening');
    if (statusEl) statusEl.textContent = 'Chat & Voice Assistant';
    if (recognition) {
      try { recognition.stop(); } catch (e) {}
    }
  }

  function toggleAiTalkMic() {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      appendAiMessage('Is browser me Voice Mic supported nahi hai. Aap neeche text box me type karke Sandflix AI se baat kar sakte hain!', []);
      return;
    }

    if (isListening) {
      stopAiTalkMic();
      return;
    }

    try {
      recognition = new SpeechRec();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      isListening = true;
      var micBtn = document.getElementById('aiTalkMicBtn');
      var statusEl = document.getElementById('aiTalkStatusText');
      var orb = document.getElementById('aiTalkOrb');
      if (micBtn) micBtn.classList.add('listening');
      if (orb) orb.classList.add('is-listening');
      if (statusEl) statusEl.textContent = 'Listening... Speak now';

      recognition.onresult = function (e) {
        var transcript = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
        stopAiTalkMic();
        if (transcript) sendAiTalkPrompt(transcript);
      };

      recognition.onerror = function () {
        stopAiTalkMic();
      };

      recognition.onend = function () {
        if (isListening) stopAiTalkMic();
      };

      recognition.start();
    } catch (e) {
      stopAiTalkMic();
    }
  }
  window.toggleAiTalkMic = toggleAiTalkMic;
})();
