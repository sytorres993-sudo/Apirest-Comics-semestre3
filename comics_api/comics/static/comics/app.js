const API = '/api';

const state = {
  page: 1,
  search: '',
  categoria: '',
  editorial: '',
  condicion: '',
  ordering: '-precio',
  categorias: [],
  editoriales: [],
  autores: [],
  total: 0,
  pages: 0,
  editingId: null,
};

const el = {
  grid: document.getElementById('comics-grid'),
  loading: document.getElementById('loading'),
  error: document.getElementById('error'),
  errorMsg: document.getElementById('error-msg'),
  resultsCount: document.getElementById('results-count'),
  pagination: document.getElementById('pagination'),
  searchInput: document.getElementById('search-input'),
  searchBtn: document.getElementById('search-btn'),
  filterCategoria: document.getElementById('filter-categoria'),
  filterEditorial: document.getElementById('filter-editorial'),
  filterCondicion: document.getElementById('filter-condicion'),
  sortOrder: document.getElementById('sort-order'),
  adminBtn: document.getElementById('admin-btn'),
  overlay: document.getElementById('modal-overlay'),
  modal: document.getElementById('modal'),
  modalContent: document.getElementById('modal-content'),
  modalClose: document.getElementById('modal-close'),
};

const CONDICION_LABELS = { nuevo: 'Nuevo', usado: 'Usado', coleccion: 'Colección' };
const CONDICION_CLASS = { nuevo: 'badge-nuevo', usado: 'badge-usado', coleccion: 'badge-coleccion' };

function fmtPrice(value) {
  return Number(value).toLocaleString('es-ES', { style: 'currency', currency: 'USD' });
}

function fmtDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    let detail = `Error ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || JSON.stringify(body) || detail;
    } catch (_) { /* ignore */ }
    throw new Error(detail);
  }
  return res.json();
}

function buildComicsUrl() {
  const params = new URLSearchParams();
  params.set('page', state.page);
  if (state.search) params.set('search', state.search);
  if (state.categoria) params.set('categoria', state.categoria);
  if (state.editorial) params.set('editorial', state.editorial);
  if (state.condicion) params.set('condicion', state.condicion);
  if (state.ordering) params.set('ordering', state.ordering);
  return `${API}/comics/?${params.toString()}`;
}

function coverFallback() {
  const span = document.createElement('span');
  span.className = 'no-cover';
  span.textContent = '💥';
  return span;
}

function renderCover(container, url, alt) {
  if (url) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = alt;
    img.loading = 'lazy';
    img.onerror = () => img.replaceWith(coverFallback());
    container.appendChild(img);
  } else {
    container.appendChild(coverFallback());
  }
}

function renderCard(comic) {
  const card = document.createElement('article');
  card.className = 'card';
  card.setAttribute('tabindex', '0');

  const cover = document.createElement('div');
  cover.className = 'card-cover';
  renderCover(cover, comic.portada_url, comic.titulo);

  const body = document.createElement('div');
  body.className = 'card-body';

  const title = document.createElement('h3');
  title.className = 'card-title';
  title.textContent = comic.numero ? `${comic.titulo} #${comic.numero}` : comic.titulo;

  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = [comic.editorial, comic.autor].filter(Boolean).join(' · ');

  const bottom = document.createElement('div');
  bottom.className = 'card-bottom';

  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = fmtPrice(comic.precio);

  const right = document.createElement('div');
  right.style.cssText = 'display:flex;flex-direction:column;align-items:flex-end;gap:4px;';

  const badge = document.createElement('span');
  badge.className = `badge ${CONDICION_CLASS[comic.condicion] || 'badge-nuevo'}`;
  badge.textContent = CONDICION_LABELS[comic.condicion] || comic.condicion;

  const stock = document.createElement('span');
  if (comic.stock > 0) {
    stock.className = 'stock-ok';
    stock.textContent = `Stock: ${comic.stock}`;
  } else {
    stock.className = 'stock-low';
    stock.textContent = 'Sin stock';
  }

  right.appendChild(badge);
  right.appendChild(stock);
  bottom.appendChild(price);
  bottom.appendChild(right);
  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(bottom);
  card.appendChild(cover);
  card.appendChild(body);

  const open = () => openDetail(comic.id);
  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });

  return card;
}

