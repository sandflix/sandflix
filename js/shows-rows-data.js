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
,
    pritam_pedro_s1: {
      key: "pritam_pedro_s1",
      tmdb: "243206",
      isTop10: false,
      title: "Pritam and Pedro (2026)",
      shortTitle: "Pritam and Pedro",
      type: "Indian Web Series",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Thriller",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/pritam_pedro_s1_poster.jpg",
      poster: "assets/images/shows/pritam_pedro_s1_poster.jpg",
      desc: "The dynamic between the two contrasting personalities, a seasoned cop who prefers old-school methods and a tech-savvy cop who relies on modern technology for investigations, as they navigate their partnership in solving crimes.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Pritam and Pedro"
      })
    },
    raakh_s1: {
      key: "raakh_s1",
      tmdb: "284631",
      isTop10: false,
      title: "Raakh (2026)",
      shortTitle: "Raakh",
      type: "Crime Thriller Series",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Action • Thriller",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/raakh_s1_poster.jpg",
      poster: "assets/images/shows/raakh_s1_poster.jpg",
      desc: "Raakh is a haunting crime investigation that begins with the disappearance and murder of two teenagers in Delhi. Set in 1978, when such brutality was rare and shocking, the series follows the relentless manhunt launched to track down the killers while exploring the disturbing psyche of the men behind the crime.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Raakh"
      })
    },
    sapne_vs_everyone_s2: {
      key: "sapne_vs_everyone_s2",
      tmdb: "240983",
      isTop10: false,
      title: "Sapne vs Everyone",
      shortTitle: "Sapne vs Everyone",
      type: "Drama Series",
      season: 2,
      seasonLabel: "Seasons 1–2",
      episodeCountLabel: "5 Episodes",
      year: "2023–2026",
      age: "U/A 16+",
      genres: "Drama • Thriller",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/sapne_vs_everyone_s2_landscape.jpg",
      poster: "assets/images/shows/sapne_vs_everyone_s2_poster.jpg",
      desc: "Two young men chase impossible dreams in the ruthless world of real estate sales. Prashant, driven by love, longs to be a great actor, while Jimmy, fueled by vengeance, seeks to be Delhi's richest man. Both are obsessive dreamers with opposite paths. When fate unites them, they clash with each other and a brutal world that spares no one who dares to dream.",
      episodes: buildEpisodes(5, {
        season: 2,
        duration: '45m',
        epOverviewPrefix: "Sapne vs Everyone"
      })
    },
    ekaki_s1: {
      key: "ekaki_s1",
      tmdb: "284631",
      isTop10: false,
      title: "Ekaki (2025)",
      shortTitle: "Ekaki",
      type: "Web Series",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "5 Episodes",
      year: "2025",
      age: "U/A 16+",
      genres: "Drama • Thriller",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/ekaki_s1_poster.jpg",
      poster: "assets/images/shows/ekaki_s1_poster.jpg",
      desc: "Ekaki (2025) — streaming in HD across 5 episodes on Sandflix.",
      episodes: buildEpisodes(5, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Ekaki"
      })
    },
    o_saathi_re_s1: {
      key: "o_saathi_re_s1",
      tmdb: "281722",
      isTop10: false,
      title: "O Saathi Re (2026)",
      shortTitle: "O Saathi Re",
      type: "Romance Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Romance",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/o_saathi_re_s1_poster.jpg",
      poster: "assets/images/shows/o_saathi_re_s1_poster.jpg",
      desc: "When Karan discovers that his wife, Roshni, is cheating on him, he decides to help her and dedicates himself to her personal fulfillment—even though it destroys him.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "O Saathi Re"
      })
    },
    nine_to_six_s1: {
      key: "nine_to_six_s1",
      tmdb: "310209",
      isTop10: false,
      title: "Nine to Six (2026)",
      shortTitle: "Nine to Six",
      type: "Comedy Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "12 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Comedy • Romance",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/nine_to_six_s1_poster.jpg",
      poster: "assets/images/shows/nine_to_six_s1_poster.jpg",
      desc: "Kang Yi Ji has long kept romance on the sidelines, pouring all her energy into her career. Her perspective shifts when she meets Han Seon Woo, whose warmth and thoughtfulness help her rediscover love. Together, they navigate both professional challenges and personal growth, finding balance in work and life.",
      episodes: buildEpisodes(12, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Nine to Six"
      })
    },
    boy_stole_billions_s1: {
      key: "boy_stole_billions_s1",
      tmdb: "337600",
      isTop10: false,
      title: "The Boy Who Stole Billions (2026)",
      shortTitle: "The Boy Who Stole Billions",
      type: "Docuseries",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "3 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Thriller",
      audio: "Hindi, English",
      landscape: "assets/images/shows/boy_stole_billions_s1_poster.jpg",
      poster: "assets/images/shows/boy_stole_billions_s1_poster.jpg",
      desc: "The series delves into one of the biggest frauds in U.S. history with unprecedented access and exclusive firsthand accounts from Sam Bankman-Fried himself from prison.",
      episodes: buildEpisodes(3, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "The Boy Who Stole Billions"
      })
    },
    musafir_cafe_s1: {
      key: "musafir_cafe_s1",
      tmdb: "313101",
      isTop10: false,
      title: "Musafir Cafe (2026)",
      shortTitle: "Musafir Cafe",
      type: "Romance Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Romance",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/musafir_cafe_s1_poster.jpg",
      poster: "assets/images/shows/musafir_cafe_s1_poster.jpg",
      desc: "Chander feels an undeniable connection with Sudha. Years later, he builds a new life in the hills with Preeti, but memories of the past linger.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Musafir Cafe"
      })
    },
    chiraiya_s1: {
      key: "chiraiya_s1",
      tmdb: "284631",
      isTop10: false,
      title: "Chiraiya (2026)",
      shortTitle: "Chiraiya",
      type: "Indian Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Thriller",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/chiraiya_s1_poster.jpg",
      poster: "assets/images/shows/chiraiya_s1_poster.jpg",
      desc: "Chiraiya — streaming in HD across 6 episodes on Sandflix.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Chiraiya"
      })
    },
    adarsh_baal_vidyalaya_s1: {
      key: "adarsh_baal_vidyalaya_s1",
      tmdb: "284631",
      isTop10: false,
      title: "Adarsh Baal Vidyalaya (2026)",
      shortTitle: "Adarsh Baal Vidyalaya",
      type: "Comedy Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "7 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Comedy",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/adarsh_baal_vidyalaya_s1_poster.jpg",
      poster: "assets/images/shows/adarsh_baal_vidyalaya_s1_poster.jpg",
      desc: "In a dysfunctional Delhi Government School, a laidback headmaster's attempt at a fully paid Cambridge trip sparks a chaotic makeover attempt - forcing a ragtag team of teachers to fix the broken system, one blackboard lesson at a time.",
      episodes: buildEpisodes(7, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Adarsh Baal Vidyalaya"
      })
    },
    operation_safed_sagar_s1: {
      key: "operation_safed_sagar_s1",
      tmdb: "284753",
      isTop10: false,
      title: "Operation Safed Sagar (2026)",
      shortTitle: "Operation Safed Sagar",
      type: "War Action Series",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Action • War",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/operation_safed_sagar_s1_poster.jpg",
      poster: "assets/images/shows/operation_safed_sagar_s1_poster.jpg",
      desc: "As the Kargil War erupts between India and Pakistan, the Golden Arrows squadron of the Air Force takes flight on a dangerous mission behind enemy lines.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Operation Safed Sagar"
      })
    },
    made_in_india_titan_s1: {
      key: "made_in_india_titan_s1",
      tmdb: "297171",
      isTop10: false,
      title: "Made in India: A Titan Story (2026)",
      shortTitle: "Made in India: A Titan Story",
      type: "Biographical Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Thriller",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/made_in_india_titan_s1_poster.jpg",
      poster: "assets/images/shows/made_in_india_titan_s1_poster.jpg",
      desc: "A visionary man Xerxes Desai with his team turns humiliation into history by building India's first world-class watch brand, proving that time itself can be reclaimed through courage, failure, and innovation.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Made in India: A Titan Story"
      })
    },
    knight_seven_kingdoms_s2: {
      key: "knight_seven_kingdoms_s2",
      tmdb: "224372",
      isTop10: false,
      title: "A Knight of the Seven Kingdoms (2026)",
      shortTitle: "A Knight of the Seven Kingdoms",
      type: "Fantasy Epic",
      season: 2,
      seasonLabel: "Seasons 1–2",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Action • Fantasy",
      audio: "English, Hindi",
      landscape: "assets/images/shows/knight_seven_kingdoms_s2_landscape.jpg",
      poster: "assets/images/shows/knight_seven_kingdoms_s2_poster.jpg",
      desc: "A century before the events of Game of Thrones, two unlikely heroes wandered Westeros: a young, naive but courageous knight, Ser Duncan the Tall, and his diminutive squire, Egg. Set in an age when the Targaryen line still holds the Iron Throne and the last dragon has not yet passed from living memory, great destinies, powerful foes, and dangerous exploits await these improbable and incomparable friends.",
      episodes: buildEpisodes(6, {
        season: 2,
        duration: '45m',
        epOverviewPrefix: "A Knight of the Seven Kingdoms"
      })
    },
    his_and_hers_s1: {
      key: "his_and_hers_s1",
      tmdb: "259731",
      isTop10: false,
      title: "His & Hers (2026)",
      shortTitle: "His & Hers",
      type: "Mystery Thriller",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Crime • Thriller",
      audio: "English, Hindi",
      landscape: "assets/images/shows/his_and_hers_s1_poster.jpg",
      poster: "assets/images/shows/his_and_hers_s1_poster.jpg",
      desc: "Set in the sweltering heat of Atlanta, Anna lives in haunting reclusion, fading away from her friends and career as a journalist. But when she overhears talk about a murder in Dahlonega — the sleepy north Georgia town where she grew up — Anna is snapped back to life, pouncing on the case and searching for answers. Detective Jack Harper is strangely suspicious of her involvement, chasing her into the crosshairs of his own investigation.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "His & Hers"
      })
    },
    young_sherlock_s1: {
      key: "young_sherlock_s1",
      tmdb: "255661",
      isTop10: false,
      title: "Young Sherlock (2026)",
      shortTitle: "Young Sherlock",
      type: "Mystery Adventure",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Action • Crime • Mystery",
      audio: "English, Hindi",
      landscape: "assets/images/shows/young_sherlock_s1_landscape.jpg",
      poster: "assets/images/shows/young_sherlock_s1_poster.jpg",
      desc: "Young Sherlock is touted as an irreverent, action-packed origin story of Sir Arthur Conan Doyle's beloved detective in an explosive re-imagining of this iconic character. At age 19, Sherlock Holmes is disgraced, raw, unfiltered, and unformed, when he finds himself caught up in a murder mystery at Oxford University which threatens his freedom. Diving into his first-ever case with a wild lack of discipline, Sherlock manages to unravel a globe-trotting conspiracy that will change his life forever.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Young Sherlock"
      })
    },
    widows_bay_s1: {
      key: "widows_bay_s1",
      tmdb: "270476",
      isTop10: false,
      title: "Widow's Bay (2026)",
      shortTitle: "Widow's Bay",
      type: "Mystery Horror",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "10 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Comedy • Horror • Supernatural",
      audio: "English",
      landscape: "assets/images/shows/widows_bay_s1_landscape.jpg",
      poster: "assets/images/shows/widows_bay_s1_poster.jpg",
      desc: "Widow's Bay is about a mysteriously cursed New England island and its superstitious citizens, led by a mayor who refuses to believe their warnings.",
      episodes: buildEpisodes(10, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Widow's Bay"
      })
    },
    lanterns_s1: {
      key: "lanterns_s1",
      tmdb: "95350",
      isTop10: false,
      title: "Lanterns (2026)",
      shortTitle: "Lanterns",
      type: "Sci-Fi Superhero",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Action • Adventure • Science-Fiction",
      audio: "English, Hindi",
      landscape: "assets/images/shows/lanterns_s1_landscape.jpg",
      poster: "assets/images/shows/lanterns_s1_poster.jpg",
      desc: "Lanterns follows new recruit John Stewart and Lantern legend Hal Jordan, two intergalactic cops drawn into a dark, Earth-based mystery as they investigate a murder in the American heartland.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Lanterns"
      })
    },
    the_testaments_s1: {
      key: "the_testaments_s1",
      tmdb: "287527",
      isTop10: false,
      title: "The Testaments (2026)",
      shortTitle: "The Testaments",
      type: "Dystopian Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "10 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Science-Fiction",
      audio: "English",
      landscape: "assets/images/shows/the_testaments_s1_landscape.jpg",
      poster: "assets/images/shows/the_testaments_s1_poster.jpg",
      desc: "The Testaments is based on Margaret Atwood's Booker Prize-winning novel of the same name, which was published in 2019 and takes place in the dystopian theocracy of Gilead. Years after the events of The Handmaid's Tale, The Testaments is a coming of age story that finds a new generation of young women in Gilead grappling with the bleak future that awaits them. For these young women, growing up in Gilead is all they have ever known, having no tangible memories of the outside world prior to their indoctrination into this life. Facing the prospect of being married off and living a life of servitude, they will be forced to search for allies, both new and old, to help in their fight for freedom and the life they deserve.",
      episodes: buildEpisodes(10, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "The Testaments"
      })
    },
    spider_noir_s1: {
      key: "spider_noir_s1",
      tmdb: "220102",
      isTop10: false,
      title: "Spider-Noir (2026)",
      shortTitle: "Spider-Noir",
      type: "Action Noir",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Action • Science-Fiction",
      audio: "English, Hindi",
      landscape: "assets/images/shows/spider_noir_s1_landscape.jpg",
      poster: "assets/images/shows/spider_noir_s1_poster.jpg",
      desc: "Spider-Noir tells the story of Ben Reilly, a seasoned, down on his luck private investigator in 1930s New York, who is forced to grapple with his past life, following a deeply personal tragedy, as the city's one and only superhero.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Spider-Noir"
      })
    },
    east_of_eden_s1: {
      key: "east_of_eden_s1",
      tmdb: "258165",
      isTop10: false,
      title: "East of Eden (2026)",
      shortTitle: "East of Eden",
      type: "Period Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "7 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Romance",
      audio: "English",
      landscape: "assets/images/shows/east_of_eden_s1_landscape.jpg",
      poster: "assets/images/shows/east_of_eden_s1_poster.jpg",
      desc: "East of Eden will explore the novel's themes of trauma and repair; love and betrayal; duty and free will. The series will sketch an intimate portrait of the Trask family against the backdrop of huge historical forces.",
      episodes: buildEpisodes(7, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "East of Eden"
      })
    },
    pride_prejudice_s1: {
      key: "pride_prejudice_s1",
      tmdb: "288672",
      isTop10: false,
      title: "Pride and Prejudice (2026)",
      shortTitle: "Pride and Prejudice",
      type: "Period Romance",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Romance • History",
      audio: "English",
      landscape: "assets/images/shows/pride_prejudice_s1_landscape.jpg",
      poster: "assets/images/shows/pride_prejudice_s1_poster.jpg",
      desc: "The adaptation will hew closely to the original text, reuniting existing fans with the timeless novel, while also introducing a new generation to Austen.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Pride and Prejudice"
      })
    },
    the_hunt_s1: {
      key: "the_hunt_s1",
      tmdb: "257992",
      isTop10: false,
      title: "The Hunt (2026)",
      shortTitle: "The Hunt",
      type: "Thriller",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "6 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Nature",
      audio: "English",
      landscape: "assets/images/shows/the_hunt_s1_poster.jpg",
      poster: "assets/images/shows/the_hunt_s1_poster.jpg",
      desc: "Taking an intimate and detailed look at the remarkable strategies employed by hunters to catch their prey and the hunted to escape. Sir David Attenborough narrates.",
      episodes: buildEpisodes(6, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "The Hunt"
      })
    },
    lord_of_the_flies_s1: {
      key: "lord_of_the_flies_s1",
      tmdb: "270572",
      isTop10: false,
      title: "Lord of the Flies (2026)",
      shortTitle: "Lord of the Flies",
      type: "Survival Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "4 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama",
      audio: "English",
      landscape: "assets/images/shows/lord_of_the_flies_s1_landscape.jpg",
      poster: "assets/images/shows/lord_of_the_flies_s1_poster.jpg",
      desc: "Lord of the Flies tells the story of a group of young boys who find themselves stranded on a tropical island.In an attempt to remain civil, the boys organise themselves, led by Ralph and supported by the group's intellectual, Piggy. But Jack, who is in charge of signal fire duty, is more interested in hunting and vying for leadership and begins to draw other boys away from the order of the group and ultimately from hope to tragedy.",
      episodes: buildEpisodes(4, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Lord of the Flies"
      })
    },
    cape_fear_s1: {
      key: "cape_fear_s1",
      tmdb: "277439",
      isTop10: false,
      title: "Cape Fear (2026)",
      shortTitle: "Cape Fear",
      type: "Psychological Thriller",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "10 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Thriller",
      audio: "English",
      landscape: "assets/images/shows/cape_fear_s1_landscape.jpg",
      poster: "assets/images/shows/cape_fear_s1_poster.jpg",
      desc: "A storm is coming for happily married attorneys Anna and Tom Bowden when Max Cady, the notorious killer they are responsible for putting behind bars, is let out of prison - and he wants vengeance.",
      episodes: buildEpisodes(10, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Cape Fear"
      })
    },
    the_gentlemen_s2: {
      key: "the_gentlemen_s2",
      tmdb: "236235",
      isTop10: false,
      title: "The Gentlemen",
      shortTitle: "The Gentlemen",
      type: "Crime Comedy",
      season: 2,
      seasonLabel: "Seasons 1–2",
      episodeCountLabel: "8 Episodes",
      year: "2024–2026",
      age: "U/A 16+",
      genres: "Comedy • Action • Crime",
      audio: "English, Hindi",
      landscape: "assets/images/shows/the_gentlemen_s2_poster.jpg",
      poster: "assets/images/shows/the_gentlemen_s2_poster.jpg",
      desc: "When aristocratic Eddie inherits the family estate, he discovers that it's home to an enormous weed empire — and its proprietors aren't going anywhere.",
      episodes: buildEpisodes(8, {
        season: 2,
        duration: '45m',
        epOverviewPrefix: "The Gentlemen"
      })
    },
    carrie_s1: {
      key: "carrie_s1",
      tmdb: "288673",
      isTop10: false,
      title: "Carrie (2026)",
      shortTitle: "Carrie",
      type: "Supernatural Horror",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Horror • Supernatural",
      audio: "English",
      landscape: "assets/images/shows/carrie_s1_landscape.jpg",
      poster: "assets/images/shows/carrie_s1_poster.jpg",
      desc: "Based on Stephen King's iconic debut novel, Carrie is a bold, timely, and surprising reinvention of this classic coming of age story, adapted for television for the first time by visionary showrunner Mike Flanagan. Misfit high schooler Carrie White has spent her life hidden away inside the walls of her home with her fiercely protective mother, Margaret. After her father's sudden, untimely death thrusts her into the unforgiving ecosystem of public high school, Carrie is forced to navigate a viral bullying scandal that tears through her community, the relentless pressure and casual cruelty of the social media age, and the awakening of mysterious telekinetic powers that rise alongside her adolescence. Told over eight propulsive episodes, the series expands King's cultural landmark - deepening its characters and tensions, and following the small, everyday choices that build toward a single, shattering night, in a gripping, deeply human story about kindness versus cruelty, and whether we're witnessing the making of a hero, a monster, or something far more complicated.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Carrie"
      })
    },
    tantara_s1: {
      key: "tantara_s1",
      tmdb: "256726",
      isTop10: false,
      title: "Tantara (2026)",
      shortTitle: "Tantara",
      type: "Upcoming Series",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "22 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama",
      audio: "Korean, English",
      landscape: "assets/images/shows/tantara_s1_poster.jpg",
      poster: "assets/images/shows/tantara_s1_poster.jpg",
      desc: "Friends from humble beginnings seize their chance in the glitz and glamour of Korea's 1970s showbiz scene — fighting to turn their grit into glory.",
      episodes: buildEpisodes(22, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Tantara"
      })
    },
    unaccustomed_earth_s1: {
      key: "unaccustomed_earth_s1",
      tmdb: "284631",
      isTop10: false,
      title: "Unaccustomed Earth (2026)",
      shortTitle: "Unaccustomed Earth",
      type: "Upcoming Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Romance",
      audio: "English",
      landscape: "assets/images/shows/unaccustomed_earth_s1_poster.jpg",
      poster: "assets/images/shows/unaccustomed_earth_s1_poster.jpg",
      desc: "Inspired by the internationally beloved bestseller of the same name, Unaccustomed Earth is an epic, soapy drama about a tight-knit immigrant community navigating love, desire, and belonging. When a star-crossed romance between a devoted wife and her long-lost love comes to light, a scandalous affair is born and new battle lines are drawn in the elite, insular Indian American community of Cambridge, Massachusetts. Rich with passion and unforgettable characters, Unaccustomed Earth is an intimate, nuanced look inside a tight-knit community.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Unaccustomed Earth"
      })
    },
    ted_animated_s1: {
      key: "ted_animated_s1",
      tmdb: "284631",
      isTop10: false,
      title: "Ted: The Animated Series (2026)",
      shortTitle: "Ted: The Animated Series",
      type: "Animated Comedy",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Comedy • Fantasy",
      audio: "English",
      landscape: "assets/images/shows/ted_animated_s1_landscape.jpg",
      poster: "assets/images/shows/ted_animated_s1_poster.jpg",
      desc: "Ted: The Animated Series is a sequel to the Ted and Ted 2 films. Picking up twelve years after the conclusion of the last movie, John and his thunder-buddy Ted are neighbors, both with families of their own and dead-end jobs. The series follows these two lovable stoners as they enable each other's bad ideas about marriage, parenting and the challenges of adult life.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Ted: The Animated Series"
      })
    },
    frisco_king_s1: {
      key: "frisco_king_s1",
      tmdb: "296244",
      isTop10: false,
      title: "Frisco King (2026)",
      shortTitle: "Frisco King",
      type: "Crime Drama",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "8 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Comedy • Crime",
      audio: "English",
      landscape: "assets/images/shows/frisco_king_s1_poster.jpg",
      poster: "assets/images/shows/frisco_king_s1_poster.jpg",
      desc: "Frisco King follows seasoned New Orleans gangster Lee Washington as he lands in Frisco, Texas, and discovers a hustler's playground hidden beneath the polished surface of American suburbia. Recruiting an ambitious protégé, a loyal driver, and a growing network of eccentric partners, Lee transforms small hustles into big business. But, every new score raises the stakes, and as his influence grows, so do the risks, forcing Lee to stay one grift ahead. Frisco may not know it yet, but its new king has arrived.",
      episodes: buildEpisodes(8, {
        season: 1,
        duration: '45m',
        epOverviewPrefix: "Frisco King"
      })
    }
