/* =============================================================
   Personal Dashboard — app.js
   Features: Greeting · Clock/Date · Focus Timer (custom time)
             To-Do (add/edit/delete/done/sort/no-duplicates)
             Quick Links · Light-Dark Mode · Custom Name
   Storage  : localStorage only
   ============================================================= */

'use strict';

/* ─── LocalStorage keys ─────────────────────────────────────── */
const LS = {
  THEME      : 'pd_theme',
  NAME       : 'pd_name',
  TODOS      : 'pd_todos',
  LINKS      : 'pd_links',
  TIMER_MINS : 'pd_timer_mins',
  SORT       : 'pd_sort',
};

/* ─── DOM refs ──────────────────────────────────────────────── */
const $ = id => document.getElementById(id);

const dom = {
  // header
  dateDisplay  : $('dateDisplay'),
  clockDisplay : $('clockDisplay'),
  greetingText : $('greetingText'),
  themeToggle  : $('themeToggle'),

  // name modal
  nameModal    : $('nameModal'),
  nameInput    : $('nameInput'),
  nameSaveBtn  : $('nameSaveBtn'),

  // timer
  timerDisplay : $('timerDisplay'),
  timerStart   : $('timerStart'),
  timerStop    : $('timerStop'),
  timerReset   : $('timerReset'),
  timerMinutes : $('timerMinutes'),
  timerApply   : $('timerApply'),

  // todo
  todoInput    : $('todoInput'),
  todoAddBtn   : $('todoAddBtn'),
  todoList     : $('todoList'),
  sortAZ       : $('sortAZ'),
  sortZA       : $('sortZA'),
  sortDone     : $('sortDone'),

  // links
  linkName     : $('linkName'),
  linkUrl      : $('linkUrl'),
  linkAddBtn   : $('linkAddBtn'),
  linksList    : $('linksList'),

  // edit modal
  editModal    : $('editModal'),
  editInput    : $('editInput'),
  editSaveBtn  : $('editSaveBtn'),
  editCancelBtn: $('editCancelBtn'),
};

