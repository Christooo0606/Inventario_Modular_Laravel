"use strict";

const $ = (id) => document.getElementById(id);
const icons = {
  grid: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
  photos: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5L5 22"/>',
  history: '<path d="M3 12a9 9 0 1 1 2.6 6.4M3 12V6m0 6h6m3-4v4l3 2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M10.4 3h3.2l.7 2.6 2.4 1.4 2.6-.7 1.6 2.8-1.9 1.9v2.8l1.9 1.9-1.6 2.8-2.6-.7-2.4 1.4-.7 2.8h-3.2l-.7-2.8-2.4-1.4-2.6.7-1.6-2.8L5 13.8V11L3.1 9.1l1.6-2.8 2.6.7 2.4-1.4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  signal: '<path d="M3 18v-2m5 2v-5m5 5V9m5 9V5"/>',
  warn: '<path d="M10.6 4.7 3 18a1.4 1.4 0 0 0 1.2 2h15.6a1.4 1.4 0 0 0 1.2-2L13.4 4.7a1.6 1.6 0 0 0-2.8 0ZM12 9v4m0 3h.01"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  download: '<path d="M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3m4-7v6m4-6v6m4-6v6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 4 4"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4m-6.6 6.8 6.6 4"/>',
  logout: '<path d="M10 4H4v16h6m4-13 5 5-5 5m-5-5h10"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  pencil: '<path d="m14 6 4 4m-13 9 4-.8L20 7.1 16.9 4 5.8 15.1z"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8m-9 4h4"/>',
  rotate: '<path d="M3 11a9 9 0 1 1 3 7m-3-7V5m0 6h6"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.2"/>',
  link: '<path d="m10 13 4-4m-5-1 2-2a4 4 0 0 1 6 6l-2 2m0 2-2 2a4 4 0 0 1-6-6l2-2"/>',
  sort: '<path d="m7 9 5-5 5 5m-10 6 5 5 5-5"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2"/>',
  terminal: '<rect x="7" y="2.5" width="10" height="19" rx="3"/><path d="M9.5 6.5h5m-5 4h5m-5 4h1m3 0h1m-5 3h1m3 0h1"/>',
};
const ico = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ""}</svg>`;
const escapeMap = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => escapeMap[c]);
const key = (sn) => String(sn ?? "").normalize("NFKC").trim().toUpperCase();
const count = (n) => Number(n).toLocaleString("es-MX");
const display = (v) => v === true ? "Sí" : v === false ? "No" : String(v ?? "");
const actorLabels = {owner: "Administración", reviewer: "Revisión"};
const names = {inventory: "Inventario", photos: "Fotos", history: "Historial"};
const photoLabels = {queued: "En cola", processing: "Leyendo", suggested: "Por confirmar", doubt: "Dudosa",
  unreadable: "Sin lectura", unassigned: "Por vincular", unmatched: "Sin coincidencia", approved: "Confirmada", conflict: "S/N por conciliar"};
const sources = {barcode: "Código de barras", ocr: "Texto de etiqueta", filename: "Nombre del archivo", manual: "Captura manual", attachment: "Foto vinculada"};
const filterLabels = {all: "Todos los estados", matched: "Con foto confirmada", missing: "Sin foto confirmada",
  pending: "Foto por revisar", duplicate: "S/N duplicado", empty: "Sin S/N"};
const photoFilters = {all: "Todas las fotos", reading: "En lectura", pending: "Por revisar", suggested: "Por confirmar",
  doubt: "Dudosas", unreadable: "Sin lectura", unassigned: "Por vincular", unmatched: "Sin coincidencia", approved: "Confirmadas", conflict: "S/N por conciliar"};
const O = {
  user: null, projects: [], modules: [], activeModule: "", pid: "", data: null, tab: "inventory", modal: null,
  query: "", filter: "all", photoQuery: "", photoFilter: "all", advanced: null,
  page: 1, photoPage: 1, size: 25, sort: null, hidden: [], selection: new Map(),
  views: [], events: [], drawer: null, working: 0, disconnected: false, editing: false, requestId: 0,
};
let cmdCounter = 0;

function button(action, title, icon, classes = "", attrs = "") {
  return `<button type="button" class="button ${classes}" data-do="${action}" ${attrs}>${icon ? ico(icon) : ""}${esc(title)}</button>`;
}
function iconButton(action, title, icon, attrs = "") {
  return `<button type="button" class="icon-button" data-do="${action}" aria-label="${esc(title)}" title="${esc(title)}" ${attrs}>${ico(icon)}</button>`;
}
function tag(text, tone = "", icon = "") {
  return `<span class="tag ${tone}">${icon ? ico(icon) : ""}${esc(text)}</span>`;
}
function option(value, label, current) {
  return `<option value="${esc(value)}" ${String(value) === String(current) ? "selected" : ""}>${esc(label)}</option>`;
}
function options(values, current) {
  return Object.entries(values).map(([v, text]) => option(v, text, current)).join("");
}
function timeLabel(stamp) {
  return new Date(stamp * 1000).toLocaleString("es-MX", {dateStyle: "medium", timeStyle: "short"});
}
function filePath(id, thumb = false) {
  return `/api/projects/${O.pid}/photos/${id}/image${thumb ? "?thumb=true" : ""}`;
}
function projectPath(path) {
  return `/projects/${O.pid}${path}`;
}
function serialMode() {
  return O.data?.project.module.photo_mode === "serial";
}
function identityLabel() {
  return O.data?.project.columns.find((col) => col.id === "sn")?.name || "Identificador";
}
function recordTitle(row) {
  return display(row?.data.sn) || display(row?.data.name) || "Sin identificador";
}
function inventoryFilters() {
  return serialMode() ? filterLabels : {...filterLabels, duplicate: "Identificador duplicado", empty: "Sin identificador"};
}
function galleryFilters() {
  return serialMode() ? photoFilters : {all:"Todas las fotos", pending:"Por vincular", unassigned:"Sin registro",
    doubt:"Dudosas", approved:"Vinculadas", conflict:"Vínculo por revisar"};
}
function recordOf(id) {
  return O.rowIndex?.get(id);
}
function photoOf(id) {
  return O.photoIndex?.get(id);
}
function readStorage(name, fallback) {
  try { return JSON.parse(localStorage.getItem(name)) ?? fallback; }
  catch { return fallback; }
}
function writeStorage(name, value) {
  try { localStorage.setItem(name, JSON.stringify(value)); }
  catch { /* Private browsing can limit local preferences. */ }
}
function viewKey() {
  return `terminales.vista.${O.user.actor_id}.${O.pid}`;
}
function savePreferences() {
  writeStorage(viewKey(), currentView());
}
function positionKey() {
  return viewKey() + ".posicion";
}
function savePosition() {
  if (!O.user || !O.pid) return;
  const drawer = O.drawer ? {id:O.drawer.id, ids:O.drawer.ids.slice(0, 1000)} : null;
  writeStorage(positionKey(), {tab:O.tab, page:O.page, photoPage:O.photoPage,
    photoFilter:O.photoFilter, photoQuery:O.photoQuery, drawer});
}
function currentView() {
  return {query: O.query, filter: O.filter, advanced: O.advanced, hidden: O.hidden, sort: O.sort, size: O.size};
}
function applyView(entry = {}) {
  O.query = typeof entry.query === "string" ? entry.query : "";
  O.filter = entry.filter in filterLabels ? entry.filter : "all";
  O.advanced = entry.advanced && typeof entry.advanced.value === "string" ? entry.advanced : null;
  O.hidden = Array.isArray(entry.hidden) ? entry.hidden : [];
  O.sort = entry.sort && typeof entry.sort.key === "string" ? entry.sort : null;
  O.size = [15, 25, 50, 100].includes(entry.size) ? entry.size : 25;
  O.page = 1;
}
function toast(message, warn = false, duration = 4700) {
  const node = document.createElement("div");
  node.className = `toast${warn ? " warn" : ""}`;
  node.innerHTML = ico(warn ? "warn" : "checkCircle") + `<span>${esc(message)}</span>`
    + '<button type="button" class="icon-button" aria-label="Cerrar aviso">' + ico("close") + "</button>";
  node.querySelector("button").onclick = () => node.remove();
  const toasts = $("toasts");
  const limit = matchMedia("(max-width: 690px)").matches ? 1 : 3;
  while (toasts.childElementCount >= limit) toasts.firstElementChild.remove();
  toasts.append(node);
  setTimeout(() => node.remove(), duration);
}
function errorText(error) {
  return error?.message || "No se pudo completar la acción.";
}
function showError(error) {
  const panel = $("dialog").open ? $("dialog") : null;
  const region = panel?.querySelector(".form-error");
  if (region) {
    region.hidden = false;
    region.textContent = errorText(error);
  } else {
    toast(errorText(error), true, 7000);
  }
}
function csrfCookie() {
  const token = document.cookie.split("; ").find((entry) => entry.startsWith("XSRF-TOKEN="));
  return token ? decodeURIComponent(token.slice("XSRF-TOKEN=".length)) : "";
}
async function api(path, method = "GET", body, options = {}) {
  const request = {method, credentials: "same-origin", signal: options.signal, headers: {"Accept": "application/json"}};
  if (!["GET", "HEAD"].includes(method)) request.headers["X-XSRF-TOKEN"] = csrfCookie();
  if (body instanceof FormData) {
    request.body = body;
  } else if (body !== undefined) {
    request.body = JSON.stringify(body);
    request.headers["Content-Type"] = "application/json";
  }
  const saving = !["GET", "HEAD"].includes(method) && !options.quiet;
  if (saving) { O.working++; renderConnection(); }
  try {
    let response;
    try { response = await fetch("/api" + path, request); }
    catch (error) {
      if (options.signal?.aborted) throw error;
      throw new Error("Se perdió la conexión con el inventario. Inténtalo de nuevo.");
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 && O.user && !options.quiet) {
        closeDrawer(false);
        setUser(null);
        if ($("dialog").open) $("dialog").close();
      }
      const details = Array.isArray(result.detail) ? "Revisa los campos e inténtalo de nuevo." : result.detail;
      const error = new Error(details || `Error del servidor (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return result;
  } finally {
    if (saving) { O.working--; renderConnection(); }
  }
}
function setUser(user) {
  O.user = user;
  $("login").hidden = Boolean(user);
  $("application").hidden = !user;
}
function showPassword(visible) {
  $("login-password").type = visible ? "text" : "password";
  const toggle = $("password-toggle");
  toggle.setAttribute("aria-pressed", String(visible));
  toggle.textContent = visible ? "Ocultar" : "Mostrar";
}
$("password-toggle").onclick = () => showPassword($("login-password").type === "password");
async function login(credentials) {
  const user = await api("/login", "POST", credentials);
  const error = $("login-error");
  error.hidden = true;
  $("login-password").value = "";
  showPassword(false);
  setUser(user);
  await loadProjects();
}
$("login-form").onsubmit = async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  $("login-error").hidden = true;
  submit.disabled = true;
  submit.textContent = "Entrando…";
  try { await login({username: $("login-user").value, password: $("login-password").value}); }
  catch (error) {
    $("login-error").textContent = errorText(error);
    $("login-error").hidden = false;
  } finally {
    submit.disabled = false;
    submit.textContent = "Entrar";
  }
};
async function boot() {
  const token = new URLSearchParams(location.hash.slice(1)).get("clave");
  if (token) {
    history.replaceState(null, "", location.pathname + location.search);
    try { await login({key: token}); return; }
    catch (error) {
      $("login-error").textContent = errorText(error);
      $("login-error").hidden = false;
    }
  }
  try { setUser(await api("/me")); await loadProjects(); }
  catch (error) {
    setUser(null);
    if (error.status !== 401) {
      $("login-error").textContent = errorText(error);
      $("login-error").hidden = false;
    }
  }
}
async function loadProjects(selected) {
  const [projects, modules] = await Promise.all([
    api("/projects"), O.user.role === "owner" ? api("/modules") : Promise.resolve([]),
  ]);
  O.projects = projects;
  O.modules = O.user.role === "owner" ? modules : [...new Map(projects.map((p) => [p.module.id, p.module])).values()];
  const pid = selected || O.pid || readStorage(`terminales.proyecto.${O.user.actor_id}`, "");
  const chosen = O.projects.find((p) => p.id === pid) || O.projects[0];
  if (chosen) await chooseProject(chosen.id);
  else {
    openModuleHome();
  }
}
function showModuleSpace(id = "") {
  savePosition();
  closeDrawer(true, false);
  $("application").classList.remove("menu-open");
  O.activeModule = id;
  O.pid = "";
  O.data = null;
  O.tab = "inventory";
  O.selection.clear();
  renderWorkspace(true);
}
function openModuleHome() {
  showModuleSpace();
}
async function chooseModule(id) {
  const inventory = O.projects.find((project) => project.module.id === id);
  if (inventory) await chooseProject(inventory.id);
  else showModuleSpace(id);
}
async function chooseProject(pid) {
  savePosition();
  if (O.drawer) closeDrawer(true, false);
  $("application").classList.remove("menu-open");
  O.pid = pid;
  O.activeModule = O.projects.find((p) => p.id === pid)?.module.id || "";
  O.data = null;
  O.tab = "inventory";
  O.selection.clear();
  O.photoFilter = "all";
  O.photoQuery = "";
  O.photoPage = 1;
  O.events = [];
  O.views = [];
  applyView(readStorage(viewKey(), {}));
  const cursor = readStorage(positionKey(), {});
  O.tab = Object.hasOwn(names, cursor.tab) ? cursor.tab : "inventory";
  O.page = Math.max(1, Number(cursor.page) || 1);
  O.photoPage = Math.max(1, Number(cursor.photoPage) || 1);
  O.photoQuery = typeof cursor.photoQuery === "string" ? cursor.photoQuery : "";
  O.photoFilter = Object.hasOwn(photoFilters, cursor.photoFilter) ? cursor.photoFilter : "all";
  writeStorage(`terminales.proyecto.${O.user.actor_id}`, pid);
  await refresh(true);
  if (O.pid !== pid) return;
  const views = await api(projectPath("/views"));
  if (O.pid !== pid) return;
  O.views = views;
  renderToolbar();
  if (O.tab === "history") await loadHistory();
  if (cursor.drawer?.id && photoOf(cursor.drawer.id)) {
    const previous = (cursor.drawer.ids || []).map(photoOf).filter(Boolean);
    if (!previous.some((p) => p.id === cursor.drawer.id)) previous.push(photoOf(cursor.drawer.id));
    await openDrawer(previous, cursor.drawer.id);
  }
}
async function refresh(force = false) {
  if (!O.pid || !O.user) return;
  const id = ++O.requestId;
  const pid = O.pid;
  const state = await api(projectPath("/state") + `?since=${force ? 0 : (O.data?.project.revision ?? 0)}`);
  if (pid !== O.pid || id !== O.requestId) return;
  const reconnect = O.disconnected;
  O.disconnected = false;
  if (state.unchanged) {
    if (reconnect) renderConnection();
    return;
  }
  const previous = O.data;
  O.data = state;
  O.projects = O.projects.map((p) => p.id === state.project.id ? state.project : p);
  indexState();
  const structural = !previous || previous.project.schema_version !== state.project.schema_version
    || previous.project.name !== state.project.name;
  renderWorkspace(structural || force);
  if (O.drawer && O.drawer.pid === O.pid) {
    const photo = photoOf(O.drawer.id);
    if (!photo) closeDrawer(false);
    else if (photo.version !== O.drawer.version && !O.drawer.dirty) renderDrawer(true);
    else if (photo.version !== O.drawer.version) $("drawer").querySelector(".drawer-change").hidden = false;
  }
}
function indexState() {
  O.rowIndex = new Map(O.data.records.map((r) => [r.id, r]));
  O.photoIndex = new Map(O.data.photos.map((p) => [p.id, p]));
  O.photosByRow = new Map();
  O.rowsBySerial = new Map();
  for (const row of O.data.records) {
    if (!row.sn_key) continue;
    if (!O.rowsBySerial.has(row.sn_key)) O.rowsBySerial.set(row.sn_key, []);
    O.rowsBySerial.get(row.sn_key).push(row);
  }
  for (const photo of O.data.photos) {
    const target = photo.review_record_id;
    if (!target) continue;
    if (!O.photosByRow.has(target)) O.photosByRow.set(target, []);
    O.photosByRow.get(target).push(photo);
  }
}
function assigned(row) {
  return O.photosByRow.get(row.id) || [];
}
function linked(photo) {
  return photo.state === "approved" && photo.linked;
}
function pending(photo) {
  return photo.state !== "approved" || photo.conflict;
}
function reading(photo) {
  return photo.state === "queued" || photo.state === "processing";
}
function reviewable(photo) {
  return !reading(photo) && pending(photo);
}
function rowFilter(row, filter) {
  if (filter === "matched") return row.photo_status === "confirmed";
  if (filter === "missing") return row.photo_status !== "confirmed";
  if (filter === "pending") return assigned(row).some(pending);
  if (filter === "duplicate") return (O.rowsBySerial.get(row.sn_key)?.length ?? 0) > 1;
  if (filter === "empty") return !row.sn_key;
  return true;
}
function renderShell() {
  const owner = O.user.role === "owner";
  const group = O.modules.find((item) => item.id === O.activeModule);
  const projects = O.projects.filter((item) => item.module.id === O.activeModule);
  const menu = owner ? option("", "Todos los módulos", O.activeModule) : "";
  $("project-controls").innerHTML = `<label for="module-select">Módulo</label>
    <div class="project-select"><select id="module-select" ${owner ? "" : "disabled"}>${menu}${
      O.modules.map((item) => option(item.id, item.name, O.activeModule)).join("")}</select>${ico("down")}</div>
    <label for="project-select">Inventario</label><div class="project-line">
    <div class="project-select"><select id="project-select" ${projects.length ? "" : "disabled"}>${
      projects.map((p) => option(p.id, p.name, O.pid)).join("") || option("", "Sin inventarios", "")}</select>${ico("down")}</div>
    ${owner ? iconButton("project-new", "Nuevo inventario", "plus") : ""}</div>`;
  $("navigation").innerHTML = Object.entries(names).map(([name, title]) =>
    `<button type="button" class="nav-item ${name === O.tab && O.pid ? "active" : ""}" data-do="navigate" data-value="${name}"
    ${name === O.tab && O.pid ? 'aria-current="page"' : ""} ${O.pid ? "" : "disabled"}>${ico({inventory: "grid", photos: "photos", history: "history"}[name])}
    <span>${title}</span>${name === "photos" ? '<span class="count" id="nav-count" hidden></span>' : ""}</button>`).join("");
  $("sidebar-bottom").innerHTML = `${owner && O.pid ? `<button type="button" class="nav-item" data-do="settings">${ico("settings")} Ajustes del inventario</button>` : ""}
    <div class="profile"><div class="avatar" aria-hidden="true">${esc(O.user.name.split(/\s+/).slice(0, 2).map((n) => n[0]).join("").toUpperCase())}</div>
    <span><strong>${esc(O.user.name)}</strong><small>${actorLabels[O.user.role]}</small></span>
    ${iconButton("logout", "Cerrar sesión", "logout")}</div>`;
  $("breadcrumb").innerHTML = `<button type="button" class="icon-button mobile-menu" data-do="menu" aria-label="Abrir menú">${ico("menu")}</button>
    ${O.pid ? `<span class="crumb-prefix">${esc(group?.name || "Inventario")}</span><span class="crumb-sep">${ico("right")}</span>` : ""}
    <span class="crumb-name">${esc(O.data?.project.name || (O.pid ? "" : group?.name || "Módulos"))}</span>`;
  $("topbar-actions").innerHTML = `<span id="connection" class="save-status"></span>
    ${owner && O.pid ? button("share", "Compartir", "share", "small") : ""}`;
  renderConnection();
}
function renderConnection() {
  const node = $("connection");
  if (!node) return;
  const text = O.disconnected ? "Sin conexión" : O.working ? "Guardando…" : "Guardado automático";
  node.classList.toggle("error", O.disconnected);
  node.setAttribute("title", text);
  node.innerHTML = ico(O.disconnected ? "warn" : O.working ? "clock" : "checkCircle") + `<span class="connection-text">${text}</span>`;
}
function renderWorkspace(rebuild = false) {
  if (rebuild || !$("connection")) renderShell();
  if (!O.data) {
    $("metrics").innerHTML = "";
    const module = O.modules.find((item) => item.id === O.activeModule);
    $("page-header").innerHTML = `<div class="page-header"><div class="page-heading"><h1>${esc(module?.name || "Módulos de inventario")}</h1></div>
      <div class="page-actions">${O.user.role === "owner" ? button("project-new", "Nuevo inventario", "plus", "primary") : ""}</div></div>`;
    if (module) {
      $("content").innerHTML = empty("folder", "Crea un inventario de " + module.name.toLowerCase(),
        "Puedes importar una hoja de Excel o capturar registros y sus fotos.");
    } else {
      const icons = {computo:"grid", terminales:"terminal", software:"file", otros:"folder"};
      $("content").innerHTML = `<div class="module-grid">${O.modules.map((item) => {
        const inventories = O.projects.filter((project) => project.module.id === item.id).length;
        return `<button type="button" class="module-card" data-do="module-open" data-id="${esc(item.id)}">
          <span class="module-icon">${ico(icons[item.id] || "folder")}</span><span><strong>${esc(item.name)}</strong>
          <small>${inventories ? count(inventories) + (inventories === 1 ? " inventario" : " inventarios") : "Crear inventario"}</small></span>${ico("right")}</button>`;
      }).join("")}</div>`;
    }
    return;
  }
  renderCounts();
  if (rebuild || !$("table-content") || $("content").dataset.tab !== O.tab) {
    renderHeader();
    buildContent();
  }
  if (!O.editing) renderContent();
}
function renderHeader() {
  const title = {inventory: O.data.project.name, photos: "Fotos de evidencia", history: "Historial de cambios"}[O.tab];
  const demo = O.data.project.demo ? '<span class="demo-pill">Datos de ejemplo</span>' : "";
  let actions = "";
  if (O.tab === "inventory") {
    actions = (serialMode() ? button("scan", "Leer S/N", "scan") : "")
      + (O.user.role === "owner" ? button("import", "Importar Excel", "upload") : "")
      + button("export", "Exportar", "download")
      + button("row-new", "Nuevo registro", "plus", "primary");
  } else if (O.tab === "photos") {
    actions = button("next-review", "Revisar pendientes", "eye")
      + button("export", "Exportar", "download") + button("upload", "Adjuntar fotos", "upload")
      + button("camera-upload", "Tomar foto", "camera", "primary");
  }
  $("page-header").innerHTML = `<div class="page-header"><div class="page-heading"><h1>${esc(title)}</h1>
    ${demo ? `<p>${demo}</p>` : ""}</div><div class="page-actions">${actions}</div></div>`;
}
function renderCounts() {
  const total = O.data.records.length;
  const evidence = O.data.records.filter((row) => rowFilter(row, "matched")).length;
  const photos = O.data.photos;
  const waiting = photos.filter(reviewable).length;
  const number = $("nav-count");
  if (number) { number.textContent = count(waiting); number.hidden = !waiting; }
  if (O.tab === "history") { $("metrics").innerHTML = ""; return; }
  const gallery = O.tab === "photos";
  const metrics = gallery ? (serialMode() ? [
    ["reading", "En lectura", photos.filter(reading).length, "scan", "gray"],
    ["pending", "Por revisar", waiting, "clock", "amber"],
    ["unreadable", "Sin lectura", photos.filter((p) => p.state === "unreadable").length, "warn", "amber"],
    ["approved", "Confirmadas", photos.filter(linked).length, "checkCircle", "green"],
  ] : [
    ["pending", "Por vincular", waiting, "clock", "amber"],
    ["approved", "Vinculadas", photos.filter(linked).length, "checkCircle", "green"],
  ]) : [
    ["all", "Registros", total, "grid", ""],
    ["matched", "Completos", evidence, "checkCircle", "green"],
    ["missing", "Foto pendiente", total-evidence, "photos", "gray"],
    ["photos", "Fotos por revisar", waiting, "clock", "amber"],
  ];
  const active = gallery ? O.photoFilter : O.filter;
  $("metrics").innerHTML = '<div class="metrics-grid">' + metrics.map(([action, label, number, icon, color]) =>
    `<button type="button" class="metric ${color} ${action !== "all" && action === active ? "selected" : ""}"
    data-do="${gallery ? "photo-metric" : "metric"}" data-value="${action}"><span class="metric-icon">${ico(icon)}</span><span>
    <small>${label}</small><strong>${count(number)}</strong></span></button>`).join("") + "</div>";
  if (!gallery && total) {
    const percentage = Math.floor(evidence * 100 / total);
    $("metrics").insertAdjacentHTML("beforeend", `<div class="inventory-progress"><label for="evidence-progress">Avance de evidencia</label>
      <progress id="evidence-progress" value="${evidence}" max="${total}"></progress><span>${percentage}%</span></div>`);
  }
}
function buildContent() {
  $("content").dataset.tab = O.tab;
  $("content").innerHTML = `<div id="card-header"></div><div id="active-filter" class="active-filter"></div>
    <div id="selection-bar" class="selection-bar"></div><div id="table-content"></div>`;
  renderToolbar();
}
function renderToolbar() {
  const header = $("card-header");
  if (!header || !O.data) return;
  const page = O.tab;
  if (page === "history") {
    header.innerHTML = '<div class="card-title"><h2>Actividad</h2></div>';
    return;
  }
  const inventory = page === "inventory";
  const savedViews = O.views.map((v) => option(v.id, v.name, "")).join("");
  header.innerHTML = `<div class="card-title"><h2>${inventory ? "Registros" : "Galería de fotos"}</h2>
   ${inventory ? button("upload", "Adjuntar fotos", "photos", "small") : ""}</div>
   <div class="toolbar"><div class="toolbar-left"><div class="search-box">${ico("search")}
   <input id="query" type="search" aria-label="${inventory ? "Buscar registros" : "Buscar fotos"}"
   placeholder="${inventory ? "Buscar por columna, nombre o identificador" : "Buscar por nombre o identificador"}"
   value="${esc(inventory ? O.query : O.photoQuery)}"></div>
   <select id="status-filter" class="select-small" aria-label="Filtrar por estado">${options(inventory ? inventoryFilters() : galleryFilters(),
     inventory ? O.filter : O.photoFilter)}</select>
   ${inventory ? iconButton("advanced", "Filtrar por columna", "filter") : ""}</div>
   <div class="toolbar-right">${inventory ? `<select id="view-select" class="select-small" aria-label="Vistas guardadas">
   <option value="">Vistas</option>${savedViews}<option value="save">Guardar vista actual</option>${savedViews ? '<option value="manage">Administrar vistas</option>' : ""}</select>
   ${button("columns", "Columnas", "columns")}` : ""}</div></div>`;
}
function empty(icon, heading, body, actions = "") {
  return `<div class="empty"><span class="empty-icon">${ico(icon)}</span><h3>${esc(heading)}</h3>
    <p>${esc(body)}</p>${actions}</div>`;
}
function renderContent() {
  if (O.tab === "inventory") renderInventory();
  else if (O.tab === "photos") renderGallery();
  else renderHistory();
}
function dateCell(value) {
  if (!value) return "";
  const raw = String(value);
  const day = new Date(raw.length === 10 ? raw + "T12:00:00" : raw);
  return Number.isNaN(day.getTime()) ? raw : day.toLocaleDateString("es-MX", {day: "2-digit", month: "short", year: "numeric"});
}
function valueText(value, col) {
  return col.type === "date" ? dateCell(value) : display(value);
}
function matchesRow(row, query) {
  if (!query) return true;
  return Object.values(row.data).some((value) => key(display(value)).includes(query));
}
function rowsShown() {
  const query = key(O.query);
  let rows = O.data.records.filter((row) => rowFilter(row, O.filter) && matchesRow(row, query));
  if (O.advanced && O.data.project.columns.some((c) => c.id === O.advanced.key)) {
    const value = key(O.advanced.value);
    rows = rows.filter((row) => key(display(row.data[O.advanced.key])).includes(value));
  }
  if (O.sort) {
    const by = O.sort.key;
    const direction = O.sort.desc ? -1 : 1;
    rows.sort((a, b) => {
      const x = by === "_photos" ? assigned(a).length : a.data[by];
      const y = by === "_photos" ? assigned(b).length : b.data[by];
      if (typeof x === "number" && typeof y === "number") return direction * (x-y);
      return direction * display(x).localeCompare(display(y), "es-MX", {numeric: true, sensitivity: "base"});
    });
  }
  return rows;
}
function renderInventory() {
  const all = rowsShown();
  const columns = O.data.project.columns.filter((col) => !O.hidden.includes(col.id));
  const max = Math.max(1, Math.ceil(all.length / O.size));
  O.page = Math.min(max, O.page);
  const start = (O.page-1)*O.size;
  const rows = all.slice(start, start + O.size);
  const content = $("table-content");
  const previousScroll = content.querySelector(".table-scroll");
  const previousPage = previousScroll?.dataset.page;
  const filterNode = $("active-filter");
  const filterColumn = O.data.project.columns.find((c) => c.id === O.advanced?.key);
  filterNode.innerHTML = filterColumn ? `<span>${esc(filterColumn.name)} contiene «${esc(O.advanced.value)}»</span>
    ${iconButton("advanced-clear", "Quitar filtro por columna", "close")}` : "";
  $("selection-bar").innerHTML = O.selection.size ? `<span>${count(O.selection.size)} seleccionadas</span>
    <button type="button" class="link-button" data-do="selection-clear">Quitar selección</button>
    ${button("bulk", "Editar seleccionadas", "pencil", "small")}` : "";
  if (!rows.length) {
    const startAction = button("row-new", "Nuevo registro", "plus", "primary");
    content.innerHTML = empty("grid", all.length || O.data.records.length ? "Sin resultados" : "Aún no hay registros",
      O.data.records.length ? "Cambia el filtro o la búsqueda." : "Importa una hoja de Excel o registra un elemento con su foto.",
      O.data.records.length ? button("filters-clear", "Limpiar filtros", "filter") : startAction);
    return;
  }
  const sortHeader = (id, name) => `<th scope="col" aria-sort="${O.sort?.key === id ? (O.sort.desc ? "descending" : "ascending") : "none"}">
      <button type="button" class="sort" data-do="sort" data-value="${esc(id)}">${esc(name)}
      ${ico(O.sort?.key === id ? O.sort.desc ? "down" : "up" : "sort")}</button></th>`;
  const allSelected = rows.every((r) => O.selection.has(r.id));
  const someSelected = rows.some((r) => O.selection.has(r.id));
  const heading = `<thead><tr><th scope="col"><input type="checkbox" id="select-page" aria-label="Seleccionar esta página" ${allSelected ? "checked" : ""}></th>
    ${columns.map((col) => sortHeader(col.id, col.name)).join("")}${sortHeader("_photos", "Fotos")}<th scope="col">Evidencia</th><th scope="col"><span class="visually-hidden">Acciones</span></th></tr></thead>`;
  const body = rows.map((r) => renderRow(r, columns)).join("");
  content.innerHTML = `<div class="table-scroll" data-page="${O.page}"><table aria-label="Inventario">${heading}<tbody>${body}</tbody></table></div>
    <div class="record-cards">${rows.map((row) => renderRecordCard(row, columns)).join("")}</div>
    ${pagination(start, rows.length, all.length, O.page, max, "inventory")}`;
  const scroll = content.querySelector(".table-scroll");
  if (previousScroll) {
    scroll.scrollLeft = previousScroll.scrollLeft;
    if (previousPage === String(O.page)) scroll.scrollTop = previousScroll.scrollTop;
  }
  $("select-page").indeterminate = !allSelected && someSelected;
}
function renderRow(row, columns) {
  const photos = assigned(row);
  const evidence = photos.filter(linked);
  const mark = evidenceTag(row);
  const serialDuplicate = rowFilter(row, "duplicate");
  const cells = columns.map((col) => {
    const value = valueText(row.data[col.id], col);
    const classes = col.id === "sn" ? "sn" : "";
    const states = {"EN ALMACÉN": "green", "ASIGNADA": "blue", "EN REPARACIÓN": "amber", "BAJA": "red"};
    const plain = value ? esc(value) : '<span class="value-empty">—</span>';
    const text = col.id === "state" && value ? tag(value, states[key(value)] || "") : plain;
    const marked = col.id === "sn" && row.photo_status === "confirmed" ? ' class="serial-confirmed"' : "";
    return `<td${marked}><button type="button" class="cell-text ${classes}" data-do="edit-cell" data-id="${row.id}" data-col="${col.id}"
      title="${esc(value || "Celda vacía")} · Editar ${esc(col.name)}">${text}</button>
      ${col.id === "sn" && serialDuplicate ? tag("Duplicado", "amber") : ""}</td>`;
  }).join("");
  const first = evidence[0] || photos[0];
  const gallery = first
    ? `<button type="button" class="photo-cell" data-do="photo-row" data-id="${row.id}" aria-label="Abrir ${photos.length} ${photos.length === 1 ? "foto" : "fotos"} de ${esc(recordTitle(row))}">
         <img loading="lazy" src="${filePath(first.id, true)}" alt=""><span>${photos.length} ${photos.length === 1 ? "foto" : "fotos"}</span></button>`
    : `<button class="photo-cell no-photo" type="button" data-do="upload" data-id="${row.id}" aria-label="Añadir foto a ${esc(recordTitle(row))}">${ico("photos")} Adjuntar</button>`;
  return `<tr class="${O.selection.has(row.id) ? "selected" : ""}"><td><input type="checkbox" data-row-select="${row.id}"
      aria-label="Seleccionar ${esc(recordTitle(row))}" ${O.selection.has(row.id) ? "checked" : ""}></td>
      ${cells}<td><div class="evidence-actions">${gallery}${iconButton("camera-upload", "Tomar foto de " + recordTitle(row), "camera", `data-id="${row.id}"`)}</div></td><td>${mark}</td><td>${iconButton("row-edit", "Editar registro", "pencil", `data-id="${row.id}"`)}</td></tr>`;
}
function evidenceTag(row) {
  if (row.photo_status === "confirmed") return tag("Completo", "green", "check");
  return row.photo_status === "pending" ? tag("Foto por revisar", "amber") : tag("Foto pendiente", "amber");
}
function renderRecordCard(row, columns) {
  const photos = assigned(row);
  const image = photos.find(linked) || photos[0];
  const details = columns.filter((col) => col.id !== "sn" && display(row.data[col.id])).slice(0, 4);
  return `<article class="record-card">
    <div class="record-card-head">
      ${image ? `<button type="button" class="record-thumbnail" data-do="photo-row" data-id="${row.id}" aria-label="Ver fotos de ${esc(recordTitle(row))}">
        <img src="${filePath(image.id, true)}" alt="" loading="lazy"></button>` : `<span class="record-thumbnail blank">${ico("photos")}</span>`}
      <div><small>${esc(identityLabel())}</small><h3>${esc(recordTitle(row))}</h3>${evidenceTag(row)}</div>
      ${iconButton("row-edit", "Editar " + recordTitle(row), "pencil", `data-id="${row.id}"`)}
    </div>
    ${details.length ? `<dl>${details.map((col) => `<div><dt>${esc(col.name)}</dt><dd>${esc(valueText(row.data[col.id], col))}</dd></div>`).join("")}</dl>` : ""}
    <div class="record-card-actions">
      ${button("camera-upload", "Tomar foto", "camera", "small primary", `data-id="${row.id}"`)}
      ${button("upload", "Adjuntar", "upload", "small", `data-id="${row.id}"`)}
      <label class="record-choose"><input type="checkbox" data-row-select="${row.id}" ${O.selection.has(row.id) ? "checked" : ""}>
        <span class="visually-hidden">Seleccionar ${esc(recordTitle(row))}</span></label>
    </div>
  </article>`;
}
function pagination(start, length, total, page, max, view) {
  return `<div class="table-bottom"><span>${count(start+1)}–${count(start+length)} de ${count(total)} ${view === "inventory" ? "registros" : "fotos"}</span>
    <div class="pagination">${view === "inventory" ? `<select id="page-size" class="select-small" aria-label="Filas por página">${[15,25,50,100].map((n) => option(n, n + " por página", O.size)).join("")}</select>` : ""}
    ${iconButton("page-prev", "Página anterior", "left", page <= 1 ? "disabled" : "")}<span>${page} de ${max}</span>
    ${iconButton("page-next", "Página siguiente", "right", page >= max ? "disabled" : "")}</div></div>`;
}
function photoStatus(p) {
  if (p.state !== "approved") return p.state;
  if (p.conflict) return "conflict";
  return p.linked ? "approved" : "unmatched";
}
function photoTag(p) {
  const status = photoStatus(p);
  const tones = {approved: "green", suggested: "blue", unmatched: "blue", doubt: "amber", unreadable: "amber", conflict: "amber"};
  const label = !serialMode() && status === "conflict" ? "Vínculo por revisar" : photoLabels[status];
  return tag(label || "Por revisar", tones[status] || (status === "unassigned" ? "amber" : ""));
}
function galleryPhotos() {
  const q = key(O.photoQuery);
  return O.data.photos.filter((p) => {
    if (q && ![p.original, p.origin_path, p.sn, p.proposed].some((v) => key(v).includes(q))) return false;
    if (O.photoFilter === "all") return true;
    if (O.photoFilter === "reading") return reading(p);
    if (O.photoFilter === "pending") return reviewable(p);
    return photoStatus(p) === O.photoFilter;
  });
}
function renderGallery() {
  const filtered = galleryPhotos();
  const size = 40;
  const max = Math.max(1, Math.ceil(filtered.length / size));
  O.photoPage = Math.min(max, O.photoPage);
  const start = (O.photoPage-1)*size;
  const photos = filtered.slice(start, start+size);
  const content = $("table-content");
  if (!photos.length) {
    content.innerHTML = empty("photos", O.data.photos.length ? "Sin fotos con este filtro" : "Aún no hay fotos",
      O.data.photos.length ? "Cambia el estado o el término de búsqueda." : "Toma una foto o carga imágenes, un ZIP o una carpeta.",
      O.data.photos.length ? button("filters-clear", "Limpiar filtros", "filter") : button("upload", "Añadir fotos", "plus", "primary"));
    return;
  }
  content.innerHTML = '<div class="gallery">' + photos.map((p) =>
    `<button type="button" class="photo-card" data-do="photo-gallery" data-id="${p.id}">
       <img loading="lazy" src="${filePath(p.id, true)}" alt="">
       <span class="photo-info"><strong>${esc(recordOf(p.record_id)?.data.sn || p.sn || p.proposed || (serialMode() ? "S/N pendiente" : "Por vincular"))}</strong>
       <small title="${esc(p.origin_path || p.original)}">${esc(p.origin_path || p.original)}</small>${photoTag(p)}</span></button>`).join("") + "</div>"
     + pagination(start, photos.length, filtered.length, O.photoPage, max, "photos");
}
async function loadHistory(more = false) {
  if (O.tab !== "history") return;
  const pid = O.pid;
  const last = more ? O.events.at(-1)?.id : null;
  const entries = await api(projectPath("/history") + (last ? `?before=${last}` : ""));
  if (O.tab !== "history" || O.pid !== pid) return;
  O.events = more ? [...O.events, ...entries] : entries;
  O.historyMore = entries.length === 100;
  renderHistory();
}
function historyDetails(entry) {
  const left = entry.before;
  const right = entry.after;
  if (!left || !right) return "";
  const details = [];
  if (entry.entity === "record") {
    const a = JSON.parse(left.data), b = JSON.parse(right.data);
    for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (a[id] === b[id]) continue;
      const label = O.data.project.columns.find((c) => c.id === id)?.name || "Columna archivada";
      details.push(`${esc(label)} · ${esc(display(a[id]) || "—")} → ${esc(display(b[id]) || "—")}`);
    }
  } else if (entry.entity === "photo") {
    if (left.state !== right.state) details.push(`${esc(photoLabels[left.state] || left.state)} → ${esc(photoLabels[right.state] || right.state)}`);
    if (left.sn !== right.sn) details.push(`${esc(left.sn || "—")} → ${esc(right.sn || "—")}`);
  }
  return details.length ? `<details><summary>Ver cambios</summary><ul>${details.map((d) => `<li class="change-detail">${d}</li>`).join("")}</ul></details>` : "";
}
function renderHistory() {
  const last = O.user.role === "owner" ? O.data.last_import : null;
  const importAction = last ? `<div class="last-import"><div><strong>Última importación</strong>
    <p class="note">${esc(last.name)} · ${esc(timeLabel(last.created))}</p></div>
    ${button("import-revert", "Revertir carga", "rotate", "small", `data-id="${last.id}"`)}</div>` : "";
  if (!O.events.length) {
    $("table-content").innerHTML = importAction + empty("history", "Sin actividad reciente", "Los cambios del proyecto aparecerán aquí.");
    return;
  }
  $("table-content").innerHTML = importAction + '<ul class="history">' + O.events.map((entry) => `<li>
    <div class="icon-wrap">${ico(entry.entity === "photo" ? "photos" : "history")}</div>
    <div><strong><em>${esc(entry.action)}</em> · ${esc(entry.description)}</strong><p><small>${esc(entry.actor)} · ${esc(timeLabel(entry.created))}</small></p>${historyDetails(entry)}</div>
    ${entry.undone ? tag("Deshecho") : entry.can_undo && O.user.role === "owner" ? button("undo", "Deshacer", "rotate", "small", `data-id="${entry.id}"`) : ""}</li>`).join("")
    + "</ul>" + (O.historyMore ? `<div class="table-bottom">${button("history-more", "Ver historial anterior", "down", "small")}</div>` : "");
}
function modal(title, content, purpose, wide = false) {
  const dialog = $("dialog");
  cmdCounter++;
  dialog.classList.toggle("wide", wide);
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>
    ${iconButton("dialog-close", "Cerrar ventana", "close")}</div>${content}`;
  O.modal = purpose;
  if (!dialog.open) dialog.showModal();
  return dialog;
}
$("dialog").addEventListener("close", () => { O.modal = null; });
function closeModal() {
  if ($("dialog").open) $("dialog").close();
}
function form(markup) {
  return `<form class="form">${markup}<div class="form-error" role="alert" hidden></div></form>`;
}
function saveButton(label) {
  return `<button type="submit" class="button primary">${ico("check")}${esc(label)}</button>`;
}
function submit(handler) {
  const node = $("dialog").querySelector("form");
  node.onsubmit = async (event) => {
    event.preventDefault();
    const buttons = [...node.querySelectorAll("button[type=submit]")];
    buttons.forEach((b) => { b.disabled = true; });
    node.querySelector(".form-error").hidden = true;
    try { await handler(new FormData(node), node); }
    catch (error) { showError(error); }
    finally { buttons.forEach((b) => { b.disabled = false; }); }
  };
}
function field(col, value, attributes = "") {
  const name = esc(col.id);
  const v = display(value);
  if (col.type === "list") {
    const other = v && !col.options.includes(v) ? option(v, v, v) : "";
    return `<select name="${name}" ${attributes}>${option("", "Sin valor", v)}${other}
      ${col.options.map((item) => option(item, item, v)).join("")}</select>`;
  }
  const type = col.type === "number" ? "number" : col.type === "date" && (!v || /^\d{4}-\d{2}-\d{2}$/.test(v)) ? "date" : "text";
  return `<input type="${type}" name="${name}" value="${esc(v)}" ${type === "number" ? 'step="any"' : ""} ${attributes}>`;
}
function serialNotice(value) {
  const matches = O.rowsBySerial.get(key(value)) || [];
  return matches.length ? `Hay ${matches.length} ${matches.length === 1 ? "registro" : "registros"} con este valor en ${identityLabel()}.` : "";
}
function openNewProject() {
  const current = O.activeModule || O.modules[0]?.id || "nuevo";
  modal("Nuevo inventario", form(`
    <label>Módulo<select name="module_id" id="create-module">
      ${O.modules.map((module) => option(module.id, module.name, current)).join("")}
      ${option("nuevo", "Crear módulo personalizado", current)}
    </select></label>
    <label id="create-module-label" hidden>Nombre del módulo<input name="module_name" maxlength="100" disabled></label>
    <label>Nombre del inventario<input name="name" maxlength="100" required placeholder="Ej. Equipos de Guadalajara"></label>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Crear inventario")}</div>`), "project");
  const selector = $("create-module");
  const label = $("create-module-label");
  const field = label.querySelector("input");
  function toggleCustom() {
    const custom = selector.value === "nuevo";
    label.hidden = !custom;
    field.disabled = !custom;
    field.required = custom;
  }
  selector.onchange = toggleCustom;
  toggleCustom();
  submit(async (values) => {
    const result = await api("/projects", "POST", {name: values.get("name"), module_id: values.get("module_id"),
      module_name: values.get("module_name")});
    closeModal();
    await loadProjects(result.id);
    toast("Inventario creado.");
  });
}
function openSettings() {
  const project = O.data.project;
  modal("Ajustes del inventario", form(`<label>Nombre del inventario<input name="name" value="${esc(project.name)}" maxlength="100" required></label>
    <label>Carpeta de fotos confirmadas<input name="folder" value="${esc(project.folder)}" maxlength="100" required></label>
    ${serialMode() ? `<label class="check"><input name="auto_link" type="checkbox" ${project.auto_link ? "checked" : ""}>
      Vincular automáticamente códigos de barras con un único S/N exacto</label>
    <p class="note">Las lecturas de texto y los S/N dudosos requieren confirmación en Fotos.</p>
    <p class="notice">Lectores disponibles · Código de barras ${O.user.engines.barcode ? "activo" : "sin instalar"} · Texto ${O.user.engines.ocr ? "activo" : "sin instalar"}</p>` : ""}
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Guardar ajustes")}</div>`), "settings");
  submit(async (values) => {
    await api(projectPath(""), "PATCH", {name: values.get("name"), folder: values.get("folder"),
      auto_link: values.has("auto_link"), before: {name:project.name, folder:project.folder, auto_link:project.auto_link}});
    closeModal();
    await refresh(true);
    toast("Ajustes guardados.");
  });
}
function openRow(id) {
  const row = id ? recordOf(id) : null;
  if (id && !row) throw new Error("Recarga el inventario para abrir este registro.");
  const columns = O.data.project.columns;
  const terminal = serialMode();
  const fields = columns.map((col) => {
    const required = col.id === "sn" && !row ? "required " : "";
    const maxlength = col.id === "sn" ? `maxlength="${terminal ? 96 : 160}"` : "";
    return `<label>${esc(col.name)}${field(col, row?.data[col.id], required + maxlength)}</label>`;
  });
  modal(row ? "Editar registro" : "Nuevo registro", form(`
    <div class="form-grid">${fields.join("")}</div><p id="duplicate-notice" class="notice warning" hidden></p>
    <fieldset class="record-evidence">
      <legend>Foto de evidencia</legend>
      <div class="record-evidence-state">${evidenceTag(row || {})}<span>${terminal ? "Fotografía la etiqueta donde se ve el S/N." : "Adjunta una foto del equipo o una captura del software."}</span></div>
      <div class="evidence-pickers">
        <label class="file-choice">${ico("camera")}<span>Tomar foto</span>
          <input type="file" id="record-camera" accept="image/*" capture="environment"></label>
        <label class="file-choice">${ico("upload")}<span>Adjuntar foto</span>
          <input type="file" id="record-photo" accept="image/jpeg,image/png,image/webp,image/bmp,image/tiff,.jpg,.jpeg,.png,.webp,.bmp,.tif,.tiff"></label>
      </div>
      <p class="note" id="record-photo-label" aria-live="polite">${row?.photo_status === "confirmed" ? "Puedes añadir otra foto." : "El registro se completa cuando la foto queda vinculada."}</p>
    </fieldset>
    <div class="commands"><div>${row ? button("row-archive", "Archivar", "archive", "danger small", `data-id="${id}"`) : ""}</div>
      <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton(row ? "Guardar cambios" : "Guardar pendiente")}</div></div>`), "row", true);
  const keyField = $("dialog").querySelector('[name="sn"]');
  const submitButton = $("dialog").querySelector('button[type="submit"]');
  const picture = $("record-photo");
  const camera = $("record-camera");
  const defaultHint = $("record-photo-label").textContent;
  let photo = null;
  function choose(input, other) {
    if (input.files.length) other.value = "";
    photo = input.files[0] || other.files[0] || null;
    $("record-photo-label").textContent = photo ? photo.name : defaultHint;
    submitButton.textContent = row ? "Guardar cambios" : (photo ? "Guardar con foto" : "Guardar pendiente");
  }
  picture.onchange = () => choose(picture, camera);
  camera.onchange = () => choose(camera, picture);
  keyField.oninput = () => {
    let message = serialNotice(keyField.value);
    if (row && key(keyField.value) === row.sn_key && (O.rowsBySerial.get(row.sn_key)?.length ?? 0) <= 1) message = "";
    $("duplicate-notice").hidden = !message;
    $("duplicate-notice").textContent = message;
  };
  submit(async (values) => {
    const chosen = photo;
    if (chosen?.size > 45 * 1024 * 1024) throw new Error("La foto debe pesar hasta 45 MB.");
    const all = Object.fromEntries(columns.map((col) => [col.id, values.get(col.id)]));
    const data = row ? Object.fromEntries(Object.entries(all).filter(([k,v]) => v !== display(row.data[k]))) : all;
    const saved = row
      ? await api(projectPath("/records/" + id), "PATCH", {version: row.version, data})
      : await api(projectPath("/records"), "POST", {data});
    let message = row ? "Cambios guardados." : "Registro guardado. Foto pendiente.";
    let warn = false;
    if (chosen) {
      const upload = new FormData();
      upload.append("record_id", saved.id);
      upload.append("files[]", chosen);
      try {
        const result = await api(projectPath("/photos"), "POST", upload);
        if (!result.added) throw new Error(result.errors[0] || "La foto ya está cargada en este inventario.");
        message = terminal ? "Registro guardado. Leyendo el S/N de la foto." : "Registro guardado con su foto.";
      } catch (error) {
        message = "Registro guardado. " + errorText(error);
        warn = true;
      }
    }
    closeModal();
    await refresh(true);
    toast(message, warn);
  });
}
function editCell(buttonNode) {
  if (O.editing) return;
  const row = recordOf(buttonNode.dataset.id);
  const column = O.data.project.columns.find((c) => c.id === buttonNode.dataset.col);
  if (!row || !column) return;
  const td = buttonNode.closest("td");
  if (td.closest("tr").querySelector("input:focus")) return;
  O.editing = true;
  td.classList.add("inline-edit");
  td.innerHTML = field(column, row.data[column.id], `aria-label="${esc(column.name)}" ${column.id === "sn" ? `maxlength="${serialMode() ? 96 : 160}"` : ""}`);
  const editor = td.firstElementChild;
  const path = projectPath("/records/" + row.id);
  let done = false;
  const finish = async (apply) => {
    if (done) return;
    done = true;
    const value = editor.value;
    const changed = apply && value !== display(row.data[column.id]);
    editor.disabled = true;
    try {
      if (changed) await api(path, "PATCH", {version: row.version, data: {[column.id]: value}});
    } catch (error) {
      toast(errorText(error), true, 6800);
    } finally {
      O.editing = false;
      try { await refresh(changed); }
      catch (error) { showError(error); }
      if (O.tab === "inventory" && O.data) renderInventory();
      if (apply && editor.dataset.keyboard) {
        document.querySelector(`[data-id="${row.id}"][data-col="${column.id}"]`)?.focus();
      }
    }
  };
  editor.addEventListener("blur", () => void finish(true));
  editor.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      editor.dataset.keyboard = "true";
      void finish(e.key === "Enter");
    }
  });
  editor.focus();
  if (editor.tagName === "INPUT" && editor.type === "text") editor.select();
}
function confirmAction(title, description, action, label = "Confirmar") {
  modal(title, form(`<p>${esc(description)}</p><div class="button-row">${button("dialog-close", "Cancelar")}${saveButton(label)}</div>`), "confirm");
  submit(async () => { await action(); closeModal(); });
}
function openBulk() {
  const columns = O.data.project.columns.filter((c) => c.id !== "sn");
  if (!columns.length) throw new Error("Añade una columna editable antes de aplicar un cambio en lote.");
  const rows = [...O.selection].map(([id, version]) => ({id, version})).filter((r) => recordOf(r.id));
  if (rows.length > 500) throw new Error("Selecciona hasta 500 registros por operación.");
  let previewValue;
  const node = modal("Editar registros seleccionados", form(`
    <p>Seleccionaste ${rows.length} registros.</p>
    <label>Columna a modificar<select id="bulk-col" name="column">${columns.map((c) => option(c.id,c.name,"")).join("")}</select></label>
    <label id="bulk-field"></label><div id="bulk-preview" class="notice">La vista previa muestra el valor anterior y el nuevo valor.</div>
    <div class="button-row">${button("dialog-close","Cancelar")}${saveButton("Vista previa")}</div>`), "bulk");
  const col = $("bulk-col");
  const update = () => {
    const chosen = columns.find((column) => column.id === col.value);
    $("bulk-field").innerHTML = "Nuevo valor" + field({...chosen, id: "value"}, "");
    node.querySelector("[name=value]").addEventListener("input", reset);
    reset();
  };
  const reset = () => {
    previewValue = undefined;
    $("bulk-preview").textContent = "La vista previa muestra el valor anterior y el nuevo valor.";
    node.querySelector("[type=submit]").textContent = "Vista previa";
  };
  col.onchange = update;
  update();
  submit(async (values) => {
    const column = values.get("column");
    const value = values.get("value");
    const change = `${column}\u0000${value}`;
    if (previewValue !== change) {
      previewValue = change;
      $("bulk-preview").innerHTML = "<strong>Confirma estos cambios</strong><ul>" + rows.slice(0,6).map(({id}) => {
        const r = recordOf(id);
        return `<li>${esc(recordTitle(r))} · ${esc(display(r.data[column]) || "—")} → ${esc(value || "—")}</li>`;
      }).join("") + "</ul>" + (rows.length > 6 ? `y ${rows.length-6} más.` : "");
      node.querySelector("[type=submit]").textContent = "Aplicar a las seleccionadas";
      return;
    }
    const result = await api(projectPath("/bulk"), "POST", {records: rows, column, value});
    O.selection.clear();
    closeModal();
    await refresh(true);
    toast(`${result.count} registros actualizados.`);
  });
}
function openAdvanced() {
  const columns = O.data.project.columns;
  modal("Filtrar por columna", form(`<label>Columna<select name="column">${columns.map((c) => option(c.id,c.name,O.advanced?.key)).join("")}</select></label>
    <label>Contiene<input name="value" value="${esc(O.advanced?.value)}" required maxlength="250"></label>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Aplicar filtro")}</div>`), "advanced");
  submit(async (values) => {
    O.advanced = {key: values.get("column"), value: values.get("value").trim()};
    O.page = 1;
    savePreferences();
    closeModal();
    renderInventory();
  });
}
function openColumns() {
  const project = O.data.project;
  const columns = project.columns.map((c) => ({...c}));
  const hidden = new Set(O.hidden);
  const owner = O.user.role === "owner";
  const row = (c, i) => `<div class="column-item" data-column="${c.id}">
    <input type="checkbox" data-field="visible" ${hidden.has(c.id) ? "" : "checked"} aria-label="Mostrar ${esc(c.name)}" ${c.id === "sn" ? "disabled" : ""}>
    <input value="${esc(c.name)}" data-field="name" maxlength="100" aria-label="Nombre de columna" ${owner ? "" : "disabled"}>
    <select data-field="type" aria-label="Tipo de columna" ${owner && c.id !== "sn" ? "" : "disabled"}>
      ${options({text: "Texto", number: "Número", date: "Fecha", list: "Lista"}, c.type)}</select>
    <div>${owner ? iconButton("column-up", "Mover arriba", "up", i ? "" : "disabled")
      + iconButton("column-down", "Mover abajo", "down", i === columns.length-1 ? "disabled" : "")
      + iconButton("column-remove", "Quitar columna", "close", c.id === "sn" ? "disabled" : "") : ""}</div>
    ${c.type === "list" && owner ? `<input class="options" data-field="options" value="${esc(c.options?.join(" | "))}" placeholder="Opciones separadas por |" aria-label="Opciones de lista">` : ""}</div>`;
  const node = modal("Columnas del inventario", form(`<p class="note">Marca las columnas que quieres ver. El orden y los nombres se usan al exportar.</p>
    <div id="column-items" class="column-items"></div>
    <div class="commands"><div>${owner ? button("column-add", "Añadir columna", "plus", "small") : ""}</div>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Guardar columnas")}</div></div>`), "columns", true);
  const render = () => { $("column-items").innerHTML = columns.map(row).join(""); };
  const saveFields = () => {
    for (const item of $("column-items").children) {
      const col = columns.find((c) => c.id === item.dataset.column);
      col.name = item.querySelector('[data-field="name"]').value;
      col.type = item.querySelector('[data-field="type"]').value;
      const opt = item.querySelector('[data-field="options"]');
      if (opt) col.options = opt.value.split("|").map((i) => i.trim()).filter(Boolean);
      if (item.querySelector('[data-field="visible"]').checked) hidden.delete(col.id);
      else hidden.add(col.id);
    }
  };
  node.addEventListener("change", function changed(e) {
    if (O.modal !== "columns") {
      node.removeEventListener("change", changed);
      return;
    }
    if (e.target.dataset.field === "type") { saveFields(); render(); }
  });
  node.querySelector(".form").addEventListener("click", (e) => {
    const clicked = e.target.closest("button[data-do^=column-]");
    if (!clicked) return;
    saveFields();
    const action = clicked.dataset.do;
    const id = clicked.closest("[data-column]")?.dataset.column;
    const ix = columns.findIndex((c) => c.id === id);
    if (action === "column-add") {
      if (columns.length >= 200) return showError(new Error("El inventario admite hasta 200 columnas."));
      let value = "Nueva columna";
      let number = 2;
      while (columns.some((c) => key(c.name) === key(value))) value = "Nueva columna " + number++;
      const generated = "col_" + Date.now().toString(36) + "_" + (cmdCounter++);
      columns.push({id: generated, name: value, type: "text"});
      render();
      $("column-items").lastElementChild.querySelector('[data-field="name"]').select();
      return;
    }
    if (action === "column-remove") columns.splice(ix,1);
    if (action === "column-up" && ix > 0) columns.splice(ix-1,0,...columns.splice(ix,1));
    if (action === "column-down" && ix < columns.length-1) columns.splice(ix+1,0,...columns.splice(ix,1));
    render();
  });
  render();
  submit(async () => {
    saveFields();
    const schema = columns.map((c) => c.type === "list" ? c : {id:c.id, name:c.name, type:c.type});
    if (owner && JSON.stringify(schema) !== JSON.stringify(project.columns)) {
      await api(projectPath("/schema"), "PATCH", {columns: schema, version: project.schema_version});
    }
    O.hidden = [...hidden].filter((id) => columns.some((c) => c.id === id));
    savePreferences();
    closeModal();
    await refresh(true);
    toast("Columnas guardadas.");
  });
}
function openSaveView() {
  modal("Guardar vista del inventario", form(`<label>Nombre de la vista<input name="name" maxlength="80" required placeholder="Terminales pendientes"></label>
    <p class="note">Incluye la búsqueda, los filtros, el orden y las columnas visibles.</p>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Guardar vista")}</div>`), "views");
  submit(async (values) => {
    await api(projectPath("/views"), "POST", {name:values.get("name"), settings:currentView()});
    O.views = await api(projectPath("/views"));
    renderToolbar();
    closeModal();
    toast("Vista guardada.");
  });
}
function manageViews() {
  modal("Administrar vistas", `<div class="form"><ul class="reviewers">${O.views.map((v) => `<li>
    <span>${esc(v.name)}</span>${button("view-delete", "Eliminar", "close", "small", `data-id="${v.id}"`)}</li>`).join("") ||
    "<li>Sin vistas guardadas.</li>"}</ul></div>`, "views");
}
function openImport() {
  modal("Importar Excel", form(`<label>Archivo .xlsx<input name="file" type="file" accept=".xlsx" required></label>
    <p class="note">Elige la hoja del módulo ${esc(O.data.project.module.name)} y revisa el encabezado y el identificador sugeridos.</p>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Ver hojas del archivo")}</div>`), "import");
  submit(async (values) => {
    const result = await api(projectPath("/imports"), "POST", values);
    if (!result.sheets.length) throw new Error("El libro no contiene hojas que se puedan importar.");
    importPreview(result);
  });
}
function excelColumn(number) {
  let name = "";
  for (let n = number; n > 0; n = Math.floor((n-1)/26)) name = String.fromCharCode(65+(n-1)%26) + name;
  return name;
}
function importPreview(book) {
  const terminal = serialMode();
  const keyLabel = terminal ? "S/N" : "Identificador";
  const preferred = book.sheets.find((sheet) => sheet.module === O.data.project.module.id) || book.sheets[0];
  const node = modal("Configurar importación", form(`
    <p class="note">${esc(book.name)}</p><fieldset class="export-controls" id="import-options"><div class="form-grid">
    <label>Hoja<select id="import-sheet" name="sheet">${book.sheets.map((s) => option(s.name,s.name,preferred.name)).join("")}</select></label>
    <label>Fila de encabezados<input id="import-header" type="number" name="header" min="1" max="100" required></label>
    <label>Columna de ${keyLabel}<select id="import-serial" name="serial" required></select></label>
    <label>Modo<select name="mode">${option("append","Agregar filas","append")}${option("upsert","Actualizar por identificador y agregar faltantes","append")}</select></label>
    </div></fieldset><p id="import-module-note" class="note" hidden></p><div id="import-preview" class="import-preview"></div>
    <section class="import-impact" id="import-impact" aria-label="Impacto de la importación" hidden></section>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Revisar impacto")}</div>`), "import-preview", true);
  const impact = node.querySelector("#import-impact");
  const action = node.querySelector('button[type="submit"]');
  const optionsGroup = node.querySelector("#import-options");
  let checked = null;
  let issuePage = 0;
  function clearImpact() {
    checked = null;
    impact.hidden = true;
    action.textContent = "Revisar impacto";
  }
  function showImpact() {
    const labels = [["added", "Nuevas"], ["updated", "Cambios"], ["unchanged", "Iguales"],
      ["duplicates", "Duplicadas"], ["missing", "Sin " + keyLabel.toLowerCase()], ["ambiguous", "Omitidas"]];
    const pageSize = 50;
    const list = checked.issues.slice(issuePage * pageSize, (issuePage + 1) * pageSize);
    const first = checked.issues.length ? issuePage * pageSize + 1 : 0;
    const last = issuePage * pageSize + list.length;
    impact.hidden = false;
    impact.innerHTML = `<h3>Impacto de la carga</h3><dl class="import-numbers">${labels.map(([field, label]) =>
      `<div><dt>${label}</dt><dd>${count(checked[field])}</dd></div>`).join("")}</dl>
      ${checked.columns.length ? `<p class="note">Columnas de la hoja que se añadirán · ${esc(checked.columns.join(", "))}</p>` : ""}
      ${checked.ambiguous ? '<p class="notice warning">Las filas omitidas tienen un identificador duplicado en el Excel o en el inventario.</p>' : ""}
      ${list.length ? `<div class="import-preview"><table aria-label="Filas con observaciones"><thead><tr><th>Fila del Excel</th><th>${keyLabel}</th><th>Observación</th></tr></thead>
        <tbody>${list.map(({row, sn, reason}) => `<tr><td>${row}</td><td>${esc(sn || "—")}</td><td>${reason === "duplicado" ? "Duplicado" : "Sin identificador"}</td></tr>`).join("")}</tbody></table></div>
        <div class="export-picker-actions"><span class="note">${count(first)}–${count(last)} de ${count(checked.issues.length)} observaciones</span>
        <div class="pagination"><button type="button" class="button small" id="impact-prev" ${issuePage ? "" : "disabled"}>Anterior</button>
        <button type="button" class="button small" id="impact-next" ${last >= checked.issues.length ? "disabled" : ""}>Siguiente</button></div></div>` : ""}`;
    if (list.length) {
      impact.querySelector("#impact-prev").onclick = () => { issuePage--; showImpact(); };
      impact.querySelector("#impact-next").onclick = () => { issuePage++; showImpact(); };
    }
    action.textContent = "Aplicar importación";
  }
  const chosen = () => book.sheets.find((s) => s.name === $("import-sheet").value);
  const update = (newSheet = false) => {
    clearImpact();
    const sheet = chosen();
    const header = $("import-header");
    if (newSheet) header.value = sheet.header;
    const note = $("import-module-note");
    const declared = O.modules.find((module) => module.id === sheet.module);
    note.hidden = !declared || declared.id === O.data.project.module.id;
    note.textContent = note.hidden ? "" : `Esta hoja corresponde a ${declared.name}. El inventario abierto es de ${O.data.project.module.name}.`;
    const heading = sheet.rows[Number(header.value)-1] || [];
    const sn = $("import-serial");
    const old = newSheet ? sheet.serial ?? "" : sn.value;
    sn.innerHTML = option("", "Elige una columna", old) + Array.from({length: sheet.columns}, (_,i) =>
      option(i+1, excelColumn(i+1) + (heading[i] ? " · " + display(heading[i]) : ""), old)).join("");
    previewImportRows(sheet, Number(header.value), Number(sn.value));
  };
  function previewImportRows(sheet, header, serial) {
    const max = Math.min(sheet.rows.length, Math.max(header+5, 7));
    $("import-preview").innerHTML = `<table aria-label="Vista previa de la hoja"><tbody>${
      sheet.rows.slice(Math.max(0,header-3),max).map((row, i) => {
        const number = Math.max(0,header-3)+i+1;
        return `<tr class="${number === header ? "chosen" : ""}"><td>${number}</td>${
          row.map((value,j) => `<td class="${j+1 === serial ? "chosen" : ""}">${esc(display(value))}</td>`).join("")}</tr>`;
      }).join("")}</tbody></table>`;
  }
  node.querySelector("#import-sheet").onchange = () => update(true);
  node.querySelector("#import-header").oninput = () => update(false);
  node.querySelector("#import-serial").onchange = () => update(false);
  node.querySelector('[name="mode"]').onchange = clearImpact;
  update(true);
  submit(async (values) => {
    const base = projectPath("/imports/" + book.id);
    const selection = {
      sheet:values.get("sheet"), header:Number(values.get("header")), serial:Number(values.get("serial")), mode:values.get("mode"),
    };
    optionsGroup.disabled = true;
    try {
      if (!checked) {
        checked = await api(base + "/preview", "POST", selection, {quiet: true});
        issuePage = 0;
        showImpact();
        return;
      }
      const saved = await api(base + "/apply", "POST", {...selection, preview_token:checked.token});
      closeModal();
      await refresh(true);
      const notice = `${count(saved.added)} añadidas, ${count(saved.updated)} actualizadas`
        + (saved.missing ? `, ${count(saved.missing)} sin identificador` : "") + (saved.ambiguous ? `, ${count(saved.ambiguous)} omitidas por identificador duplicado` : "");
      toast(notice + ".", Boolean(saved.ambiguous), 6600);
    } catch (error) {
      if (error.status === 409) clearImpact();
      throw error;
    } finally {
      optionsGroup.disabled = false;
    }
  });
}
function openUpload(id, takePhoto = false) {
  const row = id ? recordOf(id) : null;
  const terminal = serialMode();
  const action = terminal ? "Cargar y leer S/N" : "Cargar fotos";
  let chosen = [];
  let fromFolder = false;
  let ignored = 0;
  let activeUpload = null;
  let repeat = false;
  const dialog = modal(row ? "Añadir fotos a " + recordTitle(row) : "Adjuntar fotos", form(`
    <label class="dropzone" id="dropzone">${ico("upload")} <strong>Arrastra imágenes o un ZIP</strong>
    <input type="file" id="photo-files" name="files" multiple accept=".jpg,.jpeg,.png,.webp,.tif,.tiff,.bmp,.zip,image/*"></label>
    <div class="form-grid"><label>Seleccionar carpeta<input type="file" id="photo-folder" webkitdirectory multiple></label>
    <label>Tomar una foto<input type="file" id="camera-file" accept="image/*" capture="environment"></label></div>
    <label class="check"><input type="checkbox" name="keep_duplicates"> Conservar también los archivos idénticos</label>
    <p id="photo-selection" class="note">Puedes cargar varios archivos en la misma operación.</p>
    <p class="note">Para continuar una carga pausada, vuelve a elegir la misma carpeta o el mismo ZIP.</p>
    ${row && terminal ? '<p class="notice">El lector compara la etiqueta con el S/N de este registro.</p>' : ""}
    ${!row && !terminal ? '<p class="note">Después de cargar, abre una foto para vincularla a un registro.</p>' : ""}
    <p id="upload-progress" class="notice" hidden></p>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton(action)}</div>`), "upload");
  dialog.addEventListener("close", () => activeUpload?.abort(), {once: true});
  const files = $("photo-files"), folder = $("photo-folder"), camera = $("camera-file"), zone = $("dropzone");
  const set = (newFiles, directory = false) => {
    repeat = false;
    dialog.querySelector('button[type="submit"]').textContent = action;
    $("upload-progress").hidden = true;
    const picked = Array.from(newFiles);
    fromFolder = directory;
    chosen = directory ? picked.filter((file) => /\.(jpe?g|png|webp|tiff?|bmp)$/i.test(file.name)) : picked;
    ignored = picked.length - chosen.length;
    $("photo-selection").textContent = chosen.length
      ? `${count(chosen.length)} archivo${chosen.length > 1 ? "s" : ""} · ${chosen.slice(0,3).map((f) => f.name).join(", ")}${chosen.length > 3 ? ", …" : ""}`
      : directory ? "La carpeta no contiene fotos compatibles." : "Puedes cargar varios archivos en la misma operación.";
  };
  files.onchange = () => { camera.value = folder.value = ""; set(files.files); };
  folder.onchange = () => { files.value = camera.value = ""; set(folder.files, true); };
  camera.onchange = () => { files.value = folder.value = ""; set(camera.files); };
  zone.ondragover = (e) => { e.preventDefault(); zone.classList.add("dragging"); };
  zone.ondragleave = () => zone.classList.remove("dragging");
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("dragging");
    if (files.disabled) return;
    files.value = camera.value = folder.value = "";
    set(e.dataTransfer.files);
  };
  submit(async (values, node) => {
    if (!chosen.length) throw new Error("Selecciona fotos, un ZIP o una carpeta con fotos.");
    if (!fromFolder && chosen.length > 1000) throw new Error("Selecciona la carpeta o usa un ZIP para cargar más de 1000 imágenes.");
    const progress = node.querySelector("#upload-progress");
    progress.hidden = false;
    const abort = new AbortController();
    activeUpload = abort;
    files.disabled = folder.disabled = camera.disabled = true;
    let result;
    try {
      const zip = !fromFolder && chosen.length === 1 && /\.zip$/i.test(chosen[0].name);
      const config = {fromFolder, record_id: row?.id ?? null, keep_duplicates: values.has("keep_duplicates"), ignored, new:repeat};
      repeat = false;
      const progressText = (text) => { progress.textContent = text; };
      if ((zip || fromFolder) && globalThis.crypto?.subtle) {
        const saved = await resumeUpload(chosen, config, progressText, abort.signal);
        if (saved.already) {
          repeat = true;
          progressText("Esta selección ya se procesó. Puedes cerrar o iniciar otra carga con los mismos archivos.");
          node.querySelector('button[type="submit"]').textContent = "Iniciar otra carga";
          return;
        }
        result = saved.result;
      } else {
        result = await uploadFiles(chosen, config, progressText, abort.signal);
      }
    } catch (error) {
      if (abort.signal.aborted) return;
      await refresh(true).catch(() => {});
      throw error;
    } finally {
      activeUpload = null;
      files.disabled = folder.disabled = camera.disabled = false;
    }
    await refresh(true);
    if (!dialog.open || dialog.querySelector("form") !== node) return;
    const added = result.added === 1 ? "1 foto agregada" : `${count(result.added)} fotos agregadas`;
    const message = `${added} · ${count(result.duplicates)} repetidas · ${count(result.ignored)} omitidas`;
    if (result.errors.length) {
      modal("Resultado de carga de fotos", `<div class="form"><p>${esc(message)}</p><ul>${
        result.errors.map((m) => `<li>${esc(m)}</li>`).join("")}</ul><div class="button-row">${button("dialog-close","Cerrar")}
        ${result.added ? button("show-loaded-photos", "Ver fotos cargadas", "photos", "primary") : ""}</div></div>`, "upload-result");
    } else {
      if (!row && result.added) await showLoadedPhotos();
      else closeModal();
      toast(message + ".");
    }
  });
  if (takePhoto) camera.click();
}

