/* ═══════════════════════════════════════════════════════════
   HumanizAI — Frontend
   ═══════════════════════════════════════════════════════════ */

// ── Estado global ──────────────────────────────────────────
const state = {
  level:    'moderado',
  language: 'es',
  loading:  false,
  output:   ''
};

const MAX_CHARS = 12000;

// ── Referencias al DOM ─────────────────────────────────────
const inputText      = document.getElementById('inputText');
const outputText     = document.getElementById('outputText');
const outputArea     = document.getElementById('outputArea');
const outputPlaceholder = document.getElementById('outputPlaceholder');
const outputLoading  = document.getElementById('outputLoading');
const humanizeBtn    = document.getElementById('humanizeBtn');
const clearBtn       = document.getElementById('clearBtn');
const pasteBtn       = document.getElementById('pasteBtn');
const copyBtn        = document.getElementById('copyBtn');
const themeToggle    = document.getElementById('themeToggle');
const languageSelect = document.getElementById('language');
const inputCount     = document.getElementById('inputCount');
const outputCount    = document.getElementById('outputCount');
const charCount      = document.getElementById('charCount');
const charBarFill    = document.getElementById('charBarFill');
const statsBar       = document.getElementById('statsBar');
const statOrigWords  = document.getElementById('statOrigWords');
const statHumWords   = document.getElementById('statHumWords');
const statLevel      = document.getElementById('statLevel');
const statCache      = document.getElementById('statCache');
const toast          = document.getElementById('toast');
const pills          = document.querySelectorAll('.pill');

// ── Inicialización ─────────────────────────────────────────
(function init() {
  // Cargar preferencias guardadas
  const savedTheme    = localStorage.getItem('hai-theme') || 'dark';
  const savedLevel    = localStorage.getItem('hai-level') || 'moderado';
  const savedLanguage = localStorage.getItem('hai-language') || 'es';

  applyTheme(savedTheme);
  setLevel(savedLevel);
  languageSelect.value = savedLanguage;
  state.language = savedLanguage;

  // Event listeners
  inputText.addEventListener('input', onInputChange);
  humanizeBtn.addEventListener('click', humanize);
  clearBtn.addEventListener('click', clearInput);
  pasteBtn.addEventListener('click', pasteFromClipboard);
  copyBtn.addEventListener('click', copyToClipboard);
  themeToggle.addEventListener('click', toggleTheme);
  languageSelect.addEventListener('change', onLanguageChange);

  pills.forEach(pill => {
    pill.addEventListener('click', () => setLevel(pill.dataset.level));
  });

  // Habilitar/deshabilitar botón según contenido
  updateHumanizeBtnState();
})();

// ── Cambio en el textarea de entrada ──────────────────────
function onInputChange() {
  const len   = inputText.value.length;
  const words = countWords(inputText.value);

  // Contador de palabras
  inputCount.textContent = `${words} palabra${words !== 1 ? 's' : ''}`;

  // Barra de caracteres
  const pct = (len / MAX_CHARS) * 100;
  charBarFill.style.width = `${Math.min(pct, 100)}%`;
  charBarFill.className   = 'char-bar__fill' +
    (pct >= 100 ? ' limit' : pct >= 80 ? ' warn' : '');

  // Contador de caracteres
  charCount.textContent = `${len.toLocaleString()} / ${MAX_CHARS.toLocaleString()}`;

  updateHumanizeBtnState();
}

// ── Selección de nivel ─────────────────────────────────────
function setLevel(level) {
  if (!['leve', 'moderado', 'agresivo'].includes(level)) return;
  state.level = level;
  localStorage.setItem('hai-level', level);

  pills.forEach(pill => {
    const active = pill.dataset.level === level;
    pill.classList.toggle('active', active);
    pill.setAttribute('aria-checked', String(active));
  });
}

// ── Cambio de idioma ───────────────────────────────────────
function onLanguageChange() {
  state.language = languageSelect.value;
  localStorage.setItem('hai-language', state.language);
}

