const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  const header = document.querySelector('.site-header');
  if (header) {
    const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }
  const toggle = document.querySelector('.menu-toggle'), nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    const setMenuOpen = open => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    };
    toggle.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenuOpen(false);
        toggle.focus();
      }
    });
  }
  const box = document.querySelector('#home-events');
  if (box) loadEvents(box);
  const latestRelease = document.querySelector('#latest-release');
  if (latestRelease) loadLatestRelease(latestRelease);
});
async function loadLatestRelease(container) {
  const upcomingContainer = document.querySelector('#upcoming-releases');
  try {
    const response = await fetch('php/get_music.php');
    if (!response.ok) throw new Error('Unable to load music releases');
    const data = await response.json();
    const releases = Array.isArray(data.releases) ? data.releases : [];
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const upcoming = releases.filter(item => item.release_date && item.release_date > todayString);
    const released = releases.filter(item => !item.release_date || item.release_date <= todayString);
    const release = released[0];
    if (!release) {
      container.innerHTML = '<p class="loading-note">Our latest released song will be featured here soon.</p>';
    } else {
      const links = [
        ['spotify_url', 'Listen on Spotify'],
        ['apple_music_url', 'Apple Music'],
        ['youtube_url', 'Listen on YouTube']
      ].flatMap(([field, label]) => {
        const value = release[field];
        if (!value) return [];
        try {
          const url = new URL(value);
          if (url.protocol !== 'https:') return [];
          return [`<a href="${escapeHTML(url.href)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`];
        } catch {
          return [];
        }
      }).join('');
      const releaseDate = release.release_date ? new Date(`${release.release_date}T00:00:00`).toLocaleDateString('en-ZA', {day:'numeric', month:'long', year:'numeric'}) : '';
      container.innerHTML = `<div class="latest-release-art"><img class="latest-release-cover" src="image.png" alt="${escapeHTML(release.title)} cover art" loading="lazy"><div class="latest-release-info"><small>Latest release${releaseDate ? ` · ${escapeHTML(releaseDate)}` : ''}</small><h2>${escapeHTML(release.title)}</h2>${release.description ? `<p>${escapeHTML(release.description)}</p>` : ''}<div class="latest-release-links">${links}</div></div></div>`;
    }
    if (upcomingContainer) {
      upcomingContainer.innerHTML = upcoming.length
        ? upcoming.map(item => {
          const date = new Date(`${item.release_date}T00:00:00`).toLocaleDateString('en-ZA', {day:'numeric', month:'long', year:'numeric'});
          return `<article class="upcoming-release"><img src="${escapeHTML(item.cover_image || '')}" alt="${escapeHTML(item.title)} cover art" loading="lazy"><div class="upcoming-release-info"><small>Releasing ${escapeHTML(date)}</small><h3>${escapeHTML(item.title)}</h3></div></article>`;
        }).join('')
        : '<p class="empty-upcoming">New songs are in the works. Check back soon.</p>';
    }
  } catch (error) {
    console.error(error);
    container.textContent = 'Our latest release is temporarily unavailable.';
    if (upcomingContainer) upcomingContainer.textContent = 'Upcoming songs are temporarily unavailable.';
  }
}
async function loadEvents(container) {
  try {
    const response = await fetch('php/get_events.php');
    if (!response.ok) throw new Error('Unable to load events');
    const data = await response.json();
    const events = Array.isArray(data) ? data : data.events || [];
    if (!events.length) { container.innerHTML = '<p class="loading-note">New gathering dates are on the way. Follow us for announcements.</p>'; return; }
    container.innerHTML = events.slice(0,3).map(event => `<article class="event-card"><img src="${escapeHTML(event.poster || 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=75')}" alt="${escapeHTML(event.title)}" loading="lazy"><div class="event-card-body"><span class="event-date">${escapeHTML(new Date(`${event.event_date}T00:00:00`).toLocaleDateString('en-ZA',{day:'2-digit',month:'long',year:'numeric'}))}</span><h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.venue)}${event.city ? ` · ${escapeHTML(event.city)}` : ''}</p></div></article>`).join('');
  } catch (error) { console.error(error); container.textContent = 'Events are temporarily unavailable.'; }
}
