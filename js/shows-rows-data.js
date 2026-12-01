// Sandflix Shows & Web Series Catalog, Row Renderer & Netflix-Style Episode Modal
(function () {
  function buildEpisodes(total, options) {
    var opts = options || {};
    var releasedCount = typeof opts.released === 'number' ? opts.released : total;
    var duration = opts.duration || '44m';
    var customTitles = opts.titles || {};
    var list = [];
    for (var i = 1; i <= total; i++) {
      var isScheduled = i > releasedCount;
      list.push({
        number: i,
        title: customTitles[i] || ('Episode ' + i),
        duration: isScheduled ? 'Upcoming' : duration,
        status: isScheduled ? 'Scheduled' : 'Released',
        overview: opts.epOverviewPrefix
          ? (opts.epOverviewPrefix + ' — Chapter ' + i + '.')
          : ('Watch Season ' + (opts.season || 1) + ', Episode ' + i + ' in full HD.')
      });
    }
    return list;
  }

  var SANDFLIX_SHOWS_DB = {
    wwe_wargames_s40: {
      key: 'wwe_wargames_s40',
      tmdb: '1741419',
      embedType: 'movie',
      title: 'WWE Survivor Series: WarGames (2026)',
      shortTitle: 'WWE Survivor Series: WarGames',
      type: 'Movie / Special Event',
      season: 40,
      seasonLabel: 'Season 40 • Special Event',
      episodeCountLabel: 'Full Event',
      year: '2026',
      age: 'U/A 13+',
      genres: 'Sports • Wrestling • Action • Movie Event',
      audio: 'English, Hindi',
      landscape: 'assets/images/wwe_survivor_series_wargames_landscape.jpg',
      poster: 'assets/images/wwe_survivor_series_wargames_poster.jpg',
      desc: 'WWE’s annual November classic returns with the 40th edition of Survivor Series featuring high-stakes WarGames double-cage warfare, championship clashes, and unforgettable main-event rivalries.',
      episodes: [
        {
          number: 1,
          title: 'WWE Survivor Series: WarGames 2026 (Full Show)',
          duration: '3h 15m',
          status: 'Released',
          overview: 'Full Season 40 WarGames premium live event (Movie-type TMDB ID: 1741419) featuring Men’s & Women’s WarGames matches.'
        }
      ]
    },
    kapil_show_s5: {
      key: 'kapil_show_s5',
      tmdb: '247769',
      title: 'The Great Indian Kapil Show',
      shortTitle: 'The Great Indian Kapil Show',
      type: 'TV Series',
      season: 5,
      seasonLabel: 'Season 5',
      episodeCountLabel: '10/13 Episodes',
      year: '2026',
      age: 'U/A 13+',
      genres: 'Comedy • Talk Show • Variety',
      audio: 'Hindi [Original]',
      landscape: 'assets/images/great_indian_kapil_show_landscape.jpg',
      poster: 'assets/images/great_indian_kapil_show_poster.jpg',
      desc: 'Kapil Sharma and his iconic comedy family return for Season 5 with blockbuster celebrity guests, hilarious sketches, musical madness, and non-stop weekend laughter. 10 episodes released out of 13 scheduled.',
      episodes: buildEpisodes(13, {
        season: 5,
        released: 10,
        duration: '52m',
        epOverviewPrefix: 'Season 5 Celebrity Comedy Night'
      })
    },
    dhindora_s2: {
      key: 'dhindora_s2',
      tmdb: '275204',
      title: 'Dhindora',
      shortTitle: 'Dhindora',
      type: 'Web Series',
      season: 2,
      seasonLabel: 'Season 2',
      episodeCountLabel: '8 Episodes',
      year: '2026',
      age: 'U/A 16+',
      genres: 'Comedy • Drama • BB Ki Vines',
      audio: 'Hindi [Original]',
      landscape: 'assets/images/dhindora_landscape.jpg',
      poster: 'assets/images/dhindora_poster.jpg',
      desc: 'Bhuvan Bam brings back Babloo Ji, Janki Ji, Sameer, and Titu Mama in an all-new Season 2 rollercoaster of chaos, ambition, and laugh-out-loud family drama.',
      episodes: buildEpisodes(8, {
        season: 2,
        duration: '34m',
        epOverviewPrefix: 'Dhindora Season 2'
      })
    },
    from_s4: {
      key: 'from_s4',
      tmdb: '124364',
      title: 'FROM',
      shortTitle: 'FROM',
      type: 'TV Series',
      season: 4,
      seasonLabel: 'Season 4',
      episodeCountLabel: '10 Episodes',
      year: '2026',
      age: 'A 18+',
      genres: 'Sci-Fi • Horror • Mystery',
      audio: 'English, Hindi',
      landscape: 'assets/images/from_series_landscape.jpg',
      poster: 'assets/images/from_series_poster.jpg',
      desc: 'Unravel the terrifying mystery of the nightmarish town in middle America that traps all those who enter. In Season 4, Boyd and the survivors face deeper truths and deadlier nocturnal horrors.',
      episodes: buildEpisodes(10, {
        season: 4,
        duration: '50m',
        epOverviewPrefix: 'FROM Season 4'
      })
    },
    akka_s1: {
      key: 'akka_s1',
      tmdb: '243555',
      title: 'Akka (2026)',
      shortTitle: 'Akka',
      type: 'Web Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '5 Episodes',
      year: '2026',
      age: 'A 18+',
      genres: 'Crime • Drama • Period Thriller',
      audio: 'Hindi [Original], Tamil, Telugu',
      landscape: 'assets/images/akka_landscape.jpg',
      poster: 'assets/images/akka_poster.jpg',
      desc: 'Set in the fictional South Indian city of Pernuru in the 1980s, a formidable matriarchal gang leader defends her empire when an unexpected threat rises from within.',
      episodes: buildEpisodes(5, {
        season: 1,
        duration: '46m',
        epOverviewPrefix: 'Akka Season 1'
      })
    },
    roadies_s21: {
      key: 'roadies_s21',
      tmdb: '8426',
      title: 'MTV Roadies – Rebirth',
      shortTitle: 'MTV Roadies – Rebirth',
      type: 'Reality Series',
      season: 21,
      seasonLabel: 'Season 21',
      episodeCountLabel: '18 Episodes',
      year: '2026',
      age: 'U/A 13+',
      genres: 'Reality • Adventure • Competition',
      audio: 'Hindi [Original]',
      landscape: 'assets/images/mtv_roadies_rebirth_landscape.jpg',
      poster: 'assets/images/mtv_roadies_rebirth_poster.jpg',
      desc: 'Season 21 – Rebirth pushes contestants beyond their physical and mental limits across treacherous terrains, fierce gang rivalries, and high-voltage vote-outs.',
      episodes: buildEpisodes(18, {
        season: 21,
        duration: '48m',
        epOverviewPrefix: 'MTV Roadies Season 21 – Rebirth'
      })
    },
    salish_christmas_s1: {
      key: 'salish_christmas_s1',
      tmdb: '341600',
      title: "Salish's 12 Games of Christmas (2026)",
      shortTitle: "Salish's 12 Games of Christmas",
      type: 'TV Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '7 Episodes',
      year: '2026',
      age: 'U/A 7+',
      genres: 'Family • Holiday • Comedy',
      audio: 'English',
      landscape: 'assets/images/salish_12_games_christmas_landscape.jpg',
      poster: 'assets/images/salish_12_games_christmas_poster.jpg',
      desc: 'Festive challenges, surprise twists, and holiday chaos unfold across 7 fun-filled episodes in this heartwarming 2026 Christmas competition series.',
      episodes: buildEpisodes(7, {
        season: 1,
        duration: '28m',
        epOverviewPrefix: "Salish's 12 Games of Christmas"
      })
    },
    the_body_s1: {
      key: 'the_body_s1',
      tmdb: '291507',
      title: 'The Body (2026)',
      shortTitle: 'The Body',
      type: 'TV Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '8 Episodes',
      year: '2026',
      age: 'A 18+',
      genres: 'Crime • Thriller • Mystery',
      audio: 'English, Hindi',
      landscape: 'assets/images/the_body_series_landscape.jpg',
      poster: 'assets/images/the_body_series_poster.jpg',
      desc: 'A chilling forensic mystery begins when a high-profile disappearance turns into a labyrinth of secrets, cover-ups, and deadly betrayals across 8 gripping episodes.',
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: 'The Body Season 1'
      })
    },
    the_blue_road_s1: {
      key: 'the_blue_road_s1',
      tmdb: '300523',
      title: 'The Blue Road (2026)',
      shortTitle: 'The Blue Road',
      type: 'TV Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '8 Episodes',
      year: '2026',
      age: 'U/A 16+',
      genres: 'Drama • Mystery • Adventure',
      audio: 'English, Hindi',
      landscape: 'assets/images/the_blue_road_landscape.jpg',
      poster: 'assets/images/the_blue_road_poster.jpg',
      desc: 'Along a misty coastal highway, a series of interconnected lives collide in a haunting 8-episode journey of survival, secrets, and redemption.',
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '46m',
        epOverviewPrefix: 'The Blue Road Season 1'
      })
    },
    manglik_s1: {
      key: 'manglik_s1',
      tmdb: '342653',
      title: 'Manglik (2026)',
      shortTitle: 'Manglik',
      type: 'Web Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '6 Episodes',
      year: '2026',
      age: 'U/A 16+',
      genres: 'Drama • Romance • Family',
      audio: 'Hindi [Original]',
      landscape: 'assets/images/manglik_landscape.jpg',
      poster: 'assets/images/manglik_poster.jpg',
      desc: 'Tradition clashes with modern love when an unexpected astrological twist turns a grand Indian wedding into a 6-episode emotional rollercoaster.',
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '38m',
        epOverviewPrefix: 'Manglik Season 1'
      })
    }
  };

  window.SANDFLIX_SHOWS_DB = SANDFLIX_SHOWS_DB;

  function buildShowPlayCall(s, seasonNum, epNum, playTitle) {
    var safeTitle = String(playTitle || s.shortTitle).replace(/'/g, "\\'");
    if (s.embedType === 'movie') {
      return "openEmbedPlayer('" + s.tmdb + "', '" + safeTitle + "', 1, '" + s.key + "')";
    }
    return "openShowEpisodePlayer('" + s.tmdb + "', " + seasonNum + ", " + epNum + ", '" + safeTitle + "')";
  }

  function createShowCardHtml(showKey) {
    var s = SANDFLIX_SHOWS_DB[showKey];
    if (!s) return '';
    var ep1Title = s.embedType === 'movie' ? s.title : (s.shortTitle + ' — S' + s.season + ' E1');
    var playCall = buildShowPlayCall(s, s.season, 1, ep1Title);
    return (
      '<article class="n-card compact official-master-card show-series-card" onclick="openShowDetailsModal(\'' + s.key + '\')" title="' + s.title + ' (' + s.seasonLabel + ')">' +
      '<div class="n-card-thumb">' +
      '<img src="' + s.landscape + '" data-poster="' + s.poster + '" alt="' + s.shortTitle + '" loading="lazy" decoding="async">' +
      '<div class="n-card-overlay">' +
      '<div class="n-card-actions">' +
      '<button class="n-btn-circle play" onclick="event.stopPropagation(); ' + playCall + ';" title="Play ' + s.shortTitle + '">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>' +
      '</button>' +
      '<button class="n-btn-circle" onclick="event.stopPropagation(); toggleMyList(this);" title="My List">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>' +
      '</button>' +
      '<button class="n-btn-circle" onclick="event.stopPropagation(); alert(\'Added to Liked list!\');" title="Like">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>' +
      '</button>' +
      '<button class="n-btn-circle chevron" onclick="event.stopPropagation(); openShowDetailsModal(\'' + s.key + '\');" title="View All Episodes">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
      '</button>' +
      '</div>' +
      '<div class="n-card-info">' +
      '<h4 class="n-movie-name">' + s.shortTitle + '</h4>' +
      '<p class="n-card-genres">' + s.seasonLabel + ' &bull; ' + s.episodeCountLabel + ' &bull; ' + s.genres + '</p>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  var SHOWS_ROW_KEYS = {
    showsRowTrackTrending: [
      'from_s4', 'kapil_show_s5', 'dhindora_s2', 'akka_s1', 'wwe_wargames_s40',
      'roadies_s21', 'the_body_s1', 'the_blue_road_s1', 'manglik_s1', 'salish_christmas_s1'
    ],
    showsRowTrackIndian: [
      'kapil_show_s5', 'dhindora_s2', 'akka_s1', 'roadies_s21', 'manglik_s1'
    ],
    showsRowTrackThriller: [
      'from_s4', 'akka_s1', 'the_body_s1', 'the_blue_road_s1'
    ],
    showsRowTrackReality: [
      'wwe_wargames_s40', 'kapil_show_s5', 'roadies_s21', 'salish_christmas_s1'
    ]
  };

  function renderShowsRows() {
    Object.keys(SHOWS_ROW_KEYS).forEach(function (trackId) {
      var el = document.getElementById(trackId);
      if (!el) return;
      el.innerHTML = SHOWS_ROW_KEYS[trackId].map(createShowCardHtml).join('');
    });
  }

  var currentModalShowKey = null;
  var currentModalSeason = 1;

  function renderShowModalEpisodes(s, seasonNum) {
    var epListEl = document.getElementById('showsModalEpisodesList');
    if (!epListEl || !s) return;
    currentModalSeason = parseInt(seasonNum, 10) || s.season || 1;
    var playLabel = document.getElementById('sModalPlayLabel');
    if (playLabel) playLabel.textContent = s.embedType === 'movie' ? 'Play Full Show' : ('Play S' + currentModalSeason + ' E1');

    epListEl.innerHTML = s.episodes.map(function (ep) {
      var epPlayTitle = s.embedType === 'movie'
        ? (s.title + ' — ' + ep.title)
        : (s.shortTitle + ' — S' + currentModalSeason + ' E' + ep.number + ' (' + ep.title + ')');
      var epPlayCall = buildShowPlayCall(s, currentModalSeason, ep.number, epPlayTitle);
      var statusClass = (currentModalSeason === s.season && ep.status === 'Scheduled') ? 'is-scheduled' : 'is-released';
      var statusText = (currentModalSeason === s.season) ? ep.status : 'Released';
      return (
        '<div class="shows-ep-row" onclick="closeShowDetailsModal(true); ' + epPlayCall + ';" role="button" tabindex="0">' +
        '<div class="shows-ep-num">' + ep.number + '</div>' +
        '<div class="shows-ep-thumb">' +
        '<img src="' + s.landscape + '" alt="' + ep.title + '" loading="lazy">' +
        '<div class="shows-ep-play-overlay">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>' +
        '</div>' +
        '</div>' +
        '<div class="shows-ep-info">' +
        '<div class="shows-ep-top">' +
        '<span class="shows-ep-title">' + ep.number + '. ' + ep.title + '</span>' +
        '<span class="shows-ep-meta">' +
        '<span class="shows-ep-status ' + statusClass + '">' + statusText + '</span>' +
        '<span class="shows-ep-dur">' + ep.duration + '</span>' +
        '</span>' +
        '</div>' +
        '<p class="shows-ep-desc">' + ep.overview + '</p>' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function changeShowModalSeason(seasonVal) {
    var s = currentModalShowKey ? SANDFLIX_SHOWS_DB[currentModalShowKey] : null;
    if (!s) return;
    renderShowModalEpisodes(s, seasonVal);
  }
  window.changeShowModalSeason = changeShowModalSeason;

  function openShowDetailsModal(showKey) {
    var s = SANDFLIX_SHOWS_DB[showKey];
    if (!s) return;
    currentModalShowKey = showKey;
    currentModalSeason = s.season || 1;

    var modal = document.getElementById('showsEpisodeModal');
    if (!modal) return;

    var heroImg = document.getElementById('sModalHeroImg');
    var titleEl = document.getElementById('sModalTitle');
    var playLabel = document.getElementById('sModalPlayLabel');
    var seasonBadge = document.getElementById('sModalSeasonBadge');
    var yearEl = document.getElementById('sModalYear');
    var ageEl = document.getElementById('sModalAge');
    var epCountEl = document.getElementById('sModalEpCount');
    var tmdbBadge = document.getElementById('sModalTmdbBadge');
    var descEl = document.getElementById('sModalDesc');
    var typeEl = document.getElementById('sModalType');
    var genresEl = document.getElementById('sModalGenres');
    var audioEl = document.getElementById('sModalAudio');
    var seasonLabelEl = document.getElementById('sModalSeasonLabel');

    if (heroImg) heroImg.src = s.landscape;
    if (titleEl) titleEl.textContent = s.title;
    if (playLabel) playLabel.textContent = s.embedType === 'movie' ? 'Play Full Show' : ('Play S' + currentModalSeason + ' E1');
    if (seasonBadge) seasonBadge.textContent = s.seasonLabel;
    if (yearEl) yearEl.textContent = s.year;
    if (ageEl) ageEl.textContent = s.age;
    if (epCountEl) epCountEl.textContent = s.episodeCountLabel;
    if (tmdbBadge) tmdbBadge.textContent = 'TMDB: ' + s.tmdb;
    if (descEl) descEl.textContent = s.desc;
    if (typeEl) typeEl.textContent = s.type;
    if (genresEl) genresEl.textContent = s.genres;
    if (audioEl) audioEl.textContent = s.audio;
    if (seasonLabelEl) {
      if (s.embedType !== 'movie' && s.season > 1) {
        var optionsHtml = '';
        for (var sn = s.season; sn >= 1; sn--) {
          optionsHtml += '<option value="' + sn + '"' + (sn === s.season ? ' selected' : '') + '>Season ' + sn + '</option>';
        }
        seasonLabelEl.innerHTML =
          '<select id="sModalSeasonSelect" class="shows-season-select" onchange="changeShowModalSeason(this.value)" aria-label="Select Season">' +
          optionsHtml +
          '</select>';
      } else {
        seasonLabelEl.textContent = s.seasonLabel + ' • ' + s.episodeCountLabel;
      }
    }

    renderShowModalEpisodes(s, currentModalSeason);

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  window.openShowDetailsModal = openShowDetailsModal;

  function closeShowDetailsModal(keepScrollLock) {
    var modal = document.getElementById('showsEpisodeModal');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
    if (!keepScrollLock) {
      document.body.style.overflow = '';
    }
  }
  window.closeShowDetailsModal = closeShowDetailsModal;

  function playCurrentShowFirstEpisode() {
    var s = currentModalShowKey ? SANDFLIX_SHOWS_DB[currentModalShowKey] : null;
    if (!s) return;
    closeShowDetailsModal(true);
    if (s.embedType === 'movie') {
      openEmbedPlayer(s.tmdb, s.title, 1, s.key);
    } else {
      openShowEpisodePlayer(s.tmdb, currentModalSeason, 1, s.shortTitle + ' — S' + currentModalSeason + ' E1');
    }
  }
  window.playCurrentShowFirstEpisode = playCurrentShowFirstEpisode;

  function toggleShowsGenreDropdown() {
    var menu = document.getElementById('showsGenreDropdownMenu');
    if (menu) menu.classList.toggle('show');
  }
  window.toggleShowsGenreDropdown = toggleShowsGenreDropdown;

  function selectShowGenre(catKey, catLabel) {
    var label = document.getElementById('currentShowsGenreLabel');
    if (label) label.textContent = catLabel;

    var menu = document.getElementById('showsGenreDropdownMenu');
    if (menu) menu.classList.remove('show');

    var rows = document.querySelectorAll('#shows-view .netflix-row[data-show-category]');
    rows.forEach(function (row) {
      var cat = row.getAttribute('data-show-category');
      if (catKey === 'all' || cat === catKey) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  }
  window.selectShowGenre = selectShowGenre;

  document.addEventListener('click', function (e) {
    var btn = document.getElementById('showsGenreDropdownBtn');
    var menu = document.getElementById('showsGenreDropdownMenu');
    if (menu && menu.classList.contains('show') && btn && !btn.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('show');
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderShowsRows);
  } else {
    renderShowsRows();
  }
})();
