export async function getJSON(file) {
  const r = await fetch(`php/${file}`, {
      headers: { Accept: "application/json" },
    }),
    d = await r.json();
  if (!r.ok) throw new Error(d.error || "Request failed");
  return d;
}
export async function postForm(file, form) {
  const r = await fetch(`php/${file}`, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    }),
    d = await r.json();
  if (!r.ok) throw new Error(d.error || "Request failed");
  return d;
}
