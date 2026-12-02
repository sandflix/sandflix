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

  function initAiTalkPageGreeting() {
    var list = document.getElementById('aitPageMessages');
    if (!list || list.children.length > 0) return;
    appendAiTalkPageMessage(
      'assistant',
      'Namaste! Main **Sandflix AI** hoon. Aap **Chat** ya **Live Voice** mode me mujhse Movies, Shows, Episodes, Music, Podcasts ya kisi bhi topic par human-like baat kar sakte hain!',
      [
        { label: 'Start Live Voice', action: "switchAiTalkPageMode('voice'); toggleAiTalkLiveCall();" },
        { label: 'Browse Shows', action: "switchPage('shows');" }
      ]
    );
  }

  function appendAiTalkPageMessage(role, text, actions) {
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
      row.innerHTML =
        '<div class="ai-msg-avatar">AI</div>' +
        '<div class="ai-msg-bubble assistant"><div>' + formatAiText(text) + '</div>' + actionsHtml + '</div>';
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
    var list = document.getElementById('aitPageMessages');
    if (list) list.innerHTML = '';
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    initAiTalkPageGreeting();
  }
  window.resetAiTalkPageChat = resetAiTalkPageChat;

  var activeTtsAudio = null;
  var aitSilenceTimer = null;

  function stopAllAiSpeech() {
    if (activeTtsAudio) {
      try {
        activeTtsAudio.pause();
        activeTtsAudio.src = '';
      } catch (e) {}
      activeTtsAudio = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function pickBestBrowserVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var preferred = voices.find(function (v) {
      return /natural|neural|google|online/i.test(v.name) && /^(hi|en-IN|en-US)/i.test(v.lang);
    });
    return preferred || voices.find(function (v) { return /^(hi|en-IN)/i.test(v.lang); }) || null;
  }

  function speakWithBrowserFallback(clean, onDone) {
    if (!('speechSynthesis' in window)) {
      if (onDone) onDone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(clean);
      var bestVoice = pickBestBrowserVoice();
      if (bestVoice) utter.voice = bestVoice;
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.onend = function () { if (onDone) onDone(); };
      utter.onerror = function () { if (onDone) onDone(); };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      if (onDone) onDone();
    }
  }

  function speakAiTalkPage(text, onDone) {
    stopAllAiSpeech();
    var clean = String(text || '').replace(/[*_#`~<>]/g, '').replace(/\n+/g, ' ').trim();
    if (!clean) {
      if (onDone) onDone();
      return;
    }

    var canUseNeuralTts = location.hostname !== 'sandflix.github.io' && location.protocol.indexOf('http') === 0;
    if (!canUseNeuralTts) {
      speakWithBrowserFallback(clean, onDone);
      return;
    }

    var voiceChoice = (document.getElementById('aitVoiceSelect') || {}).value || 'en-US-AvaMultilingualNeural';
    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean, voice: voiceChoice })
    })
      .then(function (r) {
        if (!r.ok) throw new Error('TTS HTTP ' + r.status);
        return r.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var audio = new Audio(url);
        activeTtsAudio = audio;
        audio.onended = function () {
          URL.revokeObjectURL(url);
          if (activeTtsAudio === audio) activeTtsAudio = null;
          if (onDone) onDone();
        };
        audio.onerror = function () {
          URL.revokeObjectURL(url);
          if (activeTtsAudio === audio) activeTtsAudio = null;
          speakWithBrowserFallback(clean, onDone);
        };
        audio.play().catch(function () {
          speakWithBrowserFallback(clean, onDone);
        });
      })
      .catch(function () {
        speakWithBrowserFallback(clean, onDone);
      });
  }

  function processAiTalkPageTurn(cleanText, isVoiceMode) {
    var statusEl = document.getElementById('aitLiveStatus');
    var captionEl = document.getElementById('aitLiveCaption');
    var orbEl = document.getElementById('aitLiveOrb');

    if (isVoiceMode && statusEl) statusEl.textContent = 'Thinking...';
    if (orbEl) {
      orbEl.classList.remove('is-listening');
      orbEl.classList.add('is-thinking');
    }

    var endpoint = window.SANDFLIX_AI_ENDPOINT || (location.hostname !== 'sandflix.github.io' && location.protocol.indexOf('http') === 0 ? '/api/ai-talk' : '');
    if (endpoint) {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanText, history: aitChatHistory })
      })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (data) {
          var replyText = data && data.reply ? data.reply : generateSandflixAiReply(cleanText).text;
          finishAiTalkTurn(cleanText, replyText, [], isVoiceMode);
        })
        .catch(function () {
          var fallback = generateSandflixAiReply(cleanText);
          finishAiTalkTurn(cleanText, fallback.text, fallback.actions, isVoiceMode);
        });
    } else {
      setTimeout(function () {
        var reply = generateSandflixAiReply(cleanText);
        finishAiTalkTurn(cleanText, reply.text, reply.actions, isVoiceMode);
      }, 260);
    }
  }

  function finishAiTalkTurn(userText, replyText, actions, isVoiceMode) {
    aitChatHistory.push({ role: 'user', content: userText });
    aitChatHistory.push({ role: 'assistant', content: replyText });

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

  function toggleAiTalkPageMic() {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      initAiTalkPageGreeting();
      appendAiTalkPageMessage('assistant', 'Is browser me Voice Mic supported nahi hai. Aap neeche type karke baat kar sakte hain.', []);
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
    try {
      aitPageRec = new SpeechRec();
      aitPageRec.lang = 'en-IN';
      aitPageRec.continuous = true;
      aitPageRec.interimResults = true;

      var committedBuffer = '';
      var latestInterim = '';
      var submitted = false;

      if (orbEl) orbEl.classList.add('is-listening');
      if (statusEl) statusEl.textContent = 'Listening... Speak naturally';
      if (captionEl) captionEl.textContent = 'Hands-free Live Voice active';

      function submitBufferedSpeech() {
        if (submitted) return;
        var fullText = (committedBuffer + ' ' + latestInterim).replace(/\s+/g, ' ').trim();
        if (!fullText || !aitLiveActive) return;
        submitted = true;
        if (aitSilenceTimer) {
          clearTimeout(aitSilenceTimer);
          aitSilenceTimer = null;
        }
        try { aitPageRec.stop(); } catch (err) {}
        if (orbEl) orbEl.classList.remove('is-listening');
        if (captionEl) captionEl.textContent = 'You: "' + fullText + '"';
        initAiTalkPageGreeting();
        appendAiTalkPageMessage('user', fullText);
        processAiTalkPageTurn(fullText, true);
      }

      aitPageRec.onresult = function (e) {
        if (!aitLiveActive || submitted) return;
        var interim = '';
        var finals = '';
        for (var i = 0; i < e.results.length; i++) {
          var res = e.results[i];
          var txt = res[0] ? res[0].transcript : '';
          if (res.isFinal) finals += txt + ' ';
          else interim += txt + ' ';
        }
        committedBuffer = finals.trim();
        latestInterim = interim.trim();
        var livePreview = (committedBuffer + ' ' + latestInterim).replace(/\s+/g, ' ').trim();
        if (livePreview && captionEl) {
          captionEl.textContent = 'You: "' + livePreview + '"';
        }
        if (aitSilenceTimer) clearTimeout(aitSilenceTimer);
        if (livePreview) {
          aitSilenceTimer = setTimeout(submitBufferedSpeech, 1150);
        }
      };

      aitPageRec.onerror = function (ev) {
        if (orbEl) orbEl.classList.remove('is-listening');
        if (aitLiveActive && !submitted) {
          if (ev && ev.error === 'no-speech') {
            setTimeout(function () {
              if (aitLiveActive && !submitted) startAiTalkLiveListen();
            }, 250);
          } else if (statusEl) {
            statusEl.textContent = 'Tap the orb to resume listening';
          }
        }
      };

      aitPageRec.onend = function () {
        if (aitLiveActive && !submitted) {
          var pending = (committedBuffer + ' ' + latestInterim).replace(/\s+/g, ' ').trim();
          if (pending) {
            submitBufferedSpeech();
          } else {
            setTimeout(function () {
              if (aitLiveActive) startAiTalkLiveListen();
            }, 250);
          }
        }
      };

      aitPageRec.start();
    } catch (e) {
      stopAiTalkLiveCall();
    }
  }

  function stopAiTalkLiveCall() {
    aitLiveActive = false;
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
      try { aitPageRec.stop(); } catch (e) {}
    }
    stopAllAiSpeech();
  }

  function toggleAiTalkLiveCall() {
    var orbEl = document.getElementById('aitLiveOrb');
    // Barge-in: if AI is currently speaking, interrupt and immediately listen again
    if (aitLiveActive && orbEl && orbEl.classList.contains('is-speaking')) {
      stopAllAiSpeech();
      orbEl.classList.remove('is-speaking');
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
    startAiTalkLiveListen();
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

    // Default helpful response
    return {
      text: 'Aapne poochha: "' + rawQuery + '". Sandflix par aap **Movies**, **Shows & Series** (episode-wise TMDB playback), aur **Sandify Tracks** explore kar sakte hain. Kisi specific show ya movie ka naam likhein ya neeche diye buttons try karein!',
      actions: [
        { label: 'Explore Movies', action: "closeSandflixAiTalkModal(); switchPage('movies');" },
        { label: 'Explore Shows', action: "closeSandflixAiTalkModal(); switchPage('shows');" },
        { label: 'Sandify Tracks', action: "closeSandflixAiTalkModal(); switchPage('gallery');" }
      ]
    };
  }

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
