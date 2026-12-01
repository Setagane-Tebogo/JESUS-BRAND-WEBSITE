const galleryEscape = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export async function loadGallery(target) {
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  try {
    const response = await fetch("php/get_gallery.php");
    if (!response.ok) throw new Error();
    const data = await response.json();
    el.innerHTML =
      (data.images || [])
        .map(
          (x) =>
            `<figure><img src="${galleryEscape(x.image_path)}" alt="${galleryEscape(x.alt_text || x.title)}" loading="lazy"><figcaption>${galleryEscape(x.title)}</figcaption></figure>`,
        )
        .join("") || "<p>No gallery images yet.</p>";
  } catch {
    el.textContent = "Gallery is temporarily unavailable.";
  }
}
