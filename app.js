/* ==========================================================================
   APP CONTROLLER — ĐÊM GIÁNG SINH KHƯƠNG KHÁNH LINH (ASCII TRUECOLOR 3D)
========================================================================== */
(function () {
  const RECIPIENT = 'Khương Khánh Linh';

  const WISHES = [
    {
      id: 0,
      tag: 'Điều ước Giáng Sinh 01 / 03',
      title: 'Hơi Ấm Cuối Năm Bên Em',
      photo: './assets/linh-1.jpg',
      objPos: '50% 74%',
      polaroidNote: 'Khánh Linh mùa Noel 🎄',
      text: 'Trời cuối năm se lạnh nhưng có Em nắm tay thì thấy nhẹ tênh, Chúc Em Noel thật trọn vẹn và luôn được yêu thương.'
    },
    {
      id: 1,
      tag: 'Điều ước Giáng Sinh 02 / 03',
      title: 'Món Quà Duy Nhất Mùa Noel',
      photo: './assets/linh-4.jpg',
      objPos: '50% 88%',
      polaroidNote: 'Giữa rừng thông tuyết trắng ❄️',
      text: 'Giáng sinh này mình không xin quà từ ông già Noel nữa, xin giữ Em ở lại là đủ.'
    },
    {
      id: 2,
      tag: 'Điều ước Giáng Sinh 03 / 03',
      title: 'Nắm Tay Qua Nhiều Mùa Noel Nữa',
      photo: './assets/linh-6.jpg',
      objPos: '50% 42%',
      polaroidNote: 'Nụ cười thương nhất 💗',
      text: 'Mùa Giáng sinh này chẳng cần quà gì cầu kỳ, chỉ mong hai đứa vẫn nắm tay nhau qua thêm nhiều mùa Noel nữa.'
    }
  ];

  const LINH_PHOTOS = [
    { src: './assets/linh-1.jpg', objPos: '50% 74%', caption: 'Cô gái mùa Giáng Sinh 🎄' },
    { src: './assets/linh-2.jpg', objPos: '50% 78%', caption: 'Trước hiên nhà gỗ phủ tuyết ❄️' },
    { src: './assets/linh-3.jpg', objPos: '50% 88%', caption: 'Giữa rừng thông tuyết trắng 🤍' },
    { src: './assets/linh-4.jpg', objPos: '50% 88%', caption: 'Nụ cười làm ấm cả mùa đông ✨' },
    { src: './assets/linh-5.jpg', objPos: '50% 38%', caption: 'Dịu dàng dưới ánh đèn vàng 🎀' },
    { src: './assets/linh-6.jpg', objPos: '50% 42%', caption: 'Khương Khánh Linh đáng yêu 💗' }
  ];

  const LYRICS_TIMELINE = [
    [3.5, '♪ Chẳng Giống Giáng Sinh — Dành tặng Khương Khánh Linh ♪'],
    [13.0, 'Phố lên đèn, soi màn mưa rơi nhẹ lướt bên thềm...'],
    [20.2, 'Đông về khắp nơi, mà chỉ mong hơi ấm ở bên Em...'],
    [26.5, 'Vòng tay ấp ôm dịu dàng, giọng ai nói lời chiều Em...'],
    [33.0, 'Không biết Em có lắng nghe những lời thương viết...'],
    [39.0, 'Khi thấy tuyết rơi chỉ muốn ôm Em thật bình yên...'],
    [52.0, 'Vào đêm Giáng Sinh... vương vấn nơi nụ cười thật hiền'],
    [58.2, 'Say ngất theo nốt nhạc bên tai trôi êm...'],
    [63.5, 'Vào đêm Giáng Sinh... luôn muốn có Em ở cạnh bên'],
    [68.5, 'Giáng Sinh chẳng giống Giáng Sinh, nếu thiếu bóng hình...'],
    [83.0, 'Đếm một hai chú cừu đang bay, tìm kiếm giấc mơ tay được đan tay...'],
    [98.0, 'Giữ trọn khoảnh khắc dịu dàng bên Khánh Linh thật lâu...'],
    [114.0, 'Tâm hồn đồng điệu, niềm tin đủ đầy...'],
    [118.5, 'Mong bức tường lạc quan ta xây cùng nhau vẫn luôn đủ dày...'],
    [123.5, 'Cùng nắm tay nhau bước vào đêm Giáng Sinh ✨'],
    [133.5, 'Vào đêm Giáng Sinh... xin giữ Em ở lại là đủ'],
    [139.5, 'Giáng Sinh trọn vẹn nhất là khi có Khánh Linh...'],
    [150.0, '✨ Giai điệu mùa đông ấm áp gửi riêng Khương Khánh Linh ✨'],
    [171.5, 'La-da-di-da... qua thêm thật nhiều mùa Noel nữa...'],
    [179.0, 'Merry Christmas, Khương Khánh Linh 🤍']
  ];

  const BEAT_ENVELOPE = [0,0,0,0,0,0,0,0,0,39,39,39,42,38,38,37,34,36,50,41,48,45,45,44,45,49,48,44,38,42,35,38,34,45,56,64,59,62,61,58,58,52,44,29,40,39,58,63,65,56,62,62,48,55,69,59,59,62,70,62,63,46,53,60,61,57,62,58,61,61,48,54,58,64,61,54,57,66,58,55,50,59,63,63,54,58,58,54,61,63,57,57,55,69,59,61,64,64,62,54,57,58,63,64,65,64,60,64,55,46,50,60,58,59,54,56,61,66,62,66,62,64,64,64,58,65,67,63,62,63,66,60,68,58,66,68,58,64,71,63,62,54,59,65,61,67,63,62,59,64,67,63,61,58,63,63,70,75,76,63,64,61,70,72,66,68,64,68,65,67,57,67,69,71,66,63,64,55,45,46,47,56,66,65,68,68,65,73,67,60,59,65,65,60,60,57,70,60,59,58,67,60,65,68,63,68,61,66,63,76,66,65,67,66,60,58,58,68,73,69,68,66,70,64,63,61,63,67,59,60,71,71,62,66,67,69,67,68,67,65,73,70,65,73,74,69,70,59,54,58,58,69,72,62,63,62,53,61,56,54,60,61,64,67,61,57,65,62,62,57,59,62,61,62,58,60,50,48,46,58,50,58,65,57,62,52,64,63,68,66,65,62,61,63,56,59,62,65,58,58,63,67,62,64,66,61,63,60,63,60,66,61,72,66,76,65,60,65,64,69,73,69,70,67,68,65,68,68,63,68,57,67,65,63,59,61,58,60,77,63,65,69,68,62,68,66,66,60,65,63,63,60,57,61,64,62,61,59,66,61,63,68,72,66,74,63,62,66,60,57,59,59,74,62,59,54,62,62,65,65,66,58,68,68,68,70,64,70,62,61,62,61,61,64,69,65,60,60,71,65,58,60,62,70,63,64,65,71,66,58,59,69,66,63,62,70,75,68,70,61,76,67,54,48,54,62,60,58,69,68,68,77,70,77,71,69,68,73,72,70,77,69,76,67,71,71,77,72,74,76,73,75,70,73,72,76,70,72,73,73,72,67,72,72,74,76,76,71,74,72,69,68,70,73,69,75,74,76,73,68,72,73,74,74,77,73,76,72,70,76,77,74,70,68,68,72,65,73,73,75,70,74,72,75,72,71,72,68,76,73,75,71,76,73,74,71,74,73,70,72,71,77,71,72,70,75,72,71,74,70,75,72,71,72,78,70,71,72,71,74,70,70,69,75,71,73,72,74,73,68,71,71,73,72,72,67,72,69,67,72,75,73,68,70,69,75,77,72,72,77,71,71,73,66,70,67,66,64,62,62,60,65,58,66,63,62,64,62,59,59,47,43,45,50,57,65,59,73,62,67,71,72,60,57,59,72,58,66,67,63,58,67,71,71,66,70,69,65,69,70,68,54,52,59,69,71,62,62,64,58,61,63,62,65,65,55,58,55,58,62,59,50,62,62,58,55,57,44,40,37,38,41,42,33,33,35,34,35,34,31,25,24,23,24,21,23,20,18,16];

  const CHIME_FREQS = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50];

  /* ------------------------------------------------------------------------
     DOM REFERENCES
  ------------------------------------------------------------------------ */
  const audio = document.getElementById('bgAudio');
  if (window.__EMBEDDED_MP3_B64__) {
    try {
      const bin = atob(window.__EMBEDDED_MP3_B64__);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      audio.src = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
    } catch (e) {}
  }

  const asciiCanvas = document.getElementById('asciiCanvas');
  const stardustCanvas = document.getElementById('stardustCanvas');
  const dustCtx = stardustCanvas.getContext('2d');
  const skyLyricsLayer = document.getElementById('skyLyricsLayer');

  const envelopeStage = document.getElementById('envelopeStage');
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const hudLayer = document.getElementById('hudLayer');
  const toastBanner = document.getElementById('toastBanner');

  const miniVinyl = document.getElementById('miniVinyl');
  const miniPlayBtn = document.getElementById('miniPlayBtn');
  const musicTimeTxt = document.getElementById('musicTimeTxt');
  const progressBadge = document.getElementById('progressBadge');
  const santaGiftCountEl = document.getElementById('santaGiftCount');

  const autoRotateBtn = document.getElementById('autoRotateBtn');
  const micBlowBtn = document.getElementById('micBlowBtn');
  const handGestureBtn = document.getElementById('handGestureBtn');
  const decorToggleBtn = document.getElementById('decorToggleBtn');
  const snapshotBtn = document.getElementById('snapshotBtn');
  const zenModeBtn = document.getElementById('zenModeBtn');
  const zenRestoreBtn = document.getElementById('zenRestoreBtn');
  const openGalleryBtn = document.getElementById('openGalleryBtn');

  const decorDrawer = document.getElementById('decorDrawer');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const addCandyBtn = document.getElementById('addCandyBtn');
  const addBaubleBtn = document.getElementById('addBaubleBtn');
  const personalWishInput = document.getElementById('personalWishInput');
  const sendWishStarBtn = document.getElementById('sendWishStarBtn');

  const handCamBox = document.getElementById('handCamBox');
  const handVideo = document.getElementById('handVideo');
  const handStatus = document.getElementById('handStatus');

  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalContentHost = document.getElementById('modalContentHost');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  /* ------------------------------------------------------------------------
     STATE
  ------------------------------------------------------------------------ */
  let hasEnteredWorld = false;
  const unlockedWishes = new Set();
  let nextUnopenedCursor = 0;
  let lastLyricIndex = -1;
  let toastTimer = null;

  let audioCtx = null;
  let musicAnalyser = null;
  let musicFreqData = null;
  let musicSourceConnected = false;
  let smoothedEnergy = 0.2;

  let micActive = false;
  let micStream = null;
  let micAnalyser = null;
  let micDataArr = null;

  let handActive = false;
  let handStream = null;
  let handsInstance = null;
  let handLoopActive = false;
  let lastPinchTrigger = 0;
  let lastHeartTrigger = 0;

  /* ------------------------------------------------------------------------
     WEB AUDIO BELL SYNTH & MUSIC ANALYSER
  ------------------------------------------------------------------------ */
  function ensureAudioContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function setupMusicAnalyserIfSafe() {
    if (musicSourceConnected) return;
    const isSafeOrigin = window.location.protocol !== 'file:' ||
      audio.src.startsWith('blob:') ||
      audio.src.startsWith('data:');
    if (!isSafeOrigin) return;

    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const src = ctx.createMediaElementSource(audio);
      musicAnalyser = ctx.createAnalyser();
      musicAnalyser.fftSize = 256;
      musicAnalyser.smoothingTimeConstant = 0.8;
      musicFreqData = new Uint8Array(musicAnalyser.frequencyBinCount);
      src.connect(musicAnalyser);
      musicAnalyser.connect(ctx.destination);
      musicSourceConnected = true;
    } catch (e) {
      musicAnalyser = null;
    }
  }

  function playCrystalChime(freq, duration) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = duration || 1.1;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const subGain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, now);
    subGain.gain.setValueAtTime(0.14, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc1.connect(gain);
    osc2.connect(subGain);
    subGain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  function playSparkleChord() {
    [523.25, 659.25, 783.99, 1046.50].forEach((f, idx) => {
      setTimeout(() => playCrystalChime(f, 1.25), idx * 75);
    });
  }

  /* ------------------------------------------------------------------------
     2D STARDUST FINGER TRAIL & CONFETTI OVERLAY
  ------------------------------------------------------------------------ */
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  const stardustTrail = [];

  function initStardustCanvas() {
    resizeStardust();
    window.addEventListener('resize', resizeStardust);
    window.addEventListener('pointermove', (e) => {
      spawnStardust(e.clientX, e.clientY, 2, false);
    });
  }

  function resizeStardust() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    stardustCanvas.width = Math.floor(viewW * dpr);
    stardustCanvas.height = Math.floor(viewH * dpr);
    dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnStardust(x, y, count, isFirework) {
    const colors = ['#ffb3c9', '#ffe5a8', '#ffffff', '#ff7aa2'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = isFirework ? (1.6 + Math.random() * 5.2) : (0.3 + Math.random() * 1.1);
      stardustTrail.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (isFirework ? 1.2 : 0.35),
        size: isFirework ? (3.2 + Math.random() * 4.2) : (1.7 + Math.random() * 2.2),
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: isFirework ? (0.013 + Math.random() * 0.014) : (0.028 + Math.random() * 0.02),
        isHeart: isFirework && Math.random() < 0.55
      });
    }
  }

  function draw2DHeart(ctx, x, y, sz, col, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sz / 10, sz / 10);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, 2.8);
    ctx.bezierCurveTo(-6, -3.5, -10.5, 3.8, 0, 10.5);
    ctx.bezierCurveTo(10.5, 3.8, 6, -3.5, 0, 2.8);
    ctx.fill();
    ctx.restore();
  }

  function tickAudioAndStardust() {
    requestAnimationFrame(tickAudioAndStardust);

    let targetE = 0.18;
    if (!audio.paused) {
      if (musicAnalyser && musicFreqData) {
        musicAnalyser.getByteFrequencyData(musicFreqData);
        let bassSum = 0;
        let midSum = 0;
        for (let i = 0; i < 10; i++) bassSum += musicFreqData[i];
        for (let i = 10; i < 36; i++) midSum += musicFreqData[i];
        targetE = Math.min(1, (bassSum / (10 * 255)) * 0.65 + (midSum / (26 * 255)) * 0.55);
      } else if (audio.duration > 0) {
        const idx = Math.min(BEAT_ENVELOPE.length - 1, Math.floor((audio.currentTime / audio.duration) * BEAT_ENVELOPE.length));
        targetE = (BEAT_ENVELOPE[idx] / 99) * (0.85 + 0.15 * Math.sin(audio.currentTime * 8));
      }
    }
    smoothedEnergy += (targetE - smoothedEnergy) * 0.18;
    if (window.AsciiScene3D) {
      window.AsciiScene3D.setAudioEnergy(smoothedEnergy);
    }

    if (micActive && micAnalyser && micDataArr) {
      micAnalyser.getByteTimeDomainData(micDataArr);
      let sumSq = 0;
      for (let i = 0; i < micDataArr.length; i++) {
        const n = (micDataArr[i] - 128) / 128;
        sumSq += n * n;
      }
      const rms = Math.sqrt(sumSq / micDataArr.length);
      if (rms > 0.11 && window.AsciiScene3D) {
        window.AsciiScene3D.triggerSnowSwirl(Math.min(1.3, rms * 4.6));
      }
    }

    dustCtx.clearRect(0, 0, viewW, viewH);
    for (let i = stardustTrail.length - 1; i >= 0; i--) {
      const p = stardustTrail[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.life -= p.decay;
      if (p.life <= 0) {
        stardustTrail.splice(i, 1);
        continue;
      }
      if (p.isHeart) {
        draw2DHeart(dustCtx, p.x, p.y, p.size * 1.45, p.color, p.life);
      } else {
        dustCtx.save();
        dustCtx.globalAlpha = p.life;
        dustCtx.fillStyle = p.color;
        dustCtx.beginPath();
        dustCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        dustCtx.fill();
        dustCtx.restore();
      }
    }
  }

  /* ------------------------------------------------------------------------
     OPENING ENVELOPE SEQUENCE & DEVICE MOTION SHAKE
  ------------------------------------------------------------------------ */
  function requestIOSMotionIfNeeded() {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then((state) => {
        if (state === 'granted') attachDeviceShake();
      }).catch(() => {});
    } else {
      attachDeviceShake();
    }
  }

  let lastAcc = { x: 0, y: 0, z: 0 };
  function attachDeviceShake() {
    window.addEventListener('devicemotion', (e) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const dx = Math.abs((acc.x || 0) - lastAcc.x);
      const dy = Math.abs((acc.y || 0) - lastAcc.y);
      const dz = Math.abs((acc.z || 0) - lastAcc.z);
      lastAcc = { x: acc.x || 0, y: acc.y || 0, z: acc.z || 0 };
      if (dx + dy + dz > 16 && hasEnteredWorld) {
        window.AsciiScene3D.triggerSnowSwirl(1.1);
      }
    });
  }

  envelopeWrapper.addEventListener('click', () => {
    if (hasEnteredWorld) return;
    hasEnteredWorld = true;

    const rect = envelopeWrapper.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.54;
    spawnStardust(cx, cy, 68, true);
    playSparkleChord();

    envelopeWrapper.classList.add('opening');
    setupMusicAnalyserIfSafe();
    audio.play().then(() => {
      setMusicPlayingUI(true);
    }).catch(() => {
      setMusicPlayingUI(false);
    });
    requestIOSMotionIfNeeded();

    setTimeout(() => {
      spawnStardust(cx, cy - 30, 80, true);
      window.AsciiScene3D.openEnvelopeBurst();
    }, 340);

    setTimeout(() => {
      envelopeStage.classList.add('opened-fade');
      hudLayer.classList.add('visible');
      showToast('✨ Cây thông Giáng Sinh 3D đang mọc lên — Chạm vào bầu trời để bắn pháo hoa nhé!');
    }, 920);
  });

  /* ------------------------------------------------------------------------
     MUSIC PLAYER & FLOATING SKY LYRICS
  ------------------------------------------------------------------------ */
  function setMusicPlayingUI(playing) {
    miniVinyl.classList.toggle('playing', playing);
    miniPlayBtn.textContent = playing ? '❚❚' : '▶';
  }

  function formatMMSS(s) {
    if (!isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function toggleAudioPlayback() {
    setupMusicAnalyserIfSafe();
    if (audio.paused) {
      audio.play().then(() => setMusicPlayingUI(true)).catch(() => {});
    } else {
      audio.pause();
      setMusicPlayingUI(false);
    }
  }

  miniPlayBtn.addEventListener('click', toggleAudioPlayback);
  miniVinyl.addEventListener('click', toggleAudioPlayback);

  audio.addEventListener('timeupdate', () => {
    const t = audio.currentTime;
    musicTimeTxt.textContent = formatMMSS(t);

    let activeIdx = -1;
    for (let i = 0; i < LYRICS_TIMELINE.length; i++) {
      if (t >= LYRICS_TIMELINE[i][0]) activeIdx = i;
      else break;
    }
    if (activeIdx !== -1 && activeIdx !== lastLyricIndex) {
      lastLyricIndex = activeIdx;
      spawnFloatingLyric(LYRICS_TIMELINE[activeIdx][1]);
    }
  });

  function spawnFloatingLyric(line) {
    const el = document.createElement('div');
    el.className = 'floating-lyric';
    el.textContent = line;
    el.style.top = '2px';
    skyLyricsLayer.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 7700);
  }

  /* ------------------------------------------------------------------------
     SCRATCH-TO-REVEAL FROSTED WISH CARDS, VOUCHER & POLAROID GALLERY
  ------------------------------------------------------------------------ */
  function openModalWithHTML(html, isWideCard) {
    const cardEl = modalBackdrop.querySelector('.modal-card');
    if (cardEl) cardEl.classList.toggle('wide-wish-card', Boolean(isWideCard));
    modalContentHost.innerHTML = html;
    modalBackdrop.classList.add('open');
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalContentHost.innerHTML = '';
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) closeModal();
  });

  function openScratchWishModal(wishIdx) {
    const w = WISHES[wishIdx];
    if (!w) return;
    const alreadyDone = unlockedWishes.has(wishIdx);

    openModalWithHTML(`
      <div class="wish-split-layout">
        <div class="scratch-polaroid-card">
          <div class="scratch-photo-frame">
            <img src="${w.photo}" alt="${RECIPIENT}" style="object-position:${w.objPos || '50% 50%'};" />
          </div>
          <div class="scratch-polaroid-caption">${w.polaroidNote || RECIPIENT}</div>
        </div>

        <div class="wish-right-col">
          <div>
            <span class="card-pill-tag">${w.tag}</span>
          </div>
          <h3 class="card-heading">${w.title}</h3>
          <div class="scratch-box" id="scratchBox" style="min-height:142px;">
            <p class="scratch-wish-text">“${w.text}”</p>
            <canvas id="scratchCanvas" class="${alreadyDone ? 'melted' : ''}"></canvas>
          </div>
          <div class="scratch-footer">
            <span class="scratch-hint-txt" id="scratchHintTxt">
              ${alreadyDone ? '✨ Đã lau sạch lớp sương tuyết!' : '❄️ Dùng ngón tay / chuột lau tuyết mờ nhé!'}
            </span>
            <button class="primary-pink-btn" id="scratchCloseAction" type="button">
              ${alreadyDone ? 'Giữ lời chúc 💗' : 'Lau nhanh ✨'}
            </button>
          </div>
        </div>
      </div>
    `, true);

    const closeAct = document.getElementById('scratchCloseAction');
    const scCanvas = document.getElementById('scratchCanvas');
    const hintEl = document.getElementById('scratchHintTxt');

    if (alreadyDone) {
      closeAct.addEventListener('click', closeModal);
      return;
    }

    initScratchCanvas(scCanvas, () => {
      completeWishUnlock(wishIdx, scCanvas, hintEl, closeAct);
    });

    closeAct.addEventListener('click', () => {
      if (!unlockedWishes.has(wishIdx)) {
        completeWishUnlock(wishIdx, scCanvas, hintEl, closeAct);
      } else {
        closeModal();
      }
    });
  }

  function initScratchCanvas(canvas, onCleared) {
    const box = canvas.parentElement;
    const w = box.clientWidth || 380;
    const h = box.clientHeight || 142;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ffdbe8');
    grad.addColorStop(0.5, '#fff4f8');
    grad.addColorStop(1, '#ffc8dc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 65; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#a82c58';
    ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❄️ Quẹt nhẹ để lau lớp sương tuyết ❄️', w / 2, h / 2);

    let scratching = false;
    let strokeCounter = 0;
    let done = false;

    function scratchAt(clientX, clientY) {
      if (done) return;
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;

      ctx.globalCompositeOperation = 'destination-out';
      const brush = ctx.createRadialGradient(x, y, 4, x, y, 26);
      brush.addColorStop(0, 'rgba(0,0,0,1)');
      brush.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = brush;
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();

      spawnStardust(clientX, clientY, 2, false);

      strokeCounter++;
      if (strokeCounter % 7 === 0) {
        const data = ctx.getImageData(0, 0, w, h).data;
        let clearPixels = 0;
        const totalSampled = Math.floor(data.length / 16);
        for (let i = 3; i < data.length; i += 16) {
          if (data[i] < 110) clearPixels++;
        }
        if (clearPixels / Math.max(1, totalSampled) >= 0.54) {
          done = true;
          onCleared();
        }
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      scratching = true;
      scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => {
      if (scratching) scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => {
      scratching = false;
    });
  }

  function completeWishUnlock(wishIdx, scCanvas, hintEl, closeAct) {
    if (scCanvas) {
      const sctx = scCanvas.getContext('2d');
      if (sctx) sctx.clearRect(0, 0, scCanvas.width, scCanvas.height);
      scCanvas.classList.add('melted');
    }
    if (hintEl) hintEl.textContent = '✨ Tuyết đã tan hết rồi — Giáng Sinh ấm áp nhé Khánh Linh!';
    if (closeAct) closeAct.textContent = 'Đóng thiệp 💗';

    playSparkleChord();
    spawnStardust(viewW / 2, viewH / 2, 65, true);

    unlockedWishes.add(wishIdx);
    const btn = document.querySelector(`.wish-quick-btn[data-wish="${wishIdx}"]`);
    if (btn) btn.classList.add('done');

    const count = unlockedWishes.size;
    if (count < 3) {
      progressBadge.innerHTML = `<span>🎁</span><span>Đã mở ${count}/3 lời chúc</span>`;
    } else {
      progressBadge.classList.add('unlocked');
      progressBadge.innerHTML = `<span>🌟</span><span>Đã mở 3/3 · Nhận Voucher!</span>`;
      window.AsciiScene3D.unlockFinalStar();
      setTimeout(() => {
        showToast('🌟 Ngôi sao đỉnh cây đã bùng sáng! Chạm vào ngôi sao hoặc nút trên để mở Voucher Noel nhé!');
      }, 650);
    }
  }

  function openUnlimitedVoucherModal() {
    playSparkleChord();
    spawnStardust(viewW / 2, viewH * 0.35, 85, true);

    openModalWithHTML(`
      <span class="card-pill-tag">🌟 Quà Cuối Đặc Biệt · Đã Mở Khóa 3/3</span>
      <h3 class="card-heading">Voucher Noel Không Hết Hạn</h3>
      <div class="voucher-ticket">
        <div class="voucher-top">
          <img class="voucher-avatar" src="./assets/linh-avatar.jpg" alt="${RECIPIENT}" />
          <div>
            <div style="font-size:11px;font-weight:700;color:#b86e14;text-transform:uppercase;letter-spacing:0.08em;">Chủ sở hữu độc quyền</div>
            <div style="font-family:'Dancing Script',cursive;font-size:27px;font-weight:700;color:#7d173f;">${RECIPIENT}</div>
          </div>
        </div>
        <ul class="voucher-perks">
          <li>🧋 <strong>Trà sữa &amp; Món ngon bất tận:</strong> Đòi bất cứ lúc nào Em thèm, không giới hạn topping.</li>
          <li>🫂 <strong>Đặc quyền nắm tay &amp; ôm ấm áp:</strong> Xua tan mọi cơn gió lạnh cuối năm, dùng vô cực lần.</li>
          <li>🎄 <strong>Bảo hành qua nhiều mùa Noel nữa:</strong> Luôn được lắng nghe, chiều chuộng và yêu thương trọn vẹn.</li>
        </ul>
        <div class="voucher-stamp">
          <span>MÃ: NOEL-KHANHLINH-FOREVER</span>
          <span>HẠN DÙNG: VÔ THỜI HẠN ∞</span>
        </div>
      </div>
      <div class="scratch-footer" style="justify-content:flex-end;">
        <button class="primary-pink-btn" id="claimVoucherBtn" type="button">Nhận trọn đặc quyền này 💖</button>
      </div>
    `, false);

    document.getElementById('claimVoucherBtn').addEventListener('click', () => {
      spawnStardust(viewW / 2, viewH / 2, 70, true);
      closeModal();
      showToast('💖 Đã lưu Voucher Noel Vĩnh Viễn cho Khương Khánh Linh!');
    });
  }

  function openPolaroidGalleryModal(initialIdx) {
    const cardsHtml = LINH_PHOTOS.map((p, idx) => `
      <div class="polaroid-item" data-pidx="${idx}" style="${idx === initialIdx ? 'outline:2.5px solid #e63e72;' : ''}">
        <img src="${p.src}" alt="${p.caption}" style="object-position:${p.objPos || '50% 50%'};" />
        <div class="polaroid-cap">${p.caption}</div>
      </div>
    `).join('');

    openModalWithHTML(`
      <span class="card-pill-tag">📸 Góc Kỷ Niệm Đêm Giáng Sinh</span>
      <h3 class="card-heading">Khoảnh Khắc Của ${RECIPIENT}</h3>
      <div class="polaroid-grid">${cardsHtml}</div>
    `, true);

    modalContentHost.querySelectorAll('.polaroid-item').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-pidx'));
        const ph = LINH_PHOTOS[idx];
        openModalWithHTML(`
          <span class="card-pill-tag">📸 Ảnh Kỷ Niệm Giáng Sinh</span>
          <div style="border-radius:18px;overflow:hidden;border:3px solid #fff;max-height:62vh;background:#ffd9e6;">
            <img src="${ph.src}" alt="${ph.caption}" style="width:100%;max-height:62vh;object-fit:contain;display:block;" />
          </div>
          <h3 class="card-heading" style="text-align:center;margin-top:12px;">${ph.caption}</h3>
          <div style="display:flex;justify-content:space-between;margin-top:8px;">
            <button class="primary-pink-btn" id="backAlbumBtn" type="button">‹ Xem cả album</button>
            <button class="primary-pink-btn" id="closePicBtn" type="button">Đóng ✨</button>
          </div>
        `, false);
        document.getElementById('backAlbumBtn').addEventListener('click', () => openPolaroidGalleryModal(idx));
        document.getElementById('closePicBtn').addEventListener('click', closeModal);
      });
    });
  }

  function openPersonalStarModal(wishText) {
    playCrystalChime(880, 1.1);
    openModalWithHTML(`
      <span class="card-pill-tag">🌠 Ngôi Sao Điều Ước Của Khánh Linh</span>
      <h3 class="card-heading">Điều Ước Đang Tỏa Sáng Trên Cây</h3>
      <div class="scratch-box" style="min-height:100px;">
        <p class="scratch-wish-text">“${escapeHTML(wishText)}”</p>
      </div>
      <div class="scratch-footer" style="justify-content:flex-end;">
        <button class="primary-pink-btn" id="closeStarWishBtn" type="button">Mong điều ước thành hiện thực ✨</button>
      </div>
    `, false);
    document.getElementById('closeStarWishBtn').addEventListener('click', closeModal);
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  /* ------------------------------------------------------------------------
     HUD CONTROLS: 3 VIEW MODES, 4 MORPH SHAPES, SKY, MIC, HANDS, SNAPSHOT
  ------------------------------------------------------------------------ */
  // 3 View Modes ('all', 'tree', 'santa')
  document.querySelectorAll('#viewModeSwitcher .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-view-mode');
      document.querySelectorAll('#viewModeSwitcher .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      window.AsciiScene3D.setViewMode(mode);
      playCrystalChime(783.99, 0.65);
    });
  });

  // 4-Shape 3D Particle Morphing ('tree', 'heart', 'name', 'snowflake')
  document.querySelectorAll('.morph-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const shape = btn.getAttribute('data-morph');
      document.querySelectorAll('.morph-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      // If currently in 'santa' only view, switch view pill back to 'all' so 3D sculpture is visible
      const activeViewBtn = document.querySelector('#viewModeSwitcher .seg-btn.active');
      if (activeViewBtn && activeViewBtn.getAttribute('data-view-mode') === 'santa') {
        document.querySelectorAll('#viewModeSwitcher .seg-btn').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-view-mode') === 'all');
        });
      }

      window.AsciiScene3D.setMorphShape(shape);
      playCrystalChime(659.25, 0.8);
    });
  });

  // 3 Sky Modes
  document.querySelectorAll('.sky-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sky = btn.getAttribute('data-sky-mode');
      document.body.setAttribute('data-sky', sky);
      document.querySelectorAll('.sky-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      window.AsciiScene3D.setSkyLighting(sky);
    });
  });

  // Quick Wish Pills & Gallery
  document.querySelectorAll('.wish-quick-btn[data-wish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openScratchWishModal(Number(btn.getAttribute('data-wish')));
    });
  });

  openGalleryBtn.addEventListener('click', () => openPolaroidGalleryModal(0));

  progressBadge.addEventListener('click', () => {
    if (unlockedWishes.size >= 3) {
      openUnlimitedVoucherModal();
    } else {
      for (let i = 0; i < 3; i++) {
        if (!unlockedWishes.has(i)) {
          openScratchWishModal(i);
          break;
        }
      }
    }
  });

  autoRotateBtn.addEventListener('click', () => {
    const on = window.AsciiScene3D.toggleAutoRotate();
    autoRotateBtn.classList.toggle('active', on);
  });

  // Microphone Blow-to-Snow
  micBlowBtn.addEventListener('click', async () => {
    if (micActive) {
      micActive = false;
      micBlowBtn.classList.remove('active');
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
        micStream = null;
      }
      showToast('Đã tắt chế độ thổi gió tuyết qua micro');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = ensureAudioContext();
      const src = ctx.createMediaStreamSource(stream);
      micAnalyser = ctx.createAnalyser();
      micAnalyser.fftSize = 256;
      micDataArr = new Uint8Array(micAnalyser.fftSize);
      src.connect(micAnalyser);
      micStream = stream;
      micActive = true;
      micBlowBtn.classList.add('active');
      showToast('🌬️ Hãy thổi nhẹ vào micro để khuấy cơn bão tuyết đêm đông nhé!');
    } catch (err) {
      showToast('Không thể truy cập micro trên trình duyệt này');
    }
  });

  // MediaPipe Hands Gesture Control (Lazy-Loaded)
  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  handGestureBtn.addEventListener('click', async () => {
    if (handActive) {
      handActive = false;
      handLoopActive = false;
      handGestureBtn.classList.remove('active');
      handCamBox.classList.remove('active');
      window.AsciiScene3D.setGalaxyExpansion(0);
      if (handStream) {
        handStream.getTracks().forEach((t) => t.stop());
        handStream = null;
      }
      showToast('Đã tắt điều khiển cử chỉ tay');
      return;
    }

    try {
      handStatus.textContent = 'Đang tải nhận diện cử chỉ AI...';
      handCamBox.classList.add('active');
      handGestureBtn.classList.add('active');

      await loadScriptOnce('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' }
      });
      handVideo.srcObject = stream;
      await handVideo.play();
      handStream = stream;

      if (!handsInstance) {
        handsInstance = new window.Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });
        handsInstance.setOptions({
          maxNumHands: 2,
          modelComplexity: 0,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.55
        });
        handsInstance.onResults(onMediaPipeHandsResults);
      }

      handActive = true;
      handLoopActive = true;
      handStatus.textContent = '🖐️ Xòe tay · 🤏 Chụm ngón · 🫶 Tim';
      pumpHandFrames();
    } catch (err) {
      handActive = false;
      handCamBox.classList.remove('active');
      handGestureBtn.classList.remove('active');
      showToast('Không thể bật Camera cử chỉ tay lúc này');
    }
  });

  async function pumpHandFrames() {
    if (!handLoopActive || !handsInstance || !handVideo) return;
    if (handVideo.readyState >= 2) {
      try {
        await handsInstance.send({ image: handVideo });
      } catch (e) {}
    }
    if (handLoopActive) {
      setTimeout(pumpHandFrames, 95);
    }
  }

  function onMediaPipeHandsResults(results) {
    if (!handActive) return;
    const hands = results.multiHandLandmarks || [];
    if (hands.length === 0) {
      window.AsciiScene3D.setGalaxyExpansion(0);
      handStatus.textContent = 'Đưa bàn tay vào khung hình nhé ✨';
      return;
    }

    const now = performance.now();

    if (hands.length === 2) {
      const h1 = hands[0];
      const h2 = hands[1];
      const indexDist = Math.hypot(h1[8].x - h2[8].x, h1[8].y - h2[8].y);
      const thumbDist = Math.hypot(h1[4].x - h2[4].x, h1[4].y - h2[4].y);
      if (indexDist < 0.16 && thumbDist < 0.18 && now - lastHeartTrigger > 1600) {
        lastHeartTrigger = now;
        handStatus.textContent = '🫶 Trái tim: Bắn pháo hoa hồng!';
        for (let k = 0; k < 3; k++) {
          setTimeout(() => {
            spawnStardust(viewW * (0.28 + Math.random() * 0.44), viewH * (0.22 + Math.random() * 0.35), 48, true);
          }, k * 150);
        }
        playSparkleChord();
        return;
      }
    }

    const lm = hands[0];
    const pinchDist = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
    let extended = 0;
    [[8, 6], [12, 10], [16, 14], [20, 18]].forEach(([tip, pip]) => {
      if (lm[tip].y < lm[pip].y - 0.02) extended++;
    });
    const thumbOpen = Math.hypot(lm[4].x - lm[5].x, lm[4].y - lm[5].y) > 0.07;

    if (pinchDist < 0.048 && now - lastPinchTrigger > 2100) {
      lastPinchTrigger = now;
      window.AsciiScene3D.setGalaxyExpansion(0);
      handStatus.textContent = '🤏 Chụm ngón: Mở lời chúc tiếp theo!';
      openScratchWishModal(nextUnopenedCursor % 3);
      nextUnopenedCursor++;
    } else if (extended >= 4 && thumbOpen) {
      window.AsciiScene3D.setGalaxyExpansion(1.0);
      handStatus.textContent = '🖐️ Xòe bàn tay: Bung dải ngân hà!';
    } else {
      window.AsciiScene3D.setGalaxyExpansion(0);
      handStatus.textContent = '🖐️ Xòe tay · 🤏 Chụm ngón · 🫶 2 tay tạo tim';
    }
  }

  // DIY Decorate & Wish Shooting-Star Drawer
  decorToggleBtn.addEventListener('click', () => {
    decorDrawer.classList.toggle('open');
  });
  drawerCloseBtn.addEventListener('click', () => {
    decorDrawer.classList.remove('open');
  });

  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.getAttribute('data-bow-color');
      document.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      window.AsciiScene3D.setBowColor(hex);
      playCrystalChime(783.99, 0.7);
    });
  });

  addCandyBtn.addEventListener('click', () => {
    window.AsciiScene3D.addCandyCaneToTree();
    playCrystalChime(698.46, 0.7);
    showToast('🍬 Đã gắn thêm kẹo gậy Giáng Sinh lên tán cây 3D!');
  });

  addBaubleBtn.addEventListener('click', () => {
    window.AsciiScene3D.addExtraBaubleToTree();
    playCrystalChime(880.0, 0.7);
    showToast('🔮 Đã gắn thêm quả châu lấp lánh lên cây thông 3D!');
  });

  function submitPersonalWish() {
    const val = personalWishInput.value.trim();
    if (!val) {
      showToast('Khánh Linh hãy nhập một điều ước trước khi gửi nhé ✨');
      return;
    }
    personalWishInput.value = '';
    decorDrawer.classList.remove('open');
    playSparkleChord();
    window.AsciiScene3D.launchPersonalWishStar(val);
    showToast('🌠 Điều ước đã hóa thành ngôi sao bay lên cây thông! Chạm vào sao để đọc lại nhé.');
  }

  sendWishStarBtn.addEventListener('click', submitPersonalWish);
  personalWishInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitPersonalWish();
  });

  // Snapshot Export directly from TrueColor ASCII Canvas + Stardust Layer
  snapshotBtn.addEventListener('click', () => {
    const srcCanvas = window.AsciiScene3D.getAsciiCanvas();
    if (!srcCanvas) return;

    const out = document.createElement('canvas');
    out.width = srcCanvas.width;
    out.height = srcCanvas.height;
    const octx = out.getContext('2d');

    octx.fillStyle = '#000000';
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(srcCanvas, 0, 0, out.width, out.height);
    octx.drawImage(stardustCanvas, 0, 0, out.width, out.height);

    const fontScale = Math.max(16, Math.round(out.width * 0.018));
    octx.font = `700 ${fontScale}px "Dancing Script", Georgia, serif`;
    octx.fillStyle = 'rgba(255, 236, 195, 0.92)';
    octx.textAlign = 'right';
    octx.fillText('Merry Christmas — Khương Khánh Linh ✨', out.width - 24, out.height - 18);

    const link = document.createElement('a');
    link.download = 'Dem-Giang-Sinh-ASCII-Khuong-Khanh-Linh.png';
    link.href = out.toDataURL('image/png');
    link.click();
    playCrystalChime(1046.5, 0.8);
    showToast('📸 Đã lưu ảnh kỷ niệm đêm Giáng Sinh ASCII TrueColor về máy!');
  });

  // Zen / Story Mode
  zenModeBtn.addEventListener('click', () => {
    decorDrawer.classList.remove('open');
    document.body.classList.add('zen-mode');
    showToast('🎬 Chế độ Ngắm cảnh đêm / Quay Story — Bấm biểu tượng con mắt ở góc phải để hiện lại nút');
  });

  zenRestoreBtn.addEventListener('click', () => {
    document.body.classList.remove('zen-mode');
  });

  function showToast(msg) {
    if (toastTimer) clearTimeout(toastTimer);
    toastBanner.textContent = msg;
    toastBanner.classList.add('show');
    toastTimer = setTimeout(() => toastBanner.classList.remove('show'), 3200);
  }

  /* ------------------------------------------------------------------------
     BOOT TRUECOLOR ASCII 3D WORLD
  ------------------------------------------------------------------------ */
  initStardustCanvas();
  requestAnimationFrame(tickAudioAndStardust);

  window.AsciiScene3D.init(asciiCanvas, {
    callbacks: {
      onWishClick: (idx) => openScratchWishModal(idx),
      onStarClick: (unlocked) => {
        if (unlocked) {
          openUnlimitedVoucherModal();
        } else {
          playCrystalChime(987.77, 0.9);
          showToast(`🌟 Hãy lau tuyết mở đủ 3/3 lời chúc (hiện tại ${unlockedWishes.size}/3) để mở khóa Voucher Noel trên đỉnh cây nhé!`);
        }
      },
      onChimeClick: (noteIdx) => {
        const freq = CHIME_FREQS[noteIdx % CHIME_FREQS.length];
        playCrystalChime(freq, 1.15);
      },
      onUserStarClick: (wishText) => openPersonalStarModal(wishText),
      onSnowShake: () => showToast('❄️ Cơn gió tuyết mùa đông đang bay cuộn khắp bầu trời!'),
      onGiftCountChange: (count) => {
        if (santaGiftCountEl) santaGiftCountEl.textContent = String(count);
      }
    }
  });
})();
