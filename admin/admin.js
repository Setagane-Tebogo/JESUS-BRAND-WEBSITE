const h = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let adminCSRF = "";
document.addEventListener("DOMContentLoaded", () => {
  const login = document.querySelector("#login-form");
  if (login) login.addEventListener("submit", loginSubmit);
  if (
    location.pathname.endsWith("/index.html") ||
    location.pathname.endsWith("/admin/")
  )
    return;
  ensureSession().then((ok) => {
    if (ok) {
      loadAdminPage();
      document
        .querySelector("[data-logout]")
        ?.addEventListener("click", logout);
    }
  });
  document.querySelector("#event-form")?.addEventListener("submit", saveEvent);
  document
    .querySelector("#upload-form")
    ?.addEventListener("submit", uploadImage);
  document
    .querySelector("#content-form")
    ?.addEventListener("submit", saveContent);
  document.querySelector("#music-form")?.addEventListener("submit", saveMusic);
  document
    .querySelector("#product-form")
    ?.addEventListener("submit", saveProduct);
  document
    .querySelector("#variant-form")
    ?.addEventListener("submit", saveVariant);
});
async function loginSubmit(e) {
  e.preventDefault();
  const form = e.currentTarget,
    status = form.querySelector(".admin-status"),
    data = Object.fromEntries(new FormData(form));
  try {
    const r = await fetch("../php/admin_login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      }),
      d = await r.json();
    if (!r.ok) throw new Error(d.error);
    sessionStorage.setItem("admin-name", d.name);
    location.href = "dashboard.html";
  } catch (err) {
    status.textContent = err.message || "Sign in failed.";
  }
}
async function ensureSession() {
  try {
    const r = await fetch("../php/admin_session.php");
    if (!r.ok) throw new Error();
    const d = await r.json();
    adminCSRF = d.csrf_token;
    document
      .querySelectorAll("[data-admin-name]")
      .forEach((el) => (el.textContent = d.name));
    return true;
  } catch {
    location.href = "index.html";
    return false;
  }
}
async function logout() {
  if (!confirm("Sign out of the Jesus Brand admin area?")) return;
  await fetch("../php/admin_logout.php", {
    method: "POST",
    headers: { "X-CSRF-Token": adminCSRF },
  });
  sessionStorage.clear();
  location.href = "index.html";
}
async function loadAdminPage() {
  const list = document.querySelector("#admin-list");
  const file = location.pathname.split("/").pop();
  if (!list && file !== "dashboard.html") return;
  const type = {
    "dashboard.html": "events",
    "events.html": "events",
    "media.html": "services",
    "music.html": "music",
    "products.html": "products",
    "bookings.html": "bookings",
    "messages.html": "messages",
    "settings.html": "settings",
  }[file];
  if (!type) return;
  try {
    const r = await fetch(`../php/admin_data.php?type=${type}`);
    if (!r.ok) throw new Error();
    const d = await r.json();
    if (list) renderTable(list, type, d.items || []);
    if (file === "dashboard.html") {
      for (const item of ["events", "bookings", "messages", "products"]) {
        const res = await fetch(`../php/admin_data.php?type=${item}`),
          data = await res.json();
        document.querySelector(`[data-count="${item}"]`).textContent = (
          data.items || []
        ).length;
      }
    }
  } catch {
    if (list) list.innerHTML = "<p>Could not load this content.</p>";
  }
}
function renderTable(el, type, items) {
  if (!items.length) {
    el.innerHTML = "<p>No records found.</p>";
    return;
  }
  const keys =
    type === "settings"
      ? ["setting_key", "setting_value"]
      : type === "bookings"
        ? [
            "reference",
            "full_name",
            "organisation",
            "event_date",
            "venue",
            "status",
            "email",
          ]
        : type === "messages"
          ? ["full_name", "email", "subject", "message", "status", "created_at"]
          : type === "services"
            ? ["id", "title", "slug", "is_published"]
            : type === "music"
              ? ["id", "title", "release_type", "release_date", "is_published"]
              : type === "products"
                ? ["id", "name", "price", "is_published"]
                : type === "members"
                  ? ["id", "name", "role", "is_published"]
                  : type === "videos"
                    ? ["id", "title", "video_url", "is_published"]
                    : [
                        "id",
                        "title",
                        "event_date",
                        "venue",
                        "city",
                        "is_published",
                      ];
  el.innerHTML = `<table class="admin-table"><thead><tr>${keys.map((k) => `<th>${h(k.replaceAll("_", " ").toUpperCase())}</th>`).join("")}${type === "events" ? "<th>ACTIONS</th>" : ""}</tr></thead><tbody>${items.map((row) => `<tr>${keys.map((k) => `<td>${h(row[k])}</td>`).join("")}${type === "events" ? `<td><button data-edit="${Number(row.id)}">Edit</button><button class="danger" data-delete="${Number(row.id)}">Delete</button></td>` : ""}</tr>`).join("")}</tbody></table>`;
  el.querySelectorAll("[data-edit]").forEach(
    (b) =>
      (b.onclick = () =>
        editEvent(items.find((x) => Number(x.id) === Number(b.dataset.edit)))),
  );
  el.querySelectorAll("[data-delete]").forEach(
    (b) => (b.onclick = () => deleteEvent(Number(b.dataset.delete))),
  );
}
function editEvent(x) {
  const f = document.querySelector("#event-form");
  for (const [key, value] of Object.entries(x))
    if (f.elements[key]) {
      if (f.elements[key].type === "checkbox")
        f.elements[key].checked = Number(value) === 1;
      else f.elements[key].value = value ?? "";
    }
  f.scrollIntoView({ behavior: "smooth" });
}
async function apiPost(file, payload) {
  const r = await fetch(`../php/${file}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": adminCSRF,
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    }),
    d = await r.json();
  if (!r.ok) throw new Error(d.error || "Action failed");
  return d;
}
async function saveEvent(e) {
  e.preventDefault();
  const f = e.currentTarget,
    d = Object.fromEntries(new FormData(f));
  d.is_published = f.elements.is_published.checked ? 1 : 0;
  try {
    await apiPost("save_event.php", d);
    setStatus("Event saved.");
    f.reset();
    await loadAdminPage();
  } catch (x) {
    setStatus(x.message);
  }
}
async function deleteEvent(id) {
  if (!confirm("Permanently delete this event?")) return;
  try {
    await apiPost("delete_event.php", { id });
    setStatus("Event deleted.");
    await loadAdminPage();
  } catch (e) {
    setStatus(e.message);
  }
}
async function uploadImage(e) {
  e.preventDefault();
  const form = e.currentTarget,
    data = new FormData(form);
  data.append("csrf_token", adminCSRF);
  try {
    const r = await fetch("../php/upload_image.php", {
        method: "POST",
        body: data,
      }),
      d = await r.json();
    if (!r.ok) throw new Error(d.error);
    document.querySelector("[data-upload-result]").textContent =
      `Uploaded: ${d.path}`;
    form.reset();
  } catch (err) {
    setStatus(err.message);
  }
}
async function saveContent(e) {
  e.preventDefault();
  const f = e.currentTarget,
    raw = Object.fromEntries(new FormData(f));
  const data = {
    type: raw.type,
    id: raw.id || null,
    title: raw.title,
    name: raw.title,
    slug: raw.slug,
    role: raw.role,
    image_path: raw.image_path,
    description: raw.description,
    bio: raw.description,
    is_published: f.elements.is_published.checked ? 1 : 0,
  };
  if (raw.type === "member") {
    data.name = raw.title;
    data.role = raw.role;
    data.bio = raw.description;
  }
  try {
    await apiPost("save_content.php", data);
    setStatus("Content saved.");
    f.reset();
    await loadAdminPage();
  } catch (err) {
    setStatus(err.message);
  }
}
async function saveMusic(e) {
  e.preventDefault();
  const f = e.currentTarget,
    d = Object.fromEntries(new FormData(f));
  delete d.background_video_file;
  d.is_published = f.elements.is_published.checked ? 1 : 0;
  if (d.type === "video") {
    d.thumbnail_path = d.cover_image;
    try {
      await apiPost("save_content.php", d);
      setStatus("Video saved.");
    } catch (err) {
      setStatus(err.message);
    }
  } else {
    d.type = "music";
    try {
      await apiPost("save_content.php", d);
      setStatus("Release saved.");
    } catch (err) {
      setStatus(err.message);
    }
  }
  await loadAdminPage();
}
async function saveProduct(e) {
  e.preventDefault();
  const f = e.currentTarget,
    d = Object.fromEntries(new FormData(f));
  d.type = "product";
  d.is_published = f.elements.is_published.checked ? 1 : 0;
  try {
    await apiPost("save_content.php", d);
    setStatus("Product saved.");
    f.reset();
    await loadAdminPage();
  } catch (err) {
    setStatus(err.message);
  }
}
async function saveVariant(e) {
  e.preventDefault();
  try {
    await apiPost(
      "save_variant.php",
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    setStatus("Stock option added.");
    e.currentTarget.reset();
    await loadAdminPage();
  } catch (err) {
    setStatus(err.message);
  }
}
function setStatus(message) {
  document
    .querySelectorAll(".admin-status")
    .forEach((el) => (el.textContent = message));
}
