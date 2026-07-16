const spots = [
  {
    id: 0,
    name: "Sankey tank, 7am",
    area: "MALLESHWARAM",
    type: "walk",
    typeLabel: "Morning walk",
    image: "image-walk",
    description: "The part of the city that feels unhurried. Come before the runners do.",
    local: "Meera, Malleshwaram local",
    checks: 19,
    saved: false,
  },
  {
    id: 1,
    name: "The tiny ramen room",
    area: "INDIRANAGAR",
    type: "food",
    typeLabel: "Late dinner",
    image: "image-noodles",
    description: "Six seats, handwritten menu, and a broth that is worth the wait.",
    local: "Arjun, food-walk regular",
    checks: 26,
    saved: false,
  },
  {
    id: 2,
    name: "Maverick & Farmer",
    area: "ULSOOR",
    type: "coffee",
    typeLabel: "Slow coffee",
    image: "image-coffee",
    description: "For a long, no-rush conversation—sit in the courtyard, not inside.",
    local: "Nandita, lived here 5 years",
    checks: 34,
    saved: false,
  },
  {
    id: 3,
    name: "Blossom book house",
    area: "CHURCH STREET",
    type: "coffee",
    typeLabel: "Rainy afternoon",
    image: "image-book",
    description: "An old bookshop to disappear into when Church Street is too loud.",
    local: "Kabir, weekend wanderer",
    checks: 41,
    saved: false,
  },
];

const locals = [
  { name: "Meera Nair", initial: "M", className: "avatar--a", bio: "Mornings, green corners & old Bengaluru", drops: 18, neighbourhood: "Malleshwaram" },
  { name: "Arjun Rao", initial: "A", className: "avatar--b", bio: "Small menus, late dinners & good chai", drops: 24, neighbourhood: "Indiranagar" },
  { name: "Nandita Shah", initial: "N", className: "avatar--c", bio: "Coffee shops that let you linger", drops: 12, neighbourhood: "Ulsoor" },
  { name: "Kabir Menon", initial: "K", className: "avatar--d", bio: "Bookshops, walks & Sunday plans", drops: 16, neighbourhood: "Church Street" },
];

let currentFilter = "all";
let selectedSpot = 0;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function cardMarkup(spot) {
  return `
    <article class="spot-card" data-id="${spot.id}">
      <div class="spot-image ${spot.image}">
        <button class="save-button ${spot.saved ? "saved" : ""}" data-save="${spot.id}" aria-label="Save ${spot.name}">${spot.saved ? "♥" : "♡"}</button>
        <span class="type-chip">${spot.typeLabel}</span>
      </div>
      <div class="spot-meta"><span>${spot.area}</span><i></i><span>LOCAL DROP</span></div>
      <h3>${spot.name}</h3>
      <p>${spot.description}</p>
      <div class="vouched"><span class="tiny-check">✓</span> VibeChecked by ${spot.checks} people</div>
    </article>`;
}

function renderSpots() {
  const visible = currentFilter === "all" ? spots.slice(0, 3) : spots.filter((spot) => spot.type === currentFilter);
  $("#spot-grid").innerHTML = visible.length ? visible.map(cardMarkup).join("") : `<div class="empty-state"><strong>Nothing here yet.</strong> Be the first person to make a local drop for this vibe.</div>`;
  bindSaveButtons();
  $$(".spot-card").forEach((card) => card.addEventListener("click", (event) => {
    if (!event.target.closest(".save-button")) openSpot(Number(card.dataset.id));
  }));
}

function renderLocals() {
  $("#local-list").innerHTML = locals.slice(0, 3).map((local, index) => `
    <article class="local-card">
      <span class="avatar ${local.className}">${local.initial}</span>
      <div class="local-info"><strong>${local.name}</strong><p>${local.bio}</p><span class="local-stats">${local.drops} drops · ${local.neighbourhood}</span></div>
      <button class="follow-button" data-follow="${index}">Follow</button>
    </article>`).join("");
  bindFollowButtons();
}

function renderGuides() {
  $("#guide-grid").innerHTML = locals.map((local, index) => `
    <article class="guide-card">
      <div class="guide-top"><span class="avatar ${local.className}">${local.initial}</span><div><strong>${local.name}</strong><small>Knows ${local.neighbourhood}</small></div></div>
      <p>${local.bio}. ${local.drops} thoughtful places shared with the city.</p>
      <button class="follow-button" data-follow="${index}">Follow</button>
    </article>`).join("");
  bindFollowButtons();
}

function renderSaved() {
  const saved = spots.filter((spot) => spot.saved);
  $("#saved-description").textContent = saved.length ? `${saved.length} saved ${saved.length === 1 ? "place" : "places"}. Go when you can, then add your own VibeCheck.` : "Save a drop, then VibeCheck it after you go.";
  $("#saved-grid").innerHTML = saved.length ? saved.map(cardMarkup).join("") : `<div class="empty-state"><strong>Your list is pleasantly empty.</strong> When a local shares something that sounds like you, save it for later.</div>`;
  bindSaveButtons();
}

