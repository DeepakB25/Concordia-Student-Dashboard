/* ═══════════════════════════════════════════════
   CONCORDIA  ·  concordia.js
   Shared: Search, Tray system
═══════════════════════════════════════════════ */

/* ════════════════════════════
   SEARCH
════════════════════════════ */
const SEARCH_DATA = [
  { icon: 'menu_book',      label: 'DESN 510 · User Experience Design',    category: 'Courses' },
  { icon: 'menu_book',      label: 'HCI 520 · Human-Computer Interaction', category: 'Courses' },
  { icon: 'menu_book',      label: 'IA 530 · Information Architecture',     category: 'Courses' },
  { icon: 'menu_book',      label: 'DTS 540 · Design Thinking Studio',      category: 'Courses' },
  { icon: 'menu_book',      label: 'VC 550 · Visual Communication',         category: 'Courses' },
  { icon: 'menu_book',      label: 'CPD 560 · Cognitive Psychology',        category: 'Courses' },
  { icon: 'menu_book',      label: 'PT 570 · Prototyping & Usability',      category: 'Courses' },
  { icon: 'task_alt',       label: 'Assignment 2: Interview Plan',          category: 'Tasks' },
  { icon: 'task_alt',       label: 'Submit ID verification documents',      category: 'Tasks' },
  { icon: 'credit_card',    label: 'Tuition payment due',                   category: 'Finances' },
  { icon: 'calendar_today', label: 'EV Building, Room 3.201',               category: 'Locations' },
  { icon: 'person',         label: 'My Profile',                            category: 'Pages' },
  { icon: 'bar_chart',      label: 'My Grades',                             category: 'Pages' },
  { icon: 'home',           label: 'Home',                                  category: 'Pages' },
];

const searchToggle  = document.getElementById('searchToggle');
const searchBox     = document.getElementById('searchBox');
const searchInput   = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

function openSearch() {
  searchBox.classList.add('open');
  searchToggle.setAttribute('aria-expanded', 'true');
  setTimeout(() => searchInput.focus(), 260);
}

function closeSearch() {
  searchBox.classList.remove('open');
  searchResults.classList.remove('visible');
  searchToggle.setAttribute('aria-expanded', 'false');
  searchInput.value = '';
}

function highlight(text, query) {
  if (!query) return text;
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(re, '<mark>$1</mark>');
}

function renderResults(query) {
  const q = query.trim().toLowerCase();
  if (!q) { searchResults.classList.remove('visible'); return; }

  const matches = SEARCH_DATA.filter(d =>
    d.label.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
  );

  if (!matches.length) {
    searchResults.innerHTML = `<p class="search-empty">No results for "<strong>${query}</strong>"</p>`;
  } else {
    const groups = matches.reduce((acc, d) => {
      (acc[d.category] = acc[d.category] || []).push(d);
      return acc;
    }, {});
    searchResults.innerHTML = Object.entries(groups).map(([cat, items]) => `
      <p class="search-results__group-label">${cat}</p>
      ${items.map(d => `
        <div class="search-result-item" role="option" tabindex="0">
          <span class="material-icons-round" aria-hidden="true">${d.icon}</span>
          <span>${highlight(d.label, query.trim())}</span>
        </div>
      `).join('')}
    `).join('');
  }
  searchResults.classList.add('visible');
}

searchToggle.addEventListener('click', () =>
  searchBox.classList.contains('open') ? closeSearch() : openSearch()
);
searchInput.addEventListener('input', () => renderResults(searchInput.value));
searchInput.addEventListener('keydown', e => { if (e.key === 'Escape') closeSearch(); });
document.addEventListener('click', e => {
  if (!e.target.closest('.topbar__search')) closeSearch();
});

/* ════════════════════════════
   TRAY SYSTEM
════════════════════════════ */
const trayBackdrop = document.getElementById('tray-backdrop');

function openTray(id) {
  // Close any currently open tray first
  document.querySelectorAll('.tray.open').forEach(t => t.classList.remove('open'));
  const tray = document.getElementById(id);
  if (!tray || !trayBackdrop) return;
  trayBackdrop.classList.add('open');
  tray.classList.add('open');
  tray.querySelector('.tray__close')?.focus();
}

function closeTray() {
  document.querySelectorAll('.tray.open').forEach(t => t.classList.remove('open'));
  if (trayBackdrop) trayBackdrop.classList.remove('open');
}

// Wire all [data-tray] triggers (buttons and links)
document.querySelectorAll('[data-tray]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    openTray(el.dataset.tray);
  });
});

// Wire all close buttons inside trays
document.querySelectorAll('.tray__close').forEach(btn => {
  btn.addEventListener('click', closeTray);
});

// Close on backdrop click or Escape
if (trayBackdrop) trayBackdrop.addEventListener('click', closeTray);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTray(); });
