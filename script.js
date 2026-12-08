/* =========================================================
   KONFIGURASI UTAMA (Ubah di sini sesuai kebutuhan)
   ========================================================= */
const MAX_TIME_SECONDS = 180; // Batas waktu maksimal permainan dalam detik (default: 180 = 3 menit)
const ADMIN_PIN = '1234';     // PIN panitia/admin untuk reset papan peringkat
const STORAGE_KEY_LEADERBOARD = 'ragam_budaya_nusantara_leaderboard_v1';
const STORAGE_KEY_SOUND = 'ragam_budaya_nusantara_sound_v1';

/* =========================================================
   STATE APLIKASI
   ========================================================= */
const state = {
  player: null,            // { nama, prodi, angkatan, identityKey }
  shuffledCategories: [],  // 6 kategori yang diacak untuk gacha
  selectedCategory: null,  // objek kategori terpilih
  gachaLocked: false,

  nameCards: [],           // 8 item (diacak) untuk bank nama
  imageCards: [],          // 8 item (diacak) untuk kartu gambar
  assignments: {},         // { [imageItemId]: nameItemId }
  selectedNameId: null,    // untuk mode tap di HP/desktop

  timerInterval: null,
  elapsedSeconds: 0,
  gameFinished: false,

  lastFinishedEntryId: null,
  lastReviewData: null,    // { category, items, assignments, score, timeSeconds }
  soundEnabled: true,
  confettiFrameId: null
};

/* =========================================================
   UTILITAS UMUM
   ========================================================= */