function uploadSource(file) { return file.webkitRelativePath || file.name; }

async function uploadFiles(files, config, progress, signal) {
  const result = {added: 0, duplicates: 0, ignored:config.ignored, errors:[]};
  for (const part of photoUploadParts(files)) {
    const data = new FormData();
    for (const file of part) data.append("files[]", file, uploadSource(file));
    if (config.record_id) data.append("record_id", config.record_id);
    if (config.keep_duplicates) data.append("keep_duplicates", "true");
    const saved = await uploadProgress(projectPath("/photos"), data, progress, signal);
    for (const field of ["added", "duplicates", "ignored"]) result[field] += saved[field];
    result.errors.push(...saved.errors.slice(0, 30 - result.errors.length));
  }
  return result;
}

async function uploadHash(buffer) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", buffer));
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

async function resumeUpload(selection, config, progress, signal) {
  const isFolder = config.fromFolder;
  const files = [...selection].sort((a,b) => uploadSource(a) < uploadSource(b) ? -1 : Number(uploadSource(a) > uploadSource(b)));
  const first = files[0];
  const metadata = files.map((file) => [uploadSource(file), file.size, file.lastModified]);
  if (!isFolder) {
    const sample = 2 * 1024 * 1024;
    metadata.push(await uploadHash(await first.slice(0,sample).arrayBuffer()),
      await uploadHash(await first.slice(Math.max(0,first.size - sample)).arrayBuffer()));
  }
  const signature = await uploadHash(new TextEncoder().encode(JSON.stringify(metadata)));
  signal.throwIfAborted();
  progress("Buscando el avance de la carga…");
  const base = projectPath("/loads");
  const job = await api(base, "POST", {kind:isFolder ? "folder" : "zip", signature,
    name:isFolder ? uploadSource(first).split("/")[0].slice(0,240) : first.name,
    total:isFolder ? files.length : first.size, ...config}, {quiet:true, signal});
  if (job.done) return {already:true, result:job.result};
  const path = `${base}/${job.id}`;
  if (isFolder) {
    const received = new Set(job.positions);
    const indexes = new Map(files.map((file,i) => [file,i]));
    const remaining = files.filter((_file,i) => !received.has(i));
    let done = job.processed;
    for (const part of photoUploadParts(remaining)) {
      const data = new FormData();
      data.append("positions", JSON.stringify(part.map((file) => indexes.get(file))));
      for (const file of part) data.append("files[]",file,uploadSource(file));
      const saved = await uploadProgress(path + "/folder", data,
        (text) => progress(`Carpeta · ${count(done)} de ${count(files.length)} recibidas · ${text}`), signal);
      done = saved.processed;
    }
  } else {
    let offset = job.bytes;
    const partSize = 8 * 1024 * 1024;
    while (offset < first.size) {
      const part = first.slice(offset,offset + partSize);
      const data = new FormData();
      data.append("file", part, "fragmento.zip");
      const percent = Math.floor(offset * 100 / first.size);
      const saved = await uploadProgress(`${path}/zip?offset=${offset}`,data,
        (text) => progress(`ZIP · ${percent}% recibido · ${text}`), signal);
      if (saved.bytes === offset) throw new Error("El ZIP no avanzó. Vuelve a seleccionarlo para continuar.");
      offset = saved.bytes;
    }
  }
  progress(isFolder ? "Terminando la carga de la carpeta…" : "Abriendo el ZIP y guardando las fotos pendientes…");
  const finished = await api(path + "/finish", "POST", {}, {quiet:true, signal});
  return {result:finished.result};
}

