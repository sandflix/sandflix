// Sandflix Shows & Web Series Catalog, Row Renderer & Netflix-Style Episode Modal
(function () {
  function buildEpisodes(total, options) {
    var opts = options || {};
    var releasedCount = typeof opts.released === 'number' ? opts.released : total;
    var startNum = typeof opts.start === 'number' ? opts.start : 1;
    var duration = opts.duration || '44m';
    var customTitles = opts.titles || {};
    var list = [];
    for (var i = startNum; i <= total; i++) {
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
    },
    melbourne_mates_s1: {
      key: 'melbourne_mates_s1',
      tmdb: '344186',
      isTop10: true,
      title: 'Melbourne Mates (2026)',
      shortTitle: 'Melbourne Mates',
      type: 'Web Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '6 Episodes',
      year: '2026',
      age: 'U/A 16+',
      genres: 'Comedy • Drama • Friendship',
      audio: 'Hindi Dub Available, Telugu',
      landscape: 'assets/images/shows/melbourne_mates_landscape.jpg',
      poster: 'assets/images/shows/melbourne_mates_poster.jpg',
      desc: 'Four young roommates navigating life, ambition, love, and hilarious cultural mishaps in Melbourne across 6 binge-worthy episodes with Hindi dub available.',
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '36m',
        epOverviewPrefix: 'Melbourne Mates Season 1'
      })
    },
    trinity_s1: {
      key: 'trinity_s1',
      tmdb: '294607',
      isTop10: true,
      title: 'Trinity (2026)',
      shortTitle: 'Trinity',
      type: 'TV Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '8 Episodes',
      year: '2026',
      age: 'A 18+',
      genres: 'Thriller • Crime • Drama',
      audio: 'English, Hindi',
      landscape: 'assets/images/shows/trinity_landscape.jpg',
      poster: 'assets/images/shows/trinity_poster.jpg',
      desc: 'Released 1 December 2026. A gripping political and military conspiracy connects a naval commander aboard a nuclear submarine to the highest corridors of power.',
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '52m',
        epOverviewPrefix: 'Trinity Season 1'
      })
    },
    berlin_lady_s1: {
      key: 'berlin_lady_s1',
      tmdb: '308014',
      isTop10: true,
      title: 'Berlin and the Lady with an Ermine (2026)',
      shortTitle: 'Berlin and the Lady with an Ermine',
      type: 'TV Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '8 Episodes',
      year: '2026',
      age: 'A 18+',
      genres: 'Heist • Crime • Thriller',
      audio: 'Spanish, English, Hindi',
      landscape: 'assets/images/shows/berlin_lady_landscape.jpg',
      poster: 'assets/images/shows/berlin_lady_poster.jpg',
      desc: 'Premiered 15 May 2026. Berlin and his master crew reunite in Seville for an audacious art-world heist targeting a priceless Da Vinci masterpiece across 8 episodes.',
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '48m',
        epOverviewPrefix: 'Berlin and the Lady with an Ermine S01'
      })
    },
    rana_naidu_s2: {
      key: 'rana_naidu_s2',
      tmdb: '203202',
      isTop10: true,
      title: 'Rana Naidu (2023–2025)',
      shortTitle: 'Rana Naidu',
      type: 'Web Series',
      season: 2,
      seasonLabel: 'Seasons 1–2',
      episodeCountLabel: '10 Episodes',
      year: '2023–2025',
      age: 'A 18+',
      genres: 'Action • Crime • Drama',
      audio: 'Hindi [Original], Telugu, Tamil',
      landscape: 'assets/images/shows/rana_naidu_landscape.jpg',
      poster: 'assets/images/shows/rana_naidu_poster.jpg',
      desc: 'Mumbai’s go-to celebrity fixer handles the dirtiest scandals of the rich and famous while battling explosive family turf wars across 2 gritty seasons.',
      episodes: buildEpisodes(10, {
        season: 2,
        duration: '47m',
        epOverviewPrefix: 'Rana Naidu'
      })
    },
    taskaree_s1: {
      key: 'taskaree_s1',
      tmdb: '308482',
      isTop10: true,
      title: "Taskaree: The Smuggler's Web (2026)",
      shortTitle: "Taskaree: The Smuggler's Web",
      type: 'Web Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '7 Episodes',
      year: '2026',
      age: 'U/A 16+',
      genres: 'Crime • Thriller • Investigation',
      audio: 'Hindi [Original]',
      landscape: 'assets/images/shows/taskaree_landscape.jpg',
      poster: 'assets/images/shows/taskaree_poster.jpg',
      desc: 'A high-stakes Hindi crime thriller following an elite customs intelligence unit dismantling an international smuggling syndicate across 7 intense episodes.',
      episodes: buildEpisodes(7, {
        season: 1,
        duration: '46m',
        epOverviewPrefix: "Taskaree: The Smuggler's Web S01"
      })
    },
    wednesday_s2: {
      key: 'wednesday_s2',
      tmdb: '119051',
      isTop10: true,
      title: 'Wednesday (2022–2025)',
      shortTitle: 'Wednesday',
      type: 'TV Series',
      season: 2,
      seasonLabel: 'Seasons 1–2',
      episodeCountLabel: '8 Episodes',
      year: '2022–2025',
      age: 'U/A 13+',
      genres: 'Mystery • Supernatural • Comedy',
      audio: 'English, Hindi',
      landscape: 'assets/images/shows/wednesday_landscape.jpg',
      poster: 'assets/images/shows/wednesday_poster.jpg',
      desc: 'Smart, sarcastic, and a little dead inside, Wednesday Addams investigates chilling supernatural mysteries at Nevermore Academy across 2 seasons.',
      episodes: buildEpisodes(8, {
        season: 2,
        duration: '50m',
        epOverviewPrefix: 'Wednesday'
      })
    },
    super_subbu_s1: {
      key: 'super_subbu_s1',
      tmdb: '283609',
      isTop10: false,
      title: 'Super Subbu (2026)',
      shortTitle: 'Super Subbu',
      type: 'Web Series',
      season: 1,
      seasonLabel: 'Season 1',
      episodeCountLabel: '7 Episodes',
      year: '2026',
      age: 'U/A 16+',
      genres: 'Comedy • Drama • Family',
      audio: 'Hindi Audio Available, Telugu',
      landscape: 'assets/images/shows/super_subbu_landscape.jpg',
      poster: 'assets/images/shows/super_subbu_poster.jpg',
      desc: 'A quirky small-town teacher gets caught in hilarious chaos when an unexpected assignment turns his quiet life upside down across 7 episodes.',
      episodes: buildEpisodes(7, {
        season: 1,
        duration: '35m',
        epOverviewPrefix: 'Super Subbu Season 1'
      })
    },
    money_heist_s5: {
      key: 'money_heist_s5',
      tmdb: '71446',
      isTop10: false,
      title: 'Money Heist (La casa de papel) (2017–2021)',
      shortTitle: 'Money Heist',
      type: 'TV Series',
      season: 5,
      seasonLabel: 'Seasons 1–5',
      episodeCountLabel: '13 Episodes',
      year: '2017–2021',
      age: 'A 18+',
      genres: 'Heist • Crime • Thriller',
      audio: 'Spanish, English, Hindi',
      landscape: 'assets/images/shows/money_heist_landscape.jpg',
      poster: 'assets/images/shows/money_heist_poster.jpg',
      desc: 'Original Title: La casa de papel. An enigmatic mastermind known as The Professor recruits eight specialists to pull off history’s greatest heists across 5 seasons.',
      episodes: buildEpisodes(13, {
        season: 5,
        duration: '50m',
        epOverviewPrefix: 'Money Heist (La casa de papel)'
      })
    },
    indias_got_latent_s2: {
      key: 'indias_got_latent_s2',
      tmdb: '262838',
      isTop10: true,
      title: "India's Got Latent (2026)",
      shortTitle: "India's Got Latent",
      type: 'Reality Comedy',
      season: 2,
      seasonLabel: 'Season 2',
      episodeCountLabel: 'Episodes 2–9',
      year: '2026',
      age: 'A 18+',
      genres: 'Comedy • Reality • Talent Show',
      audio: 'Hindi [Original]',
      landscape: 'assets/images/shows/indias_got_latent_landscape.jpg',
      poster: 'assets/images/shows/indias_got_latent_poster.jpg',
      desc: 'Samay Raina and a rotating panel of celebrity judges roast, rate, and celebrate India’s most bizarre, unfiltered, and unexpectedly brilliant latent talents in Season 2 (Episodes 2–9).',
      episodes: buildEpisodes(9, {
        start: 2,
        season: 2,
        duration: '58m',
        epOverviewPrefix: "India's Got Latent Season 2"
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
    var firstEp = (s.episodes && s.episodes.length) ? s.episodes[0].number : 1;
    var ep1Title = s.embedType === 'movie' ? s.title : (s.shortTitle + ' — S' + s.season + ' E' + firstEp);
    var playCall = buildShowPlayCall(s, s.season, firstEp, ep1Title);
    var top10TagHtml = s.isTop10 ? '<span class="n-card-top-tag">TOP 10</span>' : '';
    return (
      '<article class="n-card compact official-master-card show-series-card" onclick="openShowDetailsModal(\'' + s.key + '\')" title="' + s.title + ' (' + s.seasonLabel + ')">' +
      '<div class="n-card-thumb">' +
      '<img src="' + s.landscape + '" data-poster="' + s.poster + '" alt="' + s.shortTitle + '" loading="lazy" decoding="async">' +
      top10TagHtml +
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
      'indias_got_latent_s2', 'melbourne_mates_s1', 'trinity_s1', 'berlin_lady_s1', 'rana_naidu_s2',
      'taskaree_s1', 'wednesday_s2', 'super_subbu_s1', 'money_heist_s5',
      'from_s4', 'kapil_show_s5', 'dhindora_s2', 'akka_s1', 'wwe_wargames_s40',
      'roadies_s21', 'the_body_s1', 'the_blue_road_s1', 'manglik_s1'
    ],
    showsRowTrackIndian: [
      'indias_got_latent_s2', 'melbourne_mates_s1', 'rana_naidu_s2', 'taskaree_s1', 'super_subbu_s1',
      'kapil_show_s5', 'dhindora_s2', 'akka_s1', 'roadies_s21', 'manglik_s1'
    ],
    showsRowTrackThriller: [
      'trinity_s1', 'berlin_lady_s1', 'wednesday_s2', 'money_heist_s5',
      'rana_naidu_s2', 'taskaree_s1', 'from_s4', 'akka_s1', 'the_body_s1', 'the_blue_road_s1'
    ],
    showsRowTrackReality: [
      'indias_got_latent_s2', 'wwe_wargames_s40', 'kapil_show_s5', 'roadies_s21'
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
        '<div class="shows-ep-row" onclick="launchShowEpisodeFromModal(\'' + s.key + '\', ' + currentModalSeason + ', ' + ep.number + ');" role="button" tabindex="0">' +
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

  function launchShowEpisodeFromModal(showKey, seasonNum, epNum) {
    var s = SANDFLIX_SHOWS_DB[showKey];
    if (!s) return;
    var sec = parseInt(seasonNum, 10) || s.season || 1;
    var num = parseInt(epNum, 10) || 1;
    var epObj = (s.episodes || []).find(function (e) { return e.number === num; }) || { title: 'Episode ' + num };
    window.__sandflixShowPlayContext = {
      key: s.key,
      tmdb: String(s.tmdb),
      season: sec,
      episode: num,
      totalEpisodes: (s.episodes || []).length
    };
    window.__sandflixShowReturnToEpisodes = true;
    closeShowDetailsModal(true);
    if (s.embedType === 'movie') {
      openEmbedPlayer(s.tmdb, s.title + ' — ' + epObj.title, 1, s.key);
    } else {
      var epPlayTitle = s.shortTitle + ' — S' + sec + ' E' + num + ' (' + epObj.title + ')';
      openShowEpisodePlayer(s.tmdb, sec, num, epPlayTitle);
    }
  }
  window.launchShowEpisodeFromModal = launchShowEpisodeFromModal;

  function playNextShowEpisode() {
    var ctx = window.__sandflixShowPlayContext;
    if (!ctx || !ctx.key) return false;
    var s = SANDFLIX_SHOWS_DB[ctx.key];
    if (!s || s.embedType === 'movie' || !Array.isArray(s.episodes)) return false;
    var nextNum = ctx.episode + 1;
    if (nextNum > s.episodes.length) return false;
    ctx.episode = nextNum;
    var epObj = s.episodes.find(function (e) { return e.number === nextNum; }) || { title: 'Episode ' + nextNum };
    var epPlayTitle = s.shortTitle + ' — S' + ctx.season + ' E' + nextNum + ' (' + epObj.title + ')';
    window.__sandflixShowReturnToEpisodes = true;
    if (typeof window.openShowEpisodePlayer === 'function') {
      window.openShowEpisodePlayer(s.tmdb, ctx.season, nextNum, epPlayTitle);
      return true;
    }
    return false;
  }
  window.playNextShowEpisode = playNextShowEpisode;

  function reopenActiveShowModal() {
    var ctx = window.__sandflixShowPlayContext;
    window.__sandflixShowReturnToEpisodes = false;
    if (!ctx || !ctx.key || !SANDFLIX_SHOWS_DB[ctx.key]) return;
    openShowDetailsModal(ctx.key);
    if (ctx.season && ctx.season !== currentModalSeason) {
      var sel = document.getElementById('sModalSeasonSelect');
      if (sel) sel.value = String(ctx.season);
      renderShowModalEpisodes(SANDFLIX_SHOWS_DB[ctx.key], ctx.season);
    }
  }
  window.reopenActiveShowModal = reopenActiveShowModal;

  function closeShowDetailsModal(keepScrollLock) {
    var modal = document.getElementById('showsEpisodeModal');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
    if (!keepScrollLock) {
      window.__sandflixShowReturnToEpisodes = false;
      document.body.style.overflow = '';
    }
  }
  window.closeShowDetailsModal = closeShowDetailsModal;

  function playCurrentShowFirstEpisode() {
    var s = currentModalShowKey ? SANDFLIX_SHOWS_DB[currentModalShowKey] : null;
    if (!s) return;
    launchShowEpisodeFromModal(s.key, currentModalSeason, 1);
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