const $ = (id) => document.getElementById(id);

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function makeIdentityKey(nama, prodi, angkatan) {
  return `${nama.trim().replace(/\s+/g, ' ').toLowerCase()}|${prodi.trim().toLowerCase()}|${String(angkatan).trim()}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* =========================================================
   EFEK SUARA SEDERHANA (Web Audio API — tanpa file luar)
   ========================================================= */
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.12, type = 'sine', volume = 0.12, delay = 0) {
  if (!state.soundEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

const SFX = {
  click() {
    playTone(520, 0.07, 'triangle', 0.1);
  },
  flip() {
    playTone(340, 0.08, 'sine', 0.1, 0);
    playTone(580, 0.11, 'triangle', 0.1, 0.06);
  },
  tick() {
    playTone(440, 0.1, 'sine', 0.12);
  },
  go() {
    playTone(587, 0.1, 'triangle', 0.14, 0);
    playTone(880, 0.22, 'triangle', 0.15, 0.09);
  },
  place() {
    playTone(620, 0.08, 'triangle', 0.11);
  },
  unplace() {
    playTone(360, 0.08, 'sine', 0.09);
  },
  finish(score) {
    if (score === 8) {
      [523, 659, 784, 1046].forEach((n, idx) => playTone(n, 0.22, 'triangle', 0.14, idx * 0.1));
    } else if (score >= 5) {
      [440, 554, 659].forEach((n, idx) => playTone(n, 0.18, 'triangle', 0.12, idx * 0.1));
    } else {
      [392, 349, 330].forEach((n, idx) => playTone(n, 0.18, 'sine', 0.1, idx * 0.11));
    }
  }
};

function updateSoundUI() {
  $('sound-icon').textContent = state.soundEnabled ? '🔊' : '🔇';
  $('sound-label').textContent = state.soundEnabled ? 'Suara On' : 'Suara Off';
}

/* =========================================================
   LOCAL STORAGE (PAPAN PERINGKAT)
   ========================================================= */
function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LEADERBOARD);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLeaderboard(entries) {
  try {
    localStorage.setItem(STORAGE_KEY_LEADERBOARD, JSON.stringify(entries));
  } catch (err) {
    console.error('Gagal menyimpan ke localStorage:', err);
  }
}

function sortLeaderboard(entries) {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
    return (a.timestamp || 0) - (b.timestamp || 0);
  });
}

function findPlayerEntry(identityKey) {
  const entries = loadLeaderboard();
  return entries.find((e) => e.identityKey === identityKey) || null;
}

/* =========================================================
   NAVIGASI LAYAR
   ========================================================= */
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach((sec) => {
    sec.classList.toggle('active', sec.id === screenId);
  });
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

function showFormAlert(message, isInfo = false) {
  const box = $('form-alert');
  box.textContent = message;
  box.classList.remove('hidden', 'alert-info');
  if (isInfo) box.classList.add('alert-info');
}

function hideFormAlert() {
  $('form-alert').classList.add('hidden');
}

/* =========================================================
   LAYAR 1: HALAMAN AWAL
   ========================================================= */
function initHomeForm() {
  $('home-time-limit').textContent = MAX_TIME_SECONDS;
  $('game-timer-max').textContent = `/ ${formatTime(MAX_TIME_SECONDS)}`;

  const prodiSelect = $('select-prodi');
  const filterProdi = $('filter-prodi');
  window.PRODI_LIST.forEach((p) => {
    prodiSelect.add(new Option(p, p));
    filterProdi.add(new Option(p, p));
  });

  const angkatanSelect = $('select-angkatan');
  window.ANGKATAN_LIST.forEach((a) => {
    angkatanSelect.add(new Option(a, a));
  });

  const filterCat = $('filter-category');
  window.GAME_CATEGORIES.forEach((c) => {
    filterCat.add(new Option(c.name, c.id));
  });

  $('player-form').addEventListener('submit', (e) => {
    e.preventDefault();
    hideFormAlert();

    const nama = $('input-nama').value.trim().replace(/\s+/g, ' ');
    const prodi = $('select-prodi').value;
    const angkatan = $('select-angkatan').value;

    if (!nama || !prodi || !angkatan) {
      showFormAlert('Yuk lengkapi Nama, Prodi, dan Angkatan dulu ya sebelum main!');
      return;
    }

    const identityKey = makeIdentityKey(nama, prodi, angkatan);
    const existing = findPlayerEntry(identityKey);

    if (existing) {
      SFX.click();
      showFormAlert('Kamu udah pernah main nih, cek posisimu di papan peringkat ya!', true);
      state.lastFinishedEntryId = existing.id;
      state.lastReviewData = null;

      setTimeout(() => {
        openResultsScreen(false);
      }, 1100);
      return;
    }

    SFX.click();
    state.player = { nama, prodi, angkatan, identityKey };
    startGachaScreen();
  });

  $('btn-open-leaderboard').addEventListener('click', () => {
    SFX.click();
    state.lastReviewData = null;
    openResultsScreen(false);
  });
}

/* =========================================================
   LAYAR 2: GACHA KARTU
   ========================================================= */
function startGachaScreen() {
  state.gachaLocked = false;
  state.selectedCategory = null;
  state.shuffledCategories = shuffleArray(window.GAME_CATEGORIES);

  $('gacha-subtitle').textContent = `Halo ${state.player.nama}! Pilih 1 dari 6 kartu misteri di bawah buat nentuin kategori budayamu.`;

  const grid = $('gacha-grid');
  grid.innerHTML = '';

  state.shuffledCategories.forEach((cat, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gacha-card';
    btn.setAttribute('role', 'listitem');
    btn.setAttribute('aria-label', `Kartu misteri nomor ${index + 1}`);
    btn.innerHTML = `
      <div class="gacha-card-inner">
        <div class="gacha-face gacha-front">
          <div class="gacha-qmark">?</div>
          <div class="gacha-front-label">Kartu #${index + 1}</div>
        </div>
        <div class="gacha-face gacha-back" style="background-color: ${cat.accent};">
          <div class="gacha-back-icon" aria-hidden="true">${cat.icon}</div>
          <div class="gacha-back-title">${escapeHtml(cat.name)}</div>
        </div>
      </div>
    `;

    btn.addEventListener('click', () => handleGachaPick(index));
    grid.appendChild(btn);
  });

  showScreen('screen-gacha');
}

function handleGachaPick(chosenIndex) {
  if (state.gachaLocked) return;
  state.gachaLocked = true;
  state.selectedCategory = state.shuffledCategories[chosenIndex];

  SFX.flip();

  const cards = Array.from(document.querySelectorAll('#gacha-grid .gacha-card'));
  cards.forEach((card, idx) => {
    card.disabled = true;
    if (idx === chosenIndex) {
      card.classList.add('flipped', 'chosen');
    }
  });

  // Buka kartu lainnya dengan tampilan redup agar pemain tahu isinya
  setTimeout(() => {
    cards.forEach((card, idx) => {
      if (idx !== chosenIndex) {
        card.classList.add('flipped', 'dimmed');
      }
    });
  }, 480);

  // Munculkan Popup 1: Reveal Tema + Hitung Mundur
  setTimeout(() => {
    openRevealPopup(state.selectedCategory);
  }, 1300);
}

/* =========================================================
   POPUP 1: REVEAL TEMA + HITUNG MUNDUR
   ========================================================= */
function openRevealPopup(category) {
  const overlay = $('popup-reveal');
  const themeStage = $('reveal-theme-stage');
  const countdownStage = $('reveal-countdown-stage');
  const countEl = $('countdown-number');

  $('reveal-icon').textContent = category.icon;
  $('reveal-category-name').textContent = category.name;
  $('reveal-cheer').textContent = category.cheer;

  themeStage.classList.remove('hidden');
  countdownStage.classList.add('hidden');
  overlay.classList.remove('hidden');

  // Tahan ~2 detik lalu hitung mundur 3 ... 2 ... 1 ... MULAI!
  const steps = ['3', '2', '1', 'MULAI!'];

  setTimeout(() => {
    themeStage.classList.add('hidden');
    countdownStage.classList.remove('hidden');

    steps.forEach((label, idx) => {
      setTimeout(() => {
        // Re-trigger animasi zoomPop
        countEl.classList.remove('go-text');
        countEl.style.animation = 'none';
        void countEl.offsetWidth;
        countEl.style.animation = '';

        countEl.textContent = label;
        if (label === 'MULAI!') {
          countEl.classList.add('go-text');
          SFX.go();
        } else {
          SFX.tick();
        }
      }, idx * 850);
    });

    // Setelah MULAI!, masuk Layar 3 dan baru mulai timer
    setTimeout(() => {
      overlay.classList.add('hidden');
      startMatchingGame(category);
    }, steps.length * 850 + 50);
  }, 2000);
}

/* =========================================================
   LAYAR 3: PERMAINAN PENCOCOKAN
   ========================================================= */
function startMatchingGame(category) {
  state.nameCards = shuffleArray(category.items);
  state.imageCards = shuffleArray(category.items);
  state.assignments = {};
  state.selectedNameId = null;
  state.elapsedSeconds = 0;
  state.gameFinished = false;

  $('game-category-badge').textContent = `${category.icon} ${category.name}`;
  $('game-category-badge').style.backgroundColor = category.accent;
  $('game-category-title').textContent = 'Cocokkan Nama & Gambarnya!';

  renderNameBank();
  renderImageGrid();
  updateGameProgress();
  updateTimerDisplay();

  showScreen('screen-game');
  startGameTimer();
}

function getAssignedNameIds() {
  return new Set(Object.values(state.assignments));
}

function renderNameBank() {
  const bank = $('name-bank');
  const assignedIds = getAssignedNameIds();
  const remaining = state.nameCards.filter((item) => !assignedIds.has(item.id));

  bank.innerHTML = '';

  if (remaining.length === 0) {
    bank.innerHTML = '<div class="bank-empty-msg">Semua kartu nama sudah terpasang! Cek lagi lalu klik Kirim Jawaban ✅</div>';
  } else {
    remaining.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'name-chip';
      if (state.selectedNameId === item.id) {
        chip.classList.add('selected');
      }
      chip.textContent = item.name;
      chip.draggable = true;
      chip.dataset.itemId = item.id;

      // Mode tap / klik (nyaman di HP dan laptop)
      chip.addEventListener('click', () => {
        if (state.gameFinished) return;
        SFX.click();
        state.selectedNameId = state.selectedNameId === item.id ? null : item.id;
        renderNameBank();
        updateTapReadyState();
      });

      // Mode drag & drop
      chip.addEventListener('dragstart', (e) => {
        if (state.gameFinished) {
          e.preventDefault();
          return;
        }
        chip.classList.add('dragging');
        e.dataTransfer.setData('text/plain', item.id);
        e.dataTransfer.effectAllowed = 'move';
        state.selectedNameId = item.id;
      });

      chip.addEventListener('dragend', () => {
        chip.classList.remove('dragging');
      });

      bank.appendChild(chip);
    });
  }

  updateSelectedIndicator();
}

function updateSelectedIndicator() {
  const indicator = $('selected-indicator');
  if (state.selectedNameId) {
    const found = state.nameCards.find((i) => i.id === state.selectedNameId);
    if (found) {
      $('selected-name-text').textContent = found.name;
      indicator.classList.remove('hidden');
      return;
    }
  }
  indicator.classList.add('hidden');
}

function renderImageGrid() {
  const grid = $('image-grid');
  grid.innerHTML = '';

  state.imageCards.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.dataset.imageId = item.id;

    const assignedNameId = state.assignments[item.id];
    const assignedItem = assignedNameId
      ? state.nameCards.find((n) => n.id === assignedNameId)
      : null;

    card.innerHTML = `
      <div class="photo-frame">
        <img src="${escapeHtml(item.image)}" alt="Foto budaya nomor ${index + 1}" loading="eager" />
      </div>
      <div class="drop-slot" role="button" tabindex="0" aria-label="Slot pasangan untuk foto ${index + 1}">
        ${
          assignedItem
            ? `<div class="assigned-pill">
                 <span>${escapeHtml(assignedItem.name)}</span>
                 <button type="button" class="btn-unassign" aria-label="Lepas ${escapeHtml(assignedItem.name)}" title="Lepas pasangan">✕</button>
               </div>`
            : `<div class="drop-placeholder">Taruh / tap nama di sini</div>`
        }
      </div>
    `;

    // Fallback jika gambar gagal dimuat
    const imgEl = card.querySelector('img');
    imgEl.addEventListener('error', () => {
      const frame = card.querySelector('.photo-frame');
      frame.innerHTML = `
        <div class="photo-fallback">
          <span aria-hidden="true">🖼️</span>
          <div>${escapeHtml(item.name)}</div>
        </div>
      `;
    });

    // Event drag & drop pada seluruh kartu gambar
    card.addEventListener('dragover', (e) => {
      if (state.gameFinished) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      card.classList.add('drag-over');
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });

    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      if (state.gameFinished) return;
      const draggedNameId = e.dataTransfer.getData('text/plain') || state.selectedNameId;
      if (draggedNameId) {
        assignNameToImage(draggedNameId, item.id);
      }
    });

    // Event klik/tap pada slot atau kartu
    const slot = card.querySelector('.drop-slot');
    const unassignBtn = card.querySelector('.btn-unassign');

    if (unassignBtn) {
      unassignBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.gameFinished) return;
        unassignImage(item.id);
      });
    }

    const handleCardTap = () => {
      if (state.gameFinished) return;
      if (state.selectedNameId) {
        assignNameToImage(state.selectedNameId, item.id);
      } else if (state.assignments[item.id]) {
        unassignImage(item.id);
      }
    };

    card.addEventListener('click', handleCardTap);
    slot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardTap();
      }
    });

    grid.appendChild(card);
  });

  updateTapReadyState();
}

function updateTapReadyState() {
  const hasSelection = Boolean(state.selectedNameId);
  document.querySelectorAll('#image-grid .photo-card').forEach((card) => {
    card.classList.toggle('tap-ready', hasSelection);
  });
}

function assignNameToImage(nameId, imageId) {
  // Jika nameId sebelumnya ada di slot lain, kosongkan dulu
  Object.keys(state.assignments).forEach((k) => {
    if (state.assignments[k] === nameId) {
      delete state.assignments[k];
    }
  });

  state.assignments[imageId] = nameId;
  state.selectedNameId = null;

  SFX.place();
  renderNameBank();
  renderImageGrid();
  updateGameProgress();
}

function unassignImage(imageId) {
  if (!state.assignments[imageId]) return;
  delete state.assignments[imageId];
  SFX.unplace();
  renderNameBank();
  renderImageGrid();
  updateGameProgress();
}

function updateGameProgress() {
  const count = Object.keys(state.assignments).length;
  $('game-progress').textContent = `${count}/${state.imageCards.length}`;
}

/* =========================================================
   TIMER PERMAINAN
   ========================================================= */
function startGameTimer() {
  stopGameTimer();
  state.elapsedSeconds = 0;
  updateTimerDisplay();

  state.timerInterval = setInterval(() => {
    state.elapsedSeconds += 1;
    updateTimerDisplay();

    if (state.elapsedSeconds >= MAX_TIME_SECONDS) {
      stopGameTimer();
      finishGame(true);
    }
  }, 1000);
}

function stopGameTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function updateTimerDisplay() {
  $('game-timer').textContent = formatTime(state.elapsedSeconds);
  const remaining = MAX_TIME_SECONDS - state.elapsedSeconds;
  $('timer-chip').classList.toggle('warning', remaining <= 30);
}

/* =========================================================
   SUBMIT & POPUP 2: PERMAINAN SELESAI
   ========================================================= */
function initSubmitButton() {
  $('btn-submit-answers').addEventListener('click', () => {
    if (state.gameFinished) return;
    SFX.click();

    const filledCount = Object.keys(state.assignments).length;
    if (filledCount < state.imageCards.length) {
      openConfirmModal(
        'Masih Ada yang Kosong! 🤔',
        'Yakin mau kirim? Masih ada yang kosong lho.',
        () => finishGame(false)
      );
    } else {
      finishGame(false);
    }
  });
}

function finishGame(isTimeout) {
  if (state.gameFinished) return;
  state.gameFinished = true;
  stopGameTimer();
  closeConfirmModal();

  const totalItems = state.imageCards.length;
  let score = 0;
  state.imageCards.forEach((item) => {
    if (state.assignments[item.id] === item.id) {
      score += 1;
    }
  });

  const finalTime = Math.min(state.elapsedSeconds, MAX_TIME_SECONDS);

  // Simpan hasil ke localStorage
  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    identityKey: state.player.identityKey,
    nama: state.player.nama,
    prodi: state.player.prodi,
    angkatan: state.player.angkatan,
    categoryId: state.selectedCategory.id,
    categoryName: state.selectedCategory.name,
    score,
    maxScore: totalItems,
    timeSeconds: finalTime,
    timestamp: Date.now()
  };

  const entries = loadLeaderboard();
  entries.push(entry);
  saveLeaderboard(entries);

  state.lastFinishedEntryId = entry.id;
  state.lastReviewData = {
    category: state.selectedCategory,
    items: state.selectedCategory.items,
    assignments: { ...state.assignments },
    score,
    maxScore: totalItems,
    timeSeconds: finalTime
  };

  // Tampilkan Popup 2
  showFinishPopup(score, totalItems, finalTime, isTimeout);
}

function showFinishPopup(score, maxScore, timeSeconds, isTimeout) {
  SFX.finish(score);

  $('finish-score').textContent = `${score}/${maxScore}`;
  $('finish-time').textContent = formatTime(timeSeconds);

  const reasonEl = $('finish-reason');
  reasonEl.classList.toggle('hidden', !isTimeout);

  let comment = '';
  let emoji = '🎉';
  if (score === maxScore) {
    comment = 'Sempurna! Kamu emang anak Nusantara sejati!';
    emoji = '🏆';
  } else if (score >= 5) {
    comment = 'Mantul! Dikit lagi jadi master budaya.';
    emoji = '🌟';
  } else {
    comment = 'Gak papa, belajar dulu yuk. Cek jawabannya di bawah!';
    emoji = '📚';
  }

  $('finish-badge').textContent = emoji;
  $('finish-comment').textContent = comment;
  $('popup-finish').classList.remove('hidden');

  // Konfeti HANYA untuk skor 8/8
  if (score === maxScore && !prefersReducedMotion()) {
    launchConfetti();
  }
}

/* =========================================================
   KONFETI (KHUSUS SKOR 8/8)
   ========================================================= */
function launchConfetti() {
  const canvas = $('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#D62828', '#FFDE59', '#86EFAC', '#D8B4FE', '#F4B400', '#FFFFFF'];
  const pieces = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height * 0.7,
    w: 8 + Math.random() * 8,
    h: 5 + Math.random() * 7,
    vx: (Math.random() - 0.5) * 3.5,
    vy: 2.5 + Math.random() * 4.5,
    angle: Math.random() * Math.PI * 2,
    vAngle: (Math.random() - 0.5) * 0.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  const startTime = performance.now();
  const duration = 3600;

  function frame(now) {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.vAngle;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    if (elapsed < duration) {
      state.confettiFrameId = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      state.confettiFrameId = null;
    }
  }

  if (state.confettiFrameId) cancelAnimationFrame(state.confettiFrameId);
  state.confettiFrameId = requestAnimationFrame(frame);
}

/* =========================================================
   LAYAR 4: HASIL + PAPAN PERINGKAT
   ========================================================= */
function openResultsScreen(showReview) {
  $('popup-finish').classList.add('hidden');
  const reviewSec = $('review-section');

  if (showReview && state.lastReviewData) {
    renderReviewSection(state.lastReviewData);
    reviewSec.classList.remove('hidden');
  } else {
    reviewSec.classList.add('hidden');
  }

  renderLeaderboard();
  showScreen('screen-results');
}

function renderReviewSection(data) {
  $('review-summary-text').textContent = `Kategori ${data.category.name} • Skor kamu ${data.score}/${data.maxScore} dalam ${formatTime(data.timeSeconds)}. Wah, nusantara banget!`;

  const grid = $('review-grid');
  grid.innerHTML = '';

  data.items.forEach((item) => {
    const userPickedId = data.assignments[item.id];
    const isCorrect = userPickedId === item.id;
    const pickedItem = userPickedId
      ? data.items.find((x) => x.id === userPickedId)
      : null;

    const card = document.createElement('div');
    card.className = `review-card ${isCorrect ? 'correct' : 'wrong'}`;

    card.innerHTML = `
      <div class="photo-frame">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
      </div>
      <div class="review-body">
        <span class="review-status ${isCorrect ? 'ok' : 'no'}">
          ${isCorrect ? '✓ Benar' : '✕ Belum tepat'}
        </span>
        <h3 class="review-item-name">${escapeHtml(item.name)}</h3>
        <div class="review-origin">📍 ${escapeHtml(item.origin)}</div>
        ${
          !isCorrect
            ? `<div class="review-your-answer">Jawabanmu: ${pickedItem ? escapeHtml(pickedItem.name) : '(Kosong)'}</div>`
            : ''
        }
      </div>
    `;

    const imgEl = card.querySelector('img');
    imgEl.addEventListener('error', () => {
      const frame = card.querySelector('.photo-frame');
      frame.innerHTML = `
        <div class="photo-fallback">
          <span aria-hidden="true">🖼️</span>
          <div>${escapeHtml(item.name)}</div>
        </div>
      `;
    });

    grid.appendChild(card);
  });
}

function getFilteredLeaderboard() {
  const catFilter = $('filter-category').value;
  const prodiFilter = $('filter-prodi').value;

  const sorted = sortLeaderboard(loadLeaderboard());
  return sorted.filter((entry) => {
    const okCat = catFilter === 'all' || entry.categoryId === catFilter;
    const okProdi = prodiFilter === 'all' || entry.prodi === prodiFilter;
    return okCat && okProdi;
  });
}

function renderLeaderboard() {
  const rows = getFilteredLeaderboard();
  const tbody = $('leaderboard-body');
  const emptyEl = $('leaderboard-empty');

  tbody.innerHTML = '';

  if (rows.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');

  rows.forEach((entry, idx) => {
    const rank = idx + 1;
    const tr = document.createElement('tr');
    if (entry.id === state.lastFinishedEntryId) {
      tr.classList.add('current-player-row');
    }

    const rankClass = rank <= 3 ? `rank-${rank}` : '';
    const maxScore = entry.maxScore || 8;

    tr.innerHTML = `
      <td><span class="rank-badge ${rankClass}">${rank}</span></td>
      <td>${escapeHtml(entry.nama)}${entry.id === state.lastFinishedEntryId ? ' ⭐' : ''}</td>
      <td>${escapeHtml(entry.prodi)}</td>
      <td>${escapeHtml(entry.angkatan)}</td>
      <td>${escapeHtml(entry.categoryName)}</td>
      <td><strong>${entry.score}/${maxScore}</strong></td>
      <td>${formatTime(entry.timeSeconds)}</td>
    `;
    tbody.appendChild(tr);
  });
}

/* =========================================================
   EKSPOR CSV & RESET ADMIN (PIN)
   ========================================================= */
function exportLeaderboardCsv() {
  const rows = getFilteredLeaderboard();
  if (rows.length === 0) {
    alert('Belum ada data papan peringkat untuk diekspor.');
    return;
  }

  const header = ['Peringkat', 'Nama', 'Prodi', 'Angkatan', 'Kategori', 'Skor', 'Waktu (detik)', 'Waktu (MM:SS)'];
  const csvLines = [header.join(',')];

  rows.forEach((entry, idx) => {
    const cols = [
      idx + 1,
      entry.nama,
      entry.prodi,
      entry.angkatan,
      entry.categoryName,
      `${entry.score}/${entry.maxScore || 8}`,
      entry.timeSeconds,
      formatTime(entry.timeSeconds)
    ].map((val) => `"${String(val).replace(/"/g, '""')}"`);
    csvLines.push(cols.join(','));
  });

  // UTF-8 BOM agar Excel membaca karakter Indonesia dengan benar
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'papan-peringkat-ragam-budaya-nusantara.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* =========================================================
   MODAL KONFIRMASI, PIN ADMIN, & KREDIT GAMBAR
   ========================================================= */
