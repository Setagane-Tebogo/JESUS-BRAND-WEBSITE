const shopEsc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let shopProducts = [],
  cart = JSON.parse(localStorage.getItem("jesus-brand-cart") || "[]");
document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.querySelector("#products-grid");
  if (grid) {
    try {
      const r = await fetch("php/get_products.php");
      if (!r.ok) throw new Error();
      const data = await r.json();
      shopProducts = data.products || [];
      renderProducts(grid);
    } catch {
      grid.textContent = "The collection is temporarily unavailable.";
    }
  }
  const detail = document.querySelector("#product-detail");
  if (detail) loadProductDetail(detail);
  renderCart();
  document
    .querySelector("#order-form")
    ?.addEventListener("submit", submitOrder);
});
function renderProducts(grid) {
  const signatureTeeImages = [
    { source: "assets/Our%20Merchendise/image.png", colour: "Beige" },
    { source: "assets/Our%20Merchendise/image%20copy.png", colour: "White" },
    { source: "assets/Our%20Merchendise/image%20copy%202.png", colour: "Orange" },
  ];

  grid.innerHTML =
    shopProducts
      .map((product) => {
        const isSignatureTee =
          product.slug === "jesus-brand-signature-tee" ||
          product.name?.toLowerCase().includes("signature tee");
        const productImage = isSignatureTee
          ? `<div class="product-gallery" aria-label="Signature Tee colour options">${signatureTeeImages
              .map(
                ({ source, colour }) =>
                  `<figure><img src="${source}" alt="Jesus Brand Signature Tee in ${colour.toLowerCase()}" loading="lazy"><figcaption>${colour}</figcaption></figure>`,
              )
              .join("")}</div>`
          : `<img src="${shopEsc(
              product.image_path ||
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
            )}" alt="${shopEsc(product.name)}" loading="lazy">`;
        const variants = (product.variants || [])
          .map(
            (variant) =>
              `<option value="${Number(variant.id)}" ${
                Number(variant.stock) < 1 ? "disabled" : ""
              }>${shopEsc(
                [variant.size, variant.colour].filter(Boolean).join(" · ") ||
                  "One size",
              )} — ${Number(variant.stock)} available</option>`,
          )
          .join("");

        return `<article class="product-card">
          <a href="product.html?id=${encodeURIComponent(product.id)}">
            ${productImage}
          </a>
          <div>
            <h3>${shopEsc(product.name)}</h3>
            <p>${shopEsc(product.description)}</p>
            <p class="price">R ${Number(product.price).toFixed(2)}</p>
            <select id="variant-${Number(product.id)}" aria-label="Select size and colour">
              <option value="">Choose size / colour</option>
              ${variants}
            </select>
            <button class="button button-outline" onclick="addCart(${Number(product.id)})">
              Add to bag
            </button>
            <a class="text-link" href="product.html?id=${encodeURIComponent(product.id)}">
              Details ↗
            </a>
          </div>
        </article>`;
      })
      .join("") || '<p class="loading-note">The collection is being prepared.</p>';
}
function addCart(productId) {
  const product = shopProducts.find((p) => Number(p.id) === productId),
    variantId = Number(document.querySelector(`#variant-${productId}`)?.value);
  if (!product || !variantId)
    return alert("Choose an available size or colour first.");
  const variant = product.variants.find((v) => Number(v.id) === variantId),
    item = cart.find((i) => i.variant_id === variantId);
  if (item) {
    if (item.quantity >= Number(variant.stock))
      return alert("That quantity is not currently available.");
    item.quantity++;
  } else
    cart.push({
      product_id: productId,
      variant_id: variantId,
      quantity: 1,
      name: product.name,
      price: Number(product.price),
      variant: [variant.size, variant.colour].filter(Boolean).join(" · "),
      stock: Number(variant.stock),
    });
  saveCart();
  renderCart();
  document.querySelector("#order-form").hidden = false;
}
function saveCart() {
  localStorage.setItem("jesus-brand-cart", JSON.stringify(cart));
}
function renderCart() {
  const box = document.querySelector("#cart-items");
  if (!box) return;
  if (!cart.length) {
    box.innerHTML = '<p class="loading-note">Your bag is empty.</p>';
    document.querySelector("#order-form").hidden = true;
    return;
  }
  box.innerHTML =
    cart
      .map(
        (i) =>
          `<div class="cart-item"><span>${shopEsc(i.name)} <small>${shopEsc(i.variant)}</small></span><span>R ${(i.price * i.quantity).toFixed(2)}</span><span><button type="button" onclick="changeQty(${i.variant_id},-1)" aria-label="Decrease quantity">−</button> ${i.quantity} <button type="button" onclick="changeQty(${i.variant_id},1)" aria-label="Increase quantity">+</button></span><button type="button" onclick="removeItem(${i.variant_id})">Remove</button></div>`,
      )
      .join("") +
    `<div class="cart-total"><span>Estimated total</span><span>R ${cart.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)}</span></div>`;
  document.querySelector("#order-form").hidden = false;
}
function changeQty(id, delta) {
  const item = cart.find((i) => i.variant_id === id);
  if (!item) return;
  item.quantity = Math.min(item.stock, item.quantity + delta);
  if (item.quantity < 1) cart = cart.filter((i) => i.variant_id !== id);
  saveCart();
  renderCart();
}
function removeItem(id) {
  cart = cart.filter((i) => i.variant_id !== id);
  saveCart();
  renderCart();
}
async function submitOrder(e) {
  e.preventDefault();
  const form = e.currentTarget,
    status = form.querySelector(".form-status");
  if (!cart.length) return;
  status.textContent = "Sending order enquiry…";
  const payload = new FormData(form);
  payload.set(
    "items",
    JSON.stringify(
      cart.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
    ),
  );
  try {
    const r = await fetch("php/submit_order.php", {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
      }),
      d = await r.json();
    if (!r.ok) throw new Error(d.error || "Could not submit order");
    status.textContent = `Order enquiry received. Reference: ${d.reference}. Our team will contact you to confirm stock and payment arrangements.`;
    cart = [];
    saveCart();
    renderCart();
    form.reset();
  } catch (err) {
    status.textContent = err.message;
  }
}
async function loadProductDetail(el) {
  const id = new URLSearchParams(location.search).get("id");
  if (!id) {
    el.innerHTML =
      '<p class="loading-note">Select a product from the <a href="shop.html">shop</a>.</p>';
    return;
  }
  try {
    const r = await fetch(`php/get_products.php?id=${encodeURIComponent(id)}`);
    if (!r.ok) throw new Error();
    const d = await r.json(),
      p = d.product;
    if (!p) throw new Error();
    shopProducts = [p];
    el.innerHTML = `<article class="product-detail"><img src="${shopEsc(p.image_path || "")}" alt="${shopEsc(p.name)}"><div><p class="eyebrow">Jesus Brand COLLECTION</p><h2>${shopEsc(p.name)}</h2><p class="price">R ${Number(p.price).toFixed(2)}</p><p class="lead">${shopEsc(p.description)}</p><label>Size and colour<select id="variant-${p.id}"><option value="">Choose an option</option>${(p.variants || []).map((v) => `<option value="${Number(v.id)}" ${Number(v.stock) < 1 ? "disabled" : ""}>${shopEsc([v.size, v.colour].filter(Boolean).join(" · ") || "One size")} — ${Number(v.stock)} available</option>`).join("")}</select></label><br><button class="button button-gold" onclick="addCart(${Number(p.id)})">Add to bag ↗</button><p class="form-note">Order enquiries only. No online payment is collected.</p><a class="text-link" href="shop.html">← Back to collection</a></div></article>`;
  } catch {
    el.textContent = "That product could not be found.";
  }
}
