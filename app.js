const products = [
  {
    id: "butter",
    name: "Butter Croissant",
    category: "Pastries",
    price: 140,
    tile: 0,
    details: "Flaky, golden layers",
  },
  {
    id: "strawberry",
    name: "Berry Ring",
    category: "Doughnuts",
    price: 110,
    tile: 1,
    details: "Strawberry glaze",
  },
  {
    id: "fudge",
    name: "Midnight Brownie",
    category: "Chocolate",
    price: 160,
    tile: 2,
    details: "Dark cocoa & walnuts",
  },
  {
    id: "raspberry",
    name: "Ruby Tart",
    category: "Pastries",
    price: 200,
    tile: 3,
    details: "Raspberries & custard",
  },
  {
    id: "swirl",
    name: "Cinnamon Swirl",
    category: "Pastries",
    price: 150,
    tile: 4,
    details: "Vanilla icing",
  },
  {
    id: "cookie",
    name: "Chunky Chip",
    category: "Chocolate",
    price: 90,
    tile: 5,
    details: "Chocolate chip cookie",
  },
  {
    id: "eclair",
    name: "Cocoa Éclair",
    category: "Chocolate",
    price: 180,
    tile: 6,
    details: "Chocolate & cream",
  },
  {
    id: "pistachio",
    name: "Pistachio Kiss",
    category: "Little treats",
    price: 100,
    tile: 7,
    details: "Pistachio macaron",
  },
  {
    id: "muffin",
    name: "Blueberry Puff",
    category: "Little treats",
    price: 130,
    tile: 8,
    details: "Soft blueberry muffin",
  },
];
const freeFrom = 500;
const deliveryFee = 40;
const byId = (name) => document.getElementById("deb-sardar-" + name);
const bag = byId("box");
const body = bag.querySelector("tbody");
const preview = byId("preview");
const key = "deb-sardar-crumb-club-v1";
let selected = "All";
const money = (n) =>
  n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const find = (id) => products.find((p) => p.id === id);
let cart = load();
let timer;
function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function load() {
  const quantities = {};
  try {
    const data = JSON.parse(localStorage.getItem(key));
    for (const { id } of products) {
      if (Number.isInteger(data?.[id]) && data[id] > 0 && data[id] <= 99) quantities[id] = data[id];
    }
  } catch {}
  return quantities;
}
function notify(text) {
  clearTimeout(timer);
  byId("toast").textContent = text;
  timer = setTimeout(() => (byId("toast").textContent = ""), 2300);
}
function sync() {
  renderCart();
  try {
    localStorage.setItem(key, JSON.stringify(cart));
  } catch {
    notify("Cart changes will only last in this tab.");
  }
}
function addToCart(id) {
  const product = find(id);
  if (!product) return;
  if (cart[id] === 99) {
    notify("Maximum 99 per item");
    return;
  }
  cart[id] = (cart[id] || 0) + 1;
  notify(product.name + " added to your box");
  sync();
}
function removeItem(id) {
  delete cart[id];
  sync();
}
function changeQuantity(id, delta) {
  if (!cart[id]) return;
  if (cart[id] + delta <= 0) {
    removeItem(id);
    return;
  }
  cart[id] = Math.min(99, cart[id] + delta);
  sync();
}
function totals() {
  const items = Object.keys(cart).map((id) => ({
    product: find(id),
    quantity: cart[id],
    line: find(id).price * cart[id],
  }));
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.line, 0);
  const delivery = subtotal > 0 && subtotal < freeFrom ? deliveryFee : 0;
  return { items, count, subtotal, delivery, total: subtotal + delivery };
}

function pastry(product) {
  const photo = element("div", "", "deb-sardar-photo");
  photo.style.backgroundPosition =
    (product.tile % 3) * 50 + "% " + Math.floor(product.tile / 3) * 50 + "%";
  photo.setAttribute("role", "img");
  photo.setAttribute("aria-label", product.name);
  return photo;
}
function renderFilters() {
  const groups = ["All", ...new Set(products.map((p) => p.category))];
  for (const group of groups) {
    const button = element("button", group);
    button.setAttribute("aria-pressed", String(group === selected));
    button.addEventListener("click", () => {
      selected = group;
      for (const other of byId("filters").children)
        other.setAttribute("aria-pressed", String(other === button));
      catalogue();
    });
    byId("filters").append(button);
  }
}
function catalogue() {
  const container = byId("products");
  container.replaceChildren();
  const visible = products.filter((item) => selected === "All" || item.category === selected);
  for (const product of visible) {
    const card = element("article");
    const wrap = element("div", "", "deb-sardar-photo-frame");
    wrap.append(pastry(product));
    const add = element("button", "+ Add");
    add.dataset.id = product.id;
    add.setAttribute("aria-label", "Add " + product.name);
    const row = element("div", "", "deb-sardar-row");
    row.append(element("strong", money(product.price)), add);
    card.append(wrap, element("h3", product.name), element("p", product.details), row);
    container.append(card);
  }
}
function renderBill(node, { subtotal, delivery, total }) {
  const bill = element("dl");
  for (const [label, value] of [
    ["Subtotal", money(subtotal)],
    ["Delivery", subtotal >= freeFrom ? "Free" : money(delivery)],
    ["Total", money(total)],
  ]) {
    const pair = element("div");
    pair.append(element("dt", label), element("dd", value));
    bill.append(pair);
  }
  node.replaceChildren(bill);
}
function renderCart() {
  const data = totals();
  byId("count").textContent = data.count;
  byId("empty").hidden = data.count > 0;
  bag.querySelector("table").hidden = !data.count;
  byId("checkout").disabled = !data.count;
  body.replaceChildren();
  for (const { product, quantity, line } of data.items) {
    const row = element("tr");
    row.dataset.id = product.id;
    function control(text, action) {
      const btn = element("button", text);
      btn.dataset.action = action;
      btn.setAttribute("aria-label", action + " " + product.name);
      return btn;
    }
    const item = element("td");
    item.append(product.name, control("Remove", "Remove"));
    const qty = element("td");
    const plus = control("+", "Increase");
    plus.disabled = quantity === 99;
    qty.append(control("−", "Decrease"), element("span", quantity), plus);
    row.append(item, qty, element("td", money(line)));
    body.append(row);
  }
  renderBill(byId("bill"), data);
  const rest = freeFrom - data.subtotal;
  byId("fee").textContent = !data.count
    ? "Delivery " + money(deliveryFee) + " · Free from " + money(freeFrom)
    : rest > 0
      ? money(rest) + " more for free delivery"
      : "Your delivery is free";
  byId("progress").max = freeFrom;
  byId("progress").value = Math.min(data.subtotal, freeFrom);
}
byId("products").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) addToCart(btn.dataset.id);
});
body.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.closest("tr").dataset.id;
  const action = btn.dataset.action;
  if (action === "Remove") removeItem(id);
  else changeQuantity(id, action === "Increase" ? 1 : -1);
  const next = body.querySelector('[data-id="' + id + '"] [data-action="' + action + '"]:enabled');
  const focusTarget = next || body.querySelector("button") || byId("menu");
  focusTarget.focus();
});
byId("checkout").addEventListener("click", () => {
  const data = totals();
  if (!data.count) return;
  const list = preview.querySelector("ul");
  list.replaceChildren();
  for (const { product, quantity, line } of data.items) {
    const row = element("li");
    row.append(element("span", product.name + " × " + quantity), element("strong", money(line)));
    list.append(row);
  }
  renderBill(byId("review"), data);
  preview.showModal();
});
byId("edit").addEventListener("click", () => preview.close());
renderFilters();
catalogue();
renderCart();
