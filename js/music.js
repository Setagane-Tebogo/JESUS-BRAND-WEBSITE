const safeText = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

const featuredSongs = [
  {
    title: "Jesus Brand – Prayer Medley (Itende) Ft Thabiso Mokwana",
    category: "Gospel",
    releaseDate: "November 6, 2026",
    artwork: "assets/Our%20Music/Prayer.png",
    paragraphs: [
      "Jesus Brand presents “Prayer Medley (Itende),” featuring Thabiso Mokwana on lead vocals. Released on November 6, 2026, this South African Gospel and Revival offering is featured on the dual-single project Sebopiwa / Prayer Medley (iTende) – Single. It draws inspiration from traditional church gatherings and the passionate atmosphere of old-school tent crusades.",
      "The medley carries a deep message of divine communion, spiritual warfare and surrender at the altar. Through its congregational prayer atmosphere, it invites listeners to seek a personal encounter with God and welcome the presence of the Holy Spirit. Rather than relying on heavily polished contemporary Gospel arrangements, it embraces a raw, prayer-centered sound rooted in traditional South African church music.",
      "Production is handled by Tumelo Machitela, with Makabongwe “GatjiBass” Magongo responsible for mixing and mastering through Epitome Productions. Jesus Brand is credited as composer, while Thabiso Mokwana contributes as lyricist and lead vocalist.",
    ],
    related: {
      label: "Mancelisa Intandane – Ugogo Wami",
      url: "https://www.citimuzik.com/2026/11/mancelisa-intandane-ugogo-wami-mp3-download.html",
    },
  },
  {
    title: "Sebopiwa (Kuche Kuche)",
    category: "South African Contemporary Gospel",
    releaseDate: "2026",
    artwork: "assets/Our%20Music/Sebopiwa.png",
    paragraphs: [
      "Jesus Brand’s “Sebopiwa (Kuche Kuche)” is a South African contemporary gospel song released in 2026. Its inspiring message and well-arranged melody create a refreshing, meaningful listening experience that connects with listeners.",
      "The release encourages listeners to stream, download and share the song with friends and family, spreading its joy and impact.",
    ],
    related: {
      label: "Jesus Brand on CeeNaija",
      url: "https://www.ceenaija.com/tag/jesus-brand/",
    },
  },
  {
    title: "O Ntekane",
    category: "English album",
    releaseDate: "July 4, 2026",
    artwork: "assets/Our%20Music/O-ntekane.png",
    paragraphs: [
      "O Ntekane is an English-language album released on July 4, 2026, and composed by Kamogelo Chauke.",
      "The album contains one track, sung by Thee Vocalist. Listen to the album and discover the track on Gaana.",
    ],
    related: {
      label: "Thee Vocalist on Gaana",
      url: "https://gaana.com/artist/thee-vocalist",
    },
  },
];

function renderSong(song) {
  const paragraphs = song.paragraphs
    .map((paragraph) => `<p>${safeText(paragraph)}</p>`)
    .join("");

  return `
    <article class="music-card">
      <img
        src="${safeText(song.artwork)}"
        alt="${safeText(song.title)} cover"
        loading="lazy"
      >
      <div class="music-card-content">
        <small>${safeText(song.category)} · ${safeText(song.releaseDate)}</small>
        <h3>${safeText(song.title)}</h3>
        ${paragraphs}
        <p class="music-card-related">
          <strong>RELATED:</strong>
          <a
            class="text-link"
            href="${safeText(song.related.url)}"
            target="_blank"
            rel="noopener"
          >${safeText(song.related.label)} ↗</a>
        </p>
      </div>
    </article>
  `;
}

document.addEventListener("DOMContentLoaded", async () => {
  const musicGrid = document.querySelector("#music-grid");
  const videosGrid = document.querySelector("#videos-grid");

  musicGrid.innerHTML = featuredSongs.map(renderSong).join("");

  try {
    const response = await fetch("php/get_videos.php");
    if (!response.ok) throw new Error("Unable to load videos");

    const data = await response.json();
    videosGrid.innerHTML =
      (data.videos || [])
        .map(
          (video) => `
            <article class="video-card">
              <a
                href="${safeText(video.video_url)}"
                target="_blank"
                rel="noopener"
              >
                <img
                  src="${safeText(video.thumbnail_path || "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80")}"
                  alt="${safeText(video.title)}"
                  loading="lazy"
                >
              </a>
              <div>
                <h3>${safeText(video.title)}</h3>
                <p>${safeText(video.description)}</p>
                <a
                  class="text-link"
                  href="${safeText(video.video_url)}"
                  target="_blank"
                  rel="noopener"
                >Watch video ↗</a>
              </div>
            </article>
          `,
        )
        .join("") ||
      '<p class="loading-note">Videos will be featured here soon.</p>';
  } catch (error) {
    console.error(error);
    videosGrid.textContent = "Videos are temporarily unavailable.";
  }
});
