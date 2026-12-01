const musicEscape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

const homeMusicReleases = [
  {
    title: "Sebopiwa",
    release_type: "single",
    cover_image: "assets/Our%20Music/Sebopiwa.png",
    background_video: "assets/Our%20Music/Sebopiwa%20Video.mp4",
  },
  {
    title: "Prayer",
    release_type: "single",
    cover_image: "assets/Our%20Music/Prayer.png",
    background_video: "assets/Our%20Music/Prayer-Video.mp4",
  },
  {
    title: "O-ntekane",
    release_type: "single",
    cover_image: "assets/Our%20Music/O-ntekane.png",
    background_video: "assets/Our%20Music/O-ntekane-video.mp4",
  },
];

const carousel = document.querySelector("#music-carousel");

document.addEventListener("DOMContentLoaded", () => {
  renderCarousel(homeMusicReleases);
});

function renderCarousel(releases) {
  if (!carousel) return;

  carousel.innerHTML = `
    <div class="music-carousel__backdrops" aria-hidden="true"></div>
    <p class="music-carousel__message" role="status" hidden></p>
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

  const deck = carousel.querySelector(".music-carousel__deck");
  const pagination = carousel.querySelector(".music-carousel__pagination");
  const backdrops = carousel.querySelector(".music-carousel__backdrops");
  const backgroundMessage = carousel.querySelector(".music-carousel__message");
  const cards = releases.map((release, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "music-carousel__card";
    card.setAttribute("aria-label", `Show ${release.title}`);
    card.dataset.index = String(index);
    const cover = document.createElement("img");
    cover.src = release.cover_image;
    cover.alt = `${release.title} cover art`;
    cover.loading = "lazy";
    card.append(cover);
    deck.append(card);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "music-carousel__dot";
    dot.setAttribute("aria-label", `Go to ${release.title}`);
    dot.dataset.index = String(index);
    pagination.append(dot);
    return card;
  });
  const slots = [0, 1].map(() => {
    const layer = document.createElement("div");
    layer.className = "music-carousel__backdrop";
    const video = document.createElement("video");
    video.className = "music-carousel__video";
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("aria-hidden", "true");
    layer.append(video);
    backdrops.append(layer);
    return { layer, video };
  });

  let activeIndex = 0;
  let visibleSlot = -1;
  let requestId = 0;
  let autoTimer = null;

  function updateCarousel() {
    cards.forEach((card, index) => {
      let offset = (index - activeIndex + cards.length) % cards.length;
      if (offset > cards.length / 2) offset -= cards.length;
      card.classList.toggle("is-active", offset === 0);
      card.classList.toggle("is-previous", offset === -1);
      card.classList.toggle("is-next", offset === 1);
      card.hidden = offset < -1 || offset > 1;
      card.setAttribute("aria-current", offset === 0 ? "true" : "false");
    });
    pagination
      .querySelectorAll(".music-carousel__dot")
      .forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeIndex);
        dot.setAttribute(
          "aria-current",
          index === activeIndex ? "true" : "false",
        );
      });
    carousel.querySelector("[data-release-type]").textContent =
      releases[activeIndex].release_type || "Release";
    carousel.querySelector("[data-release-title]").textContent =
      releases[activeIndex].title;
    carousel.querySelector("[data-release-description]").textContent =
      releases[activeIndex].description || "";
    carousel.querySelector(".music-carousel__count").textContent =
      `${String(activeIndex + 1).padStart(2, "0")} / ${String(releases.length).padStart(2, "0")}`;
    renderReleaseLinks(
      releases[activeIndex],
      carousel.querySelector("[data-release-links]"),
    );
    showBackground(releases[activeIndex]);
    scheduleNext();
  }

  function renderReleaseLinks(release, container) {
    const links = [
      ["spotify_url", "LISTEN ON SPOTIFY"],
      ["apple_music_url", "APPLE MUSIC"],
    ].filter(([field]) => release[field]);
    container.innerHTML = links
      .map(
        ([field, label]) =>
          `<a href="${musicEscape(release[field])}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`,
      )
      .join("");
  }

  function showBackground(release) {
    const currentRequest = ++requestId;
    const nextSlotIndex = visibleSlot === 0 ? 1 : 0;
    const slot = slots[nextSlotIndex];
    const previousSlot = visibleSlot === -1 ? null : slots[visibleSlot];
    backgroundMessage.hidden = true;
    slot.layer.classList.remove("is-active");
    slot.video.pause();
    slot.video.removeAttribute("src");
    slot.video.load();
    slot.video.classList.remove("is-playing");

    const showVideoError = () => {
      if (currentRequest !== requestId) return;
      requestId += 1;
      slot.video.pause();
      slot.video.removeAttribute("src");
      slot.video.load();
      slot.video.classList.remove("is-playing");
      if (previousSlot) {
        previousSlot.layer.classList.remove("is-active");
        previousSlot.video.pause();
        previousSlot.video.removeAttribute("src");
        previousSlot.video.load();
        previousSlot.video.classList.remove("is-playing");
      }
      visibleSlot = -1;
      backgroundMessage.textContent = `The background video for ${release.title} could not be played.`;
      backgroundMessage.hidden = false;
    };

    const activate = () => {
      if (currentRequest !== requestId) return;
      backgroundMessage.hidden = true;
      slot.layer.classList.add("is-active");
      slot.video.classList.add("is-playing");
      visibleSlot = nextSlotIndex;
      if (previousSlot) {
        window.setTimeout(() => {
          if (previousSlot === slots[visibleSlot]) return;
          previousSlot.layer.classList.remove("is-active");
          previousSlot.video.pause();
          previousSlot.video.removeAttribute("src");
          previousSlot.video.load();
        }, 1100);
      }
    };

    slot.video.src = release.background_video;
    slot.video.load();
    const fallbackTimer = window.setTimeout(showVideoError, 6000);
    slot.video
      .play()
      .then(() => {
        window.clearTimeout(fallbackTimer);
        activate();
      })
      .catch(() => {
        window.clearTimeout(fallbackTimer);
        showVideoError();
      });
  }

  function scheduleNext() {
    if (autoTimer !== null) window.clearInterval(autoTimer);
    autoTimer = null;
    if (releases.length > 1) {
      autoTimer = window.setInterval(() => navigate(1), 6000);
    }
  }

  function navigate(step) {
    activeIndex = (activeIndex + step + releases.length) % releases.length;
    updateCarousel();
  }

  carousel
    .querySelector(".music-carousel__arrow--previous")
    .addEventListener("click", () => navigate(-1));
  carousel
    .querySelector(".music-carousel__arrow--next")
    .addEventListener("click", () => navigate(1));
  deck.addEventListener("click", (event) => {
    const card = event.target.closest("[data-index]");
    if (card && Number(card.dataset.index) !== activeIndex) {
      activeIndex = Number(card.dataset.index);
      updateCarousel();
    }
  });
  pagination.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-index]");
    if (dot) {
      activeIndex = Number(dot.dataset.index);
      updateCarousel();
    }
  });
  document.addEventListener("visibilitychange", scheduleNext);
  updateCarousel();
}
