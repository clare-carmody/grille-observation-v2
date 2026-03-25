// ─── State ───────────────────────────────────────────────────────────────────
let currentStep = 1;
const TOTAL_STEPS = 4;
let currentPosStep = 1;
const POS_TOTAL_STEPS = 2;
let entries = JSON.parse(localStorage.getItem('grille_entries') || '[]');

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const nowStr = now.toISOString().slice(0, 16);
  document.getElementById('f-date').value = nowStr;
  document.getElementById('pos-date').value = nowStr;

  setupChips();
  setupPositiveChips();
  setupIntensity();
  updateEntryCount();
  showSheetsStatus();

  document.getElementById('obs-form').addEventListener('submit', handleSubmit);
  document.getElementById('pos-form').addEventListener('submit', handlePositiveSubmit);
});

// ─── Chips (problem form) ─────────────────────────────────────────────────────
function setupChips() {
  const singleGroups = [
    { gridId: 'chips-lieu',     hiddenId: 'f-lieu' },
    { gridId: 'chips-comport',  hiddenId: 'f-comport' },
    { gridId: 'chips-duree',    hiddenId: 'f-duree' },
    { gridId: 'chips-reaction', hiddenId: 'f-reaction' },
    { gridId: 'chips-fonction', hiddenId: 'f-fonction' },
  ];
  singleGroups.forEach(({ gridId, hiddenId }) => {
    const grid = document.getElementById(gridId);
    const hidden = document.getElementById(hiddenId);
    grid.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        grid.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        hidden.value = chip.dataset.value;
      });
    });
  });

  // Multi-select chips (antécédents)
  const multiGrid = document.getElementById('chips-ante');
  const multiHidden = document.getElementById('f-ante');
  multiGrid.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
      const selected = [...multiGrid.querySelectorAll('.chip.selected')]
        .map(c => c.dataset.value);
      multiHidden.value = selected.join(', ');
    });
  });
}

// ─── Chips (positive form) ────────────────────────────────────────────────────
function setupPositiveChips() {
  const singleGroups = [
    { gridId: 'pos-chips-lieu',    hiddenId: 'pos-lieu' },
    { gridId: 'pos-chips-comport', hiddenId: 'pos-comport' },
  ];
  singleGroups.forEach(({ gridId, hiddenId }) => {
    const grid = document.getElementById(gridId);
    const hidden = document.getElementById(hiddenId);
    grid.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        grid.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        hidden.value = chip.dataset.value;
      });
    });
  });
}

function setupIntensity() {
  const hidden = document.getElementById('f-intensite');
  document.querySelectorAll('.intensity-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.intensity-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      hidden.value = btn.dataset.value;
    });
  });
}

// ─── Steps (problem form) ─────────────────────────────────────────────────────
function showStep(n) {
  document.querySelectorAll('#view-form .form-step').forEach(s => s.classList.remove('active'));
  document.querySelector(`#view-form .form-step[data-step="${n}"]`).classList.add('active');

  document.querySelectorAll('#view-form .step').forEach(s => {
    const sn = parseInt(s.dataset.step);
    s.classList.remove('active', 'done');
    if (sn === n) s.classList.add('active');
    else if (sn < n) s.classList.add('done');
  });

  document.getElementById('btn-prev').style.display = n > 1 ? 'inline-flex' : 'none';
  document.getElementById('btn-next').style.display = n < TOTAL_STEPS ? 'inline-flex' : 'none';
  document.getElementById('btn-submit').style.display = n === TOTAL_STEPS ? 'inline-flex' : 'none';

  currentStep = n;
}

function validateStep(n) {
  const required = {
    1: ['f-date', 'f-lieu', 'f-ante'],
    2: ['f-comport', 'f-intensite', 'f-duree'],
    3: ['f-reaction'],
    4: ['f-fonction'],
  };
  let valid = true;
  (required[n] || []).forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      valid = false;
      el.closest('.field-group')?.classList.add('has-error');
    } else {
      el.closest('.field-group')?.classList.remove('has-error');
    }
  });
  return valid;
}

function nextStep() {
  if (!validateStep(currentStep)) {
    showToast('Veuillez remplir les champs obligatoires', true);
    return;
  }
  if (currentStep < TOTAL_STEPS) showStep(currentStep + 1);
}

function prevStep() {
  if (currentStep > 1) showStep(currentStep - 1);
}

// ─── Steps (positive form) ────────────────────────────────────────────────────
function showPosStep(n) {
  document.querySelectorAll('#view-positive .form-step').forEach(s => s.classList.remove('active'));
  document.querySelector(`#view-positive .form-step[data-step="${n}"]`).classList.add('active');

  document.querySelectorAll('[data-pos-step]').forEach(s => {
    const sn = parseInt(s.dataset.posStep);
    s.classList.remove('active', 'done');
    if (sn === n) s.classList.add('active');
    else if (sn < n) s.classList.add('done');
  });

  document.getElementById('pos-btn-prev').style.display = n > 1 ? 'inline-flex' : 'none';
  document.getElementById('pos-btn-next').style.display = n < POS_TOTAL_STEPS ? 'inline-flex' : 'none';
  document.getElementById('pos-btn-submit').style.display = n === POS_TOTAL_STEPS ? 'inline-flex' : 'none';

  currentPosStep = n;
}