function renderPagination() {
  el.pagination.classList.toggle('hidden', state.pages <= 1);
  el.pagination.innerHTML = '';

  const prev = document.createElement('button');
  prev.className = 'page-btn';
  prev.textContent = '‹';
  prev.disabled = state.page <= 1;
  prev.addEventListener('click', () => goToPage(state.page - 1));

  const next = document.createElement('button');
  next.className = 'page-btn';
  next.textContent = '›';
  next.disabled = state.page >= state.pages;
  next.addEventListener('click', () => goToPage(state.page + 1));

  el.pagination.appendChild(prev);

  const from = Math.max(1, state.page - 2);
  const to = Math.min(state.pages, state.page + 2);
  for (let p = from; p <= to; p++) {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (p === state.page ? ' active' : '');
    btn.textContent = p;
    btn.addEventListener('click', () => goToPage(p));
    el.pagination.appendChild(btn);
  }

  el.pagination.appendChild(next);
}

async function loadComics() {
  el.loading.classList.remove('hidden');
  el.error.classList.add('hidden');
  el.grid.innerHTML = '';
  el.pagination.classList.add('hidden');

  try {
    const data = await fetchJSON(buildComicsUrl());
    state.total = data.count;
    state.pages = Math.max(1, Math.ceil(data.count / 10));

    el.resultsCount.textContent = `${data.count} comic${data.count === 1 ? '' : 's'} encontrado${data.count === 1 ? '' : 's'}`;

    if (!data.results.length) {
      const empty = document.createElement('div');
      empty.className = 'error';
      empty.textContent = 'No se encontraron comics con esos filtros.';
      el.grid.appendChild(empty);
    } else {
      const fragment = document.createDocumentFragment();
      data.results.forEach((comic) => fragment.appendChild(renderCard(comic)));
      el.grid.appendChild(fragment);
    }

    renderPagination();
  } catch (err) {
    el.errorMsg.textContent = `No se pudo cargar el catálogo: ${err.message}`;
    el.error.classList.remove('hidden');
  } finally {
    el.loading.classList.add('hidden');
  }
}

function goToPage(page) {
  if (page < 1) return;
  state.page = page;
  loadComics();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadFilterOptions() {
  try {
    const [categorias, editoriales, autores] = await Promise.all([
      fetchJSON(`${API}/categorias/`),
      fetchJSON(`${API}/editoriales/`),
      fetchJSON(`${API}/autores/`),
    ]);

    state.categorias = categorias.results;
    state.editoriales = editoriales.results;
    state.autores = autores.results;

    el.filterCategoria.innerHTML = '<option value="">Todas las categorías</option>';
    categorias.results.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.nombre;
      el.filterCategoria.appendChild(opt);
    });

    el.filterEditorial.innerHTML = '<option value="">Todas las editoriales</option>';
    editoriales.results.forEach((e) => {
      const opt = document.createElement('option');
      opt.value = e.id;
      opt.textContent = e.nombre;
      el.filterEditorial.appendChild(opt);
    });
  } catch (err) {
    console.warn('No se pudieron cargar las opciones de filtro:', err.message);
  }
}

/* ===== Modal helpers ===== */
function openModal(html, withDetailClass = false) {
  el.modalContent.innerHTML = html;
  el.modal.classList.toggle('modal-detail', withDetailClass);
  el.overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  el.overlay.classList.add('hidden');
  el.modalContent.innerHTML = '';
  document.body.style.overflow = '';
}