function* photoUploadParts(files) {
  let part = [];
  let bytes = 0;
  for (const file of files) {
    if (part.length && (part.length >= 500 || bytes + file.size > 80 * 1024 * 1024)) {
      yield part;
      part = [];
      bytes = 0;
    }
    part.push(file);
    bytes += file.size;
  }
  if (part.length) yield part;
}
function uploadProgress(path, data, setStatus, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const xhr = new XMLHttpRequest();
    xhr.open("POST","/api" + path);
    xhr.responseType = "json";
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("X-XSRF-TOKEN", csrfCookie());
    xhr.upload.onprogress = (event) => {
      const p = event.lengthComputable ? Math.round(event.loaded*100/event.total) : 0;
      setStatus(p >= 100 ? "Guardando fotos y preparando miniaturas…" : `Cargando archivos · ${p}%`);
    };
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve(xhr.response)
      : reject(new Error(xhr.response?.detail || `La carga terminó con error ${xhr.status}.`));
    xhr.onerror = () => reject(new Error("Se interrumpió la carga. Puedes volver a seleccionar los archivos."));
    xhr.onabort = () => reject(signal.reason);
    const cancel = () => xhr.abort();
    xhr.onloadend = () => signal.removeEventListener("abort", cancel);
    signal.addEventListener("abort", cancel, {once: true});
    setStatus("Cargando archivos…");
    xhr.send(data);
  });
}
function openScan() {
  modal("Leer S/N de una etiqueta", form(`<label>Archivo de imagen<input name="file" type="file" accept="image/*" required></label>
    <button class="button" data-do="camera-scan" type="button">${ico("camera")} Usar cámara</button>
    <p class="note">Lee la etiqueta de una foto para localizar una terminal en la tabla.</p>
    <div class="button-row">${button("dialog-close","Cancelar")}${saveButton("Leer etiqueta")}</div>`), "scan");
  submit(async (values) => {
    const result = await api(projectPath("/scan"), "POST", values);
    const visible = result.candidates.filter((candidate) => candidate.source !== "filename");
    if (!visible.length) throw new Error("No se leyó un número de serie. Toma otra foto de la etiqueta.");
    const buttons = visible.map(({sn}) =>
      button("scan-find", sn, "search", "small", `data-value="${esc(sn)}"`)).join(" ");
    modal("Resultado de lectura", `<div class="form"><p class="note">Elige la lectura que corresponda a la etiqueta.</p>
      <div class="candidate-list">${buttons}</div></div>`, "scan-result");
  });
}
function openExport(photoId = "") {
  const source = O.data.source_excel;
  const photos = O.data.photos;
  const confirmed = photos.filter(linked).length;
  const canSaveFolder = window.isSecureContext && typeof window.showDirectoryPicker === "function";
  const selected = new Set(photoId ? [photoId] : []);
  const initial = photoId || O.tab === "photos" ? "photos" : "excel";
  const types = [["excel", "Excel", "file"], ["photos", "Fotos", "photos"], ["both", "Excel y fotos", "folder"]];
  const dialog = modal("Exportar inventario", form(`<fieldset class="export-controls" id="export-controls">
    <fieldset class="export-kind"><legend>Qué quieres exportar</legend><div class="export-choices">${types.map(([kind, label, icon]) =>
    `<label><input type="radio" name="content" value="${kind}" ${initial === kind ? "checked" : ""}>
    <span>${ico(icon)}${label}</span></label>`).join("")}</div></fieldset>
    <label id="export-workbook">Libro de Excel<select name="workbook">
      ${source ? option("marked", "Excel de origen marcado", "marked") : ""}
      ${option("inventory", "Inventario actualizado", source ? "marked" : "inventory")}</select></label>
    <label id="export-scope">Fotos que quieres incluir<select name="scope">${options({confirmed: "Fotos confirmadas",
    all: "Todas las fotos", selected: "Elegir fotos"}, photoId ? "selected" : confirmed ? "confirmed" : "all")}</select></label>
    <div class="export-chooser" id="export-chooser" hidden>
      <label>Buscar por identificador o archivo<input type="search" id="export-query" autocomplete="off"></label>
      <div class="export-picker-actions"><button type="button" class="link-button" id="export-select">Seleccionar resultados</button>
        <button type="button" class="link-button" id="export-clear">Quitar selección</button></div>
      <div class="export-photo-list" id="export-photo-list" aria-label="Fotos para exportar"></div>
      <div class="export-picker-actions" id="export-pages" hidden><span class="note" id="export-page-label"></span>
        <div class="pagination"><button type="button" class="button small" id="export-prev">Anterior</button>
        <button type="button" class="button small" id="export-next">Siguiente</button></div></div>
    </div>
    <label>Guardar como<select name="destination">
      <option value="file">Archivo individual</option><option value="zip">Archivo ZIP</option>
      <option value="folder" ${canSaveFolder ? "" : "disabled"}>Carpeta</option></select></label>
    ${canSaveFolder ? "" : '<p class="note">Para guardar en carpeta, abre el inventario en Chrome o Edge con HTTPS o en 127.0.0.1.</p>'}
    </fieldset><p class="note" id="export-summary" aria-live="polite"></p>
    <p class="notice" id="export-progress" role="status" hidden></p>
    <div class="export-footer">${button("export-missing", "Fotos faltantes", "file", "small")}
      <div class="button-row">${button("dialog-close", "Cancelar")}<button type="submit" class="button primary" id="export-submit">Descargar</button></div></div>`), "export");
  const exportForm = dialog.querySelector("form");
  const controls = $("export-controls");
  const {content, scope, destination, workbook} = exportForm.elements;
  const resultList = $("export-photo-list");
  const progress = $("export-progress");
  const action = $("export-submit");
  const pageSize = 30;
  let page = 1;
  let preferredFormat = "";
  let preferredWorkbook = "";
  let activeExport = null;
  dialog.addEventListener("close", () => activeExport?.abort(), {once: true});

  function matchingPhotos() {
    const query = key($("export-query").value);
    return photos.filter((p) => !query || [p.sn, p.proposed, p.original, p.origin_path].some((v) => key(v).includes(query)));
  }

  function renderPicker() {
    const matches = matchingPhotos();
    const last = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(last, page);
    const visible = matches.slice((page - 1) * pageSize, page * pageSize);
    resultList.innerHTML = visible.map((p) => `<label class="check export-photo-choice">
      <input type="checkbox" value="${p.id}" ${selected.has(p.id) ? "checked" : ""}><img src="${filePath(p.id, true)}" alt="" loading="lazy">
      <span class="export-photo-text"><strong>${esc(recordOf(p.record_id)?.data.sn || p.sn || p.proposed || "Por vincular")}</strong>
      <small title="${esc(p.origin_path || p.original)}">${esc(p.origin_path || p.original)}</small></span>${photoTag(p)}</label>`).join("")
      || '<p class="export-none note">Sin fotos en esta búsqueda.</p>';
    $("export-pages").hidden = last === 1;
    $("export-page-label").textContent = `Página ${count(page)} de ${count(last)}`;
    $("export-prev").disabled = page === 1;
    $("export-next").disabled = page === last;
    $("export-select").disabled = matches.length === 0;
  }

  function renderOptions() {
    const withExcel = content.value !== "photos";
    const withPhotos = content.value !== "excel";
    const photoCount = !withPhotos ? 0 : {confirmed, all: photos.length, selected: selected.size}[scope.value];
    const total = Number(withExcel) + photoCount;
    $("export-workbook").hidden = !withExcel;
    if (source && !preferredWorkbook) workbook.value = content.value === "both" ? "inventory" : "marked";
    workbook.options[workbook.options.length - 1].textContent = withPhotos && withExcel
      ? "Inventario actualizado con enlaces a fotos" : "Inventario actualizado";
    $("export-scope").hidden = !withPhotos;
    $("export-chooser").hidden = !withPhotos || scope.value !== "selected";
    destination.options[0].disabled = total !== 1;
    destination.value = preferredFormat && (preferredFormat !== "file" || total === 1)
      ? preferredFormat : total === 1 ? "file" : "zip";
    const summary = [withExcel ? "1 archivo de Excel" : "", withPhotos ? `${count(photoCount)} ${photoCount === 1 ? "foto" : "fotos"}` : ""].filter(Boolean).join(" · ");
    $("export-summary").textContent = withPhotos && !photoCount ? `${summary}. Elige al menos una foto.` : summary;
    $("export-clear").disabled = selected.size === 0;
    action.textContent = {file: "Descargar archivo", zip: "Descargar ZIP", folder: "Elegir carpeta"}[destination.value];
    action.disabled = withPhotos && !photoCount;
  }

  for (const radio of exportForm.querySelectorAll('[name="content"]')) radio.onchange = renderOptions;
  scope.onchange = renderOptions;
  workbook.onchange = () => { preferredWorkbook = workbook.value; };
  destination.onchange = () => { preferredFormat = destination.value; renderOptions(); };
  $("export-query").oninput = () => { page = 1; renderPicker(); };
  $("export-prev").onclick = () => { page--; renderPicker(); };
  $("export-next").onclick = () => { page++; renderPicker(); };
  $("export-select").onclick = () => { for (const p of matchingPhotos()) selected.add(p.id); renderPicker(); renderOptions(); };
  $("export-clear").onclick = () => { selected.clear(); renderPicker(); renderOptions(); };
  resultList.onchange = (event) => {
    if (event.target.checked) selected.add(event.target.value);
    else selected.delete(event.target.value);
    renderOptions();
  };
  renderPicker();
  renderOptions();

  submit(async (values) => {
    const format = values.get("destination");
    const abort = new AbortController();
    const signal = abort.signal;
    activeExport = abort;
    controls.disabled = true;
    try {
      const parent = format === "folder" ? await window.showDirectoryPicker({mode: "readwrite"}) : null;
      signal.throwIfAborted();
      progress.hidden = false;
      progress.textContent = "Preparando archivos…";
      const base = projectPath("/exports");
      const batch = await api(base, "POST", {content: values.get("content"), workbook: values.get("workbook"),
        scope: values.get("scope"), photo_ids: values.get("scope") === "selected" ? [...selected] : []}, {quiet: true, signal});
      signal.throwIfAborted();
      const url = `/api${base}/${batch.id}`;
      if (parent) {
        const folder = await saveExportFolder(parent, batch, url, progress, signal);
        toast(`Exportación guardada en ${folder}.`);
      } else {
        if (format === "file" && batch.files.length !== 1) throw new Error("La selección cambió. Usa ZIP o Carpeta para guardar todos los archivos.");
        downloadExport(format === "zip" ? `${url}/zip` : `${url}/file/0`);
        toast("Descarga iniciada.");
      }
      closeModal();
    } catch (error) {
      if (error.name !== "AbortError") throw error;
    } finally {
      activeExport = null;
      controls.disabled = false;
      progress.hidden = true;
    }
  });
}