/* ─── Toast helper ──────────────────────────────────────────── */
let toastTimer = null;
function showToast(msg) {
  let toast = $('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ══════════════════════════════════════════════════════════════
   1. THEME
   ══════════════════════════════════════════════════════════════ */
function initTheme() {
  const saved = localStorage.getItem(LS.THEME) || 'light';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  dom.themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  dom.themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  localStorage.setItem(LS.THEME, theme);
}

dom.themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ══════════════════════════════════════════════════════════════
   2. CLOCK, DATE & GREETING
   ══════════════════════════════════════════════════════════════ */
const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

function pad2(n) { return String(n).padStart(2, '0'); }

function getGreeting(hour) {
  if (hour >= 5  && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

function updateClock() {
  const now  = new Date();
  const h    = now.getHours();
  const m    = now.getMinutes();
  const s    = now.getSeconds();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12  = h % 12 || 12;

  dom.clockDisplay.textContent = `${pad2(h12)}:${pad2(m)}:${pad2(s)} ${ampm}`;

  dom.dateDisplay.textContent =
    `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  const name = localStorage.getItem(LS.NAME);
  const greet = getGreeting(h);
  dom.greetingText.textContent = name ? `${greet}, ${name}! 👋` : `${greet}! 👋`;
}

setInterval(updateClock, 1000);
updateClock();

/* ══════════════════════════════════════════════════════════════
   3. CUSTOM NAME
   ══════════════════════════════════════════════════════════════ */
function initName() {
  const saved = localStorage.getItem(LS.NAME);
  if (!saved) {
    dom.nameModal.classList.remove('hidden');
    dom.nameInput.focus();
  }
}

function saveName() {
  const name = dom.nameInput.value.trim();
  if (!name) { showToast('Please enter your name.'); return; }
  localStorage.setItem(LS.NAME, name);
  dom.nameModal.classList.add('hidden');
  updateClock();
  showToast(`Welcome, ${name}!`);
}

dom.nameSaveBtn.addEventListener('click', saveName);
dom.nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveName(); });

/* ══════════════════════════════════════════════════════════════
   4. FOCUS TIMER
   ══════════════════════════════════════════════════════════════ */
let timerInterval  = null;
let timerRunning   = false;
let timerTotalSecs = 0;   // current countdown value
let timerSetMins   = 25;  // configured duration in minutes

function loadTimerPrefs() {
  const saved = parseInt(localStorage.getItem(LS.TIMER_MINS), 10);
  if (!isNaN(saved) && saved >= 1 && saved <= 120) timerSetMins = saved;
  dom.timerMinutes.value = timerSetMins;
  timerTotalSecs = timerSetMins * 60;
  renderTimer();
}

function renderTimer() {
  const m = Math.floor(timerTotalSecs / 60);
  const s = timerTotalSecs % 60;
  dom.timerDisplay.textContent = `${pad2(m)}:${pad2(s)}`;
}

function startTimer() {
  if (timerRunning) return;
  if (timerTotalSecs <= 0) {
    timerTotalSecs = timerSetMins * 60;
    renderTimer();
  }
  timerRunning = true;
  timerInterval = setInterval(() => {
    timerTotalSecs--;
    renderTimer();
    if (timerTotalSecs <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      showToast('⏰ Time is up! Great work!');
      dom.timerDisplay.textContent = '00:00';
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function resetTimer() {
  stopTimer();
  timerTotalSecs = timerSetMins * 60;
  renderTimer();
}

function applyCustomTime() {
  const val = parseInt(dom.timerMinutes.value, 10);
  if (isNaN(val) || val < 1 || val > 120) {
    showToast('Enter a duration between 1 and 120 minutes.');
    return;
  }
  stopTimer();
  timerSetMins   = val;
  timerTotalSecs = val * 60;
  localStorage.setItem(LS.TIMER_MINS, val);
  renderTimer();
  showToast(`Timer set to ${val} minute${val !== 1 ? 's' : ''}.`);
}

dom.timerStart.addEventListener('click', startTimer);
dom.timerStop .addEventListener('click', stopTimer);
dom.timerReset.addEventListener('click', resetTimer);
dom.timerApply.addEventListener('click', applyCustomTime);
dom.timerMinutes.addEventListener('keydown', e => { if (e.key === 'Enter') applyCustomTime(); });

/* ══════════════════════════════════════════════════════════════
   5. TO-DO LIST
   ══════════════════════════════════════════════════════════════ */
let todos   = [];   // [{ id, text, done }]
let editingId = null;
let currentSort = 'az';

function loadTodos() {
  try {
    todos = JSON.parse(localStorage.getItem(LS.TODOS)) || [];
  } catch { todos = []; }
  currentSort = localStorage.getItem(LS.SORT) || 'az';
  updateSortButtons();
  renderTodos();
}

function saveTodos() {
  localStorage.setItem(LS.TODOS, JSON.stringify(todos));
}

function getSorted() {
  const copy = [...todos];
  if (currentSort === 'az') {
    copy.sort((a, b) => a.text.localeCompare(b.text));
  } else if (currentSort === 'za') {
    copy.sort((a, b) => b.text.localeCompare(a.text));
  } else if (currentSort === 'done') {
    // undone first, then done
    copy.sort((a, b) => Number(a.done) - Number(b.done));
  }
  return copy;
}

function renderTodos() {
  dom.todoList.innerHTML = '';
  const sorted = getSorted();
  if (sorted.length === 0) {
    dom.todoList.innerHTML = '<li class="todo__empty">No tasks yet. Add one above!</li>';
    return;
  }
  sorted.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo__item${todo.done ? ' done' : ''}`;
    li.dataset.id = todo.id;

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = todo.done;
    cb.setAttribute('aria-label', `Mark "${todo.text}" as ${todo.done ? 'undone' : 'done'}`);
    cb.addEventListener('change', () => toggleTodo(todo.id));

    const span = document.createElement('span');
    span.className = 'todo__text';
    span.textContent = todo.text;

    const actions = document.createElement('div');
    actions.className = 'todo__actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn--ghost btn--small';
    editBtn.textContent = '✏️';
    editBtn.setAttribute('aria-label', `Edit task: ${todo.text}`);
    editBtn.addEventListener('click', () => openEditModal(todo.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn--danger btn--small';
    delBtn.textContent = '🗑️';
    delBtn.setAttribute('aria-label', `Delete task: ${todo.text}`);
    delBtn.addEventListener('click', () => deleteTodo(todo.id));

    actions.append(editBtn, delBtn);
    li.append(cb, span, actions);
    dom.todoList.appendChild(li);
  });
}

function addTodo() {
  const text = dom.todoInput.value.trim();
  if (!text) { showToast('Task cannot be empty.'); return; }

  // Prevent duplicates (case-insensitive)
  const duplicate = todos.some(t => t.text.toLowerCase() === text.toLowerCase());
  if (duplicate) {
    showToast('Task already exists!');
    dom.todoInput.select();
    return;
  }

  todos.push({ id: Date.now(), text, done: false });
  saveTodos();
  renderTodos();
  dom.todoInput.value = '';
  dom.todoInput.focus();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; saveTodos(); renderTodos(); }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
}

function openEditModal(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;
  editingId = id;
  dom.editInput.value = todo.text;
  dom.editModal.classList.remove('hidden');
  dom.editInput.focus();
}

function saveEdit() {
  const newText = dom.editInput.value.trim();
  if (!newText) { showToast('Task cannot be empty.'); return; }

  // Prevent duplicate on edit (ignore self)
  const duplicate = todos.some(t => t.id !== editingId && t.text.toLowerCase() === newText.toLowerCase());
  if (duplicate) {
    showToast('Another task with this name already exists!');
    return;
  }

  const todo = todos.find(t => t.id === editingId);
  if (todo) { todo.text = newText; saveTodos(); renderTodos(); }
  closeEditModal();
}

function closeEditModal() {
  dom.editModal.classList.add('hidden');
  editingId = null;
}

function setSort(type) {
  currentSort = type;
  localStorage.setItem(LS.SORT, type);
  updateSortButtons();
  renderTodos();
}

function updateSortButtons() {
  [dom.sortAZ, dom.sortZA, dom.sortDone].forEach(btn => {
    btn.classList.toggle('active-sort', btn.dataset.sort === currentSort);
  });
}

dom.todoAddBtn  .addEventListener('click', addTodo);
dom.todoInput   .addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });
dom.editSaveBtn .addEventListener('click', saveEdit);
dom.editCancelBtn.addEventListener('click', closeEditModal);
dom.editInput   .addEventListener('keydown', e => { if (e.key === 'Enter') saveEdit(); });
dom.sortAZ  .addEventListener('click', () => setSort('az'));
dom.sortZA  .addEventListener('click', () => setSort('za'));
dom.sortDone.addEventListener('click', () => setSort('done'));

// Close edit modal on backdrop click
dom.editModal.addEventListener('click', e => { if (e.target === dom.editModal) closeEditModal(); });

/* ══════════════════════════════════════════════════════════════
   6. QUICK LINKS
   ══════════════════════════════════════════════════════════════ */
let links = []; // [{ id, name, url }]

function loadLinks() {
  try {
    links = JSON.parse(localStorage.getItem(LS.LINKS)) || [];
  } catch { links = []; }
  renderLinks();
}

function saveLinks() {
  localStorage.setItem(LS.LINKS, JSON.stringify(links));
}

function renderLinks() {
  dom.linksList.innerHTML = '';
  if (links.length === 0) {
    dom.linksList.innerHTML = '<p class="todo__empty">No links yet. Add one above!</p>';
    return;
  }
  links.forEach(link => {
    const wrapper = document.createElement('div');
    wrapper.style.display = 'inline-flex';
    wrapper.style.alignItems = 'center';

    const a = document.createElement('a');
    a.className = 'link__chip';
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', `Open ${link.name}`);

    const label = document.createElement('span');
    label.textContent = link.name;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'link__remove';
    removeBtn.textContent = '✕';
    removeBtn.setAttribute('aria-label', `Remove link: ${link.name}`);
    removeBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      removeLink(link.id);
    });

    a.append(label, removeBtn);
    wrapper.appendChild(a);
    dom.linksList.appendChild(wrapper);
  });
}

