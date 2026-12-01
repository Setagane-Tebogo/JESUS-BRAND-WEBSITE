const serviceEsc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
document.addEventListener("DOMContentLoaded", async () => {
  const box = document.querySelector("#services-grid");
  try {
    const r = await fetch("php/get_services.php");
    if (!r.ok) throw new Error();
    const d = await r.json();
    box.innerHTML =
      (d.services || [])
        .map(
          (s) =>
            `<article class="service-card"><img src="${serviceEsc(s.image_path || "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80")}" alt="${serviceEsc(s.title)}" loading="lazy"><div><h3>${serviceEsc(s.title)}</h3><p>${serviceEsc(s.description)}</p><a class="text-link" href="book.html?service=${encodeURIComponent(s.title)}">Book this service ↗</a></div></article>`,
        )
        .join("") ||
      '<p class="loading-note">Service information is being updated.</p>';
  } catch {
    box.textContent = "Services are temporarily unavailable.";
  }
});
