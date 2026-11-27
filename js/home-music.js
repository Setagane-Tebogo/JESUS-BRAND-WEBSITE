const musicEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const homeMusicReleases = [
  {
    title: 'A New Song',
    release_type: 'single',
    description: 'A celebration of hope, renewed faith and the joy of worship.',
    cover_image: 'image.png',
    background_video: 'assets/music-videos/release-1.mp4',
    spotify_url: 'https://open.spotify.com/',
    apple_music_url: 'https://music.apple.com/'
  },
  {
    title: 'Let Every Voice Rise',
    release_type: 'single',
    description: 'A live gospel anthem created for moments of praise and unity.',
    cover_image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=85',
    background_video: 'assets/music-videos/release-2.mp4',
    spotify_url: 'https://open.spotify.com/',
    apple_music_url: 'https://music.apple.com/'
  },
  {
    title: 'Hope Rising',
    release_type: 'ep',
    description: 'Songs for the journey, carrying hope into every season.',
    cover_image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=85',
    background_video: 'assets/music-videos/release-3.mp4',
    spotify_url: 'https://open.spotify.com/',
    apple_music_url: 'https://music.apple.com/'
  },
  {
    title: 'Faith in the Room',
    release_type: 'album',
    description: 'An intimate collection of worship moments and heartfelt devotion.',
    cover_image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=85',
    background_video: 'assets/music-videos/release-4.mp4',
    spotify_url: 'https://open.spotify.com/',
    apple_music_url: 'https://music.apple.com/'
  }
];

const carousel = document.querySelector('#music-carousel');

document.addEventListener('DOMContentLoaded', () => {
  renderCarousel(homeMusicReleases);

  const upcoming = document.querySelector('#upcoming-releases');
  if (upcoming) {
    upcoming.innerHTML = `
      <article class="upcoming-release"><img src="${musicEscape(homeMusicReleases[2].cover_image)}" alt="Hope Rising cover art" loading="lazy"><div class="upcoming-release-info"><small>Coming soon</small><h3>Hope Rising</h3></div></article>
      <article class="upcoming-release"><img src="${musicEscape(homeMusicReleases[3].cover_image)}" alt="Faith in the Room cover art" loading="lazy"><div class="upcoming-release-info"><small>Coming soon</small><h3>Faith in the Room</h3></div></article>`;
  }
});

