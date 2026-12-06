/*
  FRACTURE//RECORD — Character data
  ------------------------------------------------------------
  Add/edit characters inside the `characters` array.
  image: use a relative path such as "images/character-name.png".
  Leave image as "" to show the built-in placeholder.
  Empty profile fields are automatically hidden.
*/

const characters = [
  {
    id: "FR-0001",
    name: "CHARACTER NAME",
    reading: "キャラクター名の読み",
    color: "#B7FF45",
    quote: "ここにキャラクターのセリフを入力してください。",
    image: "",
    appearance: "外見の説明をここに入力してください。",
    personality: "性格の説明をここに入力してください。",
    history: "生い立ちや過去の説明をここに入力してください。",
    ability: "能力・特殊技能などを入力してください。",
    likes: "好きなものを入力してください。",
    dislikes: "嫌いなものを入力してください。",
    relationships: "他のキャラクターとの関係性を入力してください。",
    category: "UNCLASSIFIED",
    status: "DATA PARTIAL"
  },
  {
    id: "FR-0002",
    name: "ANOTHER RECORD",
    reading: "もうひとつの記録",
    color: "#FF647C",
    quote: "記録されている言葉は、必ずしも真実とは限らない。",
    image: "",
    appearance: "外見の説明。立ち絵画像を登録すると、この場所に表示されます。",
    personality: "性格の説明。",
    history: "",
    ability: "未確認。",
    likes: "",
    dislikes: "",
    relationships: "",
    category: "UNVERIFIED",
    status: "UNSTABLE"
  },
  {
    id: "FR-0003",
    name: "UNKNOWN",
    reading: "不明",
    color: "#8EA8FF",
    quote: "",
    image: "",
    appearance: "詳細不明。",
    personality: "",
    history: "",
    ability: "",
    likes: "",
    dislikes: "",
    relationships: "",
    category: "UNKNOWN",
    status: "CORRUPTED"
  }
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const entryScreen = $("#entryScreen");
const archiveScreen = $("#archiveScreen");
const detailScreen = $("#detailScreen");
const recordGrid = $("#recordGrid");
const detailShell = $("#detailShell");
const toast = $("#systemToast");
let currentCharacterId = null;
let currentSort = "default";
let searchTerm = "";
let toastTimer;

function pad(value) { return String(value).padStart(2, "0"); }
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function setScreen(screen) {
  [entryScreen, archiveScreen, detailScreen].forEach(item => {
    const active = item === screen;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-hidden", String(!active));
  });
  window.scrollTo({ top: 0, behavior: "instant" });
}
function updateClock() {
  const now = new Date();
  $("#clock").textContent = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join(":");
}
setInterval(updateClock, 1000);
updateClock();

function placeholderMarkup() {
  return '<div class="placeholder-silhouette" aria-hidden="true"></div><div class="placeholder-head" aria-hidden="true"></div>';
}
function getVisibleCharacters() {
  let list = [...characters];
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    list = list.filter(character =>
      [character.id, character.name, character.reading, character.category]
        .some(value => String(value || "").toLowerCase().includes(term))
    );
  }
  if (currentSort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "ja"));
  return list;
}
function renderArchive() {
  const list = getVisibleCharacters();
  $("#recordCountTop").textContent = `RECORDS : ${pad(characters.length)}`;
  $("#bottomCount").textContent = pad(list.length);
  recordGrid.innerHTML = list.length ? list.map((character, index) => {
    const color = escapeHTML(character.color || "#B7FF45");
    const image = character.image
      ? `<img src="${escapeHTML(character.image)}" alt="${escapeHTML(character.name)}" loading="lazy" onerror="this.remove()">`
      : placeholderMarkup();
    return `
      <button class="record-card" type="button" data-character-id="${escapeHTML(character.id)}" style="--card-color:${color}">
        <div class="card-visual">
          <span class="card-number">${escapeHTML(character.id)}</span>
          <span class="card-status">${escapeHTML(character.status || "DATA PARTIAL")}</span>
          ${image}
          <span class="card-corner">↗</span>
        </div>
        <div class="card-info">
          <div><div class="card-name">${escapeHTML(character.name)}</div><div class="card-reading">${escapeHTML(character.reading || "")}</div></div>
          <span class="card-tag">${escapeHTML(character.category || "UNCLASSIFIED")}</span>
          <div class="card-meta"><span>RECORD / ${pad(index + 1)}</span><span>OPEN DATA ↗</span></div>
        </div>
      </button>`;
  }).join("") : '<div class="empty-state">NO MATCHING RECORDS FOUND.<br><br>検索条件に一致する記録はありません。</div>';

  $$(".record-card", recordGrid).forEach(card => {
    card.addEventListener("click", () => openCharacter(card.dataset.characterId));
  });
}
function profileField(label, jp, value) {
  if (!value || !String(value).trim()) return "";
  return `<section class="profile-field"><span class="field-label">${label}<small>${jp}</small></span><div class="field-value">${escapeHTML(value)}</div></section>`;
}
function openCharacter(id) {
  const character = characters.find(item => item.id === id);
  if (!character) return;
  currentCharacterId = id;
  const color = escapeHTML(character.color || "#B7FF45");
  const image = character.image
    ? `<img src="${escapeHTML(character.image)}" alt="${escapeHTML(character.name)}" onerror="this.remove()">`
    : placeholderMarkup();
  const fields = [
    profileField("APPEARANCE", "外見", character.appearance),
    profileField("PERSONALITY", "性格", character.personality),
    profileField("HISTORY", "生い立ち", character.history),
    profileField("ABILITY", "能力", character.ability),
    profileField("LIKES", "好きなもの", character.likes),
    profileField("DISLIKES", "嫌いなもの", character.dislikes),
    profileField("CONNECTION", "関係性", character.relationships)
  ].join("");
  const index = characters.findIndex(item => item.id === id) + 1;
  detailShell.style.setProperty("--character-color", color);
  detailShell.innerHTML = `
    <div class="detail-visual">
      <span class="visual-label">VISUAL DATA / ${escapeHTML(character.id)}</span>
      ${image}
      <div class="visual-coordinate"><span>FIG. ${pad(index)} — ENTITY IMAGE</span><span>COLOR : ${color}</span></div>
    </div>
    <div class="detail-info">
      <div class="detail-idline"><span>IDENTITY / REGISTERED ENTITY</span><b>${escapeHTML(character.id)}</b></div>
      <h2 class="detail-name">${escapeHTML(character.name)}</h2>
      <div class="detail-reading">${escapeHTML(character.reading || "")}</div>
      ${character.quote ? `<blockquote class="detail-quote">${escapeHTML(character.quote)}</blockquote>` : ""}
      <div class="profile-grid">
        ${profileField("THEME COLOR", "テーマカラー", color)}
        ${profileField("CLASSIFICATION", "分類", character.category || "UNCLASSIFIED")}
        ${fields}
      </div>
    </div>`;
  $("#detailStatus").textContent = `DATA STATUS : ${character.status || "PARTIAL"}`;
  $("#detailPosition").textContent = `${pad(index)} / ${pad(characters.length)}`;

  document.body.classList.add("is-opening");
  setScreen(detailScreen);
  setTimeout(() => document.body.classList.remove("is-opening"), 900);
  showToast(`RECORD ${character.id} — ACCESS GRANTED`);
}
function returnToArchive() {
  document.body.classList.add("is-returning");
  setTimeout(() => {
    setScreen(archiveScreen);
    document.body.classList.remove("is-returning");
    renderArchive();
  }, 430);
}
function enterArchive() {
  renderArchive();
  setScreen(archiveScreen);
  showToast("ARCHIVE CONNECTION ESTABLISHED");
}