// ── Tema ───────────────────────────────────────────────────
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('hai-theme', theme);
}

// ── Pegar desde portapapeles ───────────────────────────────
async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    if (!text.trim()) { showToast('El portapapeles está vacío', 'error'); return; }
    inputText.value = text.slice(0, MAX_CHARS);
    onInputChange();
    showToast('✓ Texto pegado');
  } catch {
    showToast('No se pudo acceder al portapapeles', 'error');
  }
}

// ── Limpiar ────────────────────────────────────────────────
function clearInput() {
  inputText.value = '';
  onInputChange();
  showOutput('placeholder');
  state.output = '';
  copyBtn.disabled = true;
  outputCount.textContent = '0 palabras';
  statsBar.style.display = 'none';
}

// ── Copiar resultado ───────────────────────────────────────
async function copyToClipboard() {
  if (!state.output) return;
  try {
    await navigator.clipboard.writeText(state.output);
    const original = copyBtn.innerHTML;
    copyBtn.innerHTML = '✓ Copiado';
    copyBtn.style.color = 'var(--success)';
    setTimeout(() => {
      copyBtn.innerHTML = original;
      copyBtn.style.color = '';
    }, 2000);
    showToast('✓ Texto copiado al portapapeles', 'success');
  } catch {
    showToast('No se pudo copiar', 'error');
  }
}

// ── Humanizar ──────────────────────────────────────────────
async function humanize() {
  const text = inputText.value.trim();
  if (!text || state.loading) return;

  if (text.length < 20) {
    showToast('El texto es demasiado corto (mínimo 20 caracteres)', 'error');
    return;
  }

  state.loading = true;
  humanizeBtn.disabled = true;
  humanizeBtn.classList.add('loading');
  copyBtn.disabled = true;
  showOutput('loading');

  try {
    const res = await fetch('/api/humanize', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        text,
        level:    state.level,
        language: state.language
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || `Error ${res.status}`);
    }

    state.output = data.humanizedText;

    // Mostrar resultado
    outputText.textContent = data.humanizedText;
    showOutput('text');

    // Contador de palabras del resultado
    const words = countWords(data.humanizedText);
    outputCount.textContent = `${words} palabra${words !== 1 ? 's' : ''}`;

    // Stats bar
    const levelNames = { leve: 'Sutil', moderado: 'Moderado', agresivo: 'Agresivo' };
    statOrigWords.textContent = data.stats.originalWords.toLocaleString();
    statHumWords.textContent  = data.stats.humanizedWords.toLocaleString();
    statLevel.textContent     = levelNames[data.stats.level] || data.stats.level;
    statCache.textContent     = data.stats.model || 'gemini-2.0-flash';
    statsBar.style.display = 'flex';

    copyBtn.disabled = false;
    showToast('✓ Texto humanizado correctamente', 'success');

  } catch (err) {
    showOutput('placeholder');
    showToast(err.message || 'Error desconocido. Intenta de nuevo.', 'error');
    console.error('[HumanizAI]', err);
  } finally {
    state.loading = false;
    humanizeBtn.disabled = false;
    humanizeBtn.classList.remove('loading');
    updateHumanizeBtnState();
  }
}

// ── Helpers ────────────────────────────────────────────────

function countWords(str) {
  return str.trim().split(/\s+/).filter(Boolean).length;
}

function updateHumanizeBtnState() {
  const len = inputText.value.trim().length;
  humanizeBtn.disabled = len < 20 || len > MAX_CHARS || state.loading;
}

function showOutput(mode) {
  outputPlaceholder.style.display = mode === 'placeholder' ? 'flex'  : 'none';
  outputLoading.style.display     = mode === 'loading'     ? 'flex'  : 'none';
  outputText.style.display        = mode === 'text'        ? 'block' : 'none';
}

let toastTimer = null;
function showToast(msg, type = '') {
  toast.textContent = msg;
  toast.className   = 'toast' + (type ? ` ${type}` : '');
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}
