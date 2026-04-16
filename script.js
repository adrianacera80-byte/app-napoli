/* ═══════════════════════════════════════════════════
   AIDI EDICOLANTE — script.js
   ═══════════════════════════════════════════════════ */

'use strict';

/* ── CONFIGURAZIONE GOOGLE SHEETS ─────────────────── */
// Sostituisci la scritta qui sotto con l'URL lunghissimo che ti ha dato Google Script.
// Lascia intatte le virgolette " " all'inizio e alla fine!
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyrzqRaz0lKgFMhsY5GX8hZ0067v4t6JdAitVI1HgnJxZhKJtYXztAIUVAIEVHVE4yJOA/exec";


/* ── SUGGESTION DATA (I suggerimenti a comparsa) ──── */
const TIPS_DATA = {
  tips1: [
    'Tra i vicoli del centro storico...',
    'Nei ricordi di mia nonna...',
    'Sotto i tavolini dei bar...',
    'Nel profumo del caffè la mattina...',
    'Tra i colori del mercato...',
    'Nel rumore di Spaccanapoli...',
  ],
  tips2: [
    'Perché è cambiata troppo in fretta...',
    'Perché non mi riconosco più nei suoi luoghi...',
    'Perché le persone se ne vanno...',
    'Perché sento che qualcosa si è perduto...',
    'Perché la città appartiene a tutti...',
    'Perché la amo nonostante tutto...',
  ],
};

function initTips(containerId, items) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;

  items.forEach((text, i) => {
    const div = document.createElement('div');
    div.className = 'tip' + (i === 0 ? ' on' : '');
    div.textContent = text;
    wrap.appendChild(div);
  });

  let current = 0;
  setInterval(() => {
    const nodes = wrap.querySelectorAll('.tip');
    nodes[current].classList.remove('on');
    current = (current + 1) % nodes.length;
    nodes[current].classList.add('on');
  }, 3300);
}

/* ── SCREEN NAVIGATION & SALVATAGGIO SILENZIOSO ───── */
let currentScreen = 1;

function go(n) {
  // Validazione: non fa andare avanti se il campo è vuoto
  if (n === 2 && !getVal('a1')) { triggerShake('card1', 'a1'); return; }
  if (n === 3 && !getVal('a2')) { triggerShake('card2', 'a2'); return; }

  // LA MAGIA: Appena l'utente supera la schermata 2, salviamo i dati di nascosto!
  if (n === 3) {
    inviaDatiInBackground('');
  }

  // Cambio schermata visivo
  document.getElementById('s' + currentScreen).classList.remove('active');
  document.getElementById('s' + n).classList.add('active');
  currentScreen = n;

  // Riporta la visuale in alto
  document.getElementById('app').scrollTo({ top: 0, behavior: 'instant' });
}

/* ── FUNZIONI DI INVIO DATI A GOOGLE SHEETS ───────── */

// Invia i dati in modo invisibile senza bloccare l'utente
function inviaDatiInBackground(emailStr) {
  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === "INCOLLA_QUI_IL_TUO_URL") return;
  
  const formData = new FormData();
  formData.append('risposta1', getVal('a1'));
  formData.append('risposta2', getVal('a2'));
  formData.append('email', emailStr);

  fetch(GOOGLE_SCRIPT_URL, { 
    method: 'POST', 
    mode: 'no-cors', 
    body: formData 
  }).catch(err => console.log("Errore invio silenzioso:", err));
}

// Quando l'utente decide di lasciare l'email
function submitEmail() {
  const inp = document.getElementById('emailInput');
  const val = (inp.value || '').trim();
  const valid = val.length > 4 && val.includes('@') && val.split('@')[1]?.includes('.');

  if (!valid) {
    inp.classList.add('err');
    inp.focus();
    setTimeout(() => inp.classList.remove('err'), 650);
    return;
  }

  // Animazione bottone
  const btn = document.querySelector('#s4 .btn--red');
  btn.textContent = "INVIO IN CORSO... ⏳";
  btn.style.pointerEvents = "none";
  btn.style.opacity = "0.7";

  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === "INCOLLA_QUI_IL_TUO_URL") {
    // Se non hai ancora messo l'URL, va avanti lo stesso per farti testare la grafica
    setTimeout(() => go(5), 500);
    return;
  }

  const formData = new FormData();
  formData.append('risposta1', getVal('a1'));
  formData.append('risposta2', getVal('a2'));
  formData.append('email', val);

  fetch(GOOGLE_SCRIPT_URL, { 
    method: 'POST', 
    mode: 'no-cors', 
    body: formData 
  })
  .then(() => {
    go(5); // Va alla schermata finale di successo
  })
  .catch(error => {
    alert("C'è stato un errore di connessione. Riprova.");
    btn.textContent = "INVIAMI L'EDIZIONE 0 ✓";
    btn.style.pointerEvents = "auto";
    btn.style.opacity = "1";
  });
}

/* ── HELPERS ──────────────────────────────────────── */
function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function triggerShake(cardId, focusId) {
  const card = document.getElementById(cardId);
  if (!card) return;
  card.classList.remove('shake');
  void card.offsetWidth; 
  card.classList.add('shake');
  setTimeout(() => card.classList.remove('shake'), 450);
  document.getElementById(focusId)?.focus();
}

/* ── KEYBOARD / VIEWPORT HANDLING (per cellulari) ── */
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', () => {
    const focused = document.activeElement;
    if (focused && (focused.tagName === 'TEXTAREA' || focused.tagName === 'INPUT')) {
      setTimeout(
        () => focused.scrollIntoView({ block: 'center', behavior: 'smooth' }),
        80
      );
    }
  });
}

/* ── BOOT (Avvio animazioni scritte) ─────────────── */
initTips('tips1', TIPS_DATA.tips1);
initTips('tips2', TIPS_DATA.tips2);