function validatePosStep(n) {
  const required = {
    1: ['pos-lieu'],
    2: ['pos-comport'],
  };
  let valid = true;
  (required[n] || []).forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      valid = false;
      el.closest('.field-group')?.classList.add('has-error');
    } else {
      el.closest('.field-group')?.classList.remove('has-error');
    }
  });
  return valid;
}

function nextPosStep() {
  if (!validatePosStep(currentPosStep)) {
    showToast('Veuillez remplir les champs obligatoires', true);
    return;
  }
  if (currentPosStep < POS_TOTAL_STEPS) showPosStep(currentPosStep + 1);
}

function prevPosStep() {
  if (currentPosStep > 1) showPosStep(currentPosStep - 1);
}

// ─── Submit (problem) ─────────────────────────────────────────────────────────
async function handleSubmit(e) {
  e.preventDefault();
  if (!validateStep(currentStep)) {
    showToast('Veuillez remplir les champs obligatoires', true);
    return;
  }

  const data = {
    id: Date.now(),
    type: 'probleme',
    date: document.getElementById('f-date').value,
    lieu: document.getElementById('f-lieu').value,
    antecedents: document.getElementById('f-ante').value,
    comportement: document.getElementById('f-comport').value,
    personnes: document.getElementById('f-personnes').value,
    intensite: document.getElementById('f-intensite').value,
    duree: document.getElementById('f-duree').value,
    reaction: document.getElementById('f-reaction').value,
    fonction: document.getElementById('f-fonction').value,
    commentaires: document.getElementById('f-commentaires').value,
    submittedAt: new Date().toISOString(),
  };

  const btn = document.getElementById('btn-submit');
  btn.disabled = true;
  btn.textContent = 'Envoi…';

  entries.unshift(data);
  localStorage.setItem('grille_entries', JSON.stringify(entries));
  updateEntryCount();
  await syncToSheets(data);

  showToast('Observation enregistrée !');
  resetForm();
  btn.disabled = false;
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Enregistrer';
}

