// Sandflix Anime Page Rows 2-7 Data & Renderer
(function () {
  const ANIME_ROWS = {
    animeRowTrack2: [
      { key: 'gundam_gquuuuuux', tmdb: '1397163', title: 'Mobile Suit Gundam GQuuuuuuX: Beginning', img: 'assets/images/anime/gundam_gquuuuuux_landscape.jpg', genres: 'Anime • Mecha • Sci-Fi', top10: true },
      { key: 'jjk_execution', tmdb: '1539104', title: 'Jujutsu Kaisen: Execution', img: 'assets/images/anime/jjk_execution_landscape.jpg', genres: 'Anime • Dark Fantasy • Action', top10: true },
      { key: 'chainsaw_reze_arc', tmdb: '1218925', title: 'Chainsaw Man: Reze Arc', img: 'assets/images/anime/chainsaw_reze_arc_landscape.jpg', genres: 'Anime • Dark Fantasy • Action', top10: true },
      { key: 'doraemon_art_world', tmdb: '1372489', title: "Doraemon: Nobita's Art World Tales", img: 'assets/images/anime/doraemon_art_world_landscape.jpg', genres: 'Anime • Adventure • Family' },
      { key: 'apothecary_diaries_movie', tmdb: '1566920', title: "The Apothecary Diaries: The Deceased Empress' Treasure", img: 'assets/images/anime/apothecary_diaries_movie_landscape.jpg', genres: 'Anime • Mystery • Historical', top10: true },
      { key: 'batman_ninja_yakuza', tmdb: '1297763', title: 'Batman Ninja vs. Yakuza League', img: 'assets/images/anime/batman_ninja_yakuza_landscape.jpg', genres: 'Anime • Action • Superhero' },
      { key: 'cosmic_princess_kaguya', tmdb: '1575337', title: 'Cosmic Princess Kaguya!', img: 'assets/images/anime/cosmic_princess_kaguya_landscape.jpg', genres: 'Anime • Sci-Fi • Music' },
      { key: 'all_you_need_is_kill', tmdb: '1432547', title: 'All You Need Is Kill', img: 'assets/images/anime/all_you_need_is_kill_landscape.jpg', genres: 'Anime • Sci-Fi • Action', top10: true }
    ],
    animeRowTrack3: [
      { key: 'demon_slayer', tmdb: '1311031', title: 'Demon Slayer: Infinity Castle', img: 'assets/images/demon_slayer_landscape.jpg', genres: 'Anime • Dark Fantasy • Action', top10: true },
      { key: 'gintama_yoshiwara', tmdb: '1530941', title: 'Gintama: Yoshiwara in Flames', img: 'assets/images/anime/gintama_yoshiwara_landscape.jpg', genres: 'Anime • Action • Comedy', top10: true },
      { key: 'slime_tears_azure_sea', tmdb: '1363974', title: 'That Time I Got Reincarnated as a Slime: Tears of the Azure Sea', img: 'assets/images/anime/slime_tears_azure_sea_landscape.jpg', genres: 'Anime • Isekai • Fantasy', top10: true },
      { key: 'lupin_immortal_bloodline', tmdb: '1395140', title: 'Lupin the IIIrd: The Immortal Bloodline', img: 'assets/images/anime/lupin_immortal_bloodline_landscape.jpg', genres: 'Anime • Action • Heist' },
      { key: 'irregular_magic_yotsuba', tmdb: '1310387', title: 'The Irregular at Magic High School: Yotsuba Succession Arc', img: 'assets/images/anime/irregular_magic_yotsuba_landscape.jpg', genres: 'Anime • Magic • Sci-Fi' },
      { key: 'witch_on_holy_night', tmdb: '920167', title: 'Witch on the Holy Night', img: 'assets/images/anime/witch_on_holy_night_landscape.jpg', genres: 'Anime • Supernatural • Fantasy', top10: true },
      { key: 'virgin_punk', tmdb: '1360829', title: 'Virgin Punk: Clockwork Girl', img: 'assets/images/anime/virgin_punk_landscape.jpg', genres: 'Anime • Cyberpunk • Action' },
      { key: 'peleliu_guernica', tmdb: '1418666', title: 'Peleliu: Guernica of Paradise', img: 'assets/images/anime/peleliu_guernica_landscape.jpg', genres: 'Anime • War • Historical' }
    ],
    animeRowTrack4: [
      { key: 'conan_one_eyed_flashback', tmdb: '1396965', title: 'Detective Conan: One-Eyed Flashback', img: 'assets/images/anime/conan_one_eyed_flashback_landscape.jpg', genres: 'Anime • Mystery • Thriller', top10: true },
      { key: 'mononoke_ashes_of_rage', tmdb: '1322218', title: 'Mononoke the Movie: The Ashes of Rage', img: 'assets/images/anime/mononoke_ashes_of_rage_landscape.jpg', genres: 'Anime • Horror • Mystery', top10: true },
      { key: 'conan_fallen_angel', tmdb: '1545621', title: 'Detective Conan: Fallen Angel of the Highway', img: 'assets/images/anime/conan_fallen_angel_landscape.jpg', genres: 'Anime • Mystery • Action' },
      { key: 'made_in_abyss_mezameru', tmdb: '1526917', title: 'Made in Abyss: Mezameru Shinpi', img: 'assets/images/anime/made_in_abyss_mezameru_landscape.jpg', genres: 'Anime • Dark Fantasy • Adventure', top10: true },
      { key: 'princess_principal_ch4', tmdb: '1438229', title: 'Princess Principal: Crown Handler Chapter 4', img: 'assets/images/anime/princess_principal_ch4_landscape.jpg', genres: 'Anime • Steampunk • Espionage' },
      { key: 'whoever_steals_this_book', tmdb: '1492347', title: 'Whoever Steals This Book', img: 'assets/images/anime/whoever_steals_this_book_landscape.jpg', genres: 'Anime • Fantasy • Mystery' },
      { key: 'the_obsessed_anime', tmdb: '1484833', title: 'The Obsessed', img: 'assets/images/anime/the_obsessed_anime_landscape.jpg', genres: 'Anime • Psychological • Drama' },
      { key: 'scarlet_anime', tmdb: '1406657', title: 'Scarlet', img: 'assets/images/anime/scarlet_landscape.jpg', genres: 'Anime • Fantasy • Mamoru Hosoda', top10: true }
    ],
    animeRowTrack5: [
      { key: 'dragon_maid_lonely_dragon', tmdb: '1359607', title: "Miss Kobayashi's Dragon Maid: A Lonely Dragon Wants to Be Loved", img: 'assets/images/anime/dragon_maid_lonely_dragon_landscape.jpg', genres: 'Anime • Fantasy • Comedy', top10: true },
      { key: 'doraemon_undersea_devil', tmdb: '1542261', title: 'Doraemon: Nobita and the New Castle of the Undersea Devil', img: 'assets/images/anime/doraemon_undersea_devil_landscape.jpg', genres: 'Anime • Adventure • Family', top10: true },
      { key: 'alice_dive_wonderland', tmdb: '1418665', title: 'Alice in Wonderland: Dive in Wonderland', img: 'assets/images/anime/alice_dive_wonderland_landscape.jpg', genres: 'Anime • Fantasy • Adventure' },
      { key: 'camphor_tree', tmdb: '1461201', title: 'The Keeper of the Camphor Tree (Kusunoki no Bannin)', img: 'assets/images/anime/camphor_tree_landscape.jpg', genres: 'Anime • Drama • Supernatural' },
      { key: 'chiikawa_mermaid_island', tmdb: '1586876', title: 'Chiikawa: The Secret of the Mermaid Island', img: 'assets/images/anime/chiikawa_mermaid_island_landscape.jpg', genres: 'Anime • Adventure • Family' },
      { key: 'chao_anime', tmdb: '1419053', title: 'ChaO', img: 'assets/images/anime/chao_anime_landscape.jpg', genres: 'Anime • Fantasy • Studio 4°C' },
      { key: 'odekake_kozame', tmdb: '1325332', title: 'Odekake Kozame Movie', img: 'assets/images/anime/odekake_kozame_landscape.jpg', genres: 'Anime • Slice of Life • Adventure' },
      { key: 'the_ribbon_hero', tmdb: '1679730', title: 'The Ribbon Hero', img: 'assets/images/anime/the_ribbon_hero_landscape.jpg', genres: 'Anime • Action • Drama', top10: true }
    ],
    animeRowTrack6: [
      { key: 'colorful_stage_miku', tmdb: '1322752', title: "Colorful Stage! The Movie: A Miku Who Can't Sing", img: 'assets/images/anime/colorful_stage_miku_landscape.jpg', genres: 'Anime • Music • Drama', top10: true },
      { key: 'zombie_land_saga_paradise', tmdb: '959646', title: 'Zombie Land Saga: Yumeginga Paradise', img: 'assets/images/anime/zombie_land_saga_paradise_landscape.jpg', genres: 'Anime • Music • Comedy' },
      { key: 'idol_precure_movie', tmdb: '1467486', title: 'You and Idol Precure♪ the Movie', img: 'assets/images/anime/idol_precure_movie_landscape.jpg', genres: 'Anime • Music • Magical Girl' },
      { key: 'dangers_in_my_heart', tmdb: '1363979', title: 'The Dangers in My Heart: The Movie', img: 'assets/images/anime/dangers_in_my_heart_landscape.jpg', genres: 'Anime • Romance • Comedy', top10: true },
      { key: 'senpai_otokonoko', tmdb: '1362429', title: 'Senpai Is an Otokonoko Movie: Clear After the Rain', img: 'assets/images/anime/senpai_otokonoko_landscape.jpg', genres: 'Anime • Romance • Drama' },
      { key: 'rose_of_versailles', tmdb: '1021679', title: 'The Rose of Versailles', img: 'assets/images/anime/rose_of_versailles_landscape.jpg', genres: 'Anime • Historical • Romance', top10: true },
      { key: 'kimi_to_hanabi', tmdb: '1622621', title: 'Kimi to Hanabi to Yakusoku to', img: 'assets/images/anime/kimi_to_hanabi_landscape.jpg', genres: 'Anime • Romance • Drama' }
    ],
    animeRowTrack7: [
      { key: '100_meters', tmdb: '1295026', title: '100 Meters', img: 'assets/images/anime/100_meters_landscape.jpg', genres: 'Anime • Sports • Drama', top10: true },
      { key: 'girls_und_panzer_finale5', tmdb: '1592548', title: 'Girls und Panzer das Finale Part 5', img: 'assets/images/anime/girls_und_panzer_finale5_landscape.jpg', genres: 'Anime • Action • Sports' },
      { key: 'girls_und_panzer_motto1', tmdb: '1591447', title: 'Girls und Panzer: Motto Love Love Sakusen Desu! Act 1', img: 'assets/images/anime/girls_und_panzer_motto1_landscape.jpg', genres: 'Anime • Comedy • Slice of Life' },
      { key: 'girls_und_panzer_motto2', tmdb: '1609620', title: 'Girls und Panzer: Motto Love Love Sakusen Desu! Act 2', img: 'assets/images/anime/girls_und_panzer_motto2_landscape.jpg', genres: 'Anime • Comedy • Slice of Life' },
      { key: 'cute_high_eternal_love', tmdb: '1406243', title: 'Cute High Earth Defense Club Eternal Love!', img: 'assets/images/anime/cute_high_eternal_love_landscape.jpg', genres: 'Anime • Comedy • Magic' },
      { key: 'me_and_roboco', tmdb: '1148706', title: 'Me & Roboco: The Movie', img: 'assets/images/anime/me_and_roboco_landscape.jpg', genres: 'Anime • Comedy • Sci-Fi' },
      { key: 'jinsei_anime', tmdb: '1441453', title: 'Jinsei', img: 'assets/images/anime/jinsei_anime_landscape.jpg', genres: 'Anime • Drama • Slice of Life' }
    ]
  };

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escAttrJs(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  function buildAnimeCard(item) {
    const safeTitle = escHtml(item.title);
    const jsTitle = escAttrJs(item.title);
    const jsKey = escAttrJs(item.key);
    const playCall = `openEmbedPlayer('${item.tmdb}', '${jsTitle}', 1, '${jsKey}')`;
    const topTag = item.top10
      ? `<span class="n-card-top-tag n-card-top10-ribbon" aria-label="Top 10"><span class="top10-word">TOP</span><span class="top10-num">10</span></span>`
      : '';

    return `<article class="n-card compact official-master-card" onclick="${playCall}" title="Play ${safeTitle}">
      <div class="n-card-thumb">
        <img src="${item.img}" alt="${safeTitle}" loading="lazy" decoding="async">
        ${topTag}
        <span class="n-card-quality-tag">4K UHD</span>
        <div class="n-card-overlay">
          <div class="n-card-actions">
            <button class="n-btn-circle play" onclick="event.stopPropagation(); ${playCall};" title="Play Anime">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>
            </button>
            <button class="n-btn-circle" onclick="event.stopPropagation(); toggleMyList(this);" title="My List">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
            <button class="n-btn-circle" onclick="event.stopPropagation(); alert('Added to Liked list!');" title="Like">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
            </button>
            <button class="n-btn-circle chevron" onclick="event.stopPropagation(); openMovieDetailsModal('${jsKey}');" title="More Info">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <div class="n-card-info">
            <h4 class="n-movie-name">${safeTitle}</h4>
            <p class="n-card-genres">${escHtml(item.genres)}</p>
          </div>
        </div>
      </div>
    </article>`;
  }

  window.SANDFLIX_EXTRA_DETAILS = window.SANDFLIX_EXTRA_DETAILS || {};

  // Flexible YouTube fallback map for anime titles without TMDB embed streams.
  // Supports:
  //   { type: 'video', id: 'YT_VIDEO_ID' }
  //   { type: 'playlist', id: 'YT_PLAYLIST_ID' }       (1 to 100+ videos)
  //   { type: 'videos', ids: ['ID1', 'ID2', ...] }     (1 to 100 videos)
  window.SANDFLIX_ANIME_YT_FALLBACKS = {
    '1397163': { type: 'video', id: 'vutHQseCBl8' }, // Mobile Suit Gundam GQuuuuuuX (59m)
    '1566920': { type: 'video', id: 'CnlnWgbma0c' }, // The Apothecary Diaries (3h 59m)
    '1310387': { type: 'video', id: 'Um0J7vbvv9c' }, // Irregular at Magic High School (1h 41m)
    '920167':  { type: 'video', id: 'U8a1vlV8bkw' }, // Witch on the Holy Night (3h 07m)
    '1418666': { type: 'video', id: 'CTb-EZPAckw' }, // Peleliu: Guernica of Paradise (2h 58m)
    '1396965': { type: 'video', id: 'D6bcSsaRDEQ' }, // Detective Conan: One-Eyed Flashback (1h 47m)
    '1545621': { type: 'video', id: '8ojnkuQFb4o' }, // Detective Conan: Fallen Angel of the Highway (1h 35m)
    '1526917': { type: 'video', id: 'rY9w7P5M_cw' }, // Made in Abyss: Mezameru Shinpi (2h 18m)
    '1438229': { type: 'video', id: '-uSXlxZYQZ0' }, // Princess Principal: Crown Handler Ch 4 (2h 10m)
    '1492347': { type: 'video', id: 'ze6AMqDq7II' }, // Whoever Steals This Book (1h 02m)
    '1484833': { type: 'video', id: 'mV_PLP_Anlo' }, // The Obsessed (35m)
    '1542261': { type: 'video', id: 'L99NUdWw_kE' }, // Doraemon: Castle of the Undersea Devil (1h 40m)
    '1418665': { type: 'video', id: 'qfRAL0AgzGs' }, // Alice in Wonderland: Dive in Wonderland (45m)
    '1586876': { type: 'video', id: 'DyH_wb6hHb4' }, // Chiikawa: Secret of the Mermaid Island (1h 13m)
    '1325332': { type: 'video', id: 'dNQQ7SoTfOE' }, // Odekake Kozame Movie (1h 05m)
    '1467486': { type: 'video', id: 'xt5rx7eHlDM' }, // You and Idol Precure the Movie (1h 10m)
    '1362429': { type: 'video', id: 'flHdy3jvnls' }, // Senpai Is an Otokonoko Movie (42m)
    '1622621': { type: 'video', id: 'TpqrWOwgjVo' }, // Kimi to Hanabi to Yakusoku to (4h 44m)
    '1592548': { type: 'video', id: 'UFWhMp4kzUs' }, // Girls und Panzer das Finale Part 5 (37m)
    '1591447': { type: 'video', id: 'DsscJ811E4I' }, // Girls und Panzer: Motto Act 1 (47m)
    '1609620': { type: 'video', id: '64ha0_2Lzss' }, // Girls und Panzer: Motto Act 2 (45m)
    '1406243': { type: 'video', id: 'D0izsE8pMnk' }  // Cute High Earth Defense Club Eternal Love! (4h 50m)
  };

  function renderAnimeRows() {
    Object.keys(ANIME_ROWS).forEach(function (trackId) {
      const items = ANIME_ROWS[trackId];
      items.forEach(function (item) {
        if (!window.SANDFLIX_EXTRA_DETAILS[item.key]) {
          window.SANDFLIX_EXTRA_DETAILS[item.key] = {
            title: item.title.toUpperCase(),
            hero: item.img,
            year: '2025/2026',
            age: 'U/A 13+',
            dur: 'Anime Feature',
            desc: item.title + ' — Stream in HD on SANDFLIX Anime.',
            genres: item.genres.replace(/ • /g, ', ')
          };
        }
        if (window.SANDFLIX_EMBED_MOVIES && !window.SANDFLIX_EMBED_MOVIES[item.key]) {
          window.SANDFLIX_EMBED_MOVIES[item.key] = { title: item.title, tmdb: item.tmdb };
        }
      });

      const track = document.getElementById(trackId);
      if (track) {
        track.innerHTML = items.map(buildAnimeCard).join('\n');
      }
    });
  }

  window.renderAnimeRows = renderAnimeRows;
  renderAnimeRows();
})();