function addLink() {
  const name = dom.linkName.value.trim();
  const url  = dom.linkUrl.value.trim();

  if (!name) { showToast('Please enter a label for the link.'); return; }
  if (!url)  { showToast('Please enter a URL.'); return; }

  // Basic URL validation
  let normalised = url;
  if (!/^https?:\/\//i.test(url)) normalised = 'https://' + url;

  try { new URL(normalised); }
  catch { showToast('Please enter a valid URL.'); return; }

  links.push({ id: Date.now(), name, url: normalised });
  saveLinks();
  renderLinks();
  dom.linkName.value = '';
  dom.linkUrl.value  = '';
  dom.linkName.focus();
}

function removeLink(id) {
  links = links.filter(l => l.id !== id);
  saveLinks();
  renderLinks();
}

dom.linkAddBtn.addEventListener('click', addLink);
dom.linkUrl.addEventListener('keydown', e => { if (e.key === 'Enter') addLink(); });
dom.linkName.addEventListener('keydown', e => { if (e.key === 'Enter') dom.linkUrl.focus(); });

/* ══════════════════════════════════════════════════════════════
   INIT — run everything
   ══════════════════════════════════════════════════════════════ */
function init() {
  initTheme();
  initName();
  loadTimerPrefs();
  loadTodos();
  loadLinks();
}

init();