function renderMapPanel() {
  const spot = spots[selectedSpot];
  $("#map-panel").innerHTML = `<p class="eyebrow">SELECTED LOCAL DROP</p>${cardMarkup(spot)}<p class="map-local-note">Recommended by ${spot.local}. The small details make the difference.</p>`;
  bindSaveButtons();
}

function bindSaveButtons() {
  $$('[data-save]').forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const spot = spots.find((item) => item.id === Number(button.dataset.save));
      spot.saved = !spot.saved;
      renderSpots(); renderSaved(); renderMapPanel();
      showToast(spot.saved ? `${spot.name} saved to your list.` : `${spot.name} removed from your list.`);
    });
  });
}

function bindFollowButtons() {
  $$('[data-follow]').forEach((button) => {
    button.addEventListener("click", () => {
      const following = button.classList.toggle("following");
      button.textContent = following ? "Following ✓" : "Follow";
      showToast(following ? "You’ll see their next local drops." : "You unfollowed this local.");
    });
  });
}

function openSpot(id) {
  selectedSpot = id;
  showView("map");
  renderMapPanel();
  document.querySelector(`[data-place="${id}"]`)?.focus();
}

function showView(view) {
  if (view === "home") view = "feed";
  const views = ["feed", "map", "guides", "saved"];
  views.forEach((name) => $(`#${name}-view`).classList.toggle("hidden", name !== view));
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  if (view === "saved") renderSaved();
  if (view === "map") renderMapPanel();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(id) {
  $("#modal-backdrop").classList.remove("hidden");
  $(id).showModal();
}

function closeModals() {
  $$("dialog[open]").forEach((dialog) => dialog.close());
  $("#modal-backdrop").classList.add("hidden");
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

$("#open-drop-modal").addEventListener("click", () => openModal("#drop-modal"));
$("#open-ask-modal").addEventListener("click", () => openModal("#ask-modal"));
$("#modal-backdrop").addEventListener("click", closeModals);
$$('[data-close-modal]').forEach((button) => button.addEventListener("click", closeModals));
$$('dialog').forEach((dialog) => dialog.addEventListener("cancel", () => $("#modal-backdrop").classList.add("hidden")));

$("#drop-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = $("#drop-title").value.trim();
  const area = $("#drop-area").value.trim().toUpperCase();
  const type = $("#drop-type").value;
  const tip = $("#drop-tip").value.trim();
  const labels = { food: "Local food", coffee: "Slow moment", walk: "Little wander" };
  const images = { food: "image-noodles", coffee: "image-coffee", walk: "image-walk" };
  const newSpot = { id: spots.length, name: title, area, type, typeLabel: labels[type], image: images[type], description: tip, local: "Rishi, just shared", checks: 0, saved: false };
  spots.unshift(newSpot);
  selectedSpot = 0;
  closeModals();
  event.target.reset();
  currentFilter = "all";
  $$(".mood").forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  renderSpots(); renderMapPanel();
  showView("home");
  showToast("Your local drop is live. Thank you for passing it on.");
});

$("#ask-form").addEventListener("submit", (event) => {
  event.preventDefault();
  closeModals(); event.target.reset();
  showToast("Your question is with Bengaluru locals now.");
});

$$(".nav-item, [data-view]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
$$(".mood").forEach((button) => button.addEventListener("click", () => {
  currentFilter = button.dataset.filter;
  $$(".mood").forEach((item) => item.classList.toggle("active", item === button));
  renderSpots();
}));
$$(".filter-control").forEach((button) => button.addEventListener("click", () => {
  const filter = button.dataset.mapFilter;
  $$(".filter-control").forEach((item) => item.classList.toggle("active", item === button));
  const first = filter === "all" ? 0 : spots.findIndex((spot) => spot.type === filter);
  if (first !== -1) { selectedSpot = first; renderMapPanel(); }
}));
$$(".map-pin").forEach((pin) => pin.addEventListener("click", () => { selectedSpot = Number(pin.dataset.place); renderMapPanel(); }));
$("#place-search").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (query.length < 2) { currentFilter = "all"; renderSpots(); return; }
  $("#spot-grid").innerHTML = spots.filter((spot) => `${spot.name} ${spot.description} ${spot.typeLabel}`.toLowerCase().includes(query)).map(cardMarkup).join("") || `<div class="empty-state"><strong>No exact match yet.</strong> Ask a local and help make this map smarter.</div>`;
  bindSaveButtons();
});
$("#city-picker").addEventListener("click", () => showToast("Bengaluru is VibeCheck’s first city."));
$("#profile-button").addEventListener("click", () => showToast("Your explorer profile is coming next."));

renderSpots();
renderLocals();
renderGuides();
renderSaved();
renderMapPanel();
