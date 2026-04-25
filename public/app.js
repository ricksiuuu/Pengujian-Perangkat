let TOKEN = localStorage.getItem('token');
let USER  = JSON.parse(localStorage.getItem('user') || 'null');
let currentFilter = 'all';
let allTasks = [];

window.addEventListener('DOMContentLoaded', () => {
  if (TOKEN && USER) showApp();
});

// ---- AUTH ----
function switchTab(tab) {
  document.getElementById('login-form').style.display    = tab === 'login'    ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
  document.querySelectorAll('.tab').forEach((b, i) => {
    b.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
  });
  setMsg('');
}

async function doLogin(e) {
  e.preventDefault();
  try {
    const res = await api('POST', '/api/auth/login', {
      email: document.getElementById('l-email').value,
      password: document.getElementById('l-pass').value
    });
    TOKEN = res.data.token;
    USER  = res.data.user;
    localStorage.setItem('token', TOKEN);
    localStorage.setItem('user', JSON.stringify(USER));
    showApp();
  } catch (err) { setMsg(err.message, 'err'); }
}

async function doRegister(e) {
  e.preventDefault();
  try {
    await api('POST', '/api/auth/register', {
      name:     document.getElementById('r-name').value,
      email:    document.getElementById('r-email').value,
      password: document.getElementById('r-pass').value
    });
    setMsg('Registrasi berhasil! Silakan masuk.', 'ok');
    document.getElementById('l-email').value = document.getElementById('r-email').value;
    switchTab('login');
  } catch (err) { setMsg(err.message, 'err'); }
}

function logout() {
  TOKEN = null; USER = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  document.getElementById('app-page').style.display  = 'none';
  document.getElementById('auth-page').style.display = 'flex';
}

function showApp() {
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('app-page').style.display  = 'block';
  document.getElementById('user-name').textContent   = '👤 ' + USER.name;
  loadTasks();
  loadStats();
}

// ---- TASKS ----
async function loadTasks() {
  try {
    const res = await api('GET', '/api/tasks/my');
    allTasks = res.data;
    renderTasks();
  } catch (err) { toast(err.message, 'err'); }
}

async function loadStats() {
  try {
    const res = await api('GET', '/api/tasks/stats');
    const s = res.data;
    document.getElementById('stats').innerHTML = `
      <div class="stat"><div class="stat-num">${s.total}</div><div class="stat-label">Total Tugas</div></div>
      <div class="stat"><div class="stat-num yellow">${s.todo}</div><div class="stat-label">📝 To Do</div></div>
      <div class="stat"><div class="stat-num" style="color:#f59e0b">${s.in_progress}</div><div class="stat-label">⏳ In Progress</div></div>
      <div class="stat"><div class="stat-num green">${s.done}</div><div class="stat-label">✅ Done</div></div>
      <div class="stat"><div class="stat-num red">${s.high_priority}</div><div class="stat-label">🔴 High Priority</div></div>
    `;
  } catch (err) {}
}

function filterTasks(status) {
  currentFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  renderTasks();
}

function renderTasks() {
  const list = document.getElementById('tasks-list');
  let tasks = currentFilter === 'all' ? allTasks : allTasks.filter(t => t.status === currentFilter);

  if (!tasks.length) {
    list.innerHTML = '<div class="empty"><div class="ico">📭</div><p>Belum ada tugas.</p></div>';
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  list.innerHTML = tasks.map(t => {
    const isDone = t.status === 'done';
    const isOverdue = t.due_date && t.due_date < today && !isDone;
    const statusLabel = { todo: '📝 To Do', in_progress: '⏳ In Progress', done: '✅ Done' }[t.status];
    const priorityLabel = { low: '🟢 Low', medium: '🟡 Medium', high: '🔴 High' }[t.priority];

    return `
    <div class="task-card ${t.priority} ${isDone ? 'done-card' : ''}">
      <div style="flex:1">
        <div class="task-title ${isDone ? 'done-text' : ''}">${x(t.title)}</div>
        ${t.description ? `<div class="task-desc">${x(t.description)}</div>` : ''}
        <div class="task-meta" style="margin-top:.5rem">
          <span class="badge b-${t.status}">${statusLabel}</span>
          <span class="badge b-${t.priority}">${priorityLabel}</span>
          ${t.due_date ? `<span class="task-due ${isOverdue ? 'overdue' : ''}">📅 ${t.due_date}${isOverdue ? ' (Terlambat!)' : ''}</span>` : ''}
        </div>
      </div>
      <div class="task-actions">
        ${!isDone ? `<button class="btn success sm" onclick="quickDone(${t.id})">✅</button>` : ''}
        <button class="btn outline sm" onclick="editTask(${t.id})">✏️</button>
        <button class="btn danger sm" onclick="deleteTask(${t.id})">🗑️</button>
      </div>
    </div>`;
  }).join('');
}

// ---- MODAL ----
function openTaskModal(task) {
  document.getElementById('modal-title').textContent = task ? 'Edit Tugas' : 'Buat Tugas Baru';
  document.getElementById('t-title').value    = task ? task.title : '';
  document.getElementById('t-desc').value     = task ? task.description : '';
  document.getElementById('t-priority').value = task ? task.priority : 'medium';
  document.getElementById('t-due').value      = task ? (task.due_date || '') : '';
  document.getElementById('t-id').value       = task ? task.id : '';
  document.getElementById('task-modal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('task-modal').style.display = 'none';
}

async function submitTask(e) {
  e.preventDefault();
  const id = document.getElementById('t-id').value;
  const payload = {
    title:       document.getElementById('t-title').value,
    description: document.getElementById('t-desc').value,
    priority:    document.getElementById('t-priority').value,
    due_date:    document.getElementById('t-due').value || undefined
  };
  try {
    if (id) {
      await api('PUT', `/api/tasks/${id}`, payload);
      toast('Tugas diperbarui!', 'ok');
    } else {
      await api('POST', '/api/tasks', payload);
      toast('Tugas dibuat!', 'ok');
    }
    closeModal();
    loadTasks();
    loadStats();
  } catch (err) { toast(err.message, 'err'); }
}

async function editTask(id) {
  try {
    const res = await api('GET', `/api/tasks/${id}`);
    openTaskModal(res.data);
  } catch (err) { toast(err.message, 'err'); }
}

async function quickDone(id) {
  try {
    await api('PUT', `/api/tasks/${id}`, { status: 'done' });
    toast('Tugas selesai! ✅', 'ok');
    loadTasks();
    loadStats();
  } catch (err) { toast(err.message, 'err'); }
}

async function deleteTask(id) {
  if (!confirm('Hapus tugas ini?')) return;
  try {
    await api('DELETE', `/api/tasks/${id}`);
    toast('Tugas dihapus.', 'ok');
    loadTasks();
    loadStats();
  } catch (err) { toast(err.message, 'err'); }
}

// ---- HELPERS ----
async function api(method, url, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (TOKEN) opts.headers['Authorization'] = 'Bearer ' + TOKEN;
  if (body)  opts.body = JSON.stringify(body);
  const res  = await fetch(url, opts);
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Terjadi kesalahan.');
  return data;
}

function toast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'show ' + type;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.className = '', 3000);
}

function setMsg(msg, type = '') {
  const el = document.getElementById('auth-msg');
  el.textContent = msg;
  el.className = type;
}

function x(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