function openMissingReport() {
  const fields = O.data.project.columns.filter((column) => column.id !== "sn");
  const location = fields.find((column) => /tienda|sucursal|ubicaci[oó]n|local|agencia/.test(column.name.toLowerCase()));
  const total = O.data.records.filter((row) => row.photo_status !== "confirmed").length;
  modal("Fotos faltantes", form(`<p>${count(total)} registros requieren evidencia.</p>
    <label>Agrupar por<select name="column">${fields.map((c) => option(c.id,c.name,location?.id)).join("")}
    ${option("", "Sin agrupar", location?.id ?? "")}</select></label>
    <p class="note">El Excel incluye un resumen por grupo y los registros pendientes de foto.</p>
    <div class="button-row">${button("dialog-close", "Cancelar")}${saveButton("Descargar reporte")}</div>`), "missing-report");
  submit((values) => {
    downloadExport("/api" + projectPath("/export/faltantes?" + new URLSearchParams({column:values.get("column")})));
    closeModal();
  });
}

function downloadExport(url) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  document.body.append(link);
  link.click();
  link.remove();
}

async function saveExportFolder(parent, batch, url, progress, signal) {
  const folderName = `${batch.name}_${batch.id.slice(0, 12)}`;
  try {
    await parent.getDirectoryHandle(folderName);
    throw new Error("Ya existe una carpeta con ese nombre. Vuelve a exportar para crear otra.");
  } catch (error) {
    if (error.name !== "NotFoundError") throw error;
  }
  signal.throwIfAborted();
  const root = await parent.getDirectoryHandle(folderName, {create: true});
  const directories = new Map([["", root]]);
  try {
    for (const [index, path] of batch.files.entries()) {
      progress.textContent = `Guardando ${count(index + 1)} de ${count(batch.files.length)} archivos`;
      const parts = path.split("/");
      if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) {
        throw new Error("La exportación contiene un nombre de archivo inválido.");
      }
      const filename = parts.pop();
      let directory = root;
      let prefix = "";
      for (const part of parts) {
        prefix += `/${part}`;
        if (!directories.has(prefix)) directories.set(prefix, await directory.getDirectoryHandle(part, {create: true}));
        directory = directories.get(prefix);
      }
      const response = await fetch(`${url}/file/${index}`, {signal, credentials: "same-origin"});
      if (!response.ok || !response.body) throw new Error(`No se pudo guardar ${filename}. Vuelve a intentar la exportación.`);
      const file = await directory.getFileHandle(filename, {create: true});
      await response.body.pipeTo(await file.createWritable(), {signal});
    }
    return folderName;
  } catch (error) {
    try { await parent.removeEntry(folderName, {recursive: true}); }
    catch { throw new Error(`La carpeta «${folderName}» quedó incompleta.`); }
    throw error;
  }
}
async function openInvites() {
  const invites = await api(projectPath("/invites"));
  modal("Compartir proyecto", form(`<p class="note">Cada enlace abre este proyecto con acceso de revisión. Copia y comparte un enlace por persona.</p>
    <div class="form-grid"><label>Nombre del revisor<input name="name" maxlength="80" required></label>
    <label>Vigencia en días<input name="days" type="number" min="1" max="90" value="7" required></label></div>
    <div class="button-row">${saveButton("Crear enlace")}</div><div id="invite-result"></div>
    <ul class="reviewers">${invites.map((u) => `<li><span><strong>${esc(u.name)}</strong><br><small class="note">${u.revoked ? "Revocado" : u.expires*1000 <= Date.now() ? "Vencido" : "Vence " + timeLabel(u.expires)}</small></span>
    ${!u.revoked && u.expires*1000 > Date.now() ? button("invite-revoke","Revocar","close","small",`data-id="${u.id}"`) : ""}</li>`).join("")}</ul>`), "invites");
  submit(async (values) => {
    const result = await api(projectPath("/invites"),"POST",{name:values.get("name"),days:Number(values.get("days"))});
    const link = `${location.origin}/#clave=${encodeURIComponent(result.key)}`;
    await openInvites();
    $("invite-result").innerHTML = `<label>Enlace generado<div class="share-link"><input readonly id="invite-link" value="${esc(link)}">
      ${button("invite-copy","Copiar","link","small")}</div></label>${["localhost","127.0.0.1","::1"].includes(location.hostname)
      ? '<p class="note">Para compartir a distancia, abre el servidor desde la dirección HTTPS accesible para tu equipo.</p>' : ""}`;
    $("invite-link").select();
  });
}
const photoDrafts = new Map();