function renderCarousel(releases) {
  if (!carousel) return;

  carousel.innerHTML = `
    <div class="music-carousel__backdrops" aria-hidden="true"></div>
    <p class="music-carousel__eyebrow">FAITH · WORSHIP · MUSIC</p>
    <div class="music-carousel__deck" aria-label="Music releases"></div>
    <div class="music-carousel__caption" aria-live="polite">
      <p class="eyebrow" data-release-type></p>
      <h2 data-release-title></h2>
      <p data-release-description></p>
      <div class="music-carousel__links" data-release-links></div>
    </div>
    <button class="music-carousel__arrow music-carousel__arrow--previous" type="button" aria-label="Previous release">‹</button>
    <button class="music-carousel__arrow music-carousel__arrow--next" type="button" aria-label="Next release">›</button>
    <div class="music-carousel__footer">
      <div class="music-carousel__pagination" aria-label="Choose a release"></div>
      <span class="music-carousel__count" aria-live="polite"></span>
    </div>`;

  const deck = carousel.querySelector('.music-carousel__deck');
  const pagination = carousel.querySelector('.music-carousel__pagination');
  const backdrops = carousel.querySelector('.music-carousel__backdrops');
  const cards = releases.map((release, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'music-carousel__card';
    card.setAttribute('aria-label', `Show ${release.title}`);
    card.dataset.index = String(index);
    const cover = document.createElement('img');
    cover.src = release.cover_image;
    cover.alt = `${release.title} cover art`;
    cover.loading = 'lazy';
    card.append(cover);
    deck.append(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'music-carousel__dot';
    dot.setAttribute('aria-label', `Go to ${release.title}`);
    dot.dataset.index = String(index);
    pagination.append(dot);
    return card;
  });
  const slots = [0, 1].map(() => {
    const layer = document.createElement('div');
    layer.className = 'music-carousel__backdrop';
    const still = document.createElement('img');
    still.className = 'music-carousel__still';
    still.alt = '';
    const video = document.createElement('video');
    video.className = 'music-carousel__video';
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-hidden', 'true');
    layer.append(still, video);
    backdrops.append(layer);
    return {layer, still, video};
  });

  let activeIndex = 0;
  let visibleSlot = -1;
  let requestId = 0;
  let autoTimer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isPlaying = !reducedMotion.matches;

  function updateCarousel() {
    cards.forEach((card, index) => {
      let offset = (index - activeIndex + cards.length) % cards.length;
      if (offset > cards.length / 2) offset -= cards.length;
      card.classList.toggle('is-active', offset === 0);
      card.classList.toggle('is-previous', offset === -1);
      card.classList.toggle('is-next', offset === 1);
      card.hidden = offset < -1 || offset > 1;
      card.setAttribute('aria-current', offset === 0 ? 'true' : 'false');
    });
    pagination.querySelectorAll('.music-carousel__dot').forEach((dot, index) => {
      dot.classList.toggle('is-active', index === activeIndex);
      dot.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
    });
    carousel.querySelector('[data-release-type]').textContent = releases[activeIndex].release_type || 'Release';
    carousel.querySelector('[data-release-title]').textContent = releases[activeIndex].title;
    carousel.querySelector('[data-release-description]').textContent = releases[activeIndex].description || '';
    carousel.querySelector('.music-carousel__count').textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(releases.length).padStart(2, '0')}`;
    renderReleaseLinks(releases[activeIndex], carousel.querySelector('[data-release-links]'));
    showBackground(releases[activeIndex]);
    scheduleNext();
  }

  function renderReleaseLinks(release, container) {
    const links = [['spotify_url', 'LISTEN ON SPOTIFY'], ['apple_music_url', 'APPLE MUSIC']].filter(([field]) => release[field]);
    container.innerHTML = links.map(([field, label]) => `<a href="${musicEscape(release[field])}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('');
  }

  function showBackground(release) {
    const currentRequest = ++requestId;
    const nextSlotIndex = visibleSlot === 0 ? 1 : 0;
    const slot = slots[nextSlotIndex];
    const previousSlot = visibleSlot === -1 ? null : slots[visibleSlot];
    slot.layer.classList.remove('is-active');
    slot.video.pause();
    slot.video.removeAttribute('src');
    slot.video.removeAttribute('poster');
    slot.still.src = release.cover_image;
    slot.video.poster = release.cover_image;
    slot.video.classList.remove('is-playing');

    const activate = playing => {
      if (currentRequest !== requestId) return;
      slot.layer.classList.add('is-active');
      if (playing) slot.video.classList.add('is-playing');
      visibleSlot = nextSlotIndex;
      if (previousSlot) {
        window.setTimeout(() => {
          if (previousSlot === slots[visibleSlot]) return;
          previousSlot.layer.classList.remove('is-active');
          previousSlot.video.pause();
          previousSlot.video.removeAttribute('src');
          previousSlot.video.load();
        }, 1100);
      }
    };

    if (!isPlaying) {
      activate(false);
      return;
    }

    slot.video.src = release.background_video;
    slot.video.load();
    const fallbackTimer = window.setTimeout(() => activate(false), 6000);
    slot.video.play().then(() => {
      window.clearTimeout(fallbackTimer);
      activate(true);
    }).catch(() => {
      window.clearTimeout(fallbackTimer);
      activate(false);
    });
  }

  function scheduleNext() {
    if (autoTimer !== null) window.clearInterval(autoTimer);
    autoTimer = null;
    if (isPlaying && !reducedMotion.matches && releases.length > 1) {
      autoTimer = window.setInterval(() => navigate(1), 2000);
    }
  }

  function navigate(step) {
    activeIndex = (activeIndex + step + releases.length) % releases.length;
    updateCarousel();
  }

  carousel.querySelector('.music-carousel__arrow--previous').addEventListener('click', () => navigate(-1));
  carousel.querySelector('.music-carousel__arrow--next').addEventListener('click', () => navigate(1));
  deck.addEventListener('click', event => {
    const card = event.target.closest('[data-index]');
    if (card && Number(card.dataset.index) !== activeIndex) {
      activeIndex = Number(card.dataset.index);
      updateCarousel();
    }
  });
  pagination.addEventListener('click', event => {
    const dot = event.target.closest('[data-index]');
    if (dot) {
      activeIndex = Number(dot.dataset.index);
      updateCarousel();
    }
  });
  document.addEventListener('visibilitychange', scheduleNext);
  reducedMotion.addEventListener?.('change', event => {
    if (event.matches) {
      isPlaying = false;
      if (visibleSlot !== -1) slots[visibleSlot].video.pause();
      updateCarousel();
    }
  });
  updateCarousel();
}
