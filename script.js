/* Interaksi seluruh halaman band + pemutar audio lokal */
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const FX = {
    theadams: () => $('.album').forEach(a => a.style.setProperty('--d', (4 + Math.random() * 4).toFixed(1) + 's')),
    dongker: () => $('.album').forEach(a => a.style.setProperty('--r', (Math.random() * 6 - 3).toFixed(1) + 'deg')),
    morfem: () => { const h = $('h1')[0]; h.classList.add('buzz'); setTimeout(() => h.classList.remove('buzz'), 600); }
  };
  const band = [...document.body.classList].find(k => FX[k]);
  if (band) FX[band]();
  $('.album').forEach((a, i) => a.style.setProperty('--i', i));

  // Nama file audio mengikuti judul lagu: huruf kecil, tanpa tanda baca, dipisah tanda hubung.
  const slugify = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const ul = $('.songs')[0];
  if (ul) {
    const pickButton = document.createElement('button');
    pickButton.type = 'button';
    pickButton.className = 'pick-btn';
    pickButton.textContent = '♫ Pilih lagu acak & putar';
    ul.before(pickButton);

    const player = document.createElement('section');
    player.className = 'music-player';
    player.setAttribute('aria-label', 'Pemutar musik');
    player.innerHTML = `
      <div class="player-heading"><span class="player-disc">♫</span><div><strong class="now-playing">Belum ada lagu dipilih</strong><small class="player-status">Pilih lagu acak untuk mulai mendengarkan</small></div></div>
      <audio class="band-audio" controls preload="none"></audio>
    `;
    ul.after(player);
    const audio = $('.band-audio', player)[0];
    const title = $('.now-playing', player)[0];
    const status = $('.player-status', player)[0];

    pickButton.addEventListener('click', () => {
      const songs = $('li', ul);
      if (!songs.length) return;
      songs.forEach(item => item.classList.remove('pick'));
      const chosen = songs[Math.floor(Math.random() * songs.length)];
      chosen.classList.add('pick');
      chosen.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const songName = chosen.textContent.trim();
      const audioPath = `audio/${band}/${slugify(songName)}.mp3`;
      title.textContent = songName;
      status.textContent = 'Memuat audio...';
      audio.pause();
      audio.src = audioPath;
      audio.load();
      audio.play().then(() => {
        status.textContent = `Sedang diputar · ${songName}`;
      }).catch(() => {
        status.textContent = `File belum tersedia. Tambahkan: ${audioPath}`;
      });
      document.body.classList.add('fast');
      setTimeout(() => document.body.classList.remove('fast'), 1500);
    });

    audio.addEventListener('playing', () => { status.textContent = `Sedang diputar · ${title.textContent}`; player.classList.add('is-playing'); });
    audio.addEventListener('pause', () => {
      player.classList.remove('is-playing');
      if (audio.currentTime > 0 && !audio.ended) status.textContent = 'Dijeda';
    });
    audio.addEventListener('ended', () => status.textContent = 'Lagu selesai diputar');
    audio.addEventListener('error', () => {
      status.textContent = 'Audio belum ditemukan. Periksa nama dan lokasi file MP3 di folder audio.';
    });
  }

  if (document.body.classList.contains('band-page')) addEventListener('keydown', e => {
    if (e.key === 'Escape') location.href = 'index.html';
  });

  $('.band').forEach(t => t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', e.clientX - r.left + 'px');
    t.style.setProperty('--my', e.clientY - r.top + 'px');
  }));
})();
