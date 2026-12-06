// ============================================================
//  Urdu Script — alphabet explorer, letter flashcards, drill
// ============================================================

const SCRIPT_DATA_URL = 'data/script/urdu-alphabet.json';
const KNOWN_KEY = 'urduScript.knownLetters';

let scriptData = null;
let scriptMode = 'alphabet';
let scriptKnown = new Set();
let scriptSelectedLetter = null;

// Flashcard deck state
let deck = [];
let deckIndex = 0;
let deckFlipped = false;
let deckFilter = 'all';

// Drill state
let drillQuestion = null;
let drillScore = { right: 0, wrong: 0 };
let drillLocked = false;

// ---------- storage ----------

function loadKnown() {
  try {
    const raw = localStorage.getItem(KNOWN_KEY);
    scriptKnown = new Set(raw ? JSON.parse(raw) : []);
  } catch (e) {
    scriptKnown = new Set();
  }
}

function saveKnown() {
  try {
    localStorage.setItem(KNOWN_KEY, JSON.stringify([...scriptKnown]));
  } catch (e) { /* private mode — progress just won't persist */ }
}

// ---------- data ----------

async function ensureScriptData() {
  if (scriptData) return scriptData;
  const res = await fetch(SCRIPT_DATA_URL);
  if (!res.ok) throw new Error(`Could not load ${SCRIPT_DATA_URL}`);
  scriptData = await res.json();
  loadKnown();
  return scriptData;
}

function lettersOfFamily(familyId) {
  return scriptData.letters.filter(l => l.family === familyId);
}

// Wrap runs of Arabic-script text so Urdu glyphs get the right font and bidi isolation
function urduInline(text) {
  if (!text) return '';
  return String(text).replace(/[\u0600-\u06FF\u0750-\u077F]+/g,
    (run) => `<span class="urdu-inline" dir="rtl" lang="ur">${run}</span>`);
}

function knownCount() {
  return scriptData.letters.filter(l => scriptKnown.has(l.id)).length;
}

// ---------- entry point ----------