function rememberDraft() {
  if (!O.drawer?.dirty) return;
  const match = $("drawer-match");
  if (match) photoDrafts.set(O.drawer.id, {sn: $("drawer-sn")?.value || "", version: O.drawer.version, match: match.value});
}
function closeDrawer(release = true, save = true) {
  if (!O.drawer) return;
  rememberDraft();
  const old = O.drawer;
  O.drawer = null;
  $("drawer").hidden = true;
  $("drawer").innerHTML = "";
  if (save) savePosition();
  if (release && O.user && old.claimed) {
    void api(`/projects/${old.pid}/photos/${old.id}/claim`, "POST", {release:true}, {quiet:true}).catch(() => {});
  }
}
async function openDrawer(photos, sid) {
  const ids = photos.map((p) => p.id);
  const id = sid || ids[0];
  if (!photoOf(id)) return;
  if (O.drawer?.id === id) return;
  closeDrawer(true, false);
  const draft = photoDrafts.get(id);
  const view = {ids,id,pid:O.pid,zoom:1,angle:0,version:photoOf(id).version,dirty:Boolean(draft),
    claimed:false, lock:""};
  O.drawer = view;
  renderDrawer();
  savePosition();
  try {
    await api(projectPath("/photos/" + id + "/claim"), "POST", {}, {quiet:true});
    if (O.drawer === view) view.claimed = true;
    else void api(`/projects/${view.pid}/photos/${id}/claim`, "POST", {release:true}, {quiet:true}).catch(() => {});
  } catch (error) {
    if (O.drawer === view) {
      view.lock = errorText(error);
      const target = $("drawer").querySelector(".drawer-lock");
      target.textContent = view.lock;
      target.hidden = false;
    }
  }
}
function renderDrawer(replace = false) {
  const d = O.drawer;
  const p = photoOf(d.id);
  if (!p) return;
  const draft = replace ? null : photoDrafts.get(d.id);
  const draftsMatch = draft?.version === p.version;
  d.version = p.version;
  const pos = d.ids.indexOf(p.id);
  const hint = p.record_id && recordOf(p.record_id) ? recordOf(p.record_id).data.sn : "";
  const terminal = serialMode();
  const defaultSn = p.sn || p.proposed || hint || "";
  const serial = draft?.sn ?? defaultSn;
  const notes = {
    suggested: "Compara el S/N detectado con la etiqueta antes de confirmar.",
    doubt: "Verifica el S/N en la foto y elige la fila que corresponde.",
    unreadable: "Amplía o gira la foto para capturar el S/N. Puedes reintentar la lectura.",
    unmatched: "El S/N leído no coincide con una terminal. Verifica la etiqueta antes de vincularla.",
  };
  const note = terminal
    ? p.error || (reading(p) ? "Leyendo la etiqueta. También puedes capturar el S/N manualmente." : notes[p.state])
    : (linked(p) ? "" : "Selecciona el registro al que pertenece esta foto.");
  const inputArea = $("drawer");
  inputArea.hidden = false;
  inputArea.innerHTML = `<div class="drawer-head"><div><strong>${terminal ? "Revisar foto del S/N" : "Foto de evidencia"}</strong>
    <span class="photo-origin" title="${esc(p.origin_path || p.original)}">${esc(p.origin_path || p.original)}</span></div>
    ${iconButton("drawer-close", "Cerrar visor", "close")}</div>
    <div class="drawer-pager">${button("photo-prev","Anterior","left","small",pos <= 0 ? "disabled" : "")}
    <span>${pos+1} de ${d.ids.length} · ${photoTag(p)}</span>
    ${button("photo-next","Siguiente","right","small",pos+1 >= d.ids.length ? "disabled" : "")}</div>
    <div class="photo-stage" id="photo-stage"><img src="${filePath(p.id)}" alt="Foto de evidencia"></div>
    <div class="photo-tools">${iconButton("zoom-out","Alejar","minus")}<output id="zoom-level">100%</output>
    ${iconButton("zoom-in","Acercar","plus")}${iconButton("rotate-photo","Girar foto","rotate")}
    ${iconButton("reset-photo","Restablecer vista","eye")}</div>
    <form class="drawer-form" id="drawer-form">
      <p class="notice warning drawer-change" ${draft && !draftsMatch ? "" : "hidden"}>La foto cambió desde la última lectura. Compara el nuevo resultado antes de guardar tu edición.</p>
      <p class="notice warning drawer-lock" ${d.lock ? "" : "hidden"}>${esc(d.lock)}</p>
      ${note ? `<p class="notice ${p.error || p.state === "doubt" || p.state === "unreadable" ? "warning" : ""}">${esc(note)}</p>` : ""}
      ${terminal ? `<label for="drawer-sn">S/N de la etiqueta<input id="drawer-sn" name="sn" value="${esc(serial)}" maxlength="96" autocomplete="off"></label>
      ${p.candidates.length ? `<div class="candidate-list">${p.candidates.map((c) => button("candidate",
        c.sn + " · " + (sources[c.source] || c.source), c.source === "barcode" ? "scan" : "file", "small",
        `data-value="${esc(c.sn)}"`)).join("")}</div>` : ""}
      ${hint ? `<small class="note">Fila asociada a la carga · ${esc(hint)}</small>` : ""}
      ` : '<label>Buscar registro<input id="drawer-record-query" type="search" placeholder="Nombre o identificador" autocomplete="off"></label>'}
      <label for="drawer-match">Vincular a un registro<select id="drawer-match" name="match"></select></label>
      <p class="note" id="match-caption"></p>
      <div class="button-row">${button("mark-doubt","Marcar dudosa","warn","small")}
        <button type="submit" class="button primary">${ico("check")} ${terminal ? "Confirmar foto" : "Vincular foto"}</button></div>
      <div class="button-row">${terminal ? button("photo-retry","Reintentar lectura","rotate","small") : ""}
        ${button("export-photo","Exportar foto","download","small",`data-id="${p.id}"`)}
        ${button("photo-archive","Archivar foto","archive","small")}
        ${button("next-review", "Siguiente pendiente", "right", "small")}</div>
    </form>`;
  syncViewer();
  updateMatch(draft?.match || (p.state === "approved" && p.record_id && p.linked ? p.record_id : ""));
  const field = $("drawer-sn") || $("drawer-record-query");
  field.oninput = () => {
    if (terminal) d.dirty = true;
    updateMatch();
  };
  $("drawer-match").onchange = () => { d.dirty = true; updateMatch($("drawer-match").value); };
  $("drawer-form").onsubmit = (e) => { e.preventDefault(); void changePhoto("approve").catch(showError); };
}
function recordOption(row) {
  const suffix = O.data.project.columns.filter((col) => col.id !== "sn").slice(0,4)
    .map((col) => display(row.data[col.id])).filter(Boolean).join(" · ");
  return recordTitle(row) + (suffix ? " · " + suffix : "");
}
function updateMatch(prefer) {
  if (!serialMode()) {
    const select = $("drawer-match");
    const current = prefer ?? select.value;
    const query = key($("drawer-record-query").value);
    const matches = O.data.records.filter((row) => matchesRow(row, query));
    const limit = 80;
    const visible = matches.slice(0, limit);
    const selected = recordOf(current);
    if (selected && !visible.some((row) => row.id === current)) visible.unshift(selected);
    select.innerHTML = option("", "Elige un registro", current)
      + visible.map((row) => option(row.id, recordOption(row), current)).join("");
    $("match-caption").textContent = matches.length > limit
      ? "Refina la búsqueda para encontrar el registro." : (select.value ? "La evidencia quedará vinculada a ese registro." : "");
    return;
  }
  const sn = $("drawer-sn").value.trim();
  const matches = O.rowsBySerial.get(key(sn)) ?? [];
  const select = $("drawer-match");
  const old = prefer ?? select.value;
  const selected = matches.some((r) => r.id === old) || ["__none","__new"].includes(old) ? old : "";
  const rowLabel = (r) => {
    const suffix = O.data.project.columns.filter((c) => c.id !== "sn").slice(0,3)
      .map((c) => display(r.data[c.id])).filter(Boolean).join(" · ");
    const position = (O.data.records.indexOf(r) + 1);
    return `Fila ${position} · ${r.data.sn}${suffix ? " · " + suffix : ""}`;
  };
  select.innerHTML = option("", matches.length === 1 ? "Coincidencia exacta por S/N" : matches.length ? "Selecciona la fila" : "Sin coincidencia en la tabla", selected)
    + matches.map((r) => option(r.id, rowLabel(r), selected)).join("")
    + option("__none", "Guardar confirmada sin registro", selected)
    + (sn && !matches.length ? option("__new", "Crear terminal con este S/N", selected) : "");
  const caption = $("match-caption");
  caption.textContent = select.value === "__new" ? "Se añadirá una fila con este S/N y su foto."
    : select.value === "__none" || (!matches.length && sn) ? "La foto quedará en Sin registro hasta que la vincules."
    : matches.length > 1 && !select.value ? "Este S/N aparece en varias filas. Revisa la ubicación o el modelo."
    : matches.length ? "Al confirmar, el S/N quedará en verde en la tabla y en el Excel exportado." : "";
}
function syncViewer() {
  const d = O.drawer;
  const image = $("photo-stage").querySelector("img");
  image.style.width = `${d.zoom*100}%`;
  image.style.height = `${d.zoom*100}%`;
  image.style.transform = `rotate(${d.angle}deg)`;
  $("zoom-level").textContent = `${Math.round(d.zoom*100)}%`;
}
async function changePhoto(action) {
  if (!O.drawer) return;
  const opened = O.drawer;
  if (opened.saving) return;
  const id = opened.id;
  const current = photoOf(id);
  if (!current) return;
  const terminal = serialMode();
  const value = $("drawer-sn")?.value.trim() || "";
  const match = $("drawer-match").value;
  if (action === "approve" && (terminal ? !value : !match)) {
    $(terminal ? "drawer-sn" : "drawer-match").focus();
    throw new Error(terminal ? "Escribe el S/N que verificaste en la etiqueta." : "Elige un registro para vincular la foto.");
  }
  const payload = {version:opened.version, action, sn:value};
  if (match === "__none") payload.unlinked = true;
  else if (match === "__new") payload.create_row = true;
  else if (match) payload.record_id = match;
  opened.saving = true;
  try {
    await api(projectPath("/photos/" + id + "/review"),"PATCH",payload);
    photoDrafts.delete(id);
    opened.dirty = false;
    if (action === "archive") closeDrawer(false);
    await refresh(true);
    const labels = {approve:terminal ? "Foto confirmada." : "Foto vinculada.", doubt:"Foto enviada a revisión de dudas.",
      retry:"Foto en cola para una nueva lectura.", archive:"Foto archivada. Puedes deshacerlo desde Historial."};
    toast(labels[action]);
  } catch (error) {
    if (error.status === 409) {
      await refresh(true).catch(() => {});
      if (O.drawer === opened) {
        const latest = photoOf(id);
        if (latest?.version !== opened.version) {
          opened.version = latest.version;
          $("drawer").querySelector(".drawer-change").hidden = false;
          updateMatch(match);
        }
      }
    }
    throw error;
  } finally { opened.saving = false; }
}
function stepPhoto(delta) {
  const d = O.drawer;
  if (!d) return;
  const photos = d.ids.map(photoOf).filter(Boolean);
  const ix = photos.findIndex((p) => p.id === d.id);
  const next = photos[ix+delta];
  if (next) return openDrawer(photos, next.id);
}
async function nextReview() {
  const photos = O.data.photos;
  const current = photos.findIndex((photo) => photo.id === O.drawer?.id);
  const ordered = current < 0 ? photos : [...photos.slice(current + 1), ...photos.slice(0, current)];
  const now = Date.now() / 1000;
  const available = ordered.filter((photo) => reviewable(photo)
    && (photo.claim_id === O.user.actor_id || (photo.claim_until || 0) <= now));
  if (!available.length) {
    toast(photos.some(reading) ? "La lectura de fotos sigue en curso." : "No hay otra foto pendiente disponible.");
    return;
  }
  if (O.tab !== "photos") await navigate("photos");
  await openDrawer(available);
}
function showLoadedPhotos() {
  closeModal();
  O.photoFilter = "all";
  O.photoQuery = "";
  O.photoPage = 1;
  return navigate("photos");
}
async function navigate(tab) {
  if (!O.pid || !(tab in names)) return;
  O.tab = tab;
  savePosition();
  $("application").classList.remove("menu-open");
  renderWorkspace(true);
  if (tab === "history") await loadHistory();
}
function resetFilters() {
  O.page = 1;
  O.photoPage = 1;
  if (O.tab === "inventory") {
    O.query = "";
    O.filter = "all";
    O.advanced = null;
    savePreferences();
  } else {
    O.photoQuery = "";
    O.photoFilter = "all";
  }
  renderWorkspace(true);
}
function applyTableFilter(filter) {
  O.filter = filter;
  O.page = 1;
  savePreferences();
  renderWorkspace(true);
}
const handlers = {
  menu: () => $("application").classList.toggle("menu-open"),
  navigate: (e) => navigate(e.dataset.value),
  "project-new": openNewProject,
  "module-open": (e) => chooseModule(e.dataset.id),
  settings: openSettings,
  share: openInvites,
  logout: async () => {
    closeDrawer();
    await api("/logout","POST",{});
    O.pid = "";
    O.data = null;
    setUser(null);
  },
  metric: (e) => {
    if (e.dataset.value === "photos") { O.photoQuery = ""; O.photoFilter = "pending"; O.photoPage = 1; return navigate("photos"); }
    if (e.dataset.value === "all") return resetFilters();
    applyTableFilter(e.dataset.value);
  },
  "photo-metric": (e) => {
    O.photoFilter = O.photoFilter === e.dataset.value ? "all" : e.dataset.value;
    O.photoPage = 1;
    $("status-filter").value = O.photoFilter;
    renderCounts();
    renderGallery();
    savePosition();
  },
  "show-loaded-photos": showLoadedPhotos,
  "next-review": nextReview,
  "row-new": () => openRow(),
  "row-edit": (e) => openRow(e.dataset.id),
  "edit-cell": editCell,
  "row-archive": (e) => {
    const row = recordOf(e.dataset.id);
    confirmAction("Archivar registro", "La fila saldrá del inventario y podrás recuperarla desde Historial.",
      async () => {
        await api(projectPath("/records/" + row.id),"PATCH",{version:row.version, archive:true});
        O.selection.delete(row.id);
        await refresh(true);
        toast("Registro archivado.");
      }, "Archivar registro");
  },
  upload: (e) => openUpload(e.dataset.id),
  "camera-upload": (e) => openUpload(e.dataset.id, true),
  import: openImport,
  "import-revert": (e) => {
    const ident = e.dataset.id;
    confirmAction("Revertir la importación", "Las filas agregadas por la carga se retirarán y las filas actualizadas recuperarán sus valores previos.", async () => {
      const result = await api(projectPath(`/imports/${ident}/revert`), "POST", {});
      await refresh(true);
      await loadHistory();
      toast(`${count(result.removed)} filas retiradas · ${count(result.restored)} filas restauradas.`);
    }, "Revertir importación");
  },
  scan: openScan,
  "camera-scan": () => {
    const file = $("dialog").querySelector('[name="file"]');
    file.setAttribute("capture","environment");
    file.click();
  },
  "scan-find": (e) => {
    resetFilters();
    O.query = e.dataset.value;
    closeModal();
    savePreferences();
    renderWorkspace(true);
  },
  export: () => openExport(),
  "export-missing": openMissingReport,
  "export-photo": (e) => openExport(e.dataset.id),
  columns: openColumns,
  advanced: openAdvanced,
  "advanced-clear": () => { O.advanced = null; O.page = 1; savePreferences(); renderInventory(); },
  "filters-clear": resetFilters,
  sort: (e) => {
    O.sort = {key:e.dataset.value, desc:O.sort?.key === e.dataset.value && !O.sort.desc};
    O.page = 1;
    savePreferences();
    renderInventory();
  },
  bulk: openBulk,
  "selection-clear": () => { O.selection.clear(); renderInventory(); },
  "page-prev": () => {
    if (O.tab === "inventory") O.page = Math.max(1,O.page-1);
    else O.photoPage = Math.max(1,O.photoPage-1);
    renderContent();
    savePosition();
  },
  "page-next": () => {
    if (O.tab === "inventory") O.page++;
    else O.photoPage++;
    renderContent();
    savePosition();
  },
  "photo-row": (e) => {
    const r = recordOf(e.dataset.id);
    const photos = assigned(r);
    return openDrawer(photos, photos.find(linked)?.id);
  },
  "photo-gallery": (e) => openDrawer(galleryPhotos(), e.dataset.id),
  "drawer-close": () => closeDrawer(),
  "photo-prev": () => stepPhoto(-1),
  "photo-next": () => stepPhoto(1),
  "zoom-in": () => { O.drawer.zoom = Math.min(4,O.drawer.zoom+.25); syncViewer(); },
  "zoom-out": () => { O.drawer.zoom = Math.max(.5,O.drawer.zoom-.25); syncViewer(); },
  "rotate-photo": () => { O.drawer.angle = (O.drawer.angle+90)%360; syncViewer(); },
  "reset-photo": () => { O.drawer.zoom = 1; O.drawer.angle = 0; syncViewer(); },
  candidate: (e) => { $("drawer-sn").value = e.dataset.value; O.drawer.dirty = true; updateMatch(); },
  "mark-doubt": () => changePhoto("doubt"),
  "photo-retry": () => changePhoto("retry"),
  "photo-archive": () => confirmAction("Archivar foto","La imagen saldrá del inventario y podrás recuperarla desde Historial.",
    () => changePhoto("archive"), "Archivar foto"),
  "history-more": () => loadHistory(true),
  undo: (e) => confirmAction("Deshacer cambio","Se recuperarán los valores que estaban vigentes antes de esta edición.",async () => {
    await api(projectPath("/history/" + e.dataset.id + "/undo"),"POST",{});
    await refresh(true);
    await loadHistory();
    toast("Cambio deshecho.");
  }, "Deshacer"),
  "view-delete": async (e) => {
    await api(projectPath("/views/" + e.dataset.id),"DELETE");
    O.views = await api(projectPath("/views"));
    renderToolbar();
    manageViews();
  },
  "invite-revoke": (e) => confirmAction("Revocar acceso","La persona perderá el acceso a este proyecto.",async () => {
    await api(projectPath("/invites/" + e.dataset.id),"DELETE");
    toast("Acceso revocado.");
    setTimeout(() => void openInvites().catch(showError), 25);
  }, "Revocar acceso"),
  "invite-copy": async () => {
    const node = $("invite-link");
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(node.value);
      toast("Enlace copiado.");
    } else {
      node.select();
      if (document.execCommand("copy")) toast("Enlace copiado.");
      else toast("Selecciona el enlace y cópialo.", true);
    }
  },
  "dialog-close": closeModal,
};
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-do]");
  if (!target || target.disabled) return;
  const handler = handlers[target.dataset.do];
  if (!handler) return;
  try { void Promise.resolve(handler(target)).catch(showError); }
  catch (error) { showError(error); }
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "query") return;
  if (O.tab === "inventory") { O.query = e.target.value; O.page = 1; savePreferences(); }
  else { O.photoQuery = e.target.value; O.photoPage = 1; }
  renderContent();
  savePosition();
});
document.addEventListener("change", (e) => {
  const element = e.target;
  if (element.id === "module-select") void chooseModule(element.value).catch(showError);
  if (element.id === "project-select") void chooseProject(element.value).catch(showError);
  if (element.id === "status-filter") {
    if (O.tab === "inventory") { O.filter = element.value; O.page = 1; savePreferences(); }
    else { O.photoFilter = element.value; O.photoPage = 1; }
    renderCounts();
    renderContent();
    savePosition();
  }
  if (element.id === "page-size") {
    O.size = Number(element.value); O.page = 1; savePreferences(); renderInventory();
  }
  if (element.id === "view-select") {
    const id = element.value;
    if (id === "save") openSaveView();
    else if (id === "manage") manageViews();
    else if (id) {
      const view = O.views.find((item) => item.id === id);
      if (view) { applyView(view.settings); savePreferences(); renderWorkspace(true); }
    }
    element.value = "";
  }
  if (element.hasAttribute("data-row-select")) {
    const id = element.dataset.rowSelect;
    if (element.checked) O.selection.set(id, recordOf(id).version);
    else O.selection.delete(id);
    renderInventory();
  }
  if (element.id === "select-page") {
    const batch = rowsShown().slice((O.page-1)*O.size, O.page*O.size);
    for (const row of batch) {
      if (element.checked) O.selection.set(row.id, row.version);
      else O.selection.delete(row.id);
    }
    renderInventory();
  }
});
document.addEventListener("keydown", (e) => {
  const editing = ["INPUT","SELECT","TEXTAREA","BUTTON"].includes(e.target.tagName) || e.target.isContentEditable;
  if (O.drawer && !$("dialog").open) {
    if (e.key === "Escape") closeDrawer();
    if (!editing && ["ArrowLeft","ArrowRight"].includes(e.key)) {
      e.preventDefault();
      void Promise.resolve(stepPhoto(e.key === "ArrowLeft" ? -1 : 1)).catch(showError);
    }
  }
  if (e.key === "/" && !editing && !$("dialog").open && !O.drawer && $("query")) {
    e.preventDefault(); $("query").focus();
  }
});
setInterval(async () => {
  if (!O.user || !O.data || document.hidden || O.editing || O.working) return;
  try {
    const was = O.data.project.revision;
    await refresh();
    if (O.tab === "history" && was !== O.data?.project.revision) await loadHistory();
  } catch (error) {
    if (error.status !== 401) { O.disconnected = true; renderConnection(); }
  }
}, 3000);
setInterval(() => {
  if (O.drawer?.claimed && !document.hidden) {
    void api(projectPath("/photos/" + O.drawer.id + "/claim"),"POST",{},{quiet:true}).catch(() => {});
  }
}, 45000);
void boot();
