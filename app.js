/* ==========================================================================
   APP CONTROLLER — ĐÊM GIÁNG SINH KHƯƠNG KHÁNH LINH (ASCII TRUECOLOR 3D)
========================================================================== */
(function () {
  const RECIPIENT = 'Khương Khánh Linh';
  const STORAGE_KEY = 'noel_kl_2026_v2';
  const MAX_CUSTOM_ORNAMENTS = 24;
  const DEFAULT_BOW_HEX = '#ff8fab';
  const VINYL_RING_CIRC = 101.79;
  const HUD_IDLE_MS = 6500;
  const INTRO_REVEAL_MS = 12000;
  const AVATAR_SRC = './assets/linh-avatar.jpg';
  // shortcut: Web3Forms key sits in client HTML (write-only, 250/month free cap); move behind a serverless proxy if spam or volume exceeds free tier
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const WISH_SEND_TIMEOUT_MS = 12000;
  const WISH_MAX_LEN = 240;
  const SENDER_MAX_LEN = 60;

  const WISHES = [
    {
      id: 0,
      tag: 'Điều ước Giáng Sinh 01 / 06',
      title: 'Hơi Ấm Cuối Năm Bên Em',
      photo: './assets/linh-1.jpg',
      objPos: '50% 74%',
      polaroidNote: 'Khánh Linh mùa Noel 🎄',
      text: 'Trời cuối năm se lạnh nhưng có Em nắm tay thì thấy nhẹ tênh, Chúc Em Noel thật trọn vẹn và luôn được yêu thương.'
    },
    {
      id: 1,
      tag: 'Điều ước Giáng Sinh 02 / 06',
      title: 'Món Quà Duy Nhất Mùa Noel',
      photo: './assets/linh-4.jpg',
      objPos: '50% 88%',
      polaroidNote: 'Giữa rừng thông tuyết trắng ❄️',
      text: 'Giáng sinh này mình không xin quà từ ông già Noel nữa, xin giữ Em ở lại là đủ.'
    },
    {
      id: 2,
      tag: 'Điều ước Giáng Sinh 03 / 06',
      title: 'Nắm Tay Qua Nhiều Mùa Noel Nữa',
      photo: './assets/linh-6.jpg',
      objPos: '50% 42%',
      polaroidNote: 'Nụ cười thương nhất 💗',
      text: 'Mùa Giáng sinh này chẳng cần quà gì cầu kỳ, chỉ mong hai đứa vẫn nắm tay nhau qua thêm nhiều mùa Noel nữa.'
    },
    {
      id: 3,
      tag: 'Điều ước Giáng Sinh 04 / 06',
      title: 'Giáng Sinh Ấm Áp Bên Cục Dàng',
      photo: './assets/linh-2.jpg',
      objPos: '50% 78%',
      polaroidNote: 'Trước hiên nhà gỗ phủ tuyết ❄️',
      text: 'Merry Christmas Cục Dàng 🩷 Chúc em giáng sinh an lành, ấm áp ngập tràn iu thương, niềm vui và hạnh phúc bên cạnh những người em iu thương.'
    },
    {
      id: 4,
      tag: 'Điều ước Giáng Sinh 05 / 06',
      title: 'Cười Thật Nhiều Và Luôn May Mắn',
      photo: './assets/linh-3.jpg',
      objPos: '50% 88%',
      polaroidNote: 'Giữa rừng thông tuyết trắng 🤍',
      text: 'Chúc em tất cả trừ vất vả và cười nhiều lên mong những điều may mắn và tốt đẹp sẽ đến với em thương nhìu ❤️.'
    },
    {
      id: 5,
      tag: 'Điều ước Giáng Sinh 06 / 06',
      title: 'Khoảnh Khắc Bình An Mùa Đông',
      photo: './assets/linh-5.jpg',
      objPos: '50% 38%',
      polaroidNote: 'Dịu dàng dưới ánh đèn vàng 🎀',
      text: 'Chúc Giáng sinh của em tràn ngập những khoảnh khắc đặc biệt, ấm áp, bình an và hạnh phúc, niềm vui được ở bên những người thân yêu.'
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

  const EASTER_EGGS = [
    {
      id: 'snowman',
      icon: '⛄',
      title: 'Người tuyết tinh nghịch',
      clue: 'Chạm vào Người tuyết bên dưới cây thông để xem chiếc mũ bất ngờ nảy lên.'
    },
    {
      id: 'fox',
      icon: '🦊',
      title: 'Bạn Cáo tuyết nhỏ',
      clue: 'Chạm khẽ vào bạn Cáo tuyết để nghe tiếng chuông và xem chiếc đuôi vẫy mừng.'
    },
    {
      id: 'santa',
      icon: '🛷',
      title: 'Xe trượt Ông già Noel',
      clue: 'Bắt trúng Ông già Noel trên trời để nhận hộp quà vàng và tiếng “Ho Ho Ho!”.'
    },
    {
      id: 'chime',
      icon: '🔔',
      title: 'Dàn chuông quả châu',
      clue: 'Chạm vào các quả châu phát sáng trên cây để gõ lên 8 nốt chuông pha lê.'
    },
    {
      id: 'blizzard',
      icon: '❄️',
      title: 'Phép màu bão tuyết',
      clue: 'Lắc điện thoại hoặc lướt chuột qua lại thật nhanh để gọi quầng trăng và băng giá.'
    },
    {
      id: 'constellation',
      icon: '✨',
      title: 'Chòm sao K · L · Khánh Linh',
      clue: 'Tìm và chạm vào chòm sao K · L & dòng chữ Khánh Linh lấp lánh ở góc trái bầu trời đêm.'
    },
    {
      id: 'winter_wind',
      icon: '🌬️',
      title: 'Hơi thở gió đông',
      clue: 'Bật “Thổi tuyết” rồi thổi nhẹ vào micro (hoặc dùng cử chỉ tay AI) để lay động cả khu rừng.'
    }
  ];

  const HANDWRITTEN_LETTER = [
    'Gửi Khương Khánh Linh thương,',
    '',
    'Đêm nay là 24 · 12 · 2026 — trời cuối năm hơi se lạnh, nhưng mỗi lần nghĩ đến nụ cười của em, cả bầu trời mùa đông bỗng nhiên ấm lại kỳ lạ.',
    '',
    'Món quà nhỏ này không chỉ là những dòng chữ ASCII xếp trên màn hình, mà là từng giây phút mình muốn gom lại thật khẽ: tiếng nhạc em nghe, ánh đèn chạy quanh tán thông, bông tuyết rơi ngang, và những điều ước bình dị nhất dành riêng cho em.',
    '',
    'Chúc em luôn bình an, cười thật nhiều, chẳng bao giờ phải vất vả một mình. Và nếu được ước một điều cho nhiều mùa Noel sau nữa… mình vẫn chỉ muốn nắm tay em đi qua hết những đêm tuyết như thế này.',
    '',
    'Merry Christmas, Cục Dàng 🤍',
    '— Luôn thương em thật nhiều.'
  ].join('\n');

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

  const ICON_PAUSE_SVG =
    '<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">' +
    '<rect x="6" y="4" width="4.5" height="16" rx="1.4" />' +
    '<rect x="13.5" y="4" width="4.5" height="16" rx="1.4" />' +
    '</svg>';
  const ICON_PLAY_SVG =
    '<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">' +
    '<path d="M7.5 4.8a1 1 0 0 1 1.5-.86l11.2 6.8a1 1 0 0 1 0 1.72L9 19.26a1 1 0 0 1-1.5-.86V4.8Z" />' +
    '</svg>';
  const ICON_STAR_SVG =
    '<path d="M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.34L12 17.04l-5.7 2.99 1.09-6.34-4.61-4.49 6.37-.93L12 2.5Z" />';

  /* ------------------------------------------------------------------------
     PERSISTENCE, VIEWPORT, DEVICE & HAPTIC HELPERS
  ------------------------------------------------------------------------ */
  const StatePersistence = {
    load() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : null;
      } catch (e) {
        return null;
      }
    },
    save(data) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {}
    },
    clear() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
    }
  };

  function getViewportSize() {
    const vv = window.visualViewport;
    const w = (vv && vv.width > 0) ? vv.width : window.innerWidth;
    const h = (vv && vv.height > 0) ? vv.height : window.innerHeight;
    return { w: Math.max(320, Math.round(w)), h: Math.max(320, Math.round(h)) };
  }

  function isIOSDevice() {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) ||
      ((navigator.platform === 'MacIntel' || /Macintosh/.test(ua)) && navigator.maxTouchPoints > 1);
  }

  function triggerHaptic(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern == null ? 8 : pattern);
      }
    } catch (e) {}
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function getWeb3FormsKey() {
    return String(window.WISH_WEB3FORMS_KEY || '').trim();
  }

  function sanitizeSingleLine(str, maxLen) {
    return String(str || '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  }

  async function sendWishToOwner(wishText, senderName) {
    const key = getWeb3FormsKey();
    if (!key) return { ok: false, reason: 'unconfigured' };
    const safeSender = sanitizeSingleLine(senderName, SENDER_MAX_LEN);
    const safeWish = sanitizeSingleLine(wishText, WISH_MAX_LEN);
    const fd = new FormData();
    fd.append('access_key', key);
    fd.append('subject', safeSender ? `Điều ước Giáng Sinh từ ${safeSender}` : 'Điều ước Giáng Sinh mới');
    fd.append('from_name', safeSender || 'Người gửi ẩn danh');
    fd.append('message', [
      `Người gửi: ${safeSender || 'Ẩn danh'}`,
      `Điều ước: "${safeWish}"`,
      `Thời gian: ${new Date().toLocaleString('vi-VN')}`,
      `Nguồn: ${window.location.protocol === 'file:' ? 'Mở trực tiếp từ file HTML (file://)' : window.location.origin + window.location.pathname}`
    ].join('\n'));
    fd.append('botcheck', '');

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timerId = controller ? setTimeout(() => controller.abort(), WISH_SEND_TIMEOUT_MS) : null;
    try {
      // No custom headers so FormData stays a CORS-simple POST (works on https:// and file:// Origin: null)
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        body: fd,
        signal: controller ? controller.signal : undefined
      });
      let payload = null;
      try { payload = await res.json(); } catch (_e) {}
      if (res.ok && (!payload || payload.success !== false)) {
        return { ok: true };
      }
      return { ok: false, reason: (payload && payload.message) ? String(payload.message) : `http_${res.status}` };
    } catch (err) {
      return { ok: false, reason: (err && err.name === 'AbortError') ? 'timeout' : 'network' };
    } finally {
      if (timerId !== null) clearTimeout(timerId);
    }
  }

  function rgbToHex(rgb) {
    if (!Array.isArray(rgb) || rgb.length !== 3) return DEFAULT_BOW_HEX;
    return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }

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
  const topHud = document.querySelector('.top-hud');

  const champagneFlash = document.getElementById('champagneFlash');
  const envelopeStage = document.getElementById('envelopeStage');
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const hudLayer = document.getElementById('hudLayer');
  const toastBanner = document.getElementById('toastBanner');

  const musicPill = document.getElementById('musicPill');
  const miniVinyl = document.getElementById('miniVinyl');
  const vinylProgressCircle = document.getElementById('vinylProgressCircle');
  const miniPlayBtn = document.getElementById('miniPlayBtn');
  const musicTimeTxt = document.getElementById('musicTimeTxt');
  const musicSeekBar = document.getElementById('musicSeekBar');
  const musicSeekFill = document.getElementById('musicSeekFill');

  const progressBadge = document.getElementById('progressBadge');
  const progressBadgeIcon = document.getElementById('progressBadgeIcon');
  const progressBadgeText = document.getElementById('progressBadgeText');
  const letterHudBtn = document.getElementById('letterHudBtn');

  const autoRotateBtn = document.getElementById('autoRotateBtn');
  const choreoModeBtn = document.getElementById('choreoModeBtn');
  const choreoExitBtn = document.getElementById('choreoExitBtn');
  const skipIntroBtn = document.getElementById('skipIntroBtn');
  const secretLogBtn = document.getElementById('secretLogBtn');
  const secretCountText = document.getElementById('secretCountText');
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxIcon = document.getElementById('sfxIcon');
  const sfxLabel = document.getElementById('sfxLabel');

  const micBlowBtn = document.getElementById('micBlowBtn');
  const handGestureBtn = document.getElementById('handGestureBtn');
  const decorToggleBtn = document.getElementById('decorToggleBtn');
  const snapshotBtn = document.getElementById('snapshotBtn');
  const zenModeBtn = document.getElementById('zenModeBtn');
  const zenRestoreBtn = document.getElementById('zenRestoreBtn');
  const openGalleryBtn = document.getElementById('openGalleryBtn');

  const mobileToolsBtn = document.getElementById('mobileToolsBtn');
  const mobileToolsPanel = document.getElementById('mobileToolsPanel');
  const mobileToolsCloseBtn = document.getElementById('mobileToolsCloseBtn');
  const mMicBtn = document.getElementById('mMicBtn');
  const mHandBtn = document.getElementById('mHandBtn');
  const mDecorBtn = document.getElementById('mDecorBtn');
  const mSnapshotBtn = document.getElementById('mSnapshotBtn');
  const mChoreoBtn = document.getElementById('mChoreoBtn');
  const mSecretBtn = document.getElementById('mSecretBtn');
  const mSecretCountText = document.getElementById('mSecretCountText');
  const mSfxBtn = document.getElementById('mSfxBtn');
  const mSfxLabel = document.getElementById('mSfxLabel');
  const mLetterBtn = document.getElementById('mLetterBtn');

  const decorDrawer = document.getElementById('decorDrawer');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const addCandyBtn = document.getElementById('addCandyBtn');
  const addBaubleBtn = document.getElementById('addBaubleBtn');
  const ornamentCountTxt = document.getElementById('ornamentCountTxt');
  const undoOrnamentBtn = document.getElementById('undoOrnamentBtn');
  const clearOrnamentsBtn = document.getElementById('clearOrnamentsBtn');
  const wishDockWrap = document.getElementById('wishDockWrap');
  const wishDockToggle = document.getElementById('wishDockToggle');
  const wishDockCollapseBtn = document.getElementById('wishDockCollapseBtn');
  const wishDock = document.getElementById('wishDock');
  const wishPillCount = document.getElementById('wishPillCount');
  const wishHeaderCount = document.getElementById('wishHeaderCount');
  const wishSenderInput = document.getElementById('wishSenderInput');
  const personalWishInput = document.getElementById('personalWishInput');
  const sendWishStarBtn = document.getElementById('sendWishStarBtn');
  const wishStarsList = document.getElementById('wishStarsList');
  const resetAllBtn = document.getElementById('resetAllBtn');

  const handCamBox = document.getElementById('handCamBox');
  const handVideo = document.getElementById('handVideo');
  const handLedRow = document.getElementById('handLedRow');
  const handLedLabel = document.getElementById('handLedLabel');
  const handStatus = document.getElementById('handStatus');

  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalContentHost = document.getElementById('modalContentHost');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  /* ------------------------------------------------------------------------
     STATE
  ------------------------------------------------------------------------ */
  let hasEnteredWorld = false;
  let wishDockUserToggled = false;
  let introRevealTimer = null;
  let hudIdleTimer = null;
  let resetConfirmTimer = null;

  const unlockedWishes = new Set();
  const discoveredEggs = new Set();
  let pendingGrandFinale = false;
  let voucherActivated = false;
  let currentBowHex = DEFAULT_BOW_HEX;
  let sfxEnabled = true;

  let nextUnopenedCursor = 0;
  let lastLyricIndex = -1;
  let lastLyricText = '';
  let toastTimer = null;
  let activeLightboxIdx = -1;
  let lightboxSlideshowTimer = null;
  let lightboxSlideshowOn = false;
  let letterTypingTimer = null;
  let activeSnapshotBlobUrl = null;

  let choreoActive = false;
  let prevAudioLoop = true;
  let lastChoreoStage = -1;
  const choreoSalvoFlags = new Set();
  let lastCanvasTapMs = 0;
  let lastCanvasTapX = 0;
  let lastCanvasTapY = 0;

  let audioCtx = null;
  let noiseBuffer = null;
  let musicAnalyser = null;
  let musicFreqData = null;
  let musicSourceConnected = false;
  let smoothedEnergy = 0.2;
  let lastScratchSfxMs = 0;
  let lastFireworkSfxMs = 0;
  let lastWindSfxMs = 0;

  let micActive = false;
  let micStream = null;
  let micAnalyser = null;
  let micDataArr = null;

  let handActive = false;
  let handStream = null;
  let handsInstance = null;
  let handLoopActive = false;
  let handTimerId = null;
  let lastPinchTrigger = 0;
  let lastHeartTrigger = 0;
  let isSendingWish = false;

  /* ------------------------------------------------------------------------
     PERSISTENCE SNAPSHOT
  ------------------------------------------------------------------------ */
  function persistCurrentState() {
    const api = window.AsciiScene3D;
    StatePersistence.save({
      v: 2,
      unlockedWishes: Array.from(unlockedWishes),
      customBowRgb: (api && api.getBowRgb) ? api.getBowRgb() : null,
      customBowHex: currentBowHex,
      customOrnaments3D: (api && api.getCustomOrnaments) ? api.getCustomOrnaments() : [],
      userWishStars3D: (api && api.getUserWishStars) ? api.getUserWishStars() : [],
      voucherActivated,
      discoveredEggs: Array.from(discoveredEggs),
      sfxEnabled
    });
  }

  function applySavedState() {
    const saved = StatePersistence.load();
    if (!saved) {
      updateSfxUI();
      updateSecretCounterUI();
      refreshDecorDrawerUI();
      return;
    }

    if (typeof saved.sfxEnabled === 'boolean') {
      sfxEnabled = saved.sfxEnabled;
    }
    voucherActivated = Boolean(saved.voucherActivated);

    if (Array.isArray(saved.discoveredEggs)) {
      saved.discoveredEggs.forEach((id) => {
        if (EASTER_EGGS.some((e) => e.id === id)) discoveredEggs.add(id);
      });
      if (discoveredEggs.has('constellation') && window.AsciiScene3D && window.AsciiScene3D.setConstellationAwakened) {
        window.AsciiScene3D.setConstellationAwakened(true);
      }
    }

    const bowHex = (typeof saved.customBowHex === 'string' && /^#[0-9a-f]{6}$/i.test(saved.customBowHex))
      ? saved.customBowHex.toLowerCase()
      : (Array.isArray(saved.customBowRgb) ? rgbToHex(saved.customBowRgb) : DEFAULT_BOW_HEX);
    currentBowHex = bowHex;
    if (window.AsciiScene3D && window.AsciiScene3D.setBowColor) {
      window.AsciiScene3D.setBowColor(currentBowHex);
    }
    document.querySelectorAll('.swatch-btn').forEach((b) => {
      b.classList.toggle('active', (b.getAttribute('data-bow-color') || '').toLowerCase() === currentBowHex);
    });

    if (Array.isArray(saved.customOrnaments3D) && window.AsciiScene3D && window.AsciiScene3D.setCustomOrnaments) {
      window.AsciiScene3D.setCustomOrnaments(saved.customOrnaments3D);
    }

    if (Array.isArray(saved.userWishStars3D) && window.AsciiScene3D && window.AsciiScene3D.restoreUserWishStars) {
      window.AsciiScene3D.restoreUserWishStars(saved.userWishStars3D);
    }

    if (Array.isArray(saved.unlockedWishes)) {
      saved.unlockedWishes.forEach((rawId) => {
        const idx = Number(rawId);
        if (Number.isInteger(idx) && idx >= 0 && idx < WISHES.length) {
          unlockedWishes.add(idx);
          if (window.AsciiScene3D && window.AsciiScene3D.setWishUnlocked) {
            window.AsciiScene3D.setWishUnlocked(idx);
          }
          const btn = document.querySelector(`.wish-quick-btn[data-wish="${idx}"]`);
          if (btn) btn.classList.add('done');
        }
      });
      updateWishProgressBadge(true);
    }

    updateSfxUI();
    updateSecretCounterUI();
    refreshDecorDrawerUI();
  }

  function updateWishProgressBadge(isRestore) {
    const count = unlockedWishes.size;
    const total = WISHES.length;
    if (count < total) {
      progressBadge.classList.remove('unlocked');
      if (progressBadgeText) progressBadgeText.textContent = `Đã mở ${count}/${total} lời chúc`;
      if (letterHudBtn) letterHudBtn.hidden = true;
      if (mLetterBtn) mLetterBtn.hidden = true;
    } else {
      progressBadge.classList.add('unlocked');
      if (progressBadgeIcon) progressBadgeIcon.innerHTML = ICON_STAR_SVG;
      if (progressBadgeText) progressBadgeText.textContent = `Đã mở ${total}/${total} · Nhận Voucher!`;
      if (letterHudBtn) letterHudBtn.hidden = false;
      if (mLetterBtn) mLetterBtn.hidden = false;
      if (isRestore && window.AsciiScene3D && window.AsciiScene3D.unlockFinalStar) {
        window.AsciiScene3D.unlockFinalStar({ restoreAurora: true });
      }
      syncLyricsTopOffset();
    }
  }

  /* ------------------------------------------------------------------------
     WEB AUDIO SFX SYNTHESIZER & SAFARI iOS-SAFE MUSIC ANALYSER
  ------------------------------------------------------------------------ */
  function ensureAudioContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 1.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  async function setupMusicAnalyserIfSafe() {
    if (musicSourceConnected) return;
    // Skip createMediaElementSource completely on iOS/iPadOS so silent switch never mutes audio
    if (isIOSDevice()) return;

    const isSafeOrigin = window.location.protocol !== 'file:' ||
      audio.src.startsWith('blob:') ||
      audio.src.startsWith('data:');
    if (!isSafeOrigin) return;

    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      if (ctx.state !== 'running') {
        await ctx.resume();
      }
      if (ctx.state !== 'running' || musicSourceConnected) return;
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

  function getBeatEnvelopeAt(t) {
    const dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 189;
    const ratio = Math.max(0, Math.min(0.9999, t / dur));
    const idx = Math.min(BEAT_ENVELOPE.length - 1, Math.floor(ratio * BEAT_ENVELOPE.length));
    return (BEAT_ENVELOPE[idx] / 99) * (0.85 + 0.15 * Math.sin(t * 8));
  }

  function playCrystalChime(freq, duration) {
    if (!sfxEnabled) return;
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
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.018);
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
    if (!sfxEnabled) return;
    [523.25, 659.25, 783.99, 1046.50].forEach((f, idx) => {
      setTimeout(() => playCrystalChime(f, 1.2), idx * 75);
    });
  }

  function playConstellationArpeggio() {
    if (!sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98];
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const base = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const t0 = base + idx * 0.062;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const subGain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t0);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.0, t0);
      subGain.gain.setValueAtTime(0.08, t0);

      gain.gain.setValueAtTime(0.0008, t0);
      gain.gain.exponentialRampToValueAtTime(0.115, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0006, t0 + 1.45);

      osc1.connect(gain);
      osc2.connect(subGain);
      subGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + 1.5);
      osc2.stop(t0 + 1.5);
    });
  }

  function playSnowScratchSfx() {
    if (!sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastScratchSfxMs < 75) return;
    lastScratchSfxMs = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000 + Math.random() * 1250, now);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    const startOff = Math.random() * 0.8;
    src.start(now, startOff, 0.085);
    src.stop(now + 0.09);
  }

  function playFireworkBurstSfx(intensity) {
    if (!sfxEnabled || !hasEnteredWorld || document.hidden) return;
    const nowMs = performance.now();
    if (nowMs - lastFireworkSfxMs < 140) return;
    lastFireworkSfxMs = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const amp = Math.max(0.2, Math.min(1, intensity == null ? 0.6 : intensity));

    // Warm low "bụp"
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(138, now);
    boom.frequency.exponentialRampToValueAtTime(44, now + 0.24);
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.11 * amp, now + 0.012);
    boomGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.30);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.32);

    // Subtle sparkle crackles
    const nBuf = getNoiseBuffer(ctx);
    const pops = amp > 0.65 ? 5 : 3;
    for (let i = 0; i < pops; i++) {
      const t0 = now + 0.05 + i * 0.055 + Math.random() * 0.035;
      const src = ctx.createBufferSource();
      src.buffer = nBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2600 + Math.random() * 1800, t0);
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.001, t0);
      pg.gain.linearRampToValueAtTime(0.032 * amp, t0 + 0.006);
      pg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.08);
      src.connect(hp);
      hp.connect(pg);
      pg.connect(ctx.destination);
      src.start(t0, Math.random() * 0.7, 0.09);
      src.stop(t0 + 0.1);
    }
  }

  function playSleighBellsSfx() {
    if (!sfxEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const base = ctx.currentTime;
    const hits = [0, 0.095, 0.19, 0.31];
    hits.forEach((off, idx) => {
      const freqs = idx % 2 === 0 ? [2560, 3420, 4680] : [2880, 3840, 5120];
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, base + off);
        g.gain.setValueAtTime(0.0008, base + off);
        g.gain.linearRampToValueAtTime(0.028, base + off + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0005, base + off + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(base + off);
        osc.stop(base + off + 0.18);
      });
    });
  }

  function playWinterWindSfx() {
    if (!sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastWindSfxMs < 1100) return;
    lastWindSfxMs = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(880, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(320, now + 1.25);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 1.3);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now, 0, 1.32);
    src.stop(now + 1.35);
  }

  function playStampSealSfx() {
    if (!sfxEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(155, now);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.11);
    tg.gain.setValueAtTime(0.001, now);
    tg.gain.linearRampToValueAtTime(0.18, now + 0.008);
    tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    thud.connect(tg);
    tg.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.18);

    setTimeout(() => playCrystalChime(1046.5, 0.9), 85);
  }

  function updateSfxUI() {
    if (sfxToggleBtn) {
      sfxToggleBtn.classList.toggle('active', sfxEnabled);
      sfxToggleBtn.setAttribute('aria-pressed', String(sfxEnabled));
    }
    if (sfxIcon) sfxIcon.textContent = sfxEnabled ? '🔔' : '🔕';
    if (sfxLabel) sfxLabel.textContent = sfxEnabled ? 'SFX' : 'Tắt';
    if (mSfxBtn) mSfxBtn.classList.toggle('active', sfxEnabled);
    if (mSfxLabel) mSfxLabel.textContent = sfxEnabled ? 'Hiệu ứng: Bật' : 'Hiệu ứng: Tắt';
  }

  function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    updateSfxUI();
    persistCurrentState();
    if (sfxEnabled) playCrystalChime(880, 0.5);
    showToast(sfxEnabled ? '🔔 Đã bật hiệu ứng âm thanh (SFX)' : '🔕 Đã tắt hiệu ứng âm thanh (nhạc nền vẫn phát bình thường)');
  }

  if (sfxToggleBtn) sfxToggleBtn.addEventListener('click', toggleSfx);
  if (mSfxBtn) mSfxBtn.addEventListener('click', toggleSfx);

  /* ------------------------------------------------------------------------
     2D STARDUST FINGER TRAIL & CONFETTI OVERLAY (BOUNDED ZERO-WASTE LOOP)
  ------------------------------------------------------------------------ */
  const MAX_STARDUST = 240;
  const initVp = getViewportSize();
  let viewW = initVp.w;
  let viewH = initVp.h;
  const stardustTrail = [];
  let stardustRafId = null;
  let stardustDirty = false;
  let lastPointerSpawnMs = 0;

  function syncLyricsTopOffset() {
    if (!skyLyricsLayer || !topHud) return;
    const rect = topHud.getBoundingClientRect();
    const bottom = rect.height > 0 ? rect.bottom : 50;
    skyLyricsLayer.style.top = Math.round(bottom + 6) + 'px';
  }

  function initStardustCanvas() {
    resizeStardust();
    syncLyricsTopOffset();
    if (typeof ResizeObserver !== 'undefined' && topHud) {
      new ResizeObserver(syncLyricsTopOffset).observe(topHud);
    }
    const handleResize = () => {
      resizeStardust();
      syncLyricsTopOffset();
    };
    window.addEventListener('resize', handleResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }
    window.addEventListener('orientationchange', () => {
      setTimeout(handleResize, 120);
    });
    window.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastPointerSpawnMs < 22) return;
      lastPointerSpawnMs = now;
      spawnStardust(e.clientX, e.clientY, 2, false);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (stardustRafId !== null) {
          cancelAnimationFrame(stardustRafId);
          stardustRafId = null;
        }
      } else if (stardustRafId === null) {
        stardustRafId = requestAnimationFrame(tickAudioAndStardust);
      }
    });
  }

  function resizeStardust() {
    const vp = getViewportSize();
    viewW = vp.w;
    viewH = vp.h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    stardustCanvas.width = Math.floor(viewW * dpr);
    stardustCanvas.height = Math.floor(viewH * dpr);
    stardustCanvas.style.width = viewW + 'px';
    stardustCanvas.style.height = viewH + 'px';
    dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stardustDirty = true;
  }

  function spawnStardust(x, y, count, isFirework) {
    const colors = ['#ffb3c9', '#ffe5a8', '#ffffff', '#ff7aa2'];
    for (let i = 0; i < count; i++) {
      if (stardustTrail.length >= MAX_STARDUST) {
        stardustTrail[i % MAX_STARDUST] = stardustTrail[stardustTrail.length - 1];
        stardustTrail.pop();
      }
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
    stardustDirty = true;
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
    if (document.hidden) {
      stardustRafId = null;
      return;
    }
    stardustRafId = requestAnimationFrame(tickAudioAndStardust);

    let targetE = 0.18;
    if (!audio.paused) {
      if (musicAnalyser && musicFreqData && audioCtx && audioCtx.state === 'running') {
        musicAnalyser.getByteFrequencyData(musicFreqData);
        let bassSum = 0;
        let midSum = 0;
        for (let i = 0; i < 10; i++) bassSum += musicFreqData[i];
        for (let i = 10; i < 36; i++) midSum += musicFreqData[i];
        targetE = Math.min(1, (bassSum / (10 * 255)) * 0.65 + (midSum / (26 * 255)) * 0.55);
      } else {
        targetE = getBeatEnvelopeAt(audio.currentTime);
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
        playWinterWindSfx();
        markEasterEggDiscovered('winter_wind');
      }
    }

    if (stardustTrail.length === 0 && !stardustDirty) return;

    dustCtx.clearRect(0, 0, viewW, viewH);
    if (stardustTrail.length === 0) {
      stardustDirty = false;
      return;
    }

    for (let i = stardustTrail.length - 1; i >= 0; i--) {
      const p = stardustTrail[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.life -= p.decay;
      if (p.life <= 0) {
        stardustTrail[i] = stardustTrail[stardustTrail.length - 1];
        stardustTrail.pop();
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
    stardustDirty = true;
  }

  /* ------------------------------------------------------------------------
     AUTO-FADE HUD (IDLE 6.5S -> OPACITY 0.35)
  ------------------------------------------------------------------------ */
  let lastActivityTouchMs = 0;

  function canFadeHud() {
    if (!hasEnteredWorld) return false;
    if (document.body.classList.contains('intro-clean')) return false;
    if (document.body.classList.contains('zen-mode')) return false;
    if (document.body.classList.contains('choreo-mode')) return false;
    if (modalBackdrop.classList.contains('open')) return false;
    if (decorDrawer.classList.contains('open')) return false;
    if (mobileToolsPanel && mobileToolsPanel.classList.contains('open')) return false;
    if (isWishDockFocused()) return false;
    if (isCompactWishViewport() && isWishDockOpen()) return false;
    return true;
  }

  function resetHudIdleTimer() {
    hudLayer.classList.remove('hud-idle');
    if (hudIdleTimer) clearTimeout(hudIdleTimer);
    if (!canFadeHud()) return;
    hudIdleTimer = setTimeout(() => {
      if (canFadeHud()) hudLayer.classList.add('hud-idle');
    }, HUD_IDLE_MS);
  }

  ['pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, resetHudIdleTimer, { passive: true });
  });
  window.addEventListener('pointermove', () => {
    const now = performance.now();
    if (now - lastActivityTouchMs < 180) return;
    lastActivityTouchMs = now;
    resetHudIdleTimer();
  }, { passive: true });

  /* ------------------------------------------------------------------------
     OPENING ENVELOPE, CHAMPAGNE FLASH & 12S CLEAN INTRO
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
        playWinterWindSfx();
        triggerHaptic(12);
        markEasterEggDiscovered('blizzard');
      }
    });
  }

  function finishIntroReveal(skipped) {
    if (introRevealTimer) {
      clearTimeout(introRevealTimer);
      introRevealTimer = null;
    }
    if (!document.body.classList.contains('intro-clean')) return;
    document.body.classList.remove('intro-clean');
    syncLyricsTopOffset();
    resetHudIdleTimer();
    if (!skipped) {
      showToast('✨ Ngôi sao đỉnh cây đã sáng — Chạm bầu trời bắn pháo hoa hoặc khám phá 7 điều bí mật nhé!');
    }
  }

  function triggerOpenEnvelope() {
    if (hasEnteredWorld) return;
    hasEnteredWorld = true;

    const rect = envelopeWrapper.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.54;
    spawnStardust(cx, cy, 68, true);
    playSparkleChord();
    triggerHaptic(12);

    envelopeWrapper.classList.add('opening');
    document.body.classList.add('intro-clean');
    setupMusicAnalyserIfSafe();
    audio.play().then(() => {
      setMusicPlayingUI(true);
    }).catch(() => {
      setMusicPlayingUI(false);
    });
    requestIOSMotionIfNeeded();

    setTimeout(() => {
      if (champagneFlash) {
        champagneFlash.classList.remove('active');
        void champagneFlash.offsetWidth;
        champagneFlash.classList.add('active');
        setTimeout(() => champagneFlash.classList.remove('active'), 820);
      }
      spawnStardust(cx, cy - 30, 80, true);
      window.AsciiScene3D.openEnvelopeBurst();
    }, 340);

    setTimeout(() => {
      envelopeStage.classList.add('opened-fade');
      hudLayer.classList.add('visible');
      syncLyricsTopOffset();
      introRevealTimer = setTimeout(() => finishIntroReveal(false), INTRO_REVEAL_MS);
    }, 920);
  }

  envelopeWrapper.addEventListener('click', triggerOpenEnvelope);
  envelopeWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.key === ' ') e.preventDefault();
      triggerOpenEnvelope();
    }
  });
  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', () => finishIntroReveal(true));
  }

  /* ------------------------------------------------------------------------
     MUSIC PLAYER, PROGRESS RING, SEEK BAR & FLOATING LYRICS
  ------------------------------------------------------------------------ */
  function setMusicPlayingUI(playing) {
    if (musicPill) musicPill.classList.toggle('playing', playing);
    miniVinyl.classList.toggle('playing', playing);
    miniPlayBtn.innerHTML = playing ? ICON_PAUSE_SVG : ICON_PLAY_SVG;
    miniPlayBtn.setAttribute('aria-label', playing ? 'Tạm dừng nhạc' : 'Phát nhạc');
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

  function syncMusicProgressUI() {
    const t = audio.currentTime || 0;
    const dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 189;
    const pct = Math.max(0, Math.min(1, t / dur));
    musicTimeTxt.textContent = formatMMSS(t);
    if (vinylProgressCircle) {
      vinylProgressCircle.style.strokeDashoffset = (VINYL_RING_CIRC * (1 - pct)).toFixed(2);
    }
    if (musicSeekFill) {
      musicSeekFill.style.width = (pct * 100).toFixed(2) + '%';
    }
    if (musicSeekBar) {
      musicSeekBar.setAttribute('aria-valuenow', String(Math.round(pct * 100)));
    }
  }

  function seekMusicByRatio(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    const dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 189;
    audio.currentTime = clamped * dur;
    lastLyricIndex = -1;
    lastChoreoStage = -1;
    choreoSalvoFlags.clear();
    syncMusicProgressUI();
    syncLyricForTime(audio.currentTime);
    if (choreoActive) updateChoreographyAt(audio.currentTime);
  }

  let seekingMusic = false;
  function scrubFromPointer(clientX) {
    if (!musicSeekBar) return;
    const rect = musicSeekBar.getBoundingClientRect();
    if (rect.width <= 0) return;
    seekMusicByRatio((clientX - rect.left) / rect.width);
  }

  if (musicSeekBar) {
    musicSeekBar.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      seekingMusic = true;
      try { musicSeekBar.setPointerCapture(e.pointerId); } catch (err) {}
      scrubFromPointer(e.clientX);
    });
    musicSeekBar.addEventListener('pointermove', (e) => {
      if (seekingMusic) scrubFromPointer(e.clientX);
    });
    musicSeekBar.addEventListener('pointerup', () => { seekingMusic = false; });
    musicSeekBar.addEventListener('pointercancel', () => { seekingMusic = false; });
    musicSeekBar.addEventListener('keydown', (e) => {
      const dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 189;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekMusicByRatio((audio.currentTime + 5) / dur);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekMusicByRatio((audio.currentTime - 5) / dur);
      }
    });
  }

  miniPlayBtn.addEventListener('click', toggleAudioPlayback);
  miniVinyl.addEventListener('click', toggleAudioPlayback);
  audio.addEventListener('loadedmetadata', syncMusicProgressUI);

  function syncLyricForTime(t) {
    if (t < LYRICS_TIMELINE[0][0] && lastLyricIndex !== -1) {
      lastLyricIndex = -1;
      lastLyricText = '';
    }
    let activeIdx = -1;
    for (let i = 0; i < LYRICS_TIMELINE.length; i++) {
      if (t >= LYRICS_TIMELINE[i][0]) activeIdx = i;
      else break;
    }
    if (activeIdx !== -1 && activeIdx !== lastLyricIndex) {
      lastLyricIndex = activeIdx;
      lastLyricText = LYRICS_TIMELINE[activeIdx][1];
      spawnFloatingLyric(lastLyricText);
    }
  }

  audio.addEventListener('timeupdate', () => {
    const t = audio.currentTime;
    syncMusicProgressUI();
    syncLyricForTime(t);
    if (choreoActive) updateChoreographyAt(t);
  });

  audio.addEventListener('ended', () => {
    if (choreoActive) stopChoreographyMode(true);
  });

  function spawnFloatingLyric(line) {
    const existing = skyLyricsLayer.querySelectorAll('.floating-lyric:not(.exiting)');
    existing.forEach((oldEl) => {
      oldEl.classList.add('exiting');
      setTimeout(() => {
        if (oldEl.parentNode) oldEl.parentNode.removeChild(oldEl);
      }, 340);
    });

    const el = document.createElement('div');
    el.className = 'floating-lyric';
    el.textContent = line;
    skyLyricsLayer.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 6450);
  }

  /* ------------------------------------------------------------------------
     AUTO-CHOREOGRAPHY SHOW MODE (SYNCED TO LYRICS_TIMELINE & BEAT_ENVELOPE)
  ------------------------------------------------------------------------ */
  function setActiveMorphUI(shape) {
    document.querySelectorAll('.morph-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-morph') === shape);
    });
    document.querySelectorAll('[data-mobile-morph]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-mobile-morph') === shape);
    });
  }

  function updateChoreographyAt(t) {
    const api = window.AsciiScene3D;
    if (!api) return;

    // 0: Intro / Verse (<52s) -> Tree growing & rotating gently
    if (t < 52.0) {
      if (lastChoreoStage !== 0) {
        lastChoreoStage = 0;
        api.setViewMode('all');
        api.setMorphShape('tree');
        api.setAutoRotate(true);
        setActiveMorphUI('tree');
      }
      return;
    }

    // 1: Chorus (52.0s–139.5s) -> 3D Heart pulsing with bass BEAT_ENVELOPE
    if (t < 139.5) {
      if (lastChoreoStage !== 1) {
        lastChoreoStage = 1;
        api.setViewMode('all');
        api.setMorphShape('heart');
        api.setAutoRotate(true);
        setActiveMorphUI('heart');
      }
      return;
    }

    // 2: Climax (139.5s–171.5s) -> "Khánh Linh" 3D calligraphy + symmetric side heart fireworks
    if (t < 171.5) {
      if (lastChoreoStage !== 2) {
        lastChoreoStage = 2;
        api.setViewMode('all');
        api.setMorphShape('name');
        api.setAutoRotate(false);
        setActiveMorphUI('name');
      }
      if (!choreoSalvoFlags.has('climax_a')) {
        choreoSalvoFlags.add('climax_a');
        api.launchFireworkAt(0.18, 0.19, 'heart', 0.05);
        api.launchFireworkAt(0.82, 0.19, 'heart', 0.16);
      }
      if (t >= 146.0 && !choreoSalvoFlags.has('climax_b')) {
        choreoSalvoFlags.add('climax_b');
        api.launchFireworkAt(0.22, 0.17, 'heart', 0.05);
        api.launchFireworkAt(0.78, 0.17, 'heart', 0.18);
      }
      return;
    }

    // 3: Finale (>=171.5s) -> double-ring fireworks then smooth return to calm snowy tree
    if (lastChoreoStage !== 3) {
      lastChoreoStage = 3;
      api.setViewMode('all');
      if (!choreoSalvoFlags.has('outro_a')) {
        choreoSalvoFlags.add('outro_a');
        api.launchFireworkAt(0.22, 0.18, 'doubleRing', 0.05);
        api.launchFireworkAt(0.78, 0.18, 'doubleRing', 0.24);
      }
    }
    if (t >= 174.5 && !choreoSalvoFlags.has('outro_tree')) {
      choreoSalvoFlags.add('outro_tree');
      api.setMorphShape('tree');
      api.setAutoRotate(true);
      api.triggerSnowSwirl(0.45);
      setActiveMorphUI('tree');
    }
    if (t >= 176.5 && !choreoSalvoFlags.has('outro_b')) {
      choreoSalvoFlags.add('outro_b');
      api.launchFireworkAt(0.28, 0.16, 'doubleRing', 0.05);
      api.launchFireworkAt(0.72, 0.16, 'doubleRing', 0.20);
    }
  }

  function startChoreographyMode() {
    if (choreoActive) return;
    if (document.body.classList.contains('intro-clean')) finishIntroReveal(true);
    blurWishDockIfFocused();
    if (isCompactWishViewport()) setWishDockOpen(false);
    setDecorDrawerOpen(false);
    setMobileToolsOpen(false);
    document.body.classList.remove('zen-mode');
    document.body.classList.add('choreo-mode');

    choreoActive = true;
    lastChoreoStage = -1;
    choreoSalvoFlags.clear();
    prevAudioLoop = audio.loop;
    audio.loop = false;

    if (choreoModeBtn) choreoModeBtn.classList.add('active');
    if (mChoreoBtn) mChoreoBtn.classList.add('active');
    hudLayer.classList.remove('hud-idle');

    setupMusicAnalyserIfSafe();
    if (audio.paused) {
      audio.currentTime = 0;
      lastLyricIndex = -1;
      audio.play().then(() => setMusicPlayingUI(true)).catch(() => {});
    }
    updateChoreographyAt(audio.currentTime);
    showToast('🎬 Chế độ Trình diễn theo nhạc — Chạm đúp màn hình hoặc bấm Thoát bất cứ lúc nào!');
  }

  function stopChoreographyMode(fromEnded) {
    if (!choreoActive) return;
    choreoActive = false;
    audio.loop = prevAudioLoop;
    document.body.classList.remove('choreo-mode');
    if (choreoModeBtn) choreoModeBtn.classList.remove('active');
    if (mChoreoBtn) mChoreoBtn.classList.remove('active');
    if (fromEnded) {
      setMusicPlayingUI(false);
      showToast('✨ Kết thúc màn trình diễn Giáng Sinh — Chúc Khánh Linh một đêm an lành!');
    }
    resetHudIdleTimer();
  }

  if (choreoModeBtn) choreoModeBtn.addEventListener('click', startChoreographyMode);
  if (mChoreoBtn) mChoreoBtn.addEventListener('click', startChoreographyMode);
  if (choreoExitBtn) choreoExitBtn.addEventListener('click', () => stopChoreographyMode(false));

  /* ------------------------------------------------------------------------
     DRAWERS (WISH DOCK, DECOR & MOBILE TOOLS PANEL)
  ------------------------------------------------------------------------ */
  function isCompactWishViewport() {
    return window.innerWidth <= 920 || window.innerHeight <= 600;
  }

  function isWishDockFocused() {
    return Boolean(
      wishDock &&
      typeof wishDock.contains === 'function' &&
      document.activeElement &&
      wishDock.contains(document.activeElement)
    );
  }

  function blurWishDockIfFocused() {
    if (isWishDockFocused() && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  }

  function isWishDockOpen() {
    return Boolean(wishDockWrap && wishDockWrap.classList.contains('expanded'));
  }

  function setWishDockOpen(open) {
    if (!wishDockWrap) return;
    const next = Boolean(open);
    if (next && isCompactWishViewport()) {
      setMobileToolsOpen(false);
      setDecorDrawerOpen(false);
    }
    if (!next) blurWishDockIfFocused();
    wishDockWrap.classList.toggle('expanded', next);
    if (wishDockToggle) wishDockToggle.setAttribute('aria-expanded', String(next));
    if (next) refreshDecorDrawerUI();
    resetHudIdleTimer();
  }

  function setDecorDrawerOpen(open) {
    if (open) {
      setMobileToolsOpen(false);
      if (isCompactWishViewport()) setWishDockOpen(false);
    }
    decorDrawer.classList.toggle('open', open);
    decorToggleBtn.classList.toggle('active', open);
    decorToggleBtn.setAttribute('aria-expanded', String(open));
    if (mDecorBtn) mDecorBtn.classList.toggle('active', open);
    if (open) refreshDecorDrawerUI();
    resetHudIdleTimer();
  }

  function setMobileToolsOpen(open) {
    if (!mobileToolsPanel || !mobileToolsBtn) return;
    if (open) {
      decorDrawer.classList.remove('open');
      if (isCompactWishViewport()) setWishDockOpen(false);
    }
    mobileToolsPanel.classList.toggle('open', open);
    mobileToolsBtn.setAttribute('aria-expanded', String(open));
    resetHudIdleTimer();
  }

  if (mobileToolsBtn) {
    mobileToolsBtn.addEventListener('click', () => {
      setMobileToolsOpen(!mobileToolsPanel.classList.contains('open'));
    });
  }
  if (mobileToolsCloseBtn) {
    mobileToolsCloseBtn.addEventListener('click', () => setMobileToolsOpen(false));
  }

  /* ------------------------------------------------------------------------
     MODALS: CLEAN TIMER MANAGEMENT, SCRATCH CARDS, VOUCHER, LETTER,
             SECRET LOG, POLAROID SNAPSHOT & ALBUM LIGHTBOX
  ------------------------------------------------------------------------ */
  function clearModalTimers() {
    if (lightboxSlideshowTimer) {
      clearInterval(lightboxSlideshowTimer);
      lightboxSlideshowTimer = null;
    }
    lightboxSlideshowOn = false;
    if (letterTypingTimer) {
      clearInterval(letterTypingTimer);
      letterTypingTimer = null;
    }
  }

  function openModalWithHTML(html, isWideCard) {
    clearModalTimers();
    activeLightboxIdx = -1;
    setMobileToolsOpen(false);
    if (isCompactWishViewport()) setWishDockOpen(false);
    const cardEl = modalBackdrop.querySelector('.modal-card');
    if (cardEl) cardEl.classList.toggle('wide-wish-card', Boolean(isWideCard));
    modalContentHost.innerHTML = html;
    modalBackdrop.classList.add('open');
    hudLayer.classList.remove('hud-idle');
  }

  function closeModal() {
    clearModalTimers();
    if (activeSnapshotBlobUrl) {
      try { URL.revokeObjectURL(activeSnapshotBlobUrl); } catch (e) {}
      activeSnapshotBlobUrl = null;
    }
    activeLightboxIdx = -1;
    modalBackdrop.classList.remove('open');
    modalContentHost.innerHTML = '';
    resetHudIdleTimer();

    if (pendingGrandFinale) {
      pendingGrandFinale = false;
      setTimeout(() => {
        if (window.AsciiScene3D && window.AsciiScene3D.triggerGrandFinaleFireworks) {
          window.AsciiScene3D.triggerGrandFinaleFireworks();
        }
        playSparkleChord();
        triggerHaptic([16, 40, 24]);
        showToast('🌟 Ngôi sao đỉnh cây đã bùng sáng! Chạm vào ngôi sao hoặc nút trên để mở Voucher & Thư tay nhé!');
      }, 300);
    }
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalBackdrop.classList.contains('open')) {
        closeModal();
      } else if (choreoActive) {
        stopChoreographyMode(false);
      } else if (decorDrawer.classList.contains('open')) {
        setDecorDrawerOpen(false);
      } else if (mobileToolsPanel && mobileToolsPanel.classList.contains('open')) {
        setMobileToolsOpen(false);
      } else if (isWishDockOpen() && (isCompactWishViewport() || isWishDockFocused())) {
        setWishDockOpen(false);
      }
      return;
    }
    if (activeLightboxIdx >= 0 && modalBackdrop.classList.contains('open')) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        openLightboxPhoto((activeLightboxIdx - 1 + LINH_PHOTOS.length) % LINH_PHOTOS.length, false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        openLightboxPhoto((activeLightboxIdx + 1) % LINH_PHOTOS.length, false);
      }
    }
  });

  function findNextUnopenedWish(afterIdx) {
    for (let step = 1; step <= WISHES.length; step++) {
      const candidate = (afterIdx + step) % WISHES.length;
      if (!unlockedWishes.has(candidate)) return candidate;
    }
    return -1;
  }

  function getWishActionState(wishIdx) {
    if (!unlockedWishes.has(wishIdx)) {
      return { label: 'Lau nhanh ✨', action: 'unlock' };
    }
    if (unlockedWishes.size < WISHES.length) {
      return { label: 'Lời chúc tiếp theo →', action: 'next' };
    }
    if (pendingGrandFinale) {
      return { label: '✨ Xem khoảnh khắc 6/6', action: 'finale' };
    }
    return { label: '🌟 Mở Voucher 6/6', action: 'voucher' };
  }

  function openScratchWishModal(wishIdx) {
    const w = WISHES[wishIdx];
    if (!w) return;
    const alreadyDone = unlockedWishes.has(wishIdx);
    const btnCfg = getWishActionState(wishIdx);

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
          <div class="scratch-box" id="scratchBox">
            <p class="scratch-wish-text">“${w.text}”</p>
            <canvas id="scratchCanvas" class="${alreadyDone ? 'melted' : ''}" aria-label="Lớp sương tuyết che lời chúc, chạm và kéo để lau"></canvas>
          </div>
          <div class="scratch-footer">
            <span class="scratch-hint-txt" id="scratchHintTxt">
              ${alreadyDone ? 'Đã lau sạch lớp sương tuyết ✨' : 'Dùng ngón tay / chuột lau tuyết mờ nhé'}
            </span>
            <button class="primary-pink-btn" id="scratchCloseAction" type="button">
              ${btnCfg.label}
            </button>
          </div>
        </div>
      </div>
    `, true);

    const closeAct = document.getElementById('scratchCloseAction');
    const scCanvas = document.getElementById('scratchCanvas');
    const hintEl = document.getElementById('scratchHintTxt');

    if (!alreadyDone) {
      requestAnimationFrame(() => {
        if (!scCanvas || !scCanvas.isConnected) return;
        initScratchCanvas(scCanvas, () => {
          completeWishUnlock(wishIdx, scCanvas, hintEl, closeAct);
        });
      });
    }

    closeAct.addEventListener('click', () => {
      const state = getWishActionState(wishIdx);
      if (state.action === 'unlock') {
        completeWishUnlock(wishIdx, scCanvas, hintEl, closeAct);
      } else if (state.action === 'next') {
        const nextIdx = findNextUnopenedWish(wishIdx);
        if (nextIdx >= 0) openScratchWishModal(nextIdx);
        else closeModal();
      } else if (state.action === 'finale') {
        closeModal();
      } else {
        openUnlimitedVoucherModal();
      }
    });
  }

  function initScratchCanvas(canvas, onCleared) {
    const box = canvas.parentElement;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const cssW = Math.max(200, Math.round(rect.width));
    const cssH = Math.max(120, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, cssW, cssH);
    grad.addColorStop(0, '#ffd8e6');
    grad.addColorStop(0.5, '#fff6fa');
    grad.addColorStop(1, '#ffc4da');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cssW, cssH);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, cssW - 2, cssH - 2);

    for (let i = 0; i < 72; i++) {
      const r = 0.8 + Math.random() * 2.4;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 224, 236, 0.75)';
      ctx.beginPath();
      ctx.arc(Math.random() * cssW, Math.random() * cssH, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const promptSize = Math.min(14, Math.max(11.5, Math.floor(cssW / 26)));
    ctx.fillStyle = '#a02652';
    ctx.font = `700 ${promptSize}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Quẹt nhẹ để lau lớp sương tuyết', cssW / 2, cssH / 2);

    let scratching = false;
    let strokeCounter = 0;
    let done = false;

    function scratchAt(clientX, clientY) {
      if (done) return;
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;

      ctx.globalCompositeOperation = 'destination-out';
      const brush = ctx.createRadialGradient(x, y, 4, x, y, 28);
      brush.addColorStop(0, 'rgba(0,0,0,1)');
      brush.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = brush;
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();

      playSnowScratchSfx();
      spawnStardust(clientX, clientY, 2, false);

      strokeCounter++;
      if (strokeCounter % 6 === 0) {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let clearPixels = 0;
        const totalSampled = Math.floor(data.length / 16);
        for (let i = 3; i < data.length; i += 16) {
          if (data[i] < 110) clearPixels++;
        }
        if (clearPixels / Math.max(1, totalSampled) >= 0.52) {
          done = true;
          onCleared();
        }
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      scratching = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (scratching) scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerup', () => { scratching = false; });
    canvas.addEventListener('pointercancel', () => { scratching = false; });
  }

  function completeWishUnlock(wishIdx, scCanvas, hintEl, closeAct) {
    if (unlockedWishes.has(wishIdx)) return;

    if (scCanvas) {
      const sctx = scCanvas.getContext('2d');
      if (sctx) {
        sctx.save();
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.clearRect(0, 0, scCanvas.width, scCanvas.height);
        sctx.restore();
      }
      scCanvas.classList.add('melted');
    }

    playSparkleChord();
    triggerHaptic([12, 28, 12]);
    spawnStardust(viewW / 2, viewH / 2, 65, true);

    unlockedWishes.add(wishIdx);
    if (window.AsciiScene3D && window.AsciiScene3D.setWishUnlocked) {
      window.AsciiScene3D.setWishUnlocked(wishIdx);
    }
    const btn = document.querySelector(`.wish-quick-btn[data-wish="${wishIdx}"]`);
    if (btn) btn.classList.add('done');

    const count = unlockedWishes.size;
    const total = WISHES.length;
    if (count === total) {
      // Strictly defer Grand Finale fireworks until closeModal() finishes (300ms delay)
      pendingGrandFinale = true;
      if (window.AsciiScene3D && window.AsciiScene3D.unlockFinalStar) {
        window.AsciiScene3D.unlockFinalStar();
      }
    }

    updateWishProgressBadge(false);
    persistCurrentState();

    const nextCfg = getWishActionState(wishIdx);
    if (hintEl) {
      hintEl.textContent = count === total
        ? 'Đã mở trọn 6/6 lời chúc! Bấm nút để ngắm pháo hoa Grand Finale ✨'
        : 'Tuyết đã tan hết rồi — Giáng Sinh ấm áp nhé Khánh Linh ✨';
    }
    if (closeAct) closeAct.textContent = nextCfg.label;
  }

  /* ------------------------------------------------------------------------
     SHARE / DOWNLOAD CANVAS HELPER (iOS WEB SHARE FILES + DESKTOP FALLBACK)
  ------------------------------------------------------------------------ */
  function canvasToBlobAsync(canvas) {
    return new Promise((resolve) => {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
      } else {
        resolve(null);
      }
    });
  }

  async function shareOrDownloadCanvas(canvas, filename, title) {
    try {
      const blob = await canvasToBlobAsync(canvas);
      if (blob && typeof File !== 'undefined' && navigator.canShare) {
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: title || 'Kỷ niệm Giáng Sinh 2026' });
          return 'shared';
        }
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
    triggerCanvasDownload(canvas, filename);
    return 'downloaded';
  }

  function triggerCanvasDownload(canvas, filename) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawWrappedText(ctx, text, x, y, maxW, lineH, maxLines) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? (cur + ' ' + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
        if (lines.length >= maxLines - 1) break;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const totalH = lines.length * lineH;
    let cy = y - totalH / 2 + lineH / 2;
    lines.forEach((ln) => {
      ctx.fillText(ln, x, cy);
      cy += lineH;
    });
  }

  /* ------------------------------------------------------------------------
     VOUCHER 6/6 (STAMP SLAM + HIGH-RES PNG EXPORT) & HANDWRITTEN LETTER
  ------------------------------------------------------------------------ */
  function loadImageSafe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function renderVoucherPngCanvas(includeStamp) {
    const W = 1080;
    const H = 1440;
    const avatarImg = await loadImageSafe(AVATAR_SRC);

    function paint(withImg) {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');

      // Deep luxury night backing
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#180915');
      bg.addColorStop(0.5, '#2b0d22');
      bg.addColorStop(1, '#120611');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft ambient golden halo
      const glow = ctx.createRadialGradient(W * 0.5, H * 0.25, 40, W * 0.5, H * 0.5, 760);
      glow.addColorStop(0, 'rgba(255, 224, 152, 0.24)');
      glow.addColorStop(0.6, 'rgba(255, 130, 178, 0.10)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Cream & rose-gold ticket card with side tear notches
      const tx = 84, ty = 92, tw = W - 168, th = H - 184;
      ctx.save();
      const cardGrad = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
      cardGrad.addColorStop(0, '#fffdf7');
      cardGrad.addColorStop(0.55, '#fff4f8');
      cardGrad.addColorStop(1, '#ffe6ee');
      ctx.fillStyle = cardGrad;
      drawRoundedRect(ctx, tx, ty, tw, th, 44);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#d9a441';
      ctx.stroke();

      // Inner metallic double hairline
      drawRoundedRect(ctx, tx + 22, ty + 22, tw - 44, th - 44, 30);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.52)';
      ctx.stroke();

      // Side tear notches
      const notchY = ty + 350;
      ctx.fillStyle = '#200a19';
      ctx.beginPath();
      ctx.arc(tx, notchY, 28, 0, Math.PI * 2);
      ctx.arc(tx + tw, notchY, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dashed tear line
      ctx.save();
      ctx.setLineDash([14, 12]);
      ctx.strokeStyle = 'rgba(190, 48, 92, 0.32)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx + 46, notchY);
      ctx.lineTo(tx + tw - 46, notchY);
      ctx.stroke();
      ctx.restore();

      // Top header emblem
      ctx.textAlign = 'center';
      ctx.fillStyle = '#b46f18';
      ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
      ctx.fillText('VOUCHER ĐẶC QUYỀN GIÁNG SINH · 24 · 12 · 2026', W / 2, ty + 96);

      ctx.fillStyle = '#7e173f';
      ctx.font = '700 66px "Dancing Script", Georgia, serif';
      ctx.fillText('Voucher Noel Không Hết Hạn', W / 2, ty + 185);

      // Avatar or KL medallion
      const ax = W / 2, ay = ty + 266, ar = 54;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax, ay, ar, 0, Math.PI * 2);
      ctx.closePath();
      if (withImg && avatarImg) {
        ctx.clip();
        const iw = avatarImg.naturalWidth || 1;
        const ih = avatarImg.naturalHeight || 1;
        const sc = Math.max((ar * 2) / iw, (ar * 2) / ih);
        ctx.drawImage(avatarImg, ax - (iw * sc) / 2, ay - (ih * sc) / 2, iw * sc, ih * sc);
      } else {
        ctx.fillStyle = '#d9386b';
        ctx.fill();
        ctx.fillStyle = '#fff5d6';
        ctx.font = '700 38px "Playfair Display", Georgia, serif';
        ctx.textBaseline = 'middle';
        ctx.fillText('KL', ax, ay + 2);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(ax, ay, ar + 3, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#d9a441';
      ctx.stroke();

      // Recipient
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a85a16';
      ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
      ctx.fillText('CHỦ SỞ HỮU ĐỘC QUYỀN', W / 2, notchY + 86);
      ctx.fillStyle = '#7b143b';
      ctx.font = '700 62px "Dancing Script", Georgia, serif';
      ctx.fillText(RECIPIENT, W / 2, notchY + 158);

      // 3 Perk Cards
      const perks = [
        '🧋 Trà sữa & Món ngon bất tận: Đòi bất cứ lúc nào Em thèm, không giới hạn topping.',
        '🫂 Đặc quyền nắm tay & ôm ấm áp: Xua tan mọi gió lạnh cuối năm, dùng vô cực lần.',
        '🎄 Bảo hành qua nhiều mùa Noel nữa: Luôn được lắng nghe, chiều chuộng và yêu thương trọn vẹn.'
      ];
      let py = notchY + 235;
      perks.forEach((p) => {
        ctx.fillStyle = 'rgba(255, 148, 178, 0.16)';
        drawRoundedRect(ctx, tx + 56, py, tw - 112, 134, 24);
        ctx.fill();
        ctx.fillStyle = '#4e132b';
        ctx.font = '600 27px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'left';
        drawWrappedText(ctx, p, tx + 92, py + 67, tw - 184, 38, 3);
        py += 162;
      });

      // Serial & Footer
      ctx.textAlign = 'left';
      ctx.fillStyle = '#a66212';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('MÃ: NOEL-KHANHLINH-FOREVER', tx + 64, ty + th - 84);
      ctx.textAlign = 'right';
      ctx.fillText('HẠN DÙNG: ∞', tx + tw - 64, ty + th - 84);

      // Red/Gold Activated Stamp
      if (includeStamp) {
        ctx.save();
        ctx.translate(tx + tw - 210, ty + th - 210);
        ctx.rotate(-0.21);
        ctx.fillStyle = 'rgba(255, 249, 232, 0.92)';
        drawRoundedRect(ctx, -150, -44, 300, 88, 18);
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#c81e4f';
        ctx.stroke();
        drawRoundedRect(ctx, -140, -34, 280, 68, 12);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#d9a441';
        ctx.stroke();
        ctx.fillStyle = '#b81948';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 28px "JetBrains Mono", monospace';
        ctx.fillText('ĐÃ KÍCH HOẠT ✓', 0, 2);
        ctx.restore();
      }

      return c;
    }

    const out = paint(Boolean(avatarImg));
    try {
      out.toDataURL('image/png');
      return out;
    } catch (e) {
      // file:// tainted canvas fallback -> embossed KL monogram
      return paint(false);
    }
  }

  function openUnlimitedVoucherModal() {
    playSparkleChord();
    spawnStardust(viewW / 2, viewH * 0.35, 70, true);

    openModalWithHTML(`
      <span class="card-pill-tag">Quà Cuối Đặc Biệt · Đã Mở Khóa ${WISHES.length}/${WISHES.length}</span>
      <h3 class="card-heading">Voucher Noel Không Hết Hạn</h3>
      <div class="voucher-ticket">
        <div class="voucher-top">
          <img class="voucher-avatar" src="${AVATAR_SRC}" alt="${RECIPIENT}" />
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
        <div class="voucher-activated-stamp ${voucherActivated ? 'stamped static' : ''}" id="voucherStampEl">
          ĐÃ KÍCH HOẠT ✓
        </div>
        <div class="voucher-stamp">
          <span>MÃ: NOEL-KHANHLINH-FOREVER</span>
          <span>24 · 12 · 2026 · ∞</span>
        </div>
      </div>
      <div class="voucher-actions-row">
        <button class="secondary-rose-btn" id="openHandwrittenLetterBtn" type="button">💌 Đọc lá thư tay đêm Noel</button>
        <button class="secondary-rose-btn" id="saveVoucherPngBtn" type="button">🎟️ Lưu Voucher về máy</button>
        <button class="primary-pink-btn ${voucherActivated ? 'activated' : ''}" id="claimVoucherBtn" type="button">
          ${voucherActivated ? '✓ Đã kích hoạt đặc quyền' : 'Nhận trọn đặc quyền này 💖'}
        </button>
      </div>
    `, false);

    const claimBtn = document.getElementById('claimVoucherBtn');
    const stampEl = document.getElementById('voucherStampEl');
    const saveBtn = document.getElementById('saveVoucherPngBtn');
    const letterBtn = document.getElementById('openHandwrittenLetterBtn');

    claimBtn.addEventListener('click', () => {
      if (!voucherActivated) {
        voucherActivated = true;
        persistCurrentState();
        stampEl.classList.remove('static');
        void stampEl.offsetWidth;
        stampEl.classList.add('stamped');
        claimBtn.classList.add('activated');
        claimBtn.textContent = '✓ Đã kích hoạt đặc quyền';
        playStampSealSfx();
        triggerHaptic([18, 35, 14]);
        spawnStardust(viewW / 2, viewH / 2, 75, true);
        showToast('💖 Đã đóng dấu kích hoạt Voucher Noel Vĩnh Viễn cho Khương Khánh Linh!');
      } else {
        playCrystalChime(1046.5, 0.7);
        showToast('✓ Đặc quyền này đã được kích hoạt vĩnh viễn rồi nha Khánh Linh!');
      }
    });

    saveBtn.addEventListener('click', async () => {
      saveBtn.disabled = true;
      const oldTxt = saveBtn.textContent;
      saveBtn.textContent = 'Đang tạo vé...';
      try {
        const pngCanvas = await renderVoucherPngCanvas(true);
        const mode = await shareOrDownloadCanvas(
          pngCanvas,
          'Voucher-Noel-Khuong-Khanh-Linh-2026.png',
          'Voucher Noel Không Hết Hạn — Khương Khánh Linh'
        );
        playCrystalChime(987.77, 0.8);
        if (mode === 'downloaded') showToast('🎟️ Đã tải vé Voucher độ phân giải cao về máy!');
        else if (mode === 'shared') showToast('🎟️ Đã mở chia sẻ vé Voucher Noel!');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = oldTxt;
      }
    });

    letterBtn.addEventListener('click', () => openHandwrittenLetterModal());
  }

  function openHandwrittenLetterModal() {
    playCrystalChime(659.25, 1.1);
    openModalWithHTML(`
      <span class="card-pill-tag">Lá Thư Tay Đêm Noel · Đã Mở Khóa 6/6</span>
      <h3 class="card-heading">Gửi Khương Khánh Linh</h3>
      <div class="letter-paper">
        <div class="letter-date">Đêm Giáng Sinh, 24 · 12 · 2026</div>
        <div class="letter-body"><span id="letterTypedSpan"></span><span class="letter-cursor" id="letterCursor"></span></div>
      </div>
      <div class="voucher-actions-row">
        <button class="secondary-rose-btn" id="backToVoucherBtn" type="button">‹ Về Voucher</button>
        <button class="secondary-rose-btn" id="revealFullLetterBtn" type="button">Hiện toàn bộ thư ✨</button>
        <button class="primary-pink-btn" id="closeLetterBtn" type="button">Cất lá thư vào tim 💗</button>
      </div>
    `, false);

    const typedEl = document.getElementById('letterTypedSpan');
    const cursorEl = document.getElementById('letterCursor');
    const revealBtn = document.getElementById('revealFullLetterBtn');

    let i = 0;
    const finishTyping = () => {
      if (letterTypingTimer) {
        clearInterval(letterTypingTimer);
        letterTypingTimer = null;
      }
      if (typedEl) typedEl.textContent = HANDWRITTEN_LETTER;
      if (cursorEl) cursorEl.style.display = 'none';
      if (revealBtn) revealBtn.style.display = 'none';
    };

    letterTypingTimer = setInterval(() => {
      if (!typedEl || !typedEl.isConnected) {
        clearInterval(letterTypingTimer);
        letterTypingTimer = null;
        return;
      }
      i += 2;
      typedEl.textContent = HANDWRITTEN_LETTER.slice(0, i);
      if (i >= HANDWRITTEN_LETTER.length) {
        finishTyping();
      }
    }, 34);

    revealBtn.addEventListener('click', finishTyping);
    document.getElementById('backToVoucherBtn').addEventListener('click', () => {
      if (unlockedWishes.size >= WISHES.length) openUnlimitedVoucherModal();
      else closeModal();
    });
    document.getElementById('closeLetterBtn').addEventListener('click', closeModal);
  }

  /* ------------------------------------------------------------------------
     SECRET LOG (7 EASTER EGGS)
  ------------------------------------------------------------------------ */
  function updateSecretCounterUI() {
    const label = `${discoveredEggs.size}/${EASTER_EGGS.length}`;
    if (secretCountText) secretCountText.textContent = label;
    if (mSecretCountText) mSecretCountText.textContent = label;
  }

  function markEasterEggDiscovered(id) {
    if (discoveredEggs.has(id)) return;
    const egg = EASTER_EGGS.find((e) => e.id === id);
    if (!egg) return;
    discoveredEggs.add(id);
    updateSecretCounterUI();
    persistCurrentState();
    triggerHaptic([10, 26, 12]);
    if (discoveredEggs.size === EASTER_EGGS.length) {
      playSparkleChord();
      showToast(`🏆 Đã khám phá trọn vẹn ${discoveredEggs.size}/${EASTER_EGGS.length} bí mật đêm Noel! 🎉`);
    } else {
      playCrystalChime(1046.5, 0.75);
      showToast(`✦ Đã khám phá bí mật ${discoveredEggs.size}/${EASTER_EGGS.length}: ${egg.title}!`);
    }
  }

  function openSecretLogModal() {
    const done = discoveredEggs.size;
    const total = EASTER_EGGS.length;
    const cardsHtml = EASTER_EGGS.map((egg) => {
      const found = discoveredEggs.has(egg.id);
      return `
        <div class="secret-card ${found ? 'found' : ''}">
          <div class="secret-icon" aria-hidden="true">${found ? egg.icon : '❔'}</div>
          <div class="secret-copy">
            <div class="secret-name">
              <span>${escapeHTML(egg.title)}</span>
              ${found ? '<span class="secret-check">✓</span>' : ''}
            </div>
            <div class="secret-clue">${escapeHTML(egg.clue)}</div>
          </div>
        </div>
      `;
    }).join('');

    openModalWithHTML(`
      <div class="secret-summary-bar">
        <span class="card-pill-tag" style="margin-bottom:0;">Nhật Ký 7 Điều Bí Mật</span>
        ${done === total
          ? `<span class="secret-master-badge">🏆 Hoàn thành ${done}/${total}</span>`
          : `<span class="lightbox-counter">Đã tìm thấy ${done}/${total}</span>`}
      </div>
      <h3 class="card-heading">7 Bí Mật Đêm Noel</h3>
      <div class="secret-grid">${cardsHtml}</div>
      <div class="scratch-footer" style="justify-content:flex-end;">
        <button class="primary-pink-btn" id="closeSecretLogBtn" type="button">Tiếp tục khám phá ✨</button>
      </div>
    `, true);
    document.getElementById('closeSecretLogBtn').addEventListener('click', closeModal);
  }

  if (secretLogBtn) secretLogBtn.addEventListener('click', openSecretLogModal);
  if (mSecretBtn) mSecretBtn.addEventListener('click', openSecretLogModal);

  /* ------------------------------------------------------------------------
     SNAPSHOT POLAROID & 16:9 CREATOR MODAL
  ------------------------------------------------------------------------ */
  function getSnapshotCaptionText() {
    if (lastLyricText && !audio.paused) {
      return lastLyricText.replace(/^♪\s*|\s*♪$/g, '').trim();
    }
    const api = window.AsciiScene3D;
    if (api && api.getUserWishStars) {
      const stars = api.getUserWishStars();
      if (stars.length > 0) return `“${stars[stars.length - 1].wishText}”`;
    }
    return lastLyricText
      ? lastLyricText.replace(/^♪\s*|\s*♪$/g, '').trim()
      : 'Giáng Sinh ấm áp bên Khương Khánh Linh ✨';
  }

  function buildSnapshotCanvas(rawCanvas, mode) {
    const out = document.createElement('canvas');
    const ctx = out.getContext('2d');

    if (mode === '16:9') {
      const W = 1920, H = 1080;
      out.width = W;
      out.height = H;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const srcR = rawCanvas.width / Math.max(1, rawCanvas.height);
      const dstR = W / H;
      let dw = W, dh = H, dx = 0, dy = 0;
      if (srcR > dstR) {
        dw = H * srcR;
        dx = (W - dw) / 2;
      } else {
        dh = W / srcR;
        dy = (H - dh) / 2;
      }
      ctx.drawImage(rawCanvas, dx, dy, dw, dh);
      const grad = ctx.createLinearGradient(0, H - 140, 0, H);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.62)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, H - 140, W, 140);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255, 236, 195, 0.94)';
      ctx.font = '700 34px "Dancing Script", Georgia, serif';
      ctx.fillText('Merry Christmas — Khương Khánh Linh ✨', W - 40, H - 56);
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255, 214, 228, 0.85)';
      ctx.fillText('24 · 12 · 2026', W - 40, H - 24);
      return out;
    }

    // Polaroid vintage frame 1080 x 1320
    const W = 1080, H = 1320;
    out.width = W;
    out.height = H;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fffdf8');
    bg.addColorStop(1, '#f7ebde');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Inner photo frame (square-ish cover crop)
    const fx = 64, fy = 64, fw = W - 128, fh = 960;
    ctx.save();
    ctx.shadowColor = 'rgba(86, 30, 50, 0.22)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#000000';
    ctx.fillRect(fx, fy, fw, fh);
    ctx.restore();

    const srcR = rawCanvas.width / Math.max(1, rawCanvas.height);
    const dstR = fw / fh;
    let sx = 0, sy = 0, sw = rawCanvas.width, sh = rawCanvas.height;
    if (srcR > dstR) {
      sw = rawCanvas.height * dstR;
      sx = (rawCanvas.width - sw) / 2;
    } else {
      sh = rawCanvas.width / dstR;
      sy = (rawCanvas.height - sh) / 2;
    }
    ctx.drawImage(rawCanvas, sx, sy, sw, sh, fx, fy, fw, fh);

    // Subtle cream inner border
    ctx.strokeStyle = 'rgba(218, 178, 128, 0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(fx, fy, fw, fh);

    // Handwritten lyric / wish quote & date
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5a1832';
    ctx.font = '700 42px "Dancing Script", Georgia, serif';
    drawWrappedText(ctx, getSnapshotCaptionText(), W / 2, fy + fh + 115, fw - 40, 52, 2);

    ctx.fillStyle = '#9e623c';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('24 · 12 · 2026  ·  KHƯƠNG KHÁNH LINH', W / 2, H - 56);
    return out;
  }

  function openSnapshotPreviewModal() {
    const srcCanvas = window.AsciiScene3D.getAsciiCanvas();
    if (!srcCanvas) return;

    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = srcCanvas.width;
    rawCanvas.height = srcCanvas.height;
    const rctx = rawCanvas.getContext('2d');
    rctx.fillStyle = '#000000';
    rctx.fillRect(0, 0, rawCanvas.width, rawCanvas.height);
    rctx.drawImage(srcCanvas, 0, 0, rawCanvas.width, rawCanvas.height);
    rctx.drawImage(stardustCanvas, 0, 0, rawCanvas.width, rawCanvas.height);

    let mode = 'polaroid';
    let currentOut = buildSnapshotCanvas(rawCanvas, mode);

    openModalWithHTML(`
      <span class="card-pill-tag">Thiệp Kỷ Niệm Đêm Noel</span>
      <h3 class="card-heading">Chụp &amp; Chia Sẻ Khoảnh Khắc</h3>
      <div class="snapshot-mode-tabs" role="tablist" aria-label="Chọn khung ảnh">
        <button class="snap-tab-btn active" data-snap-mode="polaroid" type="button">🖼️ Khung Polaroid</button>
        <button class="snap-tab-btn" data-snap-mode="16:9" type="button">🌄 Toàn cảnh 16:9</button>
      </div>
      <div class="snapshot-preview-wrap">
        <img id="snapshotPreviewImg" alt="Xem trước ảnh kỷ niệm Giáng Sinh" />
      </div>
      <div class="snapshot-tip">${isIOSDevice() ? 'Hoặc nhấn giữ vào ảnh để Lưu vào Ảnh trên iPhone/iPad.' : 'Gợi ý: Khung Polaroid rất đẹp để đăng Story hoặc gửi kỷ niệm ✨'}</div>
      <div class="voucher-actions-row">
        <button class="secondary-rose-btn" id="downloadSnapBtn" type="button">⬇ Tải ảnh PNG</button>
        <button class="primary-pink-btn" id="shareSnapBtn" type="button">📤 Chia sẻ / Lưu vào Ảnh</button>
      </div>
    `, true);

    const previewImg = document.getElementById('snapshotPreviewImg');
    const shareBtn = document.getElementById('shareSnapBtn');
    const downloadBtn = document.getElementById('downloadSnapBtn');

    function refreshPreview() {
      currentOut = buildSnapshotCanvas(rawCanvas, mode);
      previewImg.src = currentOut.toDataURL('image/png');
    }
    refreshPreview();
    playCrystalChime(1046.5, 0.7);

    modalContentHost.querySelectorAll('.snap-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.getAttribute('data-snap-mode');
        modalContentHost.querySelectorAll('.snap-tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        refreshPreview();
      });
    });

    shareBtn.addEventListener('click', async () => {
      const fn = mode === 'polaroid'
        ? 'Polaroid-Noel-Khuong-Khanh-Linh-2026.png'
        : 'Dem-Giang-Sinh-16x9-Khuong-Khanh-Linh.png';
      const res = await shareOrDownloadCanvas(currentOut, fn, 'Kỷ niệm Giáng Sinh 2026');
      if (res === 'downloaded') showToast('📸 Đã tải ảnh kỷ niệm PNG về máy!');
      else if (res === 'shared') showToast('📤 Đã mở bảng chia sẻ / Lưu vào Ảnh!');
    });

    downloadBtn.addEventListener('click', () => {
      const fn = mode === 'polaroid'
        ? 'Polaroid-Noel-Khuong-Khanh-Linh-2026.png'
        : 'Dem-Giang-Sinh-16x9-Khuong-Khanh-Linh.png';
      triggerCanvasDownload(currentOut, fn);
      showToast('⬇ Đã tải ảnh kỷ niệm PNG về máy!');
    });
  }

  /* ------------------------------------------------------------------------
     POLAROID ALBUM & LIGHTBOX (TOUCH SWIPE + AUTO SLIDESHOW)
  ------------------------------------------------------------------------ */
  function stopLightboxSlideshow() {
    if (lightboxSlideshowTimer) {
      clearInterval(lightboxSlideshowTimer);
      lightboxSlideshowTimer = null;
    }
    lightboxSlideshowOn = false;
    const track = document.getElementById('lightboxProgressTrack');
    const btn = document.getElementById('slideshowToggleBtn');
    if (track) track.classList.remove('running');
    if (btn) btn.textContent = '▶ Trình chiếu tự động';
  }

  function startLightboxSlideshow() {
    stopLightboxSlideshow();
    lightboxSlideshowOn = true;
    const track = document.getElementById('lightboxProgressTrack');
    const bar = document.getElementById('lightboxProgressBar');
    const btn = document.getElementById('slideshowToggleBtn');
    if (btn) btn.textContent = '⏸ Tạm dừng chiếu';
    if (track && bar) {
      track.classList.remove('running');
      void bar.offsetWidth;
      track.classList.add('running');
    }
    lightboxSlideshowTimer = setInterval(() => {
      if (activeLightboxIdx < 0 || !modalBackdrop.classList.contains('open')) {
        stopLightboxSlideshow();
        return;
      }
      openLightboxPhoto((activeLightboxIdx + 1) % LINH_PHOTOS.length, true);
    }, 3500);
  }

  function openLightboxPhoto(idx, keepSlideshow) {
    const safeIdx = ((idx % LINH_PHOTOS.length) + LINH_PHOTOS.length) % LINH_PHOTOS.length;
    const ph = LINH_PHOTOS[safeIdx];
    const resumeSlide = Boolean(keepSlideshow);

    openModalWithHTML(`
      <div class="lightbox-meta-row">
        <span class="card-pill-tag" style="margin-bottom:0;">Ảnh Kỷ Niệm Giáng Sinh</span>
        <span class="lightbox-counter">${safeIdx + 1} / ${LINH_PHOTOS.length}</span>
      </div>
      <div class="lightbox-stage" id="lightboxStage">
        <img class="slide-fade" src="${ph.src}" alt="${ph.caption}" />
        <div class="lightbox-progress-track" id="lightboxProgressTrack">
          <div class="lightbox-progress-bar" id="lightboxProgressBar"></div>
        </div>
      </div>
      <h3 class="card-heading" style="text-align:center;margin-top:12px;margin-bottom:4px;">${ph.caption}</h3>
      <div class="lightbox-nav-row">
        <button class="secondary-rose-btn" id="backAlbumBtn" type="button">‹ Album</button>
        <div class="lightbox-arrows">
          <button class="secondary-rose-btn" id="prevPicBtn" type="button" aria-label="Ảnh trước">‹ Trước</button>
          <button class="secondary-rose-btn" id="slideshowToggleBtn" type="button">▶ Trình chiếu tự động</button>
          <button class="secondary-rose-btn" id="nextPicBtn" type="button" aria-label="Ảnh sau">Sau ›</button>
        </div>
        <button class="primary-pink-btn" id="closePicBtn" type="button">Đóng ✨</button>
      </div>
    `, false);
    activeLightboxIdx = safeIdx;

    const stage = document.getElementById('lightboxStage');
    let touchStartX = 0, touchStartY = 0;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        openLightboxPhoto(dx < 0 ? safeIdx + 1 : safeIdx - 1, false);
      }
    }, { passive: true });

    document.getElementById('backAlbumBtn').addEventListener('click', () => openPolaroidGalleryModal(safeIdx));
    document.getElementById('prevPicBtn').addEventListener('click', () => openLightboxPhoto(safeIdx - 1, false));
    document.getElementById('nextPicBtn').addEventListener('click', () => openLightboxPhoto(safeIdx + 1, false));
    document.getElementById('slideshowToggleBtn').addEventListener('click', () => {
      if (lightboxSlideshowOn) stopLightboxSlideshow();
      else startLightboxSlideshow();
    });
    document.getElementById('closePicBtn').addEventListener('click', closeModal);

    if (resumeSlide) startLightboxSlideshow();
  }

  function openPolaroidGalleryModal(initialIdx) {
    const cardsHtml = LINH_PHOTOS.map((p, idx) => `
      <button class="polaroid-item" type="button" data-pidx="${idx}" style="${idx === initialIdx ? 'outline:2.5px solid #e63e72;' : ''}">
        <img src="${p.src}" alt="${p.caption}" style="object-position:${p.objPos || '50% 50%'};" />
        <div class="polaroid-cap">${p.caption}</div>
      </button>
    `).join('');

    openModalWithHTML(`
      <span class="card-pill-tag">Góc Kỷ Niệm Đêm Giáng Sinh</span>
      <h3 class="card-heading">Khoảnh Khắc Của ${RECIPIENT}</h3>
      <div class="polaroid-grid">${cardsHtml}</div>
    `, true);

    modalContentHost.querySelectorAll('.polaroid-item').forEach((el) => {
      el.addEventListener('click', () => {
        openLightboxPhoto(Number(el.getAttribute('data-pidx')), false);
      });
    });
  }

  function openPersonalStarModal(wishText, senderName, starIdx) {
    playCrystalChime(880, 1.1);
    const api = window.AsciiScene3D;
    const star = (Number.isInteger(starIdx) && api && api.getUserWishStars) ? api.getUserWishStars()[starIdx] : null;
    const emailStatus = star ? star.emailStatus : 'local';
    const cleanSender = typeof senderName === 'string' && senderName.trim()
      ? senderName.trim()
      : (star && star.senderName ? star.senderName : '');
    const canRetry = emailStatus === 'failed' && Boolean(getWeb3FormsKey()) && Number.isInteger(starIdx);
    const statusHTML = emailStatus === 'sent'
      ? '<p class="wish-modal-status">✓ Đã gửi điều ước tới người tặng</p>'
      : emailStatus === 'failed'
        ? '<p class="wish-modal-status failed">⚠ Chưa gửi được qua email — bạn có thể bấm thử gửi lại bên dưới.</p>'
        : '';
    openModalWithHTML(`
      <span class="card-pill-tag">${cleanSender ? `Ngôi Sao Điều Ước · ${escapeHTML(cleanSender)}` : 'Ngôi Sao Điều Ước Giáng Sinh'}</span>
      <h3 class="card-heading">Điều Ước Đang Tỏa Sáng Trên Cây</h3>
      <div class="scratch-box" style="min-height:108px;flex-direction:column;">
        <p class="scratch-wish-text">“${escapeHTML(wishText)}”</p>
        ${cleanSender ? `<p class="wish-modal-sender">— ${escapeHTML(cleanSender)}</p>` : ''}
      </div>
      ${statusHTML}
      <div class="scratch-footer" style="justify-content:${canRetry ? 'space-between' : 'flex-end'};">
        ${canRetry ? '<button class="secondary-rose-btn" id="retryStarWishBtn" type="button">Thử gửi lại email</button>' : ''}
        <button class="primary-pink-btn" id="closeStarWishBtn" type="button">Mong điều ước thành hiện thực ✨</button>
      </div>
    `, false);
    document.getElementById('closeStarWishBtn').addEventListener('click', closeModal);
    const retryBtn = document.getElementById('retryStarWishBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', async () => {
        retryBtn.disabled = true;
        retryBtn.textContent = 'Đang gửi...';
        const result = await sendWishToOwner(wishText, cleanSender);
        if (result.ok) {
          if (api && api.setUserWishStarStatus) api.setUserWishStarStatus(starIdx, 'sent');
          refreshDecorDrawerUI();
          persistCurrentState();
          showToast('Đã gửi điều ước thành công tới người tặng ✨');
          openPersonalStarModal(wishText, cleanSender, starIdx);
        } else {
          retryBtn.disabled = false;
          retryBtn.textContent = 'Thử gửi lại email';
          showToast('Vẫn chưa gửi được email, hãy kiểm tra kết nối mạng nhé.');
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     HUD CONTROLS, MOBILE PANEL MIRRORS & DECOR DRAWER MANAGEMENT
  ------------------------------------------------------------------------ */
  function selectMorphShape(shape) {
    setActiveMorphUI(shape);
    const activeViewBtn = document.querySelector('#viewModeSwitcher .seg-btn.active');
    if (activeViewBtn && activeViewBtn.getAttribute('data-view-mode') === 'santa') {
      document.querySelectorAll('#viewModeSwitcher .seg-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-view-mode') === 'all');
      });
    }
    window.AsciiScene3D.setMorphShape(shape);
    playCrystalChime(659.25, 0.8);
  }

  document.querySelectorAll('#viewModeSwitcher .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-view-mode');
      document.querySelectorAll('#viewModeSwitcher .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      window.AsciiScene3D.setViewMode(mode);
      playCrystalChime(783.99, 0.65);
    });
  });

  document.querySelectorAll('.morph-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectMorphShape(btn.getAttribute('data-morph')));
  });
  document.querySelectorAll('[data-mobile-morph]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectMorphShape(btn.getAttribute('data-mobile-morph'));
      setMobileToolsOpen(false);
    });
  });

  document.querySelectorAll('.wish-quick-btn[data-wish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openScratchWishModal(Number(btn.getAttribute('data-wish')));
    });
  });

  openGalleryBtn.addEventListener('click', () => openPolaroidGalleryModal(0));

  progressBadge.addEventListener('click', () => {
    if (unlockedWishes.size >= WISHES.length) {
      openUnlimitedVoucherModal();
    } else {
      for (let i = 0; i < WISHES.length; i++) {
        if (!unlockedWishes.has(i)) {
          openScratchWishModal(i);
          break;
        }
      }
    }
  });

  if (letterHudBtn) letterHudBtn.addEventListener('click', openHandwrittenLetterModal);
  if (mLetterBtn) mLetterBtn.addEventListener('click', openHandwrittenLetterModal);

  autoRotateBtn.addEventListener('click', () => {
    const on = window.AsciiScene3D.toggleAutoRotate();
    autoRotateBtn.classList.toggle('active', on);
  });

  // Microphone Blow-to-Snow
  async function toggleMicBlow() {
    if (micActive) {
      micActive = false;
      micBlowBtn.classList.remove('active');
      if (mMicBtn) mMicBtn.classList.remove('active');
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
      if (!ctx) throw new Error('no audio ctx');
      const src = ctx.createMediaStreamSource(stream);
      micAnalyser = ctx.createAnalyser();
      micAnalyser.fftSize = 256;
      micDataArr = new Uint8Array(micAnalyser.fftSize);
      src.connect(micAnalyser);
      micStream = stream;
      micActive = true;
      micBlowBtn.classList.add('active');
      if (mMicBtn) mMicBtn.classList.add('active');
      showToast('Hãy thổi nhẹ vào micro để khuấy cơn bão tuyết đêm đông nhé!');
    } catch (err) {
      showToast('Không thể truy cập micro trên trình duyệt này');
    }
  }

  micBlowBtn.addEventListener('click', toggleMicBlow);
  if (mMicBtn) mMicBtn.addEventListener('click', () => { toggleMicBlow(); setMobileToolsOpen(false); });

  // MediaPipe Hands Gesture Control (Offline-safe Lazy Loader + LED States)
  function setHandLedState(state, labelText) {
    if (handLedRow) handLedRow.setAttribute('data-state', state);
    if (handLedLabel) handLedLabel.textContent = labelText;
  }

  function loadScriptOnce(src, timeoutMs) {
    return new Promise((resolve, reject) => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        reject(new Error('offline'));
        return;
      }
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && typeof window.Hands === 'function') {
        resolve();
        return;
      }
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        if (s.parentNode) s.parentNode.removeChild(s);
        reject(new Error('timeout'));
      }, timeoutMs || 9000);
      s.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (s.parentNode) s.parentNode.removeChild(s);
        reject(new Error('load-error'));
      };
      document.head.appendChild(s);
    });
  }

  function stopHandGesture() {
    handActive = false;
    handLoopActive = false;
    if (handTimerId) {
      clearTimeout(handTimerId);
      handTimerId = null;
    }
    handGestureBtn.classList.remove('active');
    if (mHandBtn) mHandBtn.classList.remove('active');
    handCamBox.classList.remove('active');
    setHandLedState('idle', 'Chưa thấy bàn tay');
    if (window.AsciiScene3D) window.AsciiScene3D.setGalaxyExpansion(0);
    if (handStream) {
      handStream.getTracks().forEach((t) => t.stop());
      handStream = null;
    }
  }

  async function toggleHandGesture() {
    if (handActive) {
      stopHandGesture();
      showToast('Đã tắt điều khiển cử chỉ tay');
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      stopHandGesture();
      showToast('Cần có mạng Internet để tải bộ nhận diện cử chỉ tay nha ✨');
      return;
    }

    try {
      setHandLedState('idle', 'Đang tải AI...');
      handStatus.textContent = 'Đang tải nhận diện cử chỉ AI...';
      handCamBox.classList.add('active');
      handGestureBtn.classList.add('active');
      if (mHandBtn) mHandBtn.classList.add('active');

      await loadScriptOnce('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js', 9000);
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
      setHandLedState('idle', 'Chưa thấy bàn tay');
      handStatus.textContent = 'Đưa bàn tay vào khung hình nhé ✨';
      pumpHandFrames();
    } catch (err) {
      stopHandGesture();
      const msg = (err && (err.message === 'offline' || err.message === 'load-error' || err.message === 'timeout'))
        ? 'Cần có mạng Internet để tải bộ nhận diện cử chỉ tay nha ✨'
        : 'Không thể bật Camera cử chỉ tay lúc này';
      showToast(msg);
    }
  }

  handGestureBtn.addEventListener('click', toggleHandGesture);
  if (mHandBtn) mHandBtn.addEventListener('click', () => { toggleHandGesture(); setMobileToolsOpen(false); });

  async function pumpHandFrames() {
    if (!handLoopActive || !handsInstance || !handVideo) return;
    if (handVideo.readyState >= 2) {
      try {
        await handsInstance.send({ image: handVideo });
      } catch (e) {}
    }
    if (handLoopActive) {
      handTimerId = setTimeout(pumpHandFrames, 95);
    }
  }

  function onMediaPipeHandsResults(results) {
    if (!handActive) return;
    const hands = results.multiHandLandmarks || [];
    if (hands.length === 0) {
      window.AsciiScene3D.setGalaxyExpansion(0);
      setHandLedState('idle', 'Chưa thấy bàn tay');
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
        setHandLedState('active', 'Đang kích hoạt cử chỉ!');
        handStatus.textContent = '🫶 Bắn pháo hoa trái tim!';
        markEasterEggDiscovered('winter_wind');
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
      setHandLedState('active', 'Đang kích hoạt cử chỉ!');
      handStatus.textContent = '👌 Mở lời chúc tiếp theo!';
      markEasterEggDiscovered('winter_wind');
      openScratchWishModal(nextUnopenedCursor % WISHES.length);
      nextUnopenedCursor++;
    } else if (extended >= 4 && thumbOpen) {
      window.AsciiScene3D.setGalaxyExpansion(1.0);
      setHandLedState('active', 'Đang kích hoạt cử chỉ!');
      handStatus.textContent = '🖐️ Đang bung dải ngân hà!';
      markEasterEggDiscovered('winter_wind');
    } else {
      window.AsciiScene3D.setGalaxyExpansion(0);
      setHandLedState('detected', 'Đã nhận diện tay');
      handStatus.textContent = 'Thử xòe tay · chụm ngón · ghép tim';
    }
  }

  // DIY Decorate, Cap 24, Undo/Clear, Wish Stars List & 2-Step Reset
  function refreshDecorDrawerUI() {
    const api = window.AsciiScene3D;
    const ornaments = (api && api.getCustomOrnaments) ? api.getCustomOrnaments() : [];
    const stars = (api && api.getUserWishStars) ? api.getUserWishStars() : [];

    if (ornamentCountTxt) ornamentCountTxt.textContent = `(${ornaments.length}/${MAX_CUSTOM_ORNAMENTS})`;
    if (undoOrnamentBtn) undoOrnamentBtn.disabled = ornaments.length === 0;
    if (clearOrnamentsBtn) clearOrnamentsBtn.disabled = ornaments.length === 0;

    const starCount = stars.length;
    [wishPillCount, wishHeaderCount].forEach((badge) => {
      if (!badge) return;
      badge.hidden = starCount === 0;
      badge.textContent = String(starCount);
    });

    if (wishStarsList) {
      wishStarsList.innerHTML = stars.map((st, idx) => {
        const failed = st.emailStatus === 'failed';
        const label = st.senderName
          ? `${escapeHTML(st.senderName)}: ${escapeHTML(st.wishText)}`
          : escapeHTML(st.wishText);
        return `
        <button class="wish-star-chip${failed ? ' wish-star-failed' : ''}" type="button" data-wstar-idx="${idx}">
          <span aria-hidden="true">${failed ? '⚠️' : '⭐'}</span>
          <span>${label}</span>
        </button>
      `;
      }).join('');
      wishStarsList.querySelectorAll('.wish-star-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const i = Number(chip.getAttribute('data-wstar-idx'));
          if (stars[i]) openPersonalStarModal(stars[i].wishText, stars[i].senderName, i);
        });
      });
    }
  }

  function pulseManageButtons() {
    [undoOrnamentBtn, clearOrnamentsBtn].forEach((b) => {
      if (!b || b.disabled) return;
      b.classList.remove('highlight-pulse');
      void b.offsetWidth;
      b.classList.add('highlight-pulse');
      setTimeout(() => b.classList.remove('highlight-pulse'), 1400);
    });
  }

  if (wishDockToggle) {
    wishDockToggle.addEventListener('click', () => {
      wishDockUserToggled = true;
      setWishDockOpen(true);
    });
  }
  if (wishDockCollapseBtn) {
    wishDockCollapseBtn.addEventListener('click', () => {
      wishDockUserToggled = true;
      setWishDockOpen(false);
    });
  }
  if (wishDock) {
    wishDock.addEventListener('focusin', resetHudIdleTimer);
    wishDock.addEventListener('focusout', resetHudIdleTimer);
  }
  window.addEventListener('resize', () => {
    if (!wishDockUserToggled) setWishDockOpen(!isCompactWishViewport());
  });

  decorToggleBtn.addEventListener('click', () => {
    setDecorDrawerOpen(!decorDrawer.classList.contains('open'));
  });
  if (mDecorBtn) {
    mDecorBtn.addEventListener('click', () => setDecorDrawerOpen(true));
  }
  drawerCloseBtn.addEventListener('click', () => setDecorDrawerOpen(false));

  asciiCanvas.addEventListener('pointerdown', (e) => {
    if (decorDrawer.classList.contains('open')) setDecorDrawerOpen(false);
    if (mobileToolsPanel && mobileToolsPanel.classList.contains('open')) setMobileToolsOpen(false);
    if (isCompactWishViewport() && isWishDockOpen()) setWishDockOpen(false);

    if (choreoActive) {
      const now = performance.now();
      if (now - lastCanvasTapMs < 320 && Math.hypot(e.clientX - lastCanvasTapX, e.clientY - lastCanvasTapY) < 24) {
        stopChoreographyMode(false);
        lastCanvasTapMs = 0;
        return;
      }
      lastCanvasTapMs = now;
      lastCanvasTapX = e.clientX;
      lastCanvasTapY = e.clientY;
    }
  });

  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = (btn.getAttribute('data-bow-color') || DEFAULT_BOW_HEX).toLowerCase();
      currentBowHex = hex;
      document.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      window.AsciiScene3D.setBowColor(hex);
      persistCurrentState();
      playCrystalChime(783.99, 0.7);
    });
  });

  addCandyBtn.addEventListener('click', () => {
    const added = window.AsciiScene3D.addCandyCaneToTree();
    if (!added) {
      showToast('Cây thông đã lung linh đủ 24 phụ kiện rồi ✨ Bấm Hoàn tác hoặc Dọn phụ kiện nếu muốn trang trí lại nhé!');
      pulseManageButtons();
      return;
    }
    refreshDecorDrawerUI();
    persistCurrentState();
    playCrystalChime(698.46, 0.7);
    triggerHaptic(8);
    showToast('Đã gắn thêm kẹo gậy Giáng Sinh lên tán cây 3D!');
  });

  addBaubleBtn.addEventListener('click', () => {
    const added = window.AsciiScene3D.addExtraBaubleToTree();
    if (!added) {
      showToast('Cây thông đã lung linh đủ 24 phụ kiện rồi ✨ Bấm Hoàn tác hoặc Dọn phụ kiện nếu muốn trang trí lại nhé!');
      pulseManageButtons();
      return;
    }
    refreshDecorDrawerUI();
    persistCurrentState();
    playCrystalChime(880.0, 0.7);
    triggerHaptic(8);
    showToast('Đã gắn thêm quả châu lấp lánh lên cây thông 3D!');
  });

  if (undoOrnamentBtn) {
    undoOrnamentBtn.addEventListener('click', () => {
      const removed = window.AsciiScene3D.undoLastOrnament();
      if (!removed) return;
      refreshDecorDrawerUI();
      persistCurrentState();
      playCrystalChime(587.33, 0.45);
      showToast('↩ Đã gỡ phụ kiện vừa gắn gần nhất');
    });
  }

  if (clearOrnamentsBtn) {
    clearOrnamentsBtn.addEventListener('click', () => {
      const count = window.AsciiScene3D.clearCustomOrnaments();
      if (!count) return;
      refreshDecorDrawerUI();
      persistCurrentState();
      playCrystalChime(523.25, 0.5);
      showToast(`🧹 Đã dọn sạch ${count} phụ kiện tự gắn`);
    });
  }

  async function submitPersonalWish() {
    if (isSendingWish) return;
    const val = sanitizeSingleLine(personalWishInput.value, WISH_MAX_LEN);
    const sender = sanitizeSingleLine(wishSenderInput ? wishSenderInput.value : '', SENDER_MAX_LEN);
    if (!val) {
      showToast('Hãy nhập một điều ước trước khi gửi nhé ✨');
      personalWishInput.focus();
      return;
    }
    personalWishInput.value = '';
    if (isCompactWishViewport()) setWishDockOpen(false);
    playSparkleChord();
    triggerHaptic([10, 20, 10]);
    const hasKey = Boolean(getWeb3FormsKey());
    const starIdx = window.AsciiScene3D.launchPersonalWishStar(val, sender, hasKey ? 'sending' : 'local');
    refreshDecorDrawerUI();
    persistCurrentState();
    if (!hasKey) {
      console.warn('[WishEmail] Chưa dán Web3Forms Access Key vào window.WISH_WEB3FORMS_KEY trong index.html / Giang_Sinh_Khuong_Khanh_Linh_1File.html.');
      showToast('Điều ước đã hóa thành sao sáng! (Chưa gắn key nhận email)');
      return;
    }
    isSendingWish = true;
    sendWishStarBtn.disabled = true;
    showToast('Ngôi sao điều ước đang bay lên & gửi tới người tặng ✨');
    try {
      const result = await sendWishToOwner(val, sender);
      if (window.AsciiScene3D.setUserWishStarStatus) {
        window.AsciiScene3D.setUserWishStarStatus(starIdx, result.ok ? 'sent' : 'failed');
      }
      refreshDecorDrawerUI();
      persistCurrentState();
      if (result.ok) {
        showToast('Điều ước đã hóa thành sao sáng & gửi thành công tới người tặng ✨');
      } else {
        showToast('Sao đã đậu lên cây nhưng chưa gửi được email — chạm vào sao để thử gửi lại nhé.');
      }
    } finally {
      isSendingWish = false;
      sendWishStarBtn.disabled = false;
    }
  }

  sendWishStarBtn.addEventListener('click', submitPersonalWish);
  personalWishInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitPersonalWish();
  });
  if (wishSenderInput) {
    wishSenderInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') personalWishInput.focus();
    });
  }

  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', () => {
      if (!resetAllBtn.classList.contains('confirming')) {
        resetAllBtn.classList.add('confirming');
        resetAllBtn.textContent = 'Xác nhận chơi lại?';
        if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          resetAllBtn.classList.remove('confirming');
          resetAllBtn.textContent = '↺ Chơi lại từ đầu';
        }, 4000);
        return;
      }
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      StatePersistence.clear();
      window.location.reload();
    });
  }

  // Snapshot Export -> Polaroid / 16:9 Creator Modal
  snapshotBtn.addEventListener('click', openSnapshotPreviewModal);
  if (mSnapshotBtn) {
    mSnapshotBtn.addEventListener('click', () => {
      setMobileToolsOpen(false);
      openSnapshotPreviewModal();
    });
  }

  // Zen / Story Mode
  zenModeBtn.addEventListener('click', () => {
    blurWishDockIfFocused();
    if (isCompactWishViewport()) setWishDockOpen(false);
    setDecorDrawerOpen(false);
    setMobileToolsOpen(false);
    document.body.classList.add('zen-mode');
    showToast('Chế độ Ngắm cảnh đêm / Quay Story — Bấm biểu tượng con mắt góc phải để hiện lại');
  });

  zenRestoreBtn.addEventListener('click', () => {
    document.body.classList.remove('zen-mode');
    resetHudIdleTimer();
  });

  function showToast(msg) {
    if (toastTimer) clearTimeout(toastTimer);
    toastBanner.textContent = msg;
    toastBanner.classList.add('show');
    toastTimer = setTimeout(() => toastBanner.classList.remove('show'), 3400);
  }

  /* ------------------------------------------------------------------------
     BOOT TRUECOLOR ASCII 3D WORLD
  ------------------------------------------------------------------------ */
  initStardustCanvas();
  stardustRafId = requestAnimationFrame(tickAudioAndStardust);

  window.AsciiScene3D.init(asciiCanvas, {
    callbacks: {
      onWishClick: (idx) => openScratchWishModal(idx),
      onStarClick: (unlocked) => {
        if (unlocked) {
          openUnlimitedVoucherModal();
        } else {
          playCrystalChime(987.77, 0.9);
          showToast(`Hãy lau tuyết mở đủ ${WISHES.length}/${WISHES.length} lời chúc (hiện tại ${unlockedWishes.size}/${WISHES.length}) để mở khóa Voucher Noel trên đỉnh cây nhé!`);
        }
      },
      onChimeClick: (noteIdx) => {
        const freq = CHIME_FREQS[noteIdx % CHIME_FREQS.length];
        playCrystalChime(freq, 1.15);
        triggerHaptic(6);
        markEasterEggDiscovered('chime');
      },
      onUserStarClick: (wishText, senderName, starIdx) => openPersonalStarModal(wishText, senderName, starIdx),
      onSnowShake: () => {
        playWinterWindSfx();
        triggerHaptic(12);
        markEasterEggDiscovered('blizzard');
        showToast('Cơn gió tuyết mùa đông đang bay cuộn khắp bầu trời!');
      },
      onSnowmanClick: (x, y) => {
        playCrystalChime(880, 0.7);
        triggerHaptic(10);
        spawnStardust(x, y - 10, 18, false);
        markEasterEggDiscovered('snowman');
      },
      onFoxClick: (x, y) => {
        playCrystalChime(CHIME_FREQS[3], 1.15);
        triggerHaptic(10);
        spawnStardust(x, y, 16, false);
        markEasterEggDiscovered('fox');
      },
      onConstellationClick: (x, y) => {
        playConstellationArpeggio();
        triggerHaptic([12, 24, 18, 30, 14]);
        spawnStardust(x, y, 42, true);
        setTimeout(() => spawnStardust(x, y, 42, true), 180);
        const wasNew = !discoveredEggs.has('constellation');
        markEasterEggDiscovered('constellation');
        if (!wasNew || discoveredEggs.size < EASTER_EGGS.length) {
          showToast('✨ Chòm sao Khánh Linh vừa bừng sáng rực rỡ trên bầu trời đêm!');
        }
      },
      onFireworkBurst: (_shape, isAccent) => {
        playFireworkBurstSfx(isAccent ? 0.85 : 0.42);
      },
      onSantaClick: (x, y) => {
        playSleighBellsSfx();
        triggerHaptic([10, 24, 10]);
        spawnStardust(x, y, 26, true);
        markEasterEggDiscovered('santa');
      }
    }
  });

  // Restore saved progress, decorations, wish stars, voucher stamp, secret log & SFX
  setWishDockOpen(!isCompactWishViewport());
  applySavedState();
  syncMusicProgressUI();
})();