let confirmOkCallback = null;

function openConfirmModal(title, message, onOk) {
  $('confirm-title').textContent = title;
  $('confirm-message').textContent = message;
  confirmOkCallback = onOk;
  $('modal-confirm').classList.remove('hidden');
}

function closeConfirmModal() {
  $('modal-confirm').classList.add('hidden');
  confirmOkCallback = null;
}

function openPinModal() {
  $('input-admin-pin').value = '';
  $('pin-error').classList.add('hidden');
  $('modal-pin').classList.remove('hidden');
  $('input-admin-pin').focus();
}

function closePinModal() {
  $('modal-pin').classList.add('hidden');
}

function renderCreditsModal() {
  const list = $('credits-list');
  const credits = window.IMAGE_CREDITS || [];
  list.innerHTML = '';

  if (credits.length === 0) {
    list.innerHTML = '<p>Belum ada data kredit gambar.</p>';
    return;
  }

  credits.forEach((c) => {
    const row = document.createElement('div');
    row.className = 'credit-row';
    const linkHtml = c.sourceUrl
      ? `<a href="${escapeHtml(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">Lihat sumber di Wikimedia Commons</a>`
      : 'Sumber lokal';
    row.innerHTML = `
      <div><strong>[${escapeHtml(c.category)}] ${escapeHtml(c.item)}</strong></div>
      <div class="credit-meta">Berkas: ${escapeHtml(c.fileTitle || '-')} • Pembuat: ${escapeHtml(c.author || '-')} • Lisensi: ${escapeHtml(c.license || '-')}</div>
      <div>${linkHtml}</div>
    `;
    list.appendChild(row);
  });
}