$("#enterButton").addEventListener("click", enterArchive);
$("#backButton").addEventListener("click", returnToArchive);
$("#searchInput").addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  renderArchive();
});
$$(".sort-button").forEach(button => {
  button.addEventListener("click", () => {
    currentSort = button.dataset.sort;
    $$(".sort-button").forEach(item => item.classList.toggle("active", item === button));
    renderArchive();
  });
});
$("#randomButton").addEventListener("click", () => {
  const list = getVisibleCharacters();
  if (!list.length) return showToast("NO AVAILABLE RECORD");
  const selected = list[Math.floor(Math.random() * list.length)];
  openCharacter(selected.id);
});

function openMenu() {
  $("#menuOverlay").classList.add("open");
  $("#menuOverlay").setAttribute("aria-hidden", "false");
  $("#menuTrigger").setAttribute("aria-expanded", "true");
}
function closeMenu() {
  $("#menuOverlay").classList.remove("open");
  $("#menuOverlay").setAttribute("aria-hidden", "true");
  $("#menuTrigger").setAttribute("aria-expanded", "false");
}
$("#menuTrigger").addEventListener("click", openMenu);
$("#menuClose").addEventListener("click", closeMenu);
$$("[data-menu-go]").forEach(button => button.addEventListener("click", () => {
  closeMenu();
  if (button.dataset.menuGo === "entry") setScreen(entryScreen);
  else enterArchive();
}));
$$("[data-go-home]").forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  setScreen(entryScreen);
}));

// Decorative pointer crosshair on desktop only.
const crosshair = $(".cursor-crosshair");
window.addEventListener("pointermove", event => {
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    crosshair.style.left = `${event.clientX - 9}px`;
    crosshair.style.top = `${event.clientY - 9}px`;
  }
});

// Initial archive render makes the data ready immediately.
renderArchive();