,
    chaalchitra_s1: {
      key: "chaalchitra_s1",
      tmdb: "328925",
      isTop10: false,
      title: "Chaalchitra: The Sacred Frame (2026)",
      shortTitle: "Chaalchitra: The Sacred Frame",
      type: "Indian Web Series",
      season: 1,
      seasonLabel: "Season 1",
      episodeCountLabel: "7 Episodes",
      year: "2026",
      age: "U/A 16+",
      genres: "Drama • Mystery • Art",
      audio: "Hindi [Original]",
      landscape: "assets/images/shows/chaalchitra_s1_poster.jpg",
      poster: "assets/images/shows/chaalchitra_s1_poster.jpg",
      desc: "Chaalchitra: The Sacred Frame (2026) unfolds an atmospheric Indian mystery across 7 gripping episodes.",
      episodes: buildEpisodes(7, {
        season: 1,
        duration: "44m",
        epOverviewPrefix: "Chaalchitra: The Sacred Frame"
      })
    },
    special_ops_lioness_s3: {
      key: "special_ops_lioness_s3",
      tmdb: "113962",
      isTop10: true,
      title: "Special Ops: Lioness (2023–2026)",
      shortTitle: "Special Ops: Lioness",
      type: "Action Espionage Series",
      season: 3,
      seasonLabel: "Seasons 1–3",
      episodeCountLabel: "8 Episodes",
      year: "2023–2026",
      age: "A 18+",
      genres: "Drama • Thriller • Espionage",
      audio: "English, Hindi",
      landscape: "assets/images/shows/special_ops_lioness_s3_landscape.jpg",
      poster: "assets/images/shows/special_ops_lioness_s3_poster.jpg",
      desc: "Lioness, inspired by an actual U.S. Military program, follows the life of Joe while she attempts to balance her personal and professional life as the tip of the CIA's spear in the war on terror. The Lioness Program, overseen by Kaitlyn Meade and Donald Westfield, enlists an aggressive Marine Raider named Cruz to operate undercover alongside Joe among the power brokers of State terrorism in the CIA's efforts to thwart the next 9/11.",
      episodes: buildEpisodes(8, {
        season: 3,
        duration: "48m",
        epOverviewPrefix: "Special Ops: Lioness"
      })
    },
    one_piece_live_s2: {
      key: "one_piece_live_s2",
      tmdb: "111110",
      isTop10: true,
      title: "ONE PIECE (2023–2026) – Netflix Live Action",
      shortTitle: "ONE PIECE",
      type: "Live Action Adventure",
      season: 2,
      seasonLabel: "Seasons 1–2",
      episodeCountLabel: "8 Episodes",
      year: "2023–2026",
      age: "U/A 13+",
      genres: "Action • Adventure • Fantasy",
      audio: "English, Hindi, Japanese",
      landscape: "assets/images/shows/one_piece_live_s2_landscape.jpg",
      poster: "assets/images/shows/one_piece_live_s2_poster.jpg",
      desc: "With his straw hat and ragtag crew, young pirate Monkey D. Luffy goes on an epic voyage for treasure in this live-action adaptation of the popular manga.",
      episodes: buildEpisodes(8, {
        season: 2,
        duration: "55m",
        epOverviewPrefix: "ONE PIECE"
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
      'one_piece_live_s2', 'special_ops_lioness_s3', 'indias_got_latent_s2', 'melbourne_mates_s1', 'trinity_s1', 'berlin_lady_s1', 'rana_naidu_s2',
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
    ],
    showsRowTrackIndian2026: ["pritam_pedro_s1", "chaalchitra_s1", "raakh_s1", "sapne_vs_everyone_s2", "ekaki_s1", "o_saathi_re_s1", "nine_to_six_s1", "boy_stole_billions_s1", "musafir_cafe_s1", "taskaree_s1", "chiraiya_s1", "adarsh_baal_vidyalaya_s1", "operation_safed_sagar_s1", "made_in_india_titan_s1"],
    showsRowTrackIntl2026: ["one_piece_live_s2", "special_ops_lioness_s3", "knight_seven_kingdoms_s2", "his_and_hers_s1", "young_sherlock_s1", "widows_bay_s1", "lanterns_s1", "the_testaments_s1", "spider_noir_s1", "east_of_eden_s1", "trinity_s1", "pride_prejudice_s1", "the_hunt_s1", "lord_of_the_flies_s1", "cape_fear_s1", "the_gentlemen_s2", "carrie_s1"],
    showsRowTrackUpcoming2026: ["tantara_s1", "unaccustomed_earth_s1", "ted_animated_s1", "frisco_king_s1"]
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