/* =========================================================
   INISIALISASI EVENT & BOOTSTRAP
   ========================================================= */
function initApp() {
  // Muat preferensi suara
  try {
    const savedSound = localStorage.getItem(STORAGE_KEY_SOUND);
    if (savedSound !== null) {
      state.soundEnabled = savedSound === '1';
    }
  } catch {}
  updateSoundUI();

  $('btn-sound').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, state.soundEnabled ? '1' : '0');
    } catch {}
    updateSoundUI();
    if (state.soundEnabled) SFX.click();
  });

  initHomeForm();
  initSubmitButton();

  // Popup 2 -> Layar 4
  $('btn-go-results').addEventListener('click', () => {
    SFX.click();
    openResultsScreen(true);
  });

  // Filter papan peringkat
  $('filter-category').addEventListener('change', renderLeaderboard);
  $('filter-prodi').addEventListener('change', renderLeaderboard);

  // Main lagi (pemain baru)
  $('btn-play-again').addEventListener('click', () => {
    SFX.click();
    $('player-form').reset();
    hideFormAlert();
    state.player = null;
    state.lastReviewData = null;
    showScreen('screen-home');
    $('input-nama').focus();
  });

  // Ekspor CSV
  $('btn-export-csv').addEventListener('click', () => {
    SFX.click();
    exportLeaderboardCsv();
  });

  // Modal Konfirmasi
  $('btn-confirm-cancel').addEventListener('click', () => {
    SFX.click();
    closeConfirmModal();
  });
  $('btn-confirm-ok').addEventListener('click', () => {
    SFX.click();
    const cb = confirmOkCallback;
    closeConfirmModal();
    if (cb) cb();
  });

  // Reset Papan Peringkat (PIN)
  $('btn-reset-board').addEventListener('click', () => {
    SFX.click();
    openPinModal();
  });
  $('btn-pin-cancel').addEventListener('click', () => {
    SFX.click();
    closePinModal();
  });
  $('btn-pin-confirm').addEventListener('click', () => {
    const pinInput = $('input-admin-pin').value.trim();
    const errEl = $('pin-error');
    if (pinInput !== ADMIN_PIN) {
      errEl.textContent = 'PIN salah! Coba lagi ya.';
      errEl.classList.remove('hidden');
      return;
    }

    closePinModal();
    openConfirmModal(
      'Hapus Semua Peringkat? ⚠️',
      'Semua data papan peringkat dan riwayat pemain di browser ini akan dihapus permanen. Lanjutkan?',
      () => {
        saveLeaderboard([]);
        state.lastFinishedEntryId = null;
        renderLeaderboard();
      }
    );
  });

  // Kredit Gambar
  renderCreditsModal();
  $('btn-open-credits').addEventListener('click', () => {
    SFX.click();
    $('modal-credits').classList.remove('hidden');
  });
  $('btn-close-credits').addEventListener('click', () => {
    SFX.click();
    $('modal-credits').classList.add('hidden');
  });
  $('modal-credits').addEventListener('click', (e) => {
    if (e.target.id === 'modal-credits') {
      $('modal-credits').classList.add('hidden');
    }
  });
}

document.addEventListener('DOMContentLoaded', initApp);
