// Sandflix Header Tools: QR Scanner Modal & ChatGPT/Gemini-Style AI Talk Platform
(function () {
  var isAutoSpeakEnabled = false;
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

  function shareSandflixSite(ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var shareUrl = window.location.origin + window.location.pathname;
    if (window.location.hostname === 'sandflix.github.io') {
      shareUrl = 'https://sandflix.github.io/sandflix/';
    }
    var shareData = {
      title: 'SANDFLIX — Movies, Shows, Music, Podcasts & Audiobooks',
      text: 'Watch Movies, Shows & Series, Music, Podcasts & Audiobooks on SANDFLIX!',
      url: shareUrl
    };
    if (navigator.share) {
      navigator.share(shareData).catch(function () { });
      return;
    }
    var pop = document.getElementById('scannerSharePopover');
    if (pop) {
      var isOpen = pop.classList.toggle('active');
      pop.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }
  }
  window.shareSandflixSite = shareSandflixSite;

  function shareToSocial(platform) {
    var shareUrl = window.location.hostname === 'sandflix.github.io'
      ? 'https://sandflix.github.io/sandflix/'
      : (window.location.origin + window.location.pathname);
    var text = 'Watch Movies, Shows & Series, Music, Podcasts & Audiobooks on SANDFLIX!';
    var encUrl = encodeURIComponent(shareUrl);
    var encText = encodeURIComponent(text + ' ' + shareUrl);
    if (platform === 'whatsapp') {
      window.open('https://wa.me/?text=' + encText, '_blank', 'noopener');
    } else if (platform === 'linkedin') {
      window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encUrl, '_blank', 'noopener');
    } else if (platform === 'facebook') {
      window.open('https://www.facebook.com/sharer/sharer.php?u=' + encUrl, '_blank', 'noopener');
    } else if (platform === 'instagram') {
      copySandflixSiteLink();
      window.open('https://www.instagram.com/', '_blank', 'noopener');
    } else {
      copySandflixSiteLink();
    }
    var pop = document.getElementById('scannerSharePopover');
    if (pop) {
      pop.classList.remove('active');
      pop.setAttribute('aria-hidden', 'true');
    }
  }
  window.shareToSocial = shareToSocial;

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
    } catch (e) { }
  }

  var sunnyMascotControllerInit = false;
  var sunnyBlinkTimer = null;
  var sunnyIdleTimer = null;
  var sunnyRafId = null;
  var sunnyTargetX = 0;
  var sunnyTargetY = 0;
  var sunnyCurX = 0;
  var sunnyCurY = 0;
  var sunnyLastPointerAt = 0;
  var sunnyActivityIdx = 0;
  var sunnyActivityLock = false;
  var sunnyAudioCtx = null;

  function getSunnyAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sunnyAudioCtx) {
      sunnyAudioCtx = new AC();
    }
    if (sunnyAudioCtx.state === 'suspended') {
      try { sunnyAudioCtx.resume(); } catch (e) {}
    }
    return sunnyAudioCtx;
  }

  function playSunnyTone(ctx, freq, startOffset, duration, type, gainPeak, endFreq) {
    try {
      var now = ctx.currentTime + startOffset;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak || 0.14, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function playSunnyActivitySfx(idx) {
    var ctx = getSunnyAudioCtx();
    if (!ctx) return;
    if (idx === 0) {
      // Happy Jump: cheerful ascending chime
      playSunnyTone(ctx, 523.25, 0.00, 0.16, 'triangle', 0.15);
      playSunnyTone(ctx, 659.25, 0.08, 0.18, 'triangle', 0.15);
      playSunnyTone(ctx, 783.99, 0.16, 0.28, 'sine', 0.16, 880);
    } else if (idx === 1) {
      // Playful Wink: bright sparkle bell
      playSunnyTone(ctx, 880.00, 0.00, 0.15, 'sine', 0.13);
      playSunnyTone(ctx, 1318.51, 0.07, 0.30, 'sine', 0.15);
    } else if (idx === 2) {
      // 360 Twirl: whoosh + pop
      playSunnyTone(ctx, 330.00, 0.00, 0.32, 'sine', 0.12, 990);
      playSunnyTone(ctx, 1046.50, 0.28, 0.22, 'triangle', 0.14);
    } else if (idx === 3) {
      // Cute Groove: bouncy 4-note riff
      playSunnyTone(ctx, 392.00, 0.00, 0.13, 'triangle', 0.14);
      playSunnyTone(ctx, 493.88, 0.11, 0.13, 'triangle', 0.14);
      playSunnyTone(ctx, 587.33, 0.22, 0.13, 'triangle', 0.14);
      playSunnyTone(ctx, 783.99, 0.33, 0.26, 'sine', 0.15);
    } else {
      // Peekaboo Pop: dip into fanfare chord
      playSunnyTone(ctx, 440.00, 0.00, 0.14, 'sine', 0.11, 310);
      playSunnyTone(ctx, 523.25, 0.22, 0.32, 'triangle', 0.13);
      playSunnyTone(ctx, 659.25, 0.24, 0.32, 'sine', 0.12);
      playSunnyTone(ctx, 1046.50, 0.26, 0.34, 'sine', 0.12);
    }
  }

  var SUNNY_ACTIVITIES = [
    { cls: 'sunny-act-jump', badge: 'Yay! \u2728', duration: 850 },
    { cls: 'sunny-act-wink', badge: 'Hehe~ \uD83D\uDE09', duration: 900 },
    { cls: 'sunny-act-spin', badge: 'Wheee! \uD83D\uDCAB', duration: 920 },
    { cls: 'sunny-act-dance', badge: 'Groove~ \uD83C\uDFB5', duration: 980 },
    { cls: 'sunny-act-peekaboo', badge: 'Ta-da! \uD83C\uDF89', duration: 950 }
  ];

  function triggerSunnyActivity() {
    var stage = document.getElementById('sunnyMascotStage');
    if (!stage || sunnyActivityLock) return;
    sunnyActivityLock = true;

    var act = SUNNY_ACTIVITIES[sunnyActivityIdx % SUNNY_ACTIVITIES.length];
    var usedIdx = sunnyActivityIdx % SUNNY_ACTIVITIES.length;
    sunnyActivityIdx = (sunnyActivityIdx + 1) % SUNNY_ACTIVITIES.length;

    SUNNY_ACTIVITIES.forEach(function (a) { stage.classList.remove(a.cls); });
    void stage.offsetWidth;
    stage.classList.add(act.cls);

    var badgeEl = document.getElementById('sunnyActivityBadge');
    if (badgeEl) {
      badgeEl.textContent = act.badge;
      badgeEl.classList.remove('is-visible');
      void badgeEl.offsetWidth;
      badgeEl.classList.add('is-visible');
    }

    playSunnyActivitySfx(usedIdx);

    setTimeout(function () {
      var st = document.getElementById('sunnyMascotStage');
      if (st) st.classList.remove(act.cls);
      if (badgeEl) badgeEl.classList.remove('is-visible');
      sunnyActivityLock = false;
    }, act.duration);
  }

  function triggerSunnyBlink(doubleChance) {
    var stages = document.querySelectorAll('.sunny-mascot-stage');
    if (!stages.length) return;
    stages.forEach(function (st) { st.classList.add('is-blinking'); });
    setTimeout(function () {
      document.querySelectorAll('.sunny-mascot-stage').forEach(function (st) {
        st.classList.remove('is-blinking');
      });
      if (doubleChance && Math.random() < 0.24) {
        setTimeout(function () {
          document.querySelectorAll('.sunny-mascot-stage').forEach(function (st) {
            st.classList.add('is-blinking');
          });
          setTimeout(function () {
            document.querySelectorAll('.sunny-mascot-stage').forEach(function (st) {
              st.classList.remove('is-blinking');
            });
          }, 115);
        }, 145);
      }
    }, 125);
  }

  function scheduleNextSunnyBlink() {
    if (sunnyBlinkTimer) clearTimeout(sunnyBlinkTimer);
    var delay = 2200 + Math.random() * 3200;
    sunnyBlinkTimer = setTimeout(function () {
      if (document.querySelector('.sunny-mascot-stage')) {
        triggerSunnyBlink(true);
      }
      scheduleNextSunnyBlink();
    }, delay);
  }

  function scheduleSunnyIdleLook() {
    if (sunnyIdleTimer) clearTimeout(sunnyIdleTimer);
    sunnyIdleTimer = setTimeout(function () {
      var now = Date.now();
      if (now - sunnyLastPointerAt >= 2600 && document.querySelector('.sunny-mascot-stage')) {
        var angle = Math.random() * Math.PI * 2;
        var mag = Math.random() < 0.25 ? 0 : (0.35 + Math.random() * 0.45);
        sunnyTargetX = Math.cos(angle) * mag;
        sunnyTargetY = Math.sin(angle) * mag * 0.75;
      }
      scheduleSunnyIdleLook();
    }, 2400 + Math.random() * 1800);
  }

  function updateSunnyTargetFromPointer(clientX, clientY) {
    var stage = document.getElementById('sunnyMascotStage');
    if (!stage || !stage.offsetParent) {
      stage = document.querySelector('.sunny-orb-stage');
    }
    if (!stage) return;
    var rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var cx = rect.left + rect.width * 0.5;
    var cy = rect.top + rect.height * 0.46;
    var dx = clientX - cx;
    var dy = clientY - cy;
    var dist = Math.hypot(dx, dy);
    if (dist < 1) {
      sunnyTargetX = 0;
      sunnyTargetY = 0;
      return;
    }
    var norm = Math.min(1, dist / 200);
    sunnyTargetX = (dx / dist) * norm;
    sunnyTargetY = (dy / dist) * norm;
    sunnyLastPointerAt = Date.now();
  }

  function runSunnyEyeLoop() {
    var stages = document.querySelectorAll('.sunny-mascot-stage');
    if (stages.length) {
      sunnyCurX += (sunnyTargetX - sunnyCurX) * 0.14;
      sunnyCurY += (sunnyTargetY - sunnyCurY) * 0.14;

      var eyePxX = (sunnyCurX * 1.65).toFixed(2);
      var eyePxY = (sunnyCurY * 1.35).toFixed(2);
      var eyeTf = 'translate3d(' + eyePxX + 'px,' + eyePxY + 'px,0)';

      var rotY = (sunnyCurX * 11.5).toFixed(2);
      var rotX = (-sunnyCurY * 9.0).toFixed(2);
      var shiftX = (sunnyCurX * 3.8).toFixed(2);
      var shiftY = (sunnyCurY * 2.8).toFixed(2);
      var headTf = 'perspective(360px) translate3d(' + shiftX + 'px,' + shiftY + 'px,0) rotateY(' + rotY + 'deg) rotateX(' + rotX + 'deg)';

      stages.forEach(function (st) {
        var head = st.querySelector('.sunny-mascot-head-tilt');
        if (head) head.style.transform = headTf;
        var pupils = st.querySelectorAll('.sunny-pupil');
        for (var i = 0; i < pupils.length; i++) {
          pupils[i].style.transform = eyeTf;
        }
      });
    }
    sunnyRafId = requestAnimationFrame(runSunnyEyeLoop);
  }

  function buildSunnyMascotInnerHTML() {
    return (
      '<div class="sunny-mascot-head-tilt">' +
        '<img src="assets/images/sandflix_ai_buddy_base.png?v=1" alt="Sunny AI" class="sunny-welcome-logo">' +
        '<img src="assets/images/sandflix_ai_ribbon.png?v=1" alt="" class="sunny-mascot-ribbon" aria-hidden="true">' +
        '<div class="sunny-eye sunny-eye-left" aria-hidden="true">' +
          '<div class="sunny-eye-socket">' +
            '<div class="sunny-pupil">' +
              '<span class="sunny-catchlight sunny-catchlight-lg"></span>' +
              '<span class="sunny-catchlight sunny-catchlight-sm"></span>' +
            '</div>' +
            '<div class="sunny-eyelid sunny-eyelid-top"></div>' +
            '<div class="sunny-eyelid sunny-eyelid-bottom"></div>' +
          '</div>' +
        '</div>' +
        '<div class="sunny-eye sunny-eye-right" aria-hidden="true">' +
          '<div class="sunny-eye-socket">' +
            '<div class="sunny-pupil">' +
              '<span class="sunny-catchlight sunny-catchlight-lg"></span>' +
              '<span class="sunny-catchlight sunny-catchlight-sm"></span>' +
            '</div>' +
            '<div class="sunny-eyelid sunny-eyelid-top"></div>' +
            '<div class="sunny-eyelid sunny-eyelid-bottom"></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function initSunnyMascotLife() {
    var stage = document.getElementById('sunnyMascotStage');
    if (stage && !stage.dataset.activityBound) {
      stage.dataset.activityBound = '1';
      stage.addEventListener('click', function () { triggerSunnyActivity(); });
    }
    var orbStage = document.getElementById('sunnyOrbMascotStage');
    if (orbStage && !orbStage.dataset.hydrated) {
      orbStage.dataset.hydrated = '1';
      orbStage.innerHTML = buildSunnyMascotInnerHTML();
    }
    if (sunnyMascotControllerInit) return;
    sunnyMascotControllerInit = true;

    window.addEventListener('mousemove', function (e) {
      updateSunnyTargetFromPointer(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) {
        updateSunnyTargetFromPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      sunnyTargetX = 0;
      sunnyTargetY = 0;
    });

    scheduleNextSunnyBlink();
    scheduleSunnyIdleLook();
    if (!sunnyRafId) {
      sunnyRafId = requestAnimationFrame(runSunnyEyeLoop);
    }
  }

  function renderSunnyWelcomeScreen(list) {
    if (!list) return;
    list.innerHTML =
      '<div class="sunny-welcome-wrap" id="aitWelcomeScreen">' +
        '<div class="sunny-welcome-logo-ring">' +
          '<div class="sunny-mascot-stage" id="sunnyMascotStage" title="Click Sunny for a fun surprise!">' +
            buildSunnyMascotInnerHTML() +
          '</div>' +
          '<span class="sunny-activity-badge" id="sunnyActivityBadge" aria-live="polite"></span>' +
        '</div>' +
        '<h2 class="sunny-welcome-title">Hey, I\'m Sunny</h2>' +
        '<p class="sunny-welcome-sub">Your Sandflix AI Assistant &bull; Ask anything or tap a prompt to start</p>' +
        '<div class="sunny-starter-grid">' +
          '<button type="button" class="sunny-starter-btn" onclick="sendAiTalkPagePrompt(\'Play Ramayana: The Divine Symphony\')">' +
            '<span class="sunny-st-title">Play Ramayana Music</span>' +
            '<span class="sunny-st-desc">Stream divine soundtracks &amp; bhajans</span>' +
          '</button>' +
          '<button type="button" class="sunny-starter-btn" onclick="sendAiTalkPagePrompt(\'Recommend a top thriller movie or show on Sandflix\')">' +
            '<span class="sunny-st-title">Top Thriller Movies &amp; Shows</span>' +
            '<span class="sunny-st-desc">Discover trending 4K titles</span>' +
          '</button>' +
          '<button type="button" class="sunny-starter-btn" onclick="sendAiTalkPagePrompt(\'Play Arijit Singh or Punjabi hits\')">' +
            '<span class="sunny-st-title">Play Trending Songs</span>' +
            '<span class="sunny-st-desc">Hindi, Punjabi &amp; Global hits</span>' +
          '</button>' +
          '<button type="button" class="sunny-starter-btn" onclick="sendAiTalkPagePrompt(\'Sandflix par kaunse podcasts aur audiobooks available hain?\')">' +
            '<span class="sunny-st-title">Explore Podcasts &amp; Audiobooks</span>' +
            '<span class="sunny-st-desc">Browse curated audio series</span>' +
          '</button>' +
        '</div>' +
      '</div>';
    initSunnyMascotLife();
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
    } catch (e) { }
    renderSunnyWelcomeScreen(list);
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
    var welcomeEl = document.getElementById('aitWelcomeScreen');
    if (welcomeEl && welcomeEl.parentNode) welcomeEl.parentNode.removeChild(welcomeEl);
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
      initSunnyMascotLife();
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
    try { localStorage.removeItem(AIT_STORAGE_KEY); } catch (e) { }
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
  window.invalidateSandflixAiCatalogCache = function () {
    aitCatalogCache = null;
  };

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
        audio: s.audio || '',
        year: s.year || '',
        desc: s.desc || '',
        playFn: function () {
          if (s.embedType === 'movie') {
            if (typeof window.openEmbedPlayer === 'function') window.openEmbedPlayer(s.tmdb, s.title, 1, s.key);
          } else if (typeof window.openShowEpisodePlayer === 'function') {
            var firstEp = (s.episodes && s.episodes.length) ? s.episodes[0].number : 1;
            window.openShowEpisodePlayer(s.tmdb, s.season, firstEp, (s.shortTitle || s.title) + ' — S' + s.season + ' E' + firstEp);
          }
        },
        openFn: function () {
          if (typeof window.switchPage === 'function') window.switchPage('shows');
          if (typeof window.openShowDetailsModal === 'function') window.openShowDetailsModal(s.key);
        }
      });
    });

    // 2. Movies (from window.sandflixCatalog + #home-view/#movies-view DOM cards)
    var seenMovies = {};
    var fullCatalog = Array.isArray(window.sandflixCatalog) ? window.sandflixCatalog : [];
    fullCatalog.forEach(function (c) {
      if (!c || !c.title) return;
      var norm = c.title.toLowerCase().trim();
      if (seenMovies[norm]) return;
      seenMovies[norm] = true;
      var genresText = Array.isArray(c.genres) ? c.genres.join(' • ') : (c.genres || 'Movie');
      items.push({
        kind: 'movie',
        key: c.key,
        title: c.title,
        fullTitle: c.title + (c.year ? ' (' + c.year + ')' : ''),
        year: c.year || '',
        meta: genresText + (c.year ? ' • ' + c.year : '') + (c.industry ? ' • ' + c.industry : ''),
        desc: c.desc || 'Available to stream in HD / 4K UHD on Sandflix.',
        playFn: function () {
          if (c.key === 'part1') {
            if (typeof window.openNetflixBlackPlayer === 'function') window.openNetflixBlackPlayer('part1');
          } else if (c.tmdbId && typeof window.openEmbedPlayer === 'function') {
            window.openEmbedPlayer(c.tmdbId, c.title + (c.year ? ' (' + c.year + ')' : ''), 1, c.key);
          } else if (typeof window.openNetflixBlackPlayer === 'function') {
            window.openNetflixBlackPlayer(c.key);
          }
        },
        openFn: function () {
          if (typeof window.openMovieDetailsModal === 'function') window.openMovieDetailsModal(c.key);
          else if (typeof window.switchPage === 'function') window.switchPage('movies');
        }
      });
    });

    var movieCards = document.querySelectorAll('#home-view .n-card, #movies-view .n-card');
    movieCards.forEach(function (card) {
      var nameEl = card.querySelector('.n-movie-name');
      var title = nameEl ? nameEl.textContent.trim() : '';
      if (!title || seenMovies[title.toLowerCase()]) return;
      seenMovies[title.toLowerCase()] = true;
      var genreEl = card.querySelector('.n-card-genres');
      var topTagEl = card.querySelector('.n-card-top-tag');
      items.push({
        kind: 'movie',
        title: title,
        fullTitle: title,
        meta: (genreEl ? genreEl.textContent.trim() : 'Movie') + (topTagEl ? ' • ' + topTagEl.textContent.trim() : ''),
        desc: 'Available to stream in HD / 4K UHD on Sandflix.',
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

    // 3. Songs, Audiobooks & Audio Podcasts (from .spotify-row[data-track-id])
    var seenTracks = {};
    var trackRows = document.querySelectorAll('.spotify-row[data-track-id]');
    trackRows.forEach(function (row) {
      var tid = parseInt(row.getAttribute('data-track-id'), 10);
      var nameEl = row.querySelector('.s-track-name');
      var artistEl = row.querySelector('.s-track-artist');
      var album = row.getAttribute('data-album') || '';
      var title = nameEl ? nameEl.textContent.trim() : '';
      if (!tid || !title || seenTracks[tid]) return;
      seenTracks[tid] = true;
      var kind = (album === 'poadcasts' || tid >= 322) ? 'podcast' : ((album === 'audiobookss' || tid >= 306) ? 'audiobook' : 'song');
      items.push({
        kind: kind,
        title: title,
        fullTitle: title,
        meta: artistEl ? artistEl.textContent.trim() : 'Sandify Track',
        desc: kind === 'audiobook' ? 'Hindi/English narrated audiobook on Sandify.' : (kind === 'podcast' ? 'Full audio podcast episode on Sandify.' : 'Lossless music track on Sandify.'),
        playFn: function () {
          if (typeof window.playOSTTrack === 'function') window.playOSTTrack(tid);
        },
        openFn: function () {
          if (typeof window.switchPage === 'function') window.switchPage('gallery');
          if (typeof window.switchSandifyTab === 'function') window.switchSandifyTab(kind === 'podcast' ? 'podcasts' : (kind === 'audiobook' ? 'audiobooks' : 'music'));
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

    for (var idx = 0; idx < items.length; idx++) {
      items[idx].idx = idx;
    }
    if (fullCatalog.length > 0) {
      aitCatalogCache = items;
    }
    return items;
  }

  var aitPendingPlayItem = null;

  function playSandflixCatalogIndex(idx) {
    var items = buildSandflixCatalogIndex();
    var item = items[idx];
    if (item && typeof item.playFn === 'function') {
      try { item.playFn(); } catch (e) { }
    }
  }
  window.playSandflixCatalogIndex = playSandflixCatalogIndex;

  function openSandflixCatalogIndex(idx) {
    var items = buildSandflixCatalogIndex();
    var item = items[idx];
    if (item && typeof item.openFn === 'function') {
      try { item.openFn(); } catch (e) { }
    }
  }
  window.openSandflixCatalogIndex = openSandflixCatalogIndex;

  function logSandflixDemand(queryText, category) {
    var cleanQ = String(queryText || '').trim().slice(0, 180);
    if (!cleanQ) return;
    try {
      var list = JSON.parse(localStorage.getItem('sandflix_demand_log_v1') || '[]');
      if (!Array.isArray(list)) list = [];
      list.push({ timestamp: new Date().toISOString(), query: cleanQ, category: category || 'General' });
      localStorage.setItem('sandflix_demand_log_v1', JSON.stringify(list.slice(-100)));
    } catch (e) { }
    if (location.protocol.indexOf('http') === 0) {
      fetch(getSandflixApiBase() + '/api/demand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleanQ, category: category || 'General', source: 'AI Talk' })
      }).catch(function () { });
    }
  }

  function pickClosestSandflixItem(category) {
    var items = buildSandflixCatalogIndex();
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === category) return items[i];
    }
    return items[0] || null;
  }

  function findCatalogMatchInReply(replyText) {
    var raw = String(replyText || '');
    var r = raw.toLowerCase();
    if (!r || r.indexOf('sorry dost, ek second') !== -1) return null;
    var items = buildSandflixCatalogIndex();
    var best = null;
    var bestLen = 0;
    var ignoredWords = { 'phir se': 1, 'ek second': 1, 'sandflix': 1, 'podcasts': 1, 'audiobooks': 1, 'movies': 1, 'shows': 1 };
    for (var i = 0; i < items.length; i++) {
      var origTitle = items[i].title;
      var t = origTitle.toLowerCase().trim();
      if (ignoredWords[t]) continue;
      if (t === 'from') {
        if (/\bFROM\b/.test(raw) && 4 > bestLen) { bestLen = 4; best = items[i]; }
        continue;
      }
      if (t.length >= 6 && r.indexOf(t) !== -1 && t.length > bestLen) {
        bestLen = t.length;
        best = items[i];
      }
    }
    return best;
  }

  function levenshteinDist(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var matrix = [];
    for (var i = 0; i <= b.length; i++) matrix[i] = [i];
    for (var j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (var i = 1; i <= b.length; i++) {
      for (var j = 1; j <= a.length; j++) {
        matrix[i][j] = b.charAt(i - 1) === a.charAt(j - 1)
          ? matrix[i - 1][j - 1]
          : Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
      }
    }
    return matrix[b.length][a.length];
  }

  function scoreCatalogItem(it, cleanedQuery, queryWords) {
    var t = (it.title || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').replace(/\s+/g, ' ').trim();
    var ft = (it.fullTitle || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').replace(/\s+/g, ' ').trim();
    var m = (it.meta || '').toLowerCase();
    if (!t) return 0;
    if (t === cleanedQuery || ft === cleanedQuery) return 1.5;
    if (t.indexOf(cleanedQuery) !== -1 || cleanedQuery.indexOf(t) !== -1) {
      return 0.9 + (Math.min(t.length, cleanedQuery.length) / Math.max(t.length, cleanedQuery.length)) * 0.45;
    }
    if (m && m.indexOf(cleanedQuery) !== -1) return 0.72;

    var titleWords = t.split(' ').filter(function (w) { return w.length >= 2; });
    var totalScore = 0;
    var matchedWords = 0;
    for (var i = 0; i < queryWords.length; i++) {
      var qw = queryWords[i];
      if (qw.length < 2) continue;
      var bestWordSim = 0;
      for (var j = 0; j < titleWords.length; j++) {
        var tw = titleWords[j];
        if (tw === qw) { bestWordSim = 1; break; }
        if (tw.indexOf(qw) === 0 || qw.indexOf(tw) === 0) {
          bestWordSim = Math.max(bestWordSim, 0.85);
        } else if (Math.abs(tw.length - qw.length) <= 3 && Math.max(tw.length, qw.length) >= 4) {
          var dist = levenshteinDist(qw, tw);
          var sim = 1 - (dist / Math.max(qw.length, tw.length));
          if (sim >= 0.62) bestWordSim = Math.max(bestWordSim, sim);
        }
      }
      if (bestWordSim > 0) {
        matchedWords++;
        totalScore += bestWordSim;
      }
    }
    if (!matchedWords) return 0;
    return (totalScore / Math.max(queryWords.length, 1)) * (0.55 + 0.45 * (matchedWords / Math.max(titleWords.length, 1)));
  }

  function findCatalogMatches(query, limit) {
    var q = String(query || '').toLowerCase()
      .replace(/\bcasa de papel\b/g, 'money heist')
      .replace(/\bgeeta\b/g, 'gita')
      .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').trim();
    if (!q) return [];
    var items = buildSandflixCatalogIndex();
    var cleanedQuery = q
      .replace(/\b(play|watch|listen|open|start|pause|stop|resume|chalao|chala|bajao|sunao|dikhao|lagao|batao|about|info|details|detail|ke|baare|bare|mein|me|ka|ki|ko|movie|movies|show|shows|series|song|songs|gaana|music|audiobook|audiobooks|podcast|podcasts|sandflix|please|plz|karo|krdo|kardo|kar|do|hai|kya|available|chahiye|dekhna|dekhni|sunna|sunni|merko|mujhe|mjhe)\b/g, ' ')
      .replace(/\s+/g, ' ').trim();
    if (cleanedQuery.length < 2) return [];
    var queryWords = cleanedQuery.split(' ').filter(Boolean);
    var scored = [];
    for (var i = 0; i < items.length; i++) {
      var sc = scoreCatalogItem(items[i], cleanedQuery, queryWords);
      if (sc >= 0.48) scored.push({ item: items[i], score: sc });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, limit || 5).map(function (s) { return s.item; });
  }

  function findCatalogMatch(query) {
    var matches = findCatalogMatches(query, 1);
    return matches.length ? matches[0] : null;
  }

  function buildSandflixCatalogContext(userQuery) {
    var items = buildSandflixCatalogIndex();
    var shows = [];
    var movies = [];
    var audiobooks = [];
    var songs = [];
    var seenPodcastShows = {};
    var podcastShows = [];

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.kind === 'show') shows.push(it.title + (it.meta ? ' (' + it.meta + ')' : ''));
      else if (it.kind === 'movie') movies.push(it.title);
      else if (it.kind === 'audiobook') audiobooks.push(it.title);
      else if (it.kind === 'song' && songs.length < 40) songs.push(it.title + (it.meta ? ' - ' + it.meta : ''));
      else if (it.kind === 'podcast' && it.meta && !seenPodcastShows[it.meta]) {
        seenPodcastShows[it.meta] = true;
        if (podcastShows.length < 45) podcastShows.push(it.meta);
      }
    }

    var podCats = Array.isArray(window.PODCAST_CATEGORY_SECTIONS)
      ? window.PODCAST_CATEGORY_SECTIONS.map(function (c) { return c.title; }).filter(Boolean)
      : [];

    var words = String(userQuery || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 3; });
    var matched = [];
    if (words.length) {
      for (var j = 0; j < items.length; j++) {
        var item = items[j];
        var hay = (item.title + ' ' + (item.meta || '') + ' ' + item.kind).toLowerCase();
        var hit = 0;
        for (var w = 0; w < words.length; w++) {
          if (hay.indexOf(words[w]) !== -1) hit++;
        }
        if (hit > 0) matched.push({ score: hit, text: item.title + ' (' + item.kind + (item.meta ? ' • ' + item.meta : '') + ')' });
      }
      matched.sort(function (a, b) { return b.score - a.score; });
    }

    var lines = [
      'Shows & Series (Total ' + shows.length + ' available): ' + (shows.join(', ') || 'FROM, The Great Indian Kapil Show, Dhindora, Akka, WWE Survivor Series, MTV Roadies, The Body, The Blue Road, Manglik'),
      'Movies (Total ' + movies.length + ' movies available on Sandflix): ' + (movies.join(', ') || 'Ramayana: Part One, 418, Drishyam: The Conclusion, Pushpa 2, Alpha'),
      'Audiobooks (Total ' + audiobooks.length + '): ' + (audiobooks.join(', ') || 'The 7 Habits of Highly Effective People, The Subtle Art of Not Giving a F*ck, Sapiens'),
      'Music (Sandify Tracks): Arijit Singh, Sidhu Moose Wala, Nusrat Fateh Ali Khan, Stronger Soul Motivation | Tracks: ' + songs.slice(0, 12).join(', '),
      'Podcast Categories: ' + (podCats.join(', ') || 'Spirituality & Sanatan Dharma, History & Mythology, Business & Entrepreneurship, Science & Technology, Horror & Mystery, Psychology, Finance, Motivation, True Crime, Documentary'),
      'Podcast Shows: ' + podcastShows.join(', ')
    ];
    if (matched.length) {
      lines.push('Best Matching Sandflix Items for User Query: ' + matched.slice(0, 12).map(function (m) { return m.text; }).join(' | '));
    }
    return lines.join('\n');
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
    } catch (e) { }
  }

  function unlockMobileAudio() {
    if (aitAudioUnlocked) return;
    aitAudioUnlocked = true;
    if (aitPersistentAudio) {
      try {
        aitPersistentAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        var p = aitPersistentAudio.play();
        if (p && p.catch) p.catch(function () { });
      } catch (e) { }
    }
    if ('speechSynthesis' in window) {
      try { aitCachedVoices = window.speechSynthesis.getVoices() || aitCachedVoices; } catch (e) { }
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
      } catch (e) { }
      activeTtsAudio = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) { }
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
        try { window.speechSynthesis.cancel(); } catch (e) { }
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

  function getSandflixApiBase() {
    if (window.SANDFLIX_API_BASE) return String(window.SANDFLIX_API_BASE).replace(/\/+$/, '');
    if (location.hostname === 'sandflix.github.io') return 'https://sandflix-delta.vercel.app';
    return '';
  }

  function speakAiTalkPage(text, onDone, bundledAudio) {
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
      .trim()
      .slice(0, 280);
    if (!clean) {
      safeDone();
      return;
    }

    var canUseNeuralTts = location.protocol.indexOf('http') === 0;
    if (!canUseNeuralTts) {
      speakWithBrowserFallback(clean, safeDone);
      return;
    }

    var voiceChoice = 'cgSgspJ2msm6clMCkdW9';

    function fetchTtsBlobOnce(snippet) {
      var colabUrl = window.SANDFLIX_COLAB_VOICE_URL || 'https://known-unknown-precious-operational.trycloudflare.com';
      var tryColab = colabUrl
        ? fetch(colabUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: snippet })
          }).then(function (r) {
            if (!r.ok) throw new Error('Colab HTTP ' + r.status);
            return r.blob();
          })
        : Promise.reject(new Error('No Colab URL'));

      return tryColab.catch(function () {
        var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
        return fetch(getSandflixApiBase() + '/api/tts', {
          method: 'POST',
          signal: ctrl ? ctrl.signal : undefined,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: snippet, voice: voiceChoice })
        }).then(function (r) {
          if (timer) clearTimeout(timer);
          if (!r.ok) throw new Error('TTS HTTP ' + r.status);
          return r.blob();
        });
      });
    }

    function fetchTtsBlob(snippet) {
      return fetchTtsBlobOnce(snippet).catch(function () {
        return fetchTtsBlobOnce(snippet);
      });
    }

    function base64ToBlob(b64, mime) {
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new Blob([bytes], { type: mime || 'audio/mpeg' });
    }

    function playTtsBlob(blob, fallbackText, onComplete) {
      var url = URL.createObjectURL(blob);
      var audio = aitPersistentAudio || new Audio();
      audio.muted = false;
      audio.volume = 1.0;
      audio.src = url;
      activeTtsAudio = audio;
      var estMs = Math.min(28000, Math.max(4000, fallbackText.length * 95));
      aitTtsWatchdog = setTimeout(onComplete, estMs);

      audio.onended = function () {
        if (aitTtsWatchdog) { clearTimeout(aitTtsWatchdog); aitTtsWatchdog = null; }
        URL.revokeObjectURL(url);
        if (activeTtsAudio === audio) activeTtsAudio = null;
        onComplete();
      };
      audio.onerror = function () {
        if (aitTtsWatchdog) { clearTimeout(aitTtsWatchdog); aitTtsWatchdog = null; }
        URL.revokeObjectURL(url);
        if (activeTtsAudio === audio) activeTtsAudio = null;
        onComplete();
      };
      var playPromise = audio.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function () {
          URL.revokeObjectURL(url);
          onComplete();
        });
      }
    }

    // 0ms-gap instant playback when /api/ai-talk bundled the audio
    if (bundledAudio && bundledAudio.audioBase64) {
      var firstBlob = base64ToBlob(bundledAudio.audioBase64, bundledAudio.audioMime);
      var firstTxt = bundledAudio.audioText || clean;
      var remainingTxt = '';
      if (clean.length > firstTxt.length + 3 && clean.indexOf(firstTxt) === 0) {
        remainingTxt = clean.slice(firstTxt.length).trim();
      }
      if (remainingTxt) {
        var nextPromise = fetchTtsBlob(remainingTxt).catch(function () { return null; });
        playTtsBlob(firstBlob, firstTxt, function () {
          if (doneCalled) return;
          nextPromise.then(function (b2) {
            if (doneCalled) return;
            if (b2) playTtsBlob(b2, remainingTxt, safeDone);
            else speakWithBrowserFallback(remainingTxt, safeDone);
          });
        });
      } else {
        playTtsBlob(firstBlob, firstTxt, safeDone);
      }
      return;
    }

    // Sentence-pipelined TTS: fetch & play sentence 1 immediately while pre-fetching sentence 2 in parallel
    var parts = null;
    if (clean.length > 70) {
      var m = clean.match(/^(.{18,135}?[.!?।])\s+(.+)$/);
      if (m && m[1] && m[2]) {
        parts = [m[1].trim(), m[2].trim()];
      }
    }

    if (parts) {
      var secondPromise = fetchTtsBlob(parts[1]).catch(function () { return null; });
      fetchTtsBlob(parts[0])
        .then(function (blob1) {
          playTtsBlob(blob1, parts[0], function () {
            if (doneCalled) return;
            secondPromise.then(function (blob2) {
              if (doneCalled) return;
              if (blob2) {
                playTtsBlob(blob2, parts[1], safeDone);
              } else {
                safeDone();
              }
            });
          });
        })
        .catch(function () {
          speakWithBrowserFallback(clean, safeDone);
        });
      return;
    }

    fetchTtsBlob(clean)
      .then(function (blob) {
        playTtsBlob(blob, clean, safeDone);
      })
      .catch(function () {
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

    // 0. Instant Yes-to-Play Confirmation (<5ms)
    if (aitPendingPlayItem && /^(yes|yeah|yep|haan|ha|hanji|ji|ok|okay|sure|kar do|kardo|chalao|chala do|play|play it|sunao|dikhao|baja do|bilkul|zaroor)\b/i.test(cleanText)) {
      var itemToPlay = aitPendingPlayItem;
      aitPendingPlayItem = null;
      try { itemToPlay.playFn(); } catch (e) { }
      var yesReply = 'Yay! Abhi play kar rahi hoon — **' + itemToPlay.title + '** enjoy karo dost!';
      var yesActions = [
        { label: '▶ Play Again', action: 'playSandflixCatalogIndex(' + itemToPlay.idx + ')' }
      ];
      finishAiTalkTurn(cleanText, yesReply, yesActions, isVoiceMode);
      return;
    }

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

    // 0b. Pause / Stop / Resume Media Controls
    if (/\b(pause|stop|rok do|rok|band karo|band|ruko|mute)\b/i.test(cleanText) && !/\b(don't|dont|mat)\b/i.test(cleanText)) {
      var pausedAny = false;
      document.querySelectorAll('audio, video').forEach(function (mediaEl) {
        try {
          if (!mediaEl.paused) { mediaEl.pause(); pausedAny = true; }
        } catch (e) {}
      });
      if (/\b(band karo|close|band)\b/i.test(cleanText)) {
        try { if (typeof window.closeNetflixBlackPlayer === 'function') window.closeNetflixBlackPlayer(); } catch (e) {}
        try { if (typeof window.closeEmbedPlayer === 'function') window.closeEmbedPlayer(); } catch (e) {}
      }
      var pauseReply = pausedAny
        ? 'Theek hai dost, playback **pause** kar diya hai! Jab wapas chalana ho to **resume** ya **play** likh dein.'
        : 'Abhi koi audio/video active nahi tha, par sab kuch **paused** state mein hai. Koi movie, show, song ya podcast chalana ho to bataein!';
      finishAiTalkTurn(cleanText, pauseReply, [], isVoiceMode);
      return;
    }

    if (/^(resume|continue|wapas chalao|phir se chalao|unpause)$/i.test(cleanText.trim())) {
      var resumedAny = false;
      document.querySelectorAll('audio, video').forEach(function (mediaEl) {
        try {
          if (mediaEl.paused && mediaEl.src) { mediaEl.play(); resumedAny = true; }
        } catch (e) {}
      });
      if (!resumedAny && typeof window.togglePlayAllOST === 'function') {
        try { window.togglePlayAllOST(); resumedAny = true; } catch (e) {}
      }
      finishAiTalkTurn(cleanText, resumedAny ? 'Playback wapas **resume** kar diya hai! Enjoy karo dost.' : 'Abhi koi paused media nahi mila — kisi movie, show ya song ka naam batao!', [], isVoiceMode);
      return;
    }

    // Check for direct Sandflix playback or title match across Home, Movies, Shows, Music, Audiobooks, Podcasts (with fuzzy spelling & partial title support)
    var wantsPlay = /\b(play|watch|listen|start|chalao|chala|bajao|sunao|dikhao|lagao)\b/i.test(cleanText);
    var matchedItems = findCatalogMatches(cleanText, 4);
    var matchedItem = matchedItems[0] || null;
    if (matchedItem) {
      var itemActions = [
        { label: '▶ Play ' + matchedItem.title.slice(0, 22), action: 'playSandflixCatalogIndex(' + matchedItem.idx + ')' },
        { label: 'Open Details', action: 'openSandflixCatalogIndex(' + matchedItem.idx + ')' }
      ];
      // Always give full details and ASK before playing!
      aitPendingPlayItem = matchedItem;
      var detailLines = [
        '**' + matchedItem.fullTitle + '** (' + matchedItem.kind.toUpperCase() + ')'
      ];
      if (matchedItem.meta) detailLines.push('• Details: ' + matchedItem.meta);
      if (matchedItem.audio) detailLines.push('• Audio: ' + matchedItem.audio);
      if (matchedItem.year) detailLines.push('• Year: ' + matchedItem.year);
      if (matchedItem.desc) detailLines.push('• Info: ' + matchedItem.desc);
      if (matchedItems.length > 1) {
        var alts = matchedItems.slice(1).map(function (x) { return x.title + ' (' + x.kind + ')'; }).join(', ');
        detailLines.push('• Milte-julte titles: ' + alts);
        matchedItems.slice(1, 3).forEach(function (alt) {
          itemActions.push({ label: '▶ ' + alt.title.slice(0, 18), action: 'playSandflixCatalogIndex(' + alt.idx + ')' });
        });
      }
      detailLines.push('\nKya main **' + matchedItem.title + '** play kar doon? (**Yes/Haan** likhein ya **▶ Play** button dabaein!)');
      finishAiTalkTurn(cleanText, detailLines.join('\n'), itemActions, isVoiceMode);
      return;
    }

    // Check if user asked for a specific unavailable title -> log demand + sweet reply
    var isGenericCategoryAsk = /\b(recommend|suggest|best|top|kaunse|kaunsi|kaunsa|surprise|mood|bore|hi|hello|hey|namaste|kaise|list)\b/i.test(cleanText) ||
      /^(movies?|shows?|series|music|songs?|podcasts?|audiobooks?)$/i.test(cleanText.trim());
    var strippedTitleAsk = cleanText.toLowerCase().replace(/\b(play|watch|listen|open|start|chalao|chala|bajao|sunao|dikhao|lagao|movie|show|series|song|gaana|audiobook|podcast|hai|kya|available|on|sandflix|please|karo|batao)\b/g, '').trim();
    if (!isGenericCategoryAsk && (wantsPlay || /\b(hai|available|milega|milegi)\b/i.test(cleanText)) && strippedTitleAsk.length >= 2) {
      var reqCat = /podcast/i.test(cleanText) ? 'Podcast' : (/audiobook|book/i.test(cleanText) ? 'Audiobook' : (/song|music|gaana/i.test(cleanText) ? 'Music' : (/show|series|episode/i.test(cleanText) ? 'Show' : 'Movie')));
      logSandflixDemand(cleanText, reqCat);
      var closest = pickClosestSandflixItem(reqCat === 'Show' ? 'show' : (reqCat === 'Podcast' ? 'podcast' : (reqCat === 'Audiobook' ? 'audiobook' : (reqCat === 'Music' ? 'song' : 'movie'))));
      var demandActions = [];
      var demandReply = 'Aww dost, ye abhi Sandflix par available nahi hai — par maine aapki demand note kar li hai, hum jaldi add karne ki koshish karenge!';
      if (closest) {
        aitPendingPlayItem = closest;
        demandReply += ' Tab tak kya main **' + closest.title + '** play karun? Yes bolo!';
        demandActions.push({ label: '▶ Play ' + closest.title.slice(0, 22), action: 'playSandflixCatalogIndex(' + closest.idx + ')' });
      }
      finishAiTalkTurn(cleanText, demandReply, demandActions, isVoiceMode);
      return;
    }

    var endpoint = window.SANDFLIX_AI_ENDPOINT || (location.protocol.indexOf('http') === 0 ? (getSandflixApiBase() + '/api/ai-talk') : '');
    if (endpoint) {
      var catalogContext = buildSandflixCatalogContext(cleanText);
      var aiCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var aiTimer = aiCtrl ? setTimeout(function () { aiCtrl.abort(); }, 16000) : null;

      fetch(endpoint, {
        method: 'POST',
        signal: aiCtrl ? aiCtrl.signal : undefined,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanText, catalogContext: catalogContext, history: aitChatHistory, includeAudio: false })
      })
        .then(function (r) {
          if (aiTimer) clearTimeout(aiTimer);
          return r.ok ? r.json() : Promise.reject(r.status);
        })
        .then(function (data) {
          var fallbackObj = generateSandflixAiReply(cleanText);
          var hasValidReply = data && data.reply && String(data.reply).indexOf('Sorry dost, ek second') === -1;
          var rawReply = hasValidReply ? data.reply : fallbackObj.text;
          var sanitized = String(rawReply).replace(/\b(TMDB|YouTube|Spotify)\b/gi, 'Sandflix');
          var replyActions = hasValidReply ? [] : (fallbackObj.actions || []);
          var mentioned = findCatalogMatchInReply(sanitized);
          if (mentioned && !replyActions.length) {
            aitPendingPlayItem = mentioned;
            replyActions.push({ label: '▶ Play ' + mentioned.title.slice(0, 22), action: 'playSandflixCatalogIndex(' + mentioned.idx + ')' });
          }
          var bundledAudio = (hasValidReply && data && data.audioBase64) ? { audioBase64: data.audioBase64, audioMime: data.audioMime, audioText: data.audioText } : null;
          finishAiTalkTurn(cleanText, sanitized, replyActions, isVoiceMode, bundledAudio);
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

  function finishAiTalkTurn(userText, replyText, actions, isVoiceMode, bundledAudio) {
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

    if (isVoiceMode) {
      speakAiTalkPage(replyText, function () {
        if (orbEl) orbEl.classList.remove('is-speaking');
        if (aitLiveActive) {
          startAiTalkLiveListen();
        } else if (statusEl) {
          statusEl.textContent = 'Tap the orb to start Live Voice';
        }
      }, bundledAudio);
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
      try { aitWhisperRecorder.stop(); } catch (e) { }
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
          fetch(getSandflixApiBase() + '/api/stt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: b64, mimeType: blob.type })
          })
            .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
            .then(function (data) {
              if (data && data.text) sendAiTalkPagePrompt(data.text);
            })
            .catch(function () { });
        };
        reader.readAsDataURL(blob);
      };
      rec.start();
      setTimeout(function () {
        if (rec.state === 'recording') {
          try { rec.stop(); } catch (e) { }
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
      try { aitPageRec.stop(); } catch (e) { }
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
      } catch (e) { }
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
        if (aitSilenceTimer) {
          clearTimeout(aitSilenceTimer);
          aitSilenceTimer = null;
        }
        if (isFinal && latestTranscript) {
          try { rec.stop(); } catch (err) { }
          submitTranscript(latestTranscript);
        } else if (latestTranscript) {
          aitSilenceTimer = setTimeout(function () {
            if (!submitted && aitLiveActive && latestTranscript) {
              try { rec.stop(); } catch (err) { }
              submitTranscript(latestTranscript);
            }
          }, 450);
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
      try { aitGeminiActiveSources[i].stop(); } catch (e) { }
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
      try { aitGeminiProcessor.disconnect(); } catch (e) { }
      aitGeminiProcessor.onaudioprocess = null;
      aitGeminiProcessor = null;
    }
    if (aitGeminiSource) {
      try { aitGeminiSource.disconnect(); } catch (e) { }
      aitGeminiSource = null;
    }
    if (aitGeminiMicStream) {
      try {
        aitGeminiMicStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) { }
      aitGeminiMicStream = null;
    }
    if (aitGeminiWs) {
      try { aitGeminiWs.close(); } catch (e) { }
      aitGeminiWs = null;
    }
    if (aitGeminiAudioCtx) {
      try { aitGeminiAudioCtx.close(); } catch (e) { }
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
    if (statusEl) statusEl.textContent = 'Sunny is speaking...';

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
    if (location.protocol.indexOf('http') !== 0) return false;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.WebSocket) return false;
    var orbEl = document.getElementById('aitLiveOrb');
    var statusEl = document.getElementById('aitLiveStatus');
    var captionEl = document.getElementById('aitLiveCaption');

    try {
      if (statusEl) statusEl.textContent = 'Connecting Live Voice...';
      var tokenRes = await fetch(getSandflixApiBase() + '/api/gemini-live-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!tokenRes.ok) return false;
      var tokenData = await tokenRes.json();
      if (!tokenData || !tokenData.token || !tokenData.wsBaseUrl) return false;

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

      var catalogSummary = buildSandflixCatalogContext('');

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
                    voiceName: 'Leda'
                  }
                }
              }
            },
            systemInstruction: {
              parts: [{
                text: 'You are Sunny, a super natural, soft, sweet, lovely Maya-AI style female best friend on Sandflix. Speak naturally in pure Hinglish / Hindi / English with real human warmth, gentle tone, and genuine emotion — NEVER robotic. Only discuss and recommend Movies, Shows & Series, Music, Podcasts, and Audiobooks from this Sandflix Catalog (never mention YouTube, TMDB, or Spotify). Ask warmly if the user wants you to play it. Keep replies concise (1-2 sentences).\n[Sandflix Catalog]\n' + catalogSummary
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
            aitGeminiProcessor = aitGeminiAudioCtx.createScriptProcessor(2048, 1, 1);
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
            var uTrim = aitGeminiUserTranscript.trim();
            if (aitPendingPlayItem && /^(yes|yeah|yep|haan|ha|hanji|ji|ok|okay|sure|kar do|kardo|chalao|play)\b/i.test(uTrim)) {
              try { aitPendingPlayItem.playFn(); } catch (e) { }
              aitPendingPlayItem = null;
            }
          }

          if (sc.outputTranscription && sc.outputTranscription.text) {
            aitGeminiAiTranscript += sc.outputTranscription.text;
            if (captionEl) captionEl.textContent = 'Sunny: ' + aitGeminiAiTranscript.trim();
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
            var aiClean = aitGeminiAiTranscript.trim().replace(/\b(TMDB|YouTube|Spotify)\b/gi, 'Sandflix');
            var mentioned = findCatalogMatchInReply(aiClean);
            var actions = [];
            if (mentioned) {
              aitPendingPlayItem = mentioned;
              actions.push({ label: '▶ Play ' + mentioned.title.slice(0, 22), action: 'playSandflixCatalogIndex(' + mentioned.idx + ')' });
            }
            initAiTalkPageGreeting();
            appendAiTalkPageMessage('assistant', aiClean, actions);
            aitGeminiAiTranscript = '';
          }
        } catch (err) { }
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
      } catch (e) { }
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
    if (typeof window.ensureSandifyDataLoaded === 'function') window.ensureSandifyDataLoaded();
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
      try { window.speechSynthesis.cancel(); } catch (e) { }
    }
    document.body.style.overflow = '';
  }
  window.closeSandflixAiTalkModal = closeSandflixAiTalkModal;

  function resetSandflixAiChat() {
    var list = document.getElementById('aiTalkMessages');
    if (list) list.innerHTML = '';
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) { }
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
      try { window.speechSynthesis.cancel(); } catch (e) { }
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
    } catch (e) { }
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

    // 5. Podcasts (all Sandflix podcast categories & shows — never mention YouTube)
    if (/podcast|ranveer|raj shamani|chanakya|osho|gita|mahabharata|huberman|diary of a ceo|ted talks|khooni|true crime|spirituality/.test(q)) {
      return {
        text: 'Sandflix Podcasts me 10 mast categories hain — **Spirituality & Sanatan Dharma** (Geeta, Chanakya Neeti, Osho, The Ranveer Show हिंदी), **Horror & Mystery** (Khooni Monday), **Business** (Raj Shamani, Diary Of A CEO), **Science** (Huberman Lab, TED Talks), aur **True Crime**! Kaunsa chalau dost?',
        actions: [
          { label: 'Open Podcasts', action: "closeSandflixAiTalkModal(); switchPage('gallery'); if (window.switchSandifyTab) switchSandifyTab('podcasts');" }
        ]
      };
    }

    // 6. Audiobooks
    if (/audiobook|book|kitaab|sapiens|habits|subtle art/.test(q)) {
      return {
        text: 'Sandflix Audiobooks me **The 7 Habits of Highly Effective People**, **The Subtle Art of Not Giving a F*ck**, aur **Sapiens** jaise top audiobooks available hain. Abhi sunna chahoge?',
        actions: [
          { label: 'Open Audiobooks', action: "closeSandflixAiTalkModal(); switchPage('gallery'); if (window.switchSandifyTab) switchSandifyTab('audiobooks');" }
        ]
      };
    }

    // 7. Music / Sandify Tracks
    if (/music|song|gaana|audio|sandify|arijit|sidhu|nusrat/.test(q)) {
      return {
        text: '**Sandify Tracks** me tum Arijit Singh, Sidhu Moose Wala, Nusrat Fateh Ali Khan ke superhit gaane aur Stronger Soul Motivation ek hi jagah sun sakte ho!',
        actions: [
          { label: 'Open Sandify Music', action: "closeSandflixAiTalkModal(); switchPage('gallery'); if (window.switchSandifyTab) switchSandifyTab('music');" }
        ]
      };
    }

    // 8. Surprise / Mood Recommendation
    if (/surprise|mood|bore|kya dekhu|suggest|recommend/.test(q)) {
      return {
        text: 'Chalo ek cute surprise! Agar suspense chahiye to **FROM Season 4** dekho, hasna ho to **The Great Indian Kapil Show**, aur chill karne ke liye **The Ranveer Show हिंदी** podcast ya **Arijit Singh** lagao!',
        actions: [
          { label: 'Watch FROM S4', action: "closeSandflixAiTalkModal(); switchPage('shows'); openShowDetailsModal('from_s4');" },
          { label: 'Open Podcasts', action: "closeSandflixAiTalkModal(); switchPage('gallery'); if (window.switchSandifyTab) switchSandifyTab('podcasts');" }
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

    // 9. Greeting / General conversation
    if (/^(hi|hello|hey|namaste|hlo|kaise|kya haal)/.test(q)) {
      return {
        text: 'हे दोस्त! मैं बिल्कुल मस्त हूँ, तुम बताओ? आज Sandflix पर कौनसी **Movie**, **Show**, **Music**, **Audiobook** या **Podcast** enjoy करें?',
        actions: [
          { label: 'Movies', action: "closeSandflixAiTalkModal(); switchPage('movies');" },
          { label: 'Shows', action: "closeSandflixAiTalkModal(); switchPage('shows');" },
          { label: 'Podcasts', action: "closeSandflixAiTalkModal(); switchPage('gallery'); if (window.switchSandifyTab) switchSandifyTab('podcasts');" }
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
      try { recognition.stop(); } catch (e) { }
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
