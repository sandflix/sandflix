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
    var label = document.getElementById('copySiteLinkLabel');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        if (label) {
          label.textContent = 'Copied!';
          setTimeout(function () { label.textContent = 'Copy Site Link'; }, 1800);
        }
      });
    } else if (label) {
      label.textContent = url;
    }
  }
  window.copySandflixSiteLink = copySandflixSiteLink;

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