el.modalClose.addEventListener('click', closeModal);
el.overlay.addEventListener('click', (e) => {
  if (e.target === el.overlay) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

function safeLabel(value) {
  return value || '—';
}

/* ===== Detail ===== */
async function openDetail(id) {
  try {
    const c = await fetchJSON(`${API}/comics/${id}/`);
    openModal(`
      <div class="detail">
        <div class="detail-cover">${c.portada_url
          ? `<img src="${c.portada_url}" alt="${c.titulo}" onerror="this.outerHTML='<div class=\\'detail-cover no-cover\\' style=\\'display:grid;place-items:center\\'>💥</div>'">`
          : '<span class="no-cover">💥</span>'}
        </div>
        <div>
          <span class="badge ${CONDICION_CLASS[c.condicion] || 'badge-nuevo'}">${CONDICION_LABELS[c.condicion] || c.condicion}</span>
          <h2 class="detail-title">${c.numero ? `${c.titulo} #${c.numero}` : c.titulo}</h2>
          <p class="detail-sub">${safeLabel(c.categoria?.nombre)} · ${safeLabel(c.editorial?.nombre)} · ${safeLabel(c.autor?.nombre)}</p>
          <div class="detail-price">${fmtPrice(c.precio)}</div>
          <div class="detail-info">
            <span><strong class="label">Editorial:</strong>${safeLabel(c.editorial?.nombre)}</span>
            <span><strong class="label">Autor:</strong>${safeLabel(c.autor?.nombre)}</span>
            <span><strong class="label">Categoría:</strong>${safeLabel(c.categoria?.nombre)}</span>
            <span><strong class="label">Publicación:</strong>${fmtDate(c.fecha_publicacion)}</span>
            <span><strong class="label">Condición:</strong>${CONDICION_LABELS[c.condicion] || c.condicion}</span>
            <span><strong class="label">Stock:</strong>${c.stock > 0 ? `${c.stock} disponibles` : '<span class="stock-low">Sin stock</span>'}</span>
          </div>
          <p class="detail-desc">${c.descripcion || 'Sin descripción.'}</p>
          <div class="detail-actions">
            <button class="btn btn-primary" onclick="closeModal()">Cerrar</button>
          </div>
        </div>
      </div>
    `, true);
  } catch (err) {
    openModal(`<div class="modal-content"><div class="error">No se pudo cargar el comic: ${err.message}</div></div>`);
  }
}

/* ===== Admin ===== */
function getAuth() {
  const raw = localStorage.getItem('comic_store_auth');
  return raw ? JSON.parse(raw) : null;
}

function setAuth(user, pass) {
  localStorage.setItem('comic_store_auth', JSON.stringify({ user, pass }));
}

function clearAuth() {
  localStorage.removeItem('comic_store_auth');
}

function authHeaders() {
  const auth = getAuth();
  return auth ? { 'Authorization': 'Basic ' + btoa(`${auth.user}:${auth.pass}`) } : {};
}

function openAdmin() {
  const auth = getAuth();
  if (auth) {
    renderAdminPanel();
  } else {
    renderAdminLogin();
  }
}

function renderAdminLogin() {
  openModal(`
    <div class="admin-head"><h2>Acceso de administrador</h2></div>
    <div class="admin-login">
      <p class="login-msg" id="login-msg">Los métodos de escritura requieren autenticación.</p>
      <input type="text" id="login-user" placeholder="Usuario" autocomplete="username">
      <input type="password" id="login-pass" placeholder="Contraseña" autocomplete="current-password">
      <button class="btn btn-primary" id="login-submit">Entrar</button>
      <button class="btn" id="login-back">Volver a la tienda</button>
    </div>
  `);

  document.getElementById('login-back').addEventListener('click', closeModal);
  document.getElementById('login-submit').addEventListener('click', async () => {
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value;
    const msg = document.getElementById('login-msg');
    if (!user || !pass) {
      msg.textContent = 'Ingresa usuario y contraseña.';
      msg.className = 'login-msg error';
      return;
    }
    try {
      await fetchJSON(`${API}/categorias/`, { headers: { 'Authorization': 'Basic ' + btoa(`${user}:${pass}`) } });
      setAuth(user, pass);
      renderAdminPanel();
    } catch (err) {
      msg.textContent = 'Credenciales inválidas.';
      msg.className = 'login-msg error';
    }
  });
}

function renderAdminPanel() {
  openModal(`
    <div class="admin-head">
      <h2>Panel de administración</h2>
      <div>
        <button class="btn btn-ghost btn-sm" id="admin-logout">Salir</button>
      </div>
    </div>
    <div class="admin-toolbar">
      <button class="btn btn-primary" id="admin-create">+ Nuevo comic</button>
      <p class="login-msg ok" id="admin-status"></p>
    </div>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead>
          <tr><th>#</th><th>Título</th><th>Editorial</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr>
        </thead>
        <tbody id="admin-tbody"><tr><td colspan="6">Cargando...</td></tr></tbody>
      </table>
    </div>
  `);

  document.getElementById('admin-logout').addEventListener('click', () => {
    clearAuth();
    renderAdminLogin();
  });
  document.getElementById('admin-create').addEventListener('click', () => openComicForm());

  loadAdminComics();
}

async function loadAdminComics() {
  const tbody = document.getElementById('admin-tbody');
  try {
    const data = await fetchJSON(`${API}/comics/?ordering=titulo`, { headers: authHeaders() });
    if (!data.results.length) {
      tbody.innerHTML = '<tr><td colspan="6">No hay comics todavía.</td></tr>';
      return;
    }
    tbody.innerHTML = '';
    data.results.forEach((c) => {
      const tr = document.createElement('tr');
      const id = document.createElement('td');
      id.textContent = c.id;
      const titulo = document.createElement('td');
      titulo.textContent = c.numero ? `${c.titulo} #${c.numero}` : c.titulo;
      const editorial = document.createElement('td');
      editorial.textContent = c.editorial || '—';
      const precio = document.createElement('td');
      precio.textContent = fmtPrice(c.precio);
      const stock = document.createElement('td');
      stock.textContent = c.stock;

      const actions = document.createElement('td');
      actions.className = 'row-actions';
      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-sm';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => openComicForm(c.id));
      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => deleteComic(c.id, c.titulo));
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      tr.appendChild(id);
      tr.appendChild(titulo);
      tr.appendChild(editorial);
      tr.appendChild(precio);
      tr.appendChild(stock);
      tr.appendChild(actions);
      tbody.appendChild(tr);
    });
  } catch (err) {
    const status = document.getElementById('admin-status');
    status.textContent = `Error: ${err.message}`;
    status.className = 'login-msg error';
    tbody.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

function optionHtml(list, selectedId) {
  return list.map((item) => `<option value="${item.id}" ${String(selectedId) === String(item.id) ? 'selected' : ''}>${item.nombre}</option>`).join('');
}

async function openComicForm(id = null) {
  state.editingId = id;
  const isEdit = id !== null;
  let comic = null;

  if (isEdit) {
    try {
      comic = await fetchJSON(`${API}/comics/${id}/`, { headers: authHeaders() });
    } catch (err) {
      openModal(`<div class="modal-content"><div class="error">No se pudo cargar el comic: ${err.message}</div></div>`);
      return;
    }
  }

  openModal(`
    <div class="admin-head"><h2>${isEdit ? 'Editar comic' : 'Nuevo comic'}</h2></div>
    <div class="form-grid">
      <div class="form-field"><label>Título *</label><input type="text" id="f-titulo" value="${isEdit ? comic.titulo : ''}" required></div>
      <div class="form-field"><label>Número</label><input type="number" id="f-numero" min="0" value="${isEdit && comic.numero != null ? comic.numero : ''}"></div>
      <div class="form-field"><label>Autor</label><select id="f-autor"><option value="">Sin autor</option>${optionHtml(state.autores, isEdit ? comic.autor?.id : null)}</select></div>
      <div class="form-field"><label>Editorial</label><select id="f-editorial"><option value="">Sin editorial</option>${optionHtml(state.editoriales, isEdit ? comic.editorial?.id : null)}</select></div>
      <div class="form-field"><label>Categoría</label><select id="f-categoria"><option value="">Sin categoría</option>${optionHtml(state.categorias, isEdit ? comic.categoria?.id : null)}</select></div>
      <div class="form-field">
        <label>Condición</label>
        <select id="f-condicion">
          ${Object.entries(CONDICION_LABELS).map(([val, label]) =>
            `<option value="${val}" ${isEdit && comic.condicion === val ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </div>
      <div class="form-field"><label>Precio *</label><input type="number" id="f-precio" step="0.01" min="0" value="${isEdit ? comic.precio : ''}" required></div>
      <div class="form-field"><label>Stock</label><input type="number" id="f-stock" min="0" value="${isEdit ? comic.stock : 0}"></div>
      <div class="form-field"><label>Fecha de publicación</label><input type="date" id="f-fecha" value="${isEdit && comic.fecha_publicacion ? comic.fecha_publicacion : ''}"></div>
      <div class="form-field"><label>URL de portada</label><input type="url" id="f-portada" value="${isEdit ? comic.portada_url : ''}"></div>
      <div class="form-field form-field-full"><label>Descripción</label><textarea id="f-descripcion">${isEdit ? comic.descripcion : ''}</textarea></div>
    </div>
    <p class="form-msg" id="form-msg"></p>
    <div class="detail-actions">
      <button class="btn btn-primary" id="form-save">${isEdit ? 'Guardar cambios' : 'Crear comic'}</button>
      <button class="btn" id="form-cancel">Cancelar</button>
    </div>
  `);

  document.getElementById('form-cancel').addEventListener('click', renderAdminPanel);

  document.getElementById('form-save').addEventListener('click', async () => {
    const msg = document.getElementById('form-msg');
    const titulo = document.getElementById('f-titulo').value.trim();
    const precio = document.getElementById('f-precio').value;

    if (!titulo || precio === '') {
      msg.textContent = 'El título y el precio son obligatorios.';
      msg.className = 'form-msg error';
      return;
    }

    const payload = {
      titulo,
      numero: document.getElementById('f-numero').value ? Number(document.getElementById('f-numero').value) : null,
      autor: document.getElementById('f-autor').value || null,
      editorial: document.getElementById('f-editorial').value || null,
      categoria: document.getElementById('f-categoria').value || null,
      condicion: document.getElementById('f-condicion').value,
      precio: Number(precio),
      stock: Number(document.getElementById('f-stock').value || 0),
      fecha_publicacion: document.getElementById('f-fecha').value || null,
      portada_url: document.getElementById('f-portada').value.trim(),
      descripcion: document.getElementById('f-descripcion').value,
    };

    try {
      const method = isEdit ? 'PATCH' : 'POST';
      const url = isEdit ? `${API}/comics/${id}/` : `${API}/comics/`;
      await fetchJSON(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(payload),
      });
      renderAdminPanel();
      loadComics();
    } catch (err) {
      msg.textContent = `Error: ${err.message}`;
      msg.className = 'form-msg error';
    }
  });
}

async function deleteComic(id, titulo) {
  if (!confirm(`¿Eliminar "${titulo}"? Esta acción no se puede deshacer.`)) return;

  try {
    await fetchJSON(`${API}/comics/${id}/`, { method: 'DELETE', headers: authHeaders() });
    renderAdminPanel();
    loadComics();
  } catch (err) {
    const status = document.getElementById('admin-status');
    status.textContent = `Error: ${err.message}`;
    status.className = 'login-msg error';
  }
}

/* ===== Events ===== */
el.adminBtn.addEventListener('click', openAdmin);

function resetAndReload() {
  state.page = 1;
  loadComics();
}

el.searchBtn.addEventListener('click', () => {
  state.search = el.searchInput.value.trim();
  resetAndReload();
});
el.searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    state.search = el.searchInput.value.trim();
    resetAndReload();
  }
});

el.filterCategoria.addEventListener('change', () => {
  state.categoria = el.filterCategoria.value;
  resetAndReload();
});
el.filterEditorial.addEventListener('change', () => {
  state.editorial = el.filterEditorial.value;
  resetAndReload();
});
el.filterCondicion.addEventListener('change', () => {
  state.condicion = el.filterCondicion.value;
  resetAndReload();
});
el.sortOrder.addEventListener('change', () => {
  state.ordering = el.sortOrder.value;
  resetAndReload();
});

/* ===== Init ===== */
loadFilterOptions();
loadComics();