async function showScript() {
  const container = document.getElementById('app-container');
  container.innerHTML = '<div class="script-loading">Loading the alphabet…</div>';

  try {
    await ensureScriptData();
  } catch (err) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔤</div>
        <h2>Alphabet data missing</h2>
        <p>${SCRIPT_DATA_URL} could not be loaded. Serve the site over http (e.g. <code>python -m http.server</code>) rather than opening the file directly.</p>
      </div>`;
    return;
  }

  setActiveNav('script');
  renderScriptShell();
}

function renderScriptShell() {
  const container = document.getElementById('app-container');
  const total = scriptData.letters.length;
  const known = knownCount();

  container.innerHTML = `
    <div class="script-view">
      <div class="script-head">
        <div class="script-head-text">
          <h2>🔤 Urdu Script</h2>
          <p>${total} letters · grouped by shape family · every positional form</p>
        </div>
        <div class="script-progress">
          <div class="script-progress-label">
            <strong data-known-count>${known}</strong> of ${total} letters known
          </div>
          <div class="script-progress-bar">
            <div class="script-progress-fill" data-progress-fill style="width:${Math.round(known / total * 100)}%"></div>
          </div>
        </div>
      </div>

      <div class="mode-switch" role="tablist">
        <button class="mode-btn" data-mode="alphabet" role="tab">🗂️ Alphabet</button>
        <button class="mode-btn" data-mode="flashcards" role="tab">🎴 Flashcards</button>
        <button class="mode-btn" data-mode="drill" role="tab">🎯 Drill</button>
      </div>

      <div id="script-body"></div>

      <div class="btn-group" style="margin-top: 3rem;">
        <button class="btn btn-primary" onclick="renderLessonSelector()">← Back to Lessons</button>
      </div>
    </div>
  `;

  container.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setScriptMode(btn.dataset.mode));
  });

  setScriptMode(scriptMode);
}

function setScriptMode(mode) {
  scriptMode = mode;
  document.querySelectorAll('.mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });

  if (mode === 'alphabet') renderAlphabet();
  else if (mode === 'flashcards') {
    buildDeck();
    renderFlashcardView();
  } else if (mode === 'drill') renderDrill();
}

function refreshProgress() {
  const total = scriptData.letters.length;
  const known = knownCount();
  const counter = document.querySelector('[data-known-count]');
  const fill = document.querySelector('[data-progress-fill]');
  if (counter) counter.textContent = known;
  if (fill) fill.style.width = `${Math.round(known / total * 100)}%`;
}

// ============================================================
//  MODE 1 — Alphabet explorer
// ============================================================

function renderAlphabet() {
  const body = document.getElementById('script-body');

  body.innerHTML = `
    <div id="letter-detail">${renderLetterDetail()}</div>

    <div class="family-list">
      ${scriptData.families.map(family => {
        const letters = lettersOfFamily(family.id);
        if (letters.length === 0) return '';
        return `
          <section class="family-block">
            <div class="family-head">
              <div>
                <h3>${family.title}</h3>
                <p>${urduInline(family.summary)}</p>
              </div>
              <div class="family-sample" dir="rtl" lang="ur">${family.urdu}</div>
            </div>
            <div class="letter-tiles">
              ${letters.map(l => `
                <button class="letter-tile ${scriptKnown.has(l.id) ? 'is-known' : ''} ${scriptSelectedLetter === l.id ? 'is-active' : ''}"
                        data-letter="${l.id}">
                  <span class="letter-tile-char" dir="rtl" lang="ur">${l.char}</span>
                  <span class="letter-tile-name">${l.nameRoman}</span>
                  <span class="letter-tile-sound">${l.sound}</span>
                </button>
              `).join('')}
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;

  body.querySelectorAll('.letter-tile').forEach(tile => {
    tile.addEventListener('click', () => selectLetter(tile.dataset.letter));
  });

  bindDetailButtons();
}

function selectLetter(id) {
  scriptSelectedLetter = id;
  const detail = document.getElementById('letter-detail');
  detail.innerHTML = renderLetterDetail();
  bindDetailButtons();

  document.querySelectorAll('.letter-tile').forEach(t => {
    t.classList.toggle('is-active', t.dataset.letter === id);
  });

  detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderLetterDetail() {
  if (!scriptSelectedLetter) {
    return `
      <div class="letter-detail-empty">
        Tap any letter to see its name, sound, four positional forms, and an example word.
      </div>`;
  }

  const l = scriptData.letters.find(x => x.id === scriptSelectedLetter);
  if (!l) return '';

  const forms = [
    ['Isolated', l.forms.isolated],
    ['Initial', l.forms.initial],
    ['Medial', l.forms.medial],
    ['Final', l.forms.final]
  ];

  return `
    <div class="letter-detail-card">
      <div class="letter-detail-main">
        <div class="letter-detail-char" dir="rtl" lang="ur">${l.char}</div>
        <div class="letter-detail-meta">
          <div class="letter-detail-name" dir="rtl" lang="ur">${l.name}</div>
          <div class="letter-detail-roman">${l.nameRoman}</div>
          <div class="letter-detail-sound">
            sounds like <strong>${l.sound}</strong> <span class="ipa">/${l.ipa}/</span>
          </div>
          <div class="letter-detail-example">
            <span dir="rtl" lang="ur">${l.example.word}</span>
            <span class="roman">${l.example.roman}</span>
            <span class="meaning">— ${l.example.meaning}</span>
          </div>
          <p class="letter-detail-tip">${urduInline(l.tip)}</p>
          <div class="letter-detail-actions">
            <button class="btn btn-primary btn-sm" data-flashcard-letter="${l.id}">Practise this letter →</button>
            <button class="btn btn-secondary btn-sm ${scriptKnown.has(l.id) ? 'known-on' : ''}" data-toggle-known="${l.id}">
              ${scriptKnown.has(l.id) ? '✓ Known' : 'Mark as known'}
            </button>
          </div>
        </div>
      </div>

      <div class="forms-strip">
        ${forms.map(([label, value]) => `
          <div class="form-cell ${value ? '' : 'form-empty'}">
            <div class="form-label">${label}</div>
            <div class="form-char" dir="rtl" lang="ur">${value || '<span class="form-na">n/a</span>'}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function bindDetailButtons() {
  document.querySelectorAll('[data-toggle-known]').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleKnown(btn.dataset.toggleKnown);
      renderAlphabet();
      refreshProgress();
    });
  });

  document.querySelectorAll('[data-flashcard-letter]').forEach(btn => {
    btn.addEventListener('click', () => {
      deckFilter = 'all';
      setScriptMode('flashcards');
      jumpDeckTo(btn.dataset.flashcardLetter);
    });
  });
}

function toggleKnown(id) {
  if (scriptKnown.has(id)) scriptKnown.delete(id);
  else scriptKnown.add(id);
  saveKnown();
}

// ============================================================
//  MODE 2 — Letter flashcards
// ============================================================

function buildDeck() {
  const pool = deckFilter === 'unknown'
    ? scriptData.letters.filter(l => !scriptKnown.has(l.id))
    : scriptData.letters.slice();
  deck = pool;
  deckIndex = 0;
  deckFlipped = false;
}

function jumpDeckTo(id) {
  const idx = deck.findIndex(l => l.id === id);
  if (idx >= 0) {
    deckIndex = idx;
    deckFlipped = false;
    renderFlashcardView();
  }
}

function renderFlashcardView() {
  const body = document.getElementById('script-body');
  const total = scriptData.letters.length;
  const known = knownCount();
  const unknownCount = total - known;

  if (deck.length === 0) {
    body.innerHTML = `
      <div class="deck-empty">
        <div class="empty-state-icon">🎉</div>
        <h3>All ${total} letters marked as known</h3>
        <p>Switch the filter back to "All letters" to review them again.</p>
      </div>`;
    return;
  }

  const card = deck[deckIndex];

  body.innerHTML = `
    <div class="deck-toolbar">
      <div class="filter-group">
        <button class="chip ${deckFilter === 'all' ? 'active' : ''}" data-filter="all">All ${total}</button>
        <button class="chip ${deckFilter === 'unknown' ? 'active' : ''}" data-filter="unknown">Not yet known ${unknownCount}</button>
      </div>
      <button class="chip" data-action="shuffle">🔀 Shuffle</button>
    </div>

    <div class="script-card-wrap">
      <div class="script-card ${deckFlipped ? 'flipped' : ''}" data-action="flip" role="button" tabindex="0">
        ${deckFlipped ? renderCardBack(card) : renderCardFront(card)}
      </div>

      <div class="script-card-counter">
        Card ${deckIndex + 1} of ${deck.length}
        ${scriptKnown.has(card.id) ? '· <span class="known-pill">✓ known</span>' : ''}
      </div>

      <div class="script-card-controls">
        <button class="btn btn-secondary" data-action="prev" ${deckIndex === 0 ? 'disabled' : ''}>← Previous</button>
        <button class="btn btn-primary" data-action="flip">${deckFlipped ? 'Show letter' : 'Reveal answer'}</button>
        <button class="btn btn-secondary" data-action="next" ${deckIndex === deck.length - 1 ? 'disabled' : ''}>Next →</button>
      </div>

      <div class="script-card-footer">
        <button class="btn btn-secondary btn-sm ${scriptKnown.has(card.id) ? 'known-on' : ''}" data-action="known">
          ${scriptKnown.has(card.id) ? '✓ Known — click to unmark' : 'Mark as known'}
        </button>
        <span class="kbd-hint">← → move · space flips</span>
      </div>
    </div>
  `;

  body.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      deckFilter = btn.dataset.filter;
      buildDeck();
      renderFlashcardView();
    });
  });

  body.querySelectorAll('[data-action]').forEach(el => {
    el.addEventListener('click', () => handleCardAction(el.dataset.action));
  });
}

function renderCardFront(card) {
  return `
    <div class="card-face card-front">
      <div class="card-char" dir="rtl" lang="ur">${card.char}</div>
      <div class="card-hint">What is this letter?</div>
    </div>`;
}

function renderCardBack(card) {
  const forms = [
    ['Isolated', card.forms.isolated],
    ['Initial', card.forms.initial],
    ['Medial', card.forms.medial],
    ['Final', card.forms.final]
  ];

  return `
    <div class="card-face card-back">
      <div class="card-back-head">
        <span class="card-char-small" dir="rtl" lang="ur">${card.char}</span>
        <div>
          <div class="card-name" dir="rtl" lang="ur">${card.name}</div>
          <div class="card-roman">${card.nameRoman} · sounds like <strong>${card.sound}</strong></div>
        </div>
      </div>

      <div class="card-forms">
        ${forms.map(([label, value]) => `
          <div class="card-form ${value ? '' : 'form-empty'}">
            <div class="card-form-char" dir="rtl" lang="ur">${value || '<span class="form-na">n/a</span>'}</div>
            <div class="card-form-label">${label}</div>
          </div>
        `).join('')}
      </div>

      <div class="card-example">
        <span dir="rtl" lang="ur">${card.example.word}</span>
        <span class="roman">${card.example.roman}</span>
        <span class="meaning">${card.example.meaning}</span>
      </div>
    </div>`;
}

function handleCardAction(action) {
  if (action === 'flip') {
    deckFlipped = !deckFlipped;
    renderFlashcardView();
  } else if (action === 'next') {
    if (deckIndex < deck.length - 1) { deckIndex++; deckFlipped = false; renderFlashcardView(); }
  } else if (action === 'prev') {
    if (deckIndex > 0) { deckIndex--; deckFlipped = false; renderFlashcardView(); }
  } else if (action === 'shuffle') {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    deckIndex = 0;
    deckFlipped = false;
    renderFlashcardView();
  } else if (action === 'known') {
    toggleKnown(deck[deckIndex].id);
    refreshProgress();
    renderFlashcardView();
  }
}

// ============================================================
//  MODE 3 — Recognition drill
// ============================================================

function renderDrill() {
  const body = document.getElementById('script-body');

  if (!drillQuestion) newDrillQuestion();

  const q = drillQuestion;

  body.innerHTML = `
    <div class="drill-wrap">
      <div class="drill-stats">
        <span class="stat-right">✓ ${drillScore.right}</span>
        <span class="stat-wrong">✗ ${drillScore.wrong}</span>
      </div>

      <p class="drill-prompt">Which letter is <strong dir="rtl" lang="ur" class="drill-prompt-urdu">${q.target.name}</strong>
        — <em>${q.target.nameRoman}</em>, the sound <strong>${q.target.sound}</strong>?</p>

      <div class="drill-options">
        ${q.options.map((opt, i) => `
          <button class="drill-option" data-opt-index="${i}">
            <span dir="rtl" lang="ur">${opt.char}</span>
          </button>
        `).join('')}
      </div>

      <div class="drill-feedback" data-drill-feedback></div>

      <div class="btn-group" style="justify-content:center;">
        <button class="btn btn-secondary" data-action="skip">Skip →</button>
        <button class="btn btn-secondary" data-action="reset-drill">Reset score</button>
      </div>
    </div>
  `;

  body.querySelectorAll('[data-opt-index]').forEach(btn => {
    btn.addEventListener('click', () => answerDrill(parseInt(btn.dataset.optIndex, 10)));
  });

  body.querySelector('[data-action="skip"]').addEventListener('click', () => {
    drillQuestion = null;
    renderDrill();
  });

  body.querySelector('[data-action="reset-drill"]').addEventListener('click', () => {
    drillScore = { right: 0, wrong: 0 };
    drillQuestion = null;
    renderDrill();
  });
}

function newDrillQuestion() {
  const letters = scriptData.letters;
  const target = letters[Math.floor(Math.random() * letters.length)];

  // Prefer confusable letters: same shape family first, then anything.
  const sameFamily = letters.filter(l => l.id !== target.id && l.family === target.family);
  const others = letters.filter(l => l.id !== target.id && l.family !== target.family);

  const distractors = [];
  const famPool = sameFamily.slice();
  while (distractors.length < Math.min(2, famPool.length)) {
    distractors.push(famPool.splice(Math.floor(Math.random() * famPool.length), 1)[0]);
  }
  const otherPool = others.slice();
  while (distractors.length < 3 && otherPool.length) {
    distractors.push(otherPool.splice(Math.floor(Math.random() * otherPool.length), 1)[0]);
  }

  const options = [target, ...distractors];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  drillQuestion = { target, options };
  drillLocked = false;
}

function answerDrill(index) {
  if (drillLocked) return;
  drillLocked = true;

  const q = drillQuestion;
  const chosen = q.options[index];
  const correct = chosen.id === q.target.id;

  if (correct) drillScore.right++;
  else drillScore.wrong++;

  document.querySelectorAll('.drill-option').forEach((btn, i) => {
    const opt = q.options[i];
    if (opt.id === q.target.id) btn.classList.add('correct');
    else if (i === index) btn.classList.add('incorrect');
    btn.disabled = true;
  });

  const fb = document.querySelector('[data-drill-feedback]');
  fb.innerHTML = correct
    ? `<span class="fb-right">✓ Correct — ${q.target.nameRoman}, ${q.target.sound}</span>`
    : `<span class="fb-wrong">✗ That is ${chosen.nameRoman} (${chosen.sound}). The answer is ${q.target.nameRoman} (${q.target.sound}).</span>`;

  document.querySelector('.stat-right').textContent = `✓ ${drillScore.right}`;
  document.querySelector('.stat-wrong').textContent = `✗ ${drillScore.wrong}`;

  setTimeout(() => {
    if (scriptMode !== 'drill') return;
    drillQuestion = null;
    renderDrill();
  }, correct ? 900 : 2200);
}

// ============================================================
//  Keyboard shortcuts
// ============================================================

document.addEventListener('keydown', (e) => {
  if (scriptMode !== 'flashcards' || !document.querySelector('.script-card')) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;

  if (e.key === 'ArrowRight') { e.preventDefault(); handleCardAction('next'); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); handleCardAction('prev'); }
  else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); handleCardAction('flip'); }
});
