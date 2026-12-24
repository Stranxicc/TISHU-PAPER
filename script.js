(() => {
  'use strict';

  const STORAGE_KEY = 'bday19_custom_config_v2';

  const DEFAULT_CONFIG = {
    friendName: 'Ishu',
    senderName: 'Raj',
    giftPrize: '1 Full Party Treat (Pizza / Chai-Samosa) On Me!',
    message:
      'Happy 19th Birthday Ishu! 🎉\n\n18 se 19 ka safar mast raha, aur ab tera last teen year shuru ho gaya hai — isko full yaadgaar banana hai. Hamesha aise hi khush reh, apne goals todta ja, aur party udhaar mat rakhna!\n\nAlways got your back. Have the best day ever!',
    theme: 'theme-gold',
  };

  const WISHES_19 = [
    { num: 1, emoji: '🚀', text: '19th year tera sabse bada glow-up year bane!' },
    { num: 2, emoji: '🍕', text: 'Aaj diet bhool ja — full treat aur party mandatory hai!' },
    { num: 3, emoji: '🏆', text: 'Jo bhi goals set kiye hain, is saal sab smash ho jayein.' },
    { num: 4, emoji: '😎', text: 'Last teen year hai bhai — full memories banao, zero regrets.' },
    { num: 5, emoji: '💸', text: 'Pocket hamesha bhari rahe aur tension hamesha khali!' },
    { num: 6, emoji: '🔥', text: 'Teri vibe aur energy hamesha aisi hi top-notch rahe.' },
    { num: 7, emoji: '🎧', text: 'Har subah mast playlist aur har shaam sukoon mile.' },
    { num: 8, emoji: '🤝', text: 'Apni dosti aisi hi solid rahe — 19 ho ya 90!' },
    { num: 9, emoji: '🌟', text: 'Naye skills, naye adventures, aur bhar-bhar ke success mile.' },
    { num: 10, emoji: '☕', text: 'Late night chai/coffee talks kabhi khatam na hon.' },
    { num: 11, emoji: '💪', text: 'Health ekdum fit aur mind ekdum sharp rahe.' },
    { num: 12, emoji: '🎯', text: 'Right opportunities aur right log hamesha tere saath rahein.' },
    { num: 13, emoji: '📸', text: 'Is saal itni trips aur photos hon ki gallery full ho jaye.' },
    { num: 14, emoji: '😂', text: 'Hasne ke bahane roz milein aur stress door bhaage.' },
    { num: 15, emoji: '⚡', text: 'Confidence level 1000x — jo socha hai woh karke dikha!' },
    { num: 16, emoji: '🎁', text: 'Unexpected surprises aur good news poora saal milti rahein.' },
    { num: 17, emoji: '🌙', text: 'Sapne bade dekho aur unhe poora karne ki himmat hamesha rahe.' },
    { num: 18, emoji: '👑', text: 'Always stay real, humble, and the absolute legend you are.' },
    { num: 19, emoji: '🎂', text: 'Happy 19th Birthday once again — aaj dhoom macha de!' },
  ];

  // App State
  let config = { ...DEFAULT_CONFIG };
  let candlesLit = new Array(19).fill(true);
  let openedWishes = new Set();
  let isMusicPlaying = false;
  let audioCtx = null;
  let musicTimer = null;
  let scratchRevealed = false;

  // DOM References
  const introOverlay = document.getElementById('intro-overlay');
  const openSurpriseBtn = document.getElementById('open-surprise-btn');
  const openSurpriseCta = document.getElementById('open-surprise-cta');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');
  const navConfettiBtn = document.getElementById('nav-confetti-btn');
  const heroConfettiBtn = document.getElementById('hero-confetti-btn');

  const candlesRowTop = document.getElementById('candles-row-top');
  const candlesRowBottom = document.getElementById('candles-row-bottom');
  const candleStatusText = document.getElementById('candle-status-text');
  const candlesLeftDot = document.getElementById('candles-left-dot');
  const wishGrantedBanner = document.getElementById('wish-granted-banner');
  const blowAllBtn = document.getElementById('blow-all-btn');
  const relightBtn = document.getElementById('relight-btn');

  const wishesGrid = document.getElementById('wishes-grid');
  const wishesOpenedCounter = document.getElementById('wishes-opened-counter');
  const randomWishBtn = document.getElementById('random-wish-btn');
  const revealAllWishesBtn = document.getElementById('reveal-all-wishes-btn');

  const scratchCanvas = document.getElementById('scratch-canvas');
  const scratchStatus = document.getElementById('scratch-status');
  const resetScratchBtn = document.getElementById('reset-scratch-btn');
  const giftPrizeDisplay = document.getElementById('gift-prize-display');
  const customMessageDisplay = document.getElementById('custom-message-display');
  const copyLinkBtn = document.getElementById('copy-link-btn');

  const customizeModal = document.getElementById('customize-modal');
  const openCustomizeBtn = document.getElementById('open-customize-btn');
  const closeCustomizeBtn = document.getElementById('close-customize-btn');
  const customizeForm = document.getElementById('customize-form');
  const inputFriendName = document.getElementById('input-friend-name');
  const inputSenderName = document.getElementById('input-sender-name');
  const inputGiftPrize = document.getElementById('input-gift-prize');
  const inputCustomMsg = document.getElementById('input-custom-msg');
  const resetDefaultsBtn = document.getElementById('reset-defaults-btn');
  const modalCopyLinkBtn = document.getElementById('modal-copy-link-btn');
  const themeChips = document.querySelectorAll('[data-theme-pick]');
  const toastEl = document.getElementById('toast');

  // Toast helper
  let toastTimeout = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  // Confetti helper
  function fireConfetti(intensity = 'normal') {
    if (typeof window.confetti !== 'function') return;
    const colors = ['#fbbf24', '#a855f7', '#38bdf8', '#fb7185', '#ffffff'];
    if (intensity === 'mega') {
      window.confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 }, colors });
      setTimeout(() => {
        window.confetti({ particleCount: 65, angle: 60, spread: 55, origin: { x: 0 }, colors });
        window.confetti({ particleCount: 65, angle: 120, spread: 55, origin: { x: 1 }, colors });
      }, 220);
    } else {
      window.confetti({ particleCount: 55, spread: 68, origin: { y: 0.65 }, colors });
    }
  }

  // Synthesized Web Audio Happy Birthday Tune (zero external audio files)
  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playNote(freq, durationSec, startTime, gainLevel = 0.08) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainLevel, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  }

  function playChime() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playNote(f, 0.35, now + i * 0.08, 0.07);
    });
  }

  const BIRTHDAY_MELODY = [
    [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
    [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [392.0, 0.5], [349.23, 0.9],
    [261.63, 0.3], [261.63, 0.2], [523.25, 0.5], [440.0, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
    [466.16, 0.3], [466.16, 0.2], [440.0, 0.5], [349.23, 0.5], [392.0, 0.5], [349.23, 1.0],
  ];

  function scheduleMelodyLoop() {
    if (!isMusicPlaying) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    let cursor = ctx.currentTime + 0.05;
    let totalDuration = 0;
    BIRTHDAY_MELODY.forEach(([freq, dur]) => {
      playNote(freq, dur * 0.92, cursor, 0.065);
      cursor += dur;
      totalDuration += dur;
    });
    if (musicTimer) clearTimeout(musicTimer);
    musicTimer = setTimeout(() => {
      if (isMusicPlaying) scheduleMelodyLoop();
    }, totalDuration * 1000 + 350);
  }

  function updateMusicUI() {
    if (musicIcon) {
      musicIcon.setAttribute('data-lucide', isMusicPlaying ? 'volume-2' : 'volume-x');
    }
    if (musicLabel) {
      musicLabel.textContent = isMusicPlaying ? 'Playing' : 'Tune';
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function startMusic() {
    isMusicPlaying = true;
    updateMusicUI();
    scheduleMelodyLoop();
  }

  function stopMusic() {
    isMusicPlaying = false;
    if (musicTimer) clearTimeout(musicTimer);
    musicTimer = null;
    updateMusicUI();
  }

  // Config Load / Save / Apply
  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        config = { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch (_) {
      // Ignore storage restrictions
    }

    // URL query parameters override localStorage so shared links work seamlessly
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('name')) config.friendName = params.get('name').slice(0, 32);
      if (params.get('from')) config.senderName = params.get('from').slice(0, 32);
      if (params.get('gift')) config.giftPrize = params.get('gift').slice(0, 80);
      if (params.get('msg')) config.message = params.get('msg').slice(0, 500);
      if (params.get('theme') && ['theme-gold', 'theme-cyber', 'theme-sunset'].includes(params.get('theme'))) {
        config.theme = params.get('theme');
      }
    } catch (_) {
      // Ignore URL parsing issues
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function applyConfig() {
    document.querySelectorAll('.friend-name-display').forEach((el) => {
      el.textContent = config.friendName;
    });
    document.querySelectorAll('.sender-name-display').forEach((el) => {
      el.textContent = config.senderName;
    });
    giftPrizeDisplay.textContent = config.giftPrize;
    customMessageDisplay.textContent = config.message;
    document.title = `Happy 19th Birthday, ${config.friendName}! 🎉`;

    document.body.classList.remove('theme-gold', 'theme-cyber', 'theme-sunset');
    document.body.classList.add(config.theme);

    themeChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.themePick === config.theme);
    });
  }

  // Interactive 19 Candles
  function renderCandles() {
    candlesRowTop.innerHTML = '';
    candlesRowBottom.innerHTML = '';

    for (let i = 0; i < 19; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'candle-btn' + (candlesLit[i] ? '' : ' blown');
      btn.setAttribute('aria-label', `Candle ${i + 1}`);
      btn.dataset.index = String(i);
      btn.innerHTML = `
        <span class="candle-smoke"></span>
        <span class="candle-flame"></span>
        <span class="candle-wick"></span>
        <span class="candle-stick"></span>
      `;
      btn.addEventListener('click', () => blowSingleCandle(i, btn));
      if (i < 9) {
        candlesRowTop.appendChild(btn);
      } else {
        candlesRowBottom.appendChild(btn);
      }
    }
    updateCandleStatus();
  }

  function updateCandleStatus() {
    const remaining = candlesLit.filter(Boolean).length;
    if (remaining === 0) {
      candleStatusText.textContent = 'All 19 candles blown out! Wish granted ✨';
      candlesLeftDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
      wishGrantedBanner.classList.remove('hidden');
    } else {
      candleStatusText.textContent = `${remaining} of 19 candles burning`;
      candlesLeftDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
      wishGrantedBanner.classList.add('hidden');
    }
  }

  function blowSingleCandle(index, btnEl) {
    if (!candlesLit[index]) return;
    candlesLit[index] = false;
    btnEl.classList.add('blown', 'just-blown');
    setTimeout(() => btnEl.classList.remove('just-blown'), 950);
    updateCandleStatus();

    if (candlesLit.every((lit) => !lit)) {
      playChime();
      fireConfetti('mega');
      showToast(`Happy 19th Birthday ${config.friendName}! Wish poori ho! 🎂`);
    }
  }

  function blowAllCandles() {
    const buttons = document.querySelectorAll('.candle-btn');
    let delay = 0;
    let anyLit = false;
    buttons.forEach((btn, idx) => {
      if (candlesLit[idx]) {
        anyLit = true;
        setTimeout(() => {
          blowSingleCandle(idx, btn);
        }, delay);
        delay += 45;
      }
    });
    if (!anyLit) {
      showToast('Saari 19 candles already bujh chuki hain! 🔥 Relight karke phir try karo.');
    }
  }

  function relightAllCandles() {
    candlesLit = new Array(19).fill(true);
    renderCandles();
    showToast('19 candles relit! Make another wish 🔥');
  }

  // 19 Wishes Interactive Grid
  function renderWishes() {
    wishesGrid.innerHTML = '';
    WISHES_19.forEach((w) => {
      const isOpen = openedWishes.has(w.num);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'wish-card' + (isOpen ? ' opened' : '');
      card.dataset.wishNum = String(w.num);

      if (isOpen) {
        card.innerHTML = `
          <div class="flex items-center justify-between w-full mb-2">
            <span class="text-xs font-extrabold accent-text">Wish #${w.num}</span>
            <span class="text-lg">${w.emoji}</span>
          </div>
          <p class="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">${w.text}</p>
        `;
      } else {
        card.innerHTML = `
          <div class="flex items-center justify-between w-full">
            <span class="text-xs font-extrabold text-slate-400">#${w.num}</span>
            <span class="text-sm opacity-75">🎁</span>
          </div>
          <div class="my-auto py-3 text-center">
            <p class="text-xs font-bold text-slate-300">Tap to open</p>
            <p class="text-[11px] text-slate-500 mt-0.5">19th Year Wish</p>
          </div>
        `;
      }

      card.addEventListener('click', () => {
        if (!openedWishes.has(w.num)) {
          openedWishes.add(w.num);
          renderWishes();
          if (openedWishes.size === 19) {
            fireConfetti('mega');
            showToast('Saari 19 wishes unlock ho gayi! 🎉');
          }
        }
      });

      wishesGrid.appendChild(card);
    });

    wishesOpenedCounter.textContent = `${openedWishes.size} / 19 Opened`;
  }

  function openRandomWish() {
    const closed = WISHES_19.filter((w) => !openedWishes.has(w.num));
    if (closed.length === 0) {
      showToast('Saari 19 wishes already open hain! ✨');
      return;
    }
    const pick = closed[Math.floor(Math.random() * closed.length)];
    openedWishes.add(pick.num);
    renderWishes();
    fireConfetti('normal');
    const cardEl = wishesGrid.querySelector(`[data-wish-num="${pick.num}"]`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function revealAllWishes() {
    WISHES_19.forEach((w) => openedWishes.add(w.num));
    renderWishes();
    fireConfetti('normal');
  }

  // Scratch-Off Canvas Card
  let isDrawing = false;
  let scratchCtx = null;

  function initScratchCard() {
    const rect = scratchCanvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(260, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));

    scratchCanvas.width = width * dpr;
    scratchCanvas.height = height * dpr;
    scratchCtx = scratchCanvas.getContext('2d');
    scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Paint metallic gold foil cover
    const grad = scratchCtx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#d97706');
    grad.addColorStop(0.5, '#fbbf24');
    grad.addColorStop(1, '#b45309');
    scratchCtx.globalCompositeOperation = 'source-over';
    scratchCtx.fillStyle = grad;
    scratchCtx.fillRect(0, 0, width, height);

    // Subtle diagonal shimmer lines
    scratchCtx.strokeStyle = 'rgba(255,255,255,0.18)';
    scratchCtx.lineWidth = 2;
    for (let x = -height; x < width + height; x += 22) {
      scratchCtx.beginPath();
      scratchCtx.moveTo(x, 0);
      scratchCtx.lineTo(x + height, height);
      scratchCtx.stroke();
    }

    // Label on foil
    scratchCtx.fillStyle = '#0f172a';
    scratchCtx.font = '800 16px Inter, system-ui, sans-serif';
    scratchCtx.textAlign = 'center';
    scratchCtx.textBaseline = 'middle';
    scratchCtx.fillText('✨ SCRATCH HERE ✨', width / 2, height / 2 - 8);
    scratchCtx.font = '600 12px Inter, system-ui, sans-serif';
    scratchCtx.fillText('Reveal Your 19th Birthday Gift', width / 2, height / 2 + 16);

    scratchRevealed = false;
    scratchCanvas.style.opacity = '1';
    scratchStatus.textContent = 'Scratch to reveal your surprise';
  }

  function getPointerPos(e) {
    const rect = scratchCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function scratchAt(e) {
    if (!isDrawing || !scratchCtx || scratchRevealed) return;
    const { x, y } = getPointerPos(e);
    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCtx.beginPath();
    scratchCtx.arc(x, y, 22, 0, Math.PI * 2);
    scratchCtx.fill();
    checkScratchProgress();
  }

  let lastProgressCheck = 0;
  function checkScratchProgress() {
    const now = Date.now();
    if (now - lastProgressCheck < 120) return;
    lastProgressCheck = now;

    const imgData = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let cleared = 0;
    const totalPixels = imgData.length / 4;
    const step = 16;
    for (let i = 3; i < imgData.length; i += 4 * step) {
      if (imgData[i] < 128) cleared++;
    }
    const ratio = cleared / (totalPixels / step);
    if (ratio > 0.42) {
      scratchRevealed = true;
      scratchCanvas.style.transition = 'opacity 0.5s ease';
      scratchCanvas.style.opacity = '0';
      scratchStatus.textContent = 'Gift unlocked! Screenshot leke claim kar le 🎉';
      playChime();
      fireConfetti('mega');
    }
  }

  // Share Link Helper
  function buildShareLink() {
    const url = new URL(window.location.href);
    url.searchParams.set('name', config.friendName);
    url.searchParams.set('from', config.senderName);
    url.searchParams.set('gift', config.giftPrize);
    url.searchParams.set('theme', config.theme);
    return url.toString();
  }

  function copyShareLink() {
    const link = buildShareLink();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(
        () => showToast('Personalized link copied! WhatsApp pe bhej do 🚀'),
        () => fallbackCopy(link)
      );
    } else {
      fallbackCopy(link);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Personalized link copied! 🚀');
    } catch (_) {
      showToast('Link copy nahi ho paya — manually copy kar lein.');
    }
    document.body.removeChild(ta);
  }

  // Modal Controls
  function openModal() {
    inputFriendName.value = config.friendName;
    inputSenderName.value = config.senderName;
    inputGiftPrize.value = config.giftPrize;
    inputCustomMsg.value = config.message;
    themeChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.themePick === config.theme);
    });
    customizeModal.classList.remove('hidden');
    customizeModal.classList.add('flex');
  }

  function closeModal() {
    customizeModal.classList.add('hidden');
    customizeModal.classList.remove('flex');
  }

  // Event Listeners
  function openSurprise() {
    introOverlay.classList.add('hidden-overlay');
    fireConfetti('mega');
    startMusic();
    setTimeout(() => {
      introOverlay.style.display = 'none';
    }, 700);
  }

  openSurpriseBtn.addEventListener('click', openSurprise);
  openSurpriseCta.addEventListener('click', openSurprise);

  musicToggleBtn.addEventListener('click', () => {
    if (isMusicPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  navConfettiBtn.addEventListener('click', () => fireConfetti('normal'));
  heroConfettiBtn.addEventListener('click', () => fireConfetti('mega'));
  blowAllBtn.addEventListener('click', blowAllCandles);
  relightBtn.addEventListener('click', relightAllCandles);
  randomWishBtn.addEventListener('click', openRandomWish);
  revealAllWishesBtn.addEventListener('click', revealAllWishes);
  resetScratchBtn.addEventListener('click', initScratchCard);
  copyLinkBtn.addEventListener('click', copyShareLink);
  modalCopyLinkBtn.addEventListener('click', copyShareLink);

  openCustomizeBtn.addEventListener('click', openModal);
  closeCustomizeBtn.addEventListener('click', closeModal);
  customizeModal.addEventListener('click', (e) => {
    if (e.target === customizeModal) closeModal();
  });

  themeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      config.theme = chip.dataset.themePick;
      applyConfig();
    });
  });

  customizeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    config.friendName = inputFriendName.value.trim() || DEFAULT_CONFIG.friendName;
    config.senderName = inputSenderName.value.trim() || DEFAULT_CONFIG.senderName;
    config.giftPrize = inputGiftPrize.value.trim() || DEFAULT_CONFIG.giftPrize;
    config.message = inputCustomMsg.value.trim() || DEFAULT_CONFIG.message;
    saveConfig();
    applyConfig();
    closeModal();
    fireConfetti('normal');
    showToast('Website updated! ✨');
  });

  resetDefaultsBtn.addEventListener('click', () => {
    config = { ...DEFAULT_CONFIG };
    saveConfig();
    applyConfig();
    openModal();
    showToast('Defaults restored');
  });

  // Scratch card pointer events
  scratchCanvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    scratchAt(e);
  });
  window.addEventListener('mouseup', () => {
    isDrawing = false;
  });
  scratchCanvas.addEventListener('mousemove', scratchAt);
  scratchCanvas.addEventListener(
    'touchstart',
    (e) => {
      isDrawing = true;
      scratchAt(e);
    },
    { passive: true }
  );
  scratchCanvas.addEventListener(
    'touchmove',
    (e) => {
      scratchAt(e);
    },
    { passive: true }
  );
  window.addEventListener('touchend', () => {
    isDrawing = false;
  });

  // Init on load
  window.addEventListener('load', () => {
    loadConfig();
    applyConfig();
    renderCandles();
    renderWishes();
    initScratchCard();
    if (window.lucide) window.lucide.createIcons();
  });

  window.addEventListener('resize', () => {
    if (!scratchRevealed) {
      initScratchCard();
    }
  });
})();
