const aboutEsc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
document.addEventListener("DOMContentLoaded", async () => {
  const box = document.querySelector("#members-grid");
  if (!box) return;
  try {
    const r = await fetch("php/get_members.php");
    if (!r.ok) throw new Error();
    const d = await r.json();
    box.innerHTML =
      (d.members || [])
        .map(
          (m) =>
            `<article class="member-card"><img src="${aboutEsc(m.image_path || "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80")}" alt="${aboutEsc(m.name)}" loading="lazy"><div><small>${aboutEsc(m.role)}</small><h3>${aboutEsc(m.name)}</h3><p>${aboutEsc(m.bio)}</p></div></article>`,
        )
        .join("") ||
      '<p class="loading-note">We will introduce the Jesus Brand family here soon.</p>';
  } catch {
    box.textContent = "Group profiles are temporarily unavailable.";
  }
});