function resetForm() {
  document.querySelectorAll('#view-form .chip').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.intensity-btn').forEach(b => b.classList.remove('selected'));
  ['f-lieu','f-ante','f-comport','f-intensite','f-duree','f-reaction','f-fonction'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('f-personnes').value = '';
  document.getElementById('f-commentaires').value = '';
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('f-date').value = now.toISOString().slice(0, 16);
  document.querySelectorAll('#view-form .field-group').forEach(fg => fg.classList.remove('has-error'));
  showStep(1);
}

// ─── Submit (positive) ────────────────────────────────────────────────────────
async function handlePositiveSubmit(e) {
  e.preventDefault();
  if (!validatePosStep(currentPosStep)) {
    showToast('Veuillez remplir les champs obligatoires', true);
    return;
  }

  const data = {
    id: Date.now(),
    type: 'positif',
    date: document.getElementById('pos-date').value,
    lieu: document.getElementById('pos-lieu').value,
    personnes: document.getElementById('pos-personnes').value,
    comportement: document.getElementById('pos-comport').value,
    commentaires: document.getElementById('pos-commentaires').value,
    submittedAt: new Date().toISOString(),
  };

  const btn = document.getElementById('pos-btn-submit');
  btn.disabled = true;
  btn.textContent = 'Envoi…';

  entries.unshift(data);
  localStorage.setItem('grille_entries', JSON.stringify(entries));
  updateEntryCount();
  await syncToSheets(data);

  showToast('Bon comportement enregistré !');
  resetPositiveForm();
  btn.disabled = false;
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Enregistrer';
}

function resetPositiveForm() {
  document.querySelectorAll('#view-positive .chip').forEach(c => c.classList.remove('selected'));
  ['pos-lieu', 'pos-comport'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('pos-personnes').value = '';
  document.getElementById('pos-commentaires').value = '';
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('pos-date').value = now.toISOString().slice(0, 16);
  document.querySelectorAll('#view-positive .field-group').forEach(fg => fg.classList.remove('has-error'));
  showPosStep(1);
}

// ─── Sheets sync (shared) ─────────────────────────────────────────────────────
async function syncToSheets(data) {
  const sheetsUrl = localStorage.getItem('grille_sheets_url');
  if (!sheetsUrl) return;
  try {
    await fetch(sheetsUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn('Sheets sync failed:', err);
  }
}

// ─── Views ────────────────────────────────────────────────────────────────────
function showForm() {
  document.getElementById('view-history').classList.remove('active');
  document.getElementById('view-positive').classList.remove('active');
  document.getElementById('view-form').classList.add('active');
}

function showPositiveForm() {
  document.getElementById('view-form').classList.remove('active');
  document.getElementById('view-history').classList.remove('active');
  document.getElementById('view-positive').classList.add('active');
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('pos-date').value = now.toISOString().slice(0, 16);
}

function showHistory() {
  document.getElementById('view-form').classList.remove('active');
  document.getElementById('view-positive').classList.remove('active');
  document.getElementById('view-history').classList.add('active');
  renderHistory();
}

// ─── History ──────────────────────────────────────────────────────────────────
function renderHistory() {
  const list = document.getElementById('history-list');
  const empty = document.getElementById('history-empty');
  list.innerHTML = '';

  if (!entries.length) {
    empty.classList.add('visible');
    return;
  }
  empty.classList.remove('visible');

  entries.forEach(e => {
    const dateStr = e.date
      ? new Date(e.date).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })
      : '—';
    const card = document.createElement('div');

    if (e.type === 'positif') {
      card.className = 'entry-card entry-positive';
      card.innerHTML = `
        <div class="entry-date">${dateStr}</div>
        <div class="entry-main">
          <div class="entry-behavior">${e.comportement || '—'}</div>
          <div class="entry-meta">
            ${e.lieu ? `<span class="tag tag-lieu">${e.lieu}</span>` : ''}
            <span class="tag tag-positif">Bon comportement</span>
          </div>
          ${e.commentaires ? `<div style="font-size:13px;color:var(--text-2);margin-top:4px">${e.commentaires}</div>` : ''}
        </div>
        <button class="entry-delete" onclick="deleteEntry(${e.id})" title="Supprimer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
      `;
    } else {
      const intensityClass = e.intensite?.charAt(0) ? `tag-intensite-${e.intensite.charAt(0)}` : 'tag-intensite-1';
      card.className = 'entry-card';
      card.innerHTML = `
        <div class="entry-date">${dateStr}</div>
        <div class="entry-main">
          <div class="entry-behavior">${e.comportement || '—'}</div>
          <div class="entry-meta">
            ${e.lieu ? `<span class="tag tag-lieu">${e.lieu}</span>` : ''}
            ${e.intensite ? `<span class="tag ${intensityClass}">${e.intensite}</span>` : ''}
            ${e.duree ? `<span class="tag tag-lieu">${e.duree}</span>` : ''}
            ${e.fonction ? `<span class="tag tag-lieu">${e.fonction}</span>` : ''}
          </div>
          ${e.commentaires ? `<div style="font-size:13px;color:var(--text-2);margin-top:4px">${e.commentaires}</div>` : ''}
        </div>
        <button class="entry-delete" onclick="deleteEntry(${e.id})" title="Supprimer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
      `;
    }

    list.appendChild(card);
  });
}

function deleteEntry(id) {
  entries = entries.filter(e => e.id !== id);
  localStorage.setItem('grille_entries', JSON.stringify(entries));
  updateEntryCount();
  renderHistory();
}

function updateEntryCount() {
  document.getElementById('entry-count').textContent = entries.length;
}

// ─── Export CSV ───────────────────────────────────────────────────────────────
function exportCSV() {
  const headers = ['Type','Date','Lieu','Antécédents','Comportement','Personnes','Intensité','Durée','Réaction','Fonction','Commentaires'];
  const rows = entries.map(e => [
    e.type === 'positif' ? 'Bon comportement' : 'Observation',
    e.date, e.lieu, e.antecedents || '', e.comportement,
    e.personnes || '', e.intensite || '', e.duree || '',
    e.reaction || '', e.fonction || '', e.commentaires || ''
  ].map(v => `"${(v || '').replace(/"/g, '""')}"`).join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `observations_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Google Sheets Config ─────────────────────────────────────────────────────
function showSheetsStatus() {
  const url = localStorage.getItem('grille_sheets_url');
  const existingStatus = document.getElementById('sheets-status-bar');
  if (existingStatus) existingStatus.remove();

  const bar = document.createElement('div');
  bar.id = 'sheets-status-bar';
  bar.className = `sheets-status ${url ? 'configured' : 'not-configured'}`;
  bar.onclick = openConfig;

  if (url) {
    bar.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Connecté à Google Sheets — cliquez pour modifier`;
  } else {
    bar.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> Google Sheets non configuré — cliquez pour connecter`;
  }

  const formCard = document.querySelector('#view-form .form-card');
  formCard.parentNode.insertBefore(bar, formCard);
}

function openConfig() {
  const existing = localStorage.getItem('grille_sheets_url') || '';
  document.getElementById('sheets-url').value = existing;
  document.getElementById('modal-config').classList.add('open');
}

function closeConfig() {
  document.getElementById('modal-config').classList.remove('open');
}

function saveConfig() {
  const url = document.getElementById('sheets-url').value.trim();
  if (url) {
    localStorage.setItem('grille_sheets_url', url);
    showToast('URL enregistrée !');
  } else {
    localStorage.removeItem('grille_sheets_url');
    showToast('Configuration effacée');
  }
  closeConfig();
  showSheetsStatus();
}

function handleModalClick(e) {
  if (e.target === e.currentTarget) closeConfig();
}

// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimeout;
function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.style.background = isError ? 'var(--danger)' : 'var(--text)';
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}
