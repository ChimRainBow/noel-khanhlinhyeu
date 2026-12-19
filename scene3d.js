/* ==========================================================================
   TRUECOLOR 24-BIT TERMINAL ASCII 3D ENGINE (ULTRA HD EDITION)
   Dự án: Đêm Giáng Sinh An Lành — Khương Khánh Linh
   - High-Density Monospace Grid (~260-315 cols x 80-100 rows, tight 1.18 line ratio)
   - Expanded Artistic ASCII Palette (19-step tonal ramp, zero solid block chars)
   - Strict Multi-Layer Z-Buffer + Aspect-True Circular Selective ASCII Bloom
   - Watertight Opaque Inner-Cone 3D Tree + 14 Layered Whorls + Geometric 5-Point Star
     + 1,120-Point Chasing Multi-Color LED Garland + Outset High-Contrast 3D Baubles
   - Stationary Ground-Anchored 3D Gift Boxes with Contact Shadows (Independent of treeYaw)
   - Large Detailed Santa + Classic Sleigh + Reindeer Team + Hemisphere Spark Gift Impacts
   - Crescent Moon, 220 Multi-Tier Stars, Milky Way / Vertical Aurora / Alpine Peaks & Pine Ridge
   - 11,500-Particle 3D Morphing:
       * Luxury Ruby 3D Heart with Final-Surface Normals & Fresnel Rim Light
       * 3-Layer 3D-Extruded "Khánh Linh" Calligraphy (2400x1150) + Dual Shimmer Glare
       * Razor-Sharp 6-Fold 3D Crystal Snowflake
========================================================================== */
(function () {
  /* ------------------------------------------------------------------------
     1. EXPANDED ARTISTIC ASCII GLYPH TABLE & TONAL DENSITY RAMP
  ------------------------------------------------------------------------ */
  const GLYPH_CHARS =
    " .'`^\",:;!i><~+_-=?][}{1)(|/\\*#%&@WMov023456789ABCDEFGHIJKLMNOPQRSTUVWXYZÁ";
  const CHAR_TO_ID = {};
  for (let i = 0; i < GLYPH_CHARS.length; i++) {
    CHAR_TO_ID[GLYPH_CHARS[i]] = i;
  }

  // 19-step smooth artistic density ramp (faintest stardust -> richest bright ASCII)
  const DENSITY = " .'`^,:;~+-=*#%&@WM";
  const DENSITY_IDS = new Uint8Array(DENSITY.length);
  for (let i = 0; i < DENSITY.length; i++) {
    DENSITY_IDS[i] = CHAR_TO_ID[DENSITY[i]];
  }

  const ID_SPACE = 0;
  const ID_DOT = CHAR_TO_ID['.'];
  const ID_APOS = CHAR_TO_ID["'"];
  const ID_BKTICK = CHAR_TO_ID['`'];
  const ID_CARET = CHAR_TO_ID['^'];
  const ID_COMMA = CHAR_TO_ID[','];
  const ID_COLON = CHAR_TO_ID[':'];
  const ID_SEMI = CHAR_TO_ID[';'];
  const ID_EXCL = CHAR_TO_ID['!'];
  const ID_TILDE = CHAR_TO_ID['~'];
  const ID_PLUS = CHAR_TO_ID['+'];
  const ID_UNDER = CHAR_TO_ID['_'];
  const ID_MINUS = CHAR_TO_ID['-'];
  const ID_EQ = CHAR_TO_ID['='];
  const ID_PIPE = CHAR_TO_ID['|'];
  const ID_SLASH = CHAR_TO_ID['/'];
  const ID_BSLASH = CHAR_TO_ID['\\'];
  const ID_STAR = CHAR_TO_ID['*'];
  const ID_HASH = CHAR_TO_ID['#'];
  const ID_PCT = CHAR_TO_ID['%'];
  const ID_AMP = CHAR_TO_ID['&'];
  const ID_AT = CHAR_TO_ID['@'];
  const ID_W = CHAR_TO_ID['W'];
  const ID_M = CHAR_TO_ID['M'];
  const ID_O = CHAR_TO_ID['o'];
  const ID_V = CHAR_TO_ID['v'];
  const ID_LPAREN = CHAR_TO_ID['('];
  const ID_RPAREN = CHAR_TO_ID[')'];
  const ID_GT = CHAR_TO_ID['>'];
  const ID_H = CHAR_TO_ID['H'];

  /* ------------------------------------------------------------------------
     2. RENDERER & ZERO-GC FLAT TYPED-ARRAY CELL BUFFERS
  ------------------------------------------------------------------------ */
  let canvas, ctx;
  let cssW = 0, cssH = 0, renderScale = 1.6;
  let perfTier = 0;
  let pWidth = 0, pHeight = 0;
  let pCellW = 8, pCellH = 14;
  let cssCellW = 4.6, cssCellH = 8.9;
  let charAspect = 1.92;
  let cols = 260, rows = 88, totalCells = 22880;

  let charBuf, rBuf, gBuf, bBuf, zBuf;
  let bloomR, bloomG, bloomB, bloomChar;
  let alpineRidgeRow, midHillRow, nearHillRow;
  let alpineSlope;
  let pondFwR, pondFwG, pondFwB;

  let frameImgData = null;
  let framePixels32 = null;
  let glyphCoverage = [];
  let isLittleEndian = true;

  /* ------------------------------------------------------------------------
     3. SCENE, TIMELINE & INTERACTION STATE
  ------------------------------------------------------------------------ */
  let isOpened = false;
  let openTimestamp = 0;
  let elapsedSec = 0;
  let timelineSec = 0;

  let viewMode = 'all';     // 'all' | 'tree' | 'santa'
  let activeMorph = 'tree'; // 'tree' | 'heart' | 'name' | 'snowflake'
  let skyMode = 'aurora';   // Locked to Aurora night sky

  let autoRotate = true;
  let treeYaw = 0.25;
  let targetTreeYaw = 0.25;
  let treePitch = 0.075;
  const STATIC_GROUND_YAW = 0.18;
  const STATIC_GROUND_PITCH = 0.075;

  // Safe bounded 2.5D Parallax (periodic under autoRotate so fixed landmarks never drift off-screen!)
  let pointerHoverX = 0;
  let dragParallax = 0;
  let parallaxNorm = 0;
  let parallaxBase = 0;
  let currentMoonCol = 220;

  let userZoom = 1.0;
  let targetZoom = 1.0;

  let audioEnergy = 0.18;
  let galaxyExpand = 0;
  let targetGalaxyExpand = 0;
  let snowWindBoost = 0;
  let finalStarUnlocked = false;
  let finaleAuroraActive = false;
  let finaleBlend = 0;
  const finaleSalvoTimers = [];
  const unlockedWishIds = new Uint8Array(6);
  const unlockedRiseSparks = [];
  const deerBreath = [];
  const treeShedSnow = [];
  let customBowRgb = [255, 130, 172];
  let pointerCssX = -1;
  let pointerCssY = -1;

  // Atmospheric & Dynamic Landscape State (Zero-GC fixed slots & smoothers)
  let moonHaloAlpha = 0;
  let frostLevel = 0;
  let prevPMid = 0;
  let hasPrevPMid = false;
  let lastPondCX = 0, lastPondCY = 0, lastPondRx = 0, lastPondRy = 0;
  let nextOwlTimer = 14.0;
  const nightBirds = [];
  let nextTrainTimer = 18.0;
  const polarTrain = { active: false, x: -40, dir: 1, speed: 12.5, smoke: [] };
  const fwFlashLights = [
    { col: 0, r: 0, g: 0, b: 0, life: 0 },
    { col: 0, r: 0, g: 0, b: 0, life: 0 },
    { col: 0, r: 0, g: 0, b: 0, life: 0 },
    { col: 0, r: 0, g: 0, b: 0, life: 0 }
  ];
  let fwFlashCursor = 0;

  // Interactive 2D Projected Hitboxes (in CSS coordinates)
  let starHitbox = null;
  let santaHitbox = null;
  let snowmanHitbox = null;
  let foxHitbox = null;
  let klConstellationHitbox = null;
  let klConstellationPulseTimer = 0;
  let klConstellationAwakened = false;
  let klConstellationHovered = false;
  let lastKlCenterCol = 40;
  let lastKlCenterRow = 14;
  const klShockwave = { active: false, cx: 0, cy: 0, age: 0, maxAge: 0.95 };
  const MAX_KL_BURST = 85;
  const klBurstSparks = [];
  const wishHitboxes = [];
  const chimeHitboxes = [];
  const userStarHitboxes = [];

  // Interactive & Zero-GC New Pools (Groups A-F)
  let shootingStarSerial = 0;
  const bolideSparks = [];       // Max 16 (#7)
  const diamondDust = [];        // Fixed 20-slot pool (#9)
  const winterFireflies = [];    // Fixed 18-slot pool (#30)
  const foxBreath = [];          // Max 8 (#37)
  const pineWindSnow = [];       // Max 16 (#46)
  const spiralMagicAura = [];    // Fixed 24-slot pool (#36)
  let snowmanBounceTimer = 0;    // 0.5s hat bounce on click (#37)
  let foxWagBoostTimer = 0;      // 1.2s excited tail wag on click (#37)
  let prevParallaxNorm = 0;      // For layer-parallax snow (#47)
  let lastCabinWrapBucket = 0;   // Reset cabinSmoke on santa wrap (#12)
  let lastFoxProjC = -1, lastFoxProjR = -1; // For snow fox footprints (#29)
  let lastTreeGlowBaseR = 0;     // Sync footpath start below skirt (#23)

  const callbacks = {
    onWishClick: null,
    onStarClick: null,
    onChimeClick: null,
    onUserStarClick: null,
    onSnowShake: null,
    onSantaClick: null,
    onFireworkBurst: null,
    onSnowmanClick: null,
    onFoxClick: null,
    onConstellationClick: null
  };

  /* ------------------------------------------------------------------------
     4. HIGH-DENSITY GLYPH ATLAS & FAST UINT32 PIXEL BLITTER
  ------------------------------------------------------------------------ */
  function detectEndianness() {
    const b = new ArrayBuffer(4);
    const u8 = new Uint8Array(b);
    const u32 = new Uint32Array(b);
    u8[0] = 0x11; u8[1] = 0x22; u8[2] = 0x33; u8[3] = 0x44;
    isLittleEndian = (u32[0] === 0x44332211);
  }

  function getViewportSize() {
    const vv = window.visualViewport;
    const w = (vv && vv.width > 0) ? vv.width : window.innerWidth;
    const h = (vv && vv.height > 0) ? vv.height : window.innerHeight;
    return { w: Math.max(320, Math.round(w)), h: Math.max(320, Math.round(h)) };
  }

  function rebuildGridAndGlyphAtlas() {
    const vp = getViewportSize();
    cssW = vp.w;
    cssH = vp.h;

    // Supersample at >= 1.65x on 1x displays so small 7.6px CSS glyphs stay razor-crisp; adaptive perfTier protects 60 FPS
    const nativeDpr = window.devicePixelRatio || 1;
    let targetScale = Math.min(2.0, Math.max(1.65, nativeDpr));
    if (perfTier === 1) targetScale = Math.min(targetScale, 1.35);
    else if (perfTier >= 2) targetScale = Math.min(targetScale, 1.05);
    renderScale = targetScale;

    let targetCssFont;
    if (cssW < 640) {
      targetCssFont = 6.8;
    } else if (cssW < 1100) {
      targetCssFont = 7.6;
    } else {
      // Scale gently on ultra-wide/1080p+ so desktop stays right in the 265-315 col sweet spot
      targetCssFont = Math.max(7.5, Math.min(8.4, cssW / 168));
    }

    const pFontSize = Math.max(11, Math.round(targetCssFont * renderScale));
    const fontSpec = `600 ${pFontSize}px Consolas, "JetBrains Mono", "Fira Code", "Courier New", monospace`;

    const measureCanvas = document.createElement('canvas');
    measureCanvas.width = 128;
    measureCanvas.height = 128;
    const mctx = measureCanvas.getContext('2d');
    mctx.font = fontSpec;

    pCellW = Math.max(6, Math.round(mctx.measureText('M').width));
    pCellH = Math.max(11, Math.round(pFontSize * 1.18));
    charAspect = pCellH / pCellW;

    cols = Math.max(72, Math.floor((cssW * renderScale) / pCellW));
    rows = Math.max(46, Math.floor((cssH * renderScale) / pCellH));

    // Cap extreme 4K cell count to preserve locked 60 FPS
    if (cols > 335) {
      const ratio = cols / 335;
      pCellW = Math.round(pCellW * ratio);
      pCellH = Math.round(pCellH * ratio);
      charAspect = pCellH / pCellW;
      cols = Math.floor((cssW * renderScale) / pCellW);
      rows = Math.floor((cssH * renderScale) / pCellH);
    }

    pWidth = cols * pCellW;
    pHeight = rows * pCellH;
    cssCellW = cssW / cols;
    cssCellH = cssH / rows;

    canvas.width = pWidth;
    canvas.height = pHeight;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    totalCells = cols * rows;
    charBuf = new Uint8Array(totalCells);
    rBuf = new Uint8Array(totalCells);
    gBuf = new Uint8Array(totalCells);
    bBuf = new Uint8Array(totalCells);
    zBuf = new Float32Array(totalCells);

    bloomR = new Uint16Array(totalCells);
    bloomG = new Uint16Array(totalCells);
    bloomB = new Uint16Array(totalCells);
    bloomChar = new Uint8Array(totalCells);

    alpineRidgeRow = new Int16Array(cols);
    alpineSlope = new Float32Array(cols);
    midHillRow = new Int16Array(cols);
    nearHillRow = new Int16Array(cols);
    pondFwR = new Float32Array(cols);
    pondFwG = new Float32Array(cols);
    pondFwB = new Float32Array(cols);

    frameImgData = ctx.createImageData(pWidth, pHeight);
    framePixels32 = new Uint32Array(frameImgData.data.buffer);
    hasPrevPMid = false; // [#12] Prevent parallax delta spike on window resize

    glyphCoverage = new Array(GLYPH_CHARS.length);
    glyphCoverage[0] = new Int32Array(0);

    const gCanvas = document.createElement('canvas');
    gCanvas.width = pCellW;
    gCanvas.height = pCellH;
    const gctx = gCanvas.getContext('2d');

    const rasterFont = `600 ${Math.round(pCellH / 1.18)}px Consolas, "JetBrains Mono", "Fira Code", "Courier New", monospace`;

    for (let id = 1; id < GLYPH_CHARS.length; id++) {
      gctx.clearRect(0, 0, pCellW, pCellH);
      gctx.font = rasterFont;
      gctx.fillStyle = '#ffffff';
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      gctx.fillText(GLYPH_CHARS[id], pCellW * 0.5, pCellH * 0.53);

      const data = gctx.getImageData(0, 0, pCellW, pCellH).data;
      const pairs = [];
      for (let py = 0; py < pCellH; py++) {
        for (let px = 0; px < pCellW; px++) {
          const a = data[(py * pCellW + px) * 4 + 3];
          if (a > 12) {
            // High-contrast crisp anti-aliasing curve on pure #000000 black
            const boosted = Math.min(256, Math.round(Math.pow(a / 255, 0.76) * 256));
            pairs.push(py * pWidth + px, boosted);
          }
        }
      }
      glyphCoverage[id] = new Int32Array(pairs);
    }
  }

  function clearBuffers() {
    charBuf.fill(0);
    zBuf.fill(1e9);
    bloomR.fill(0);
    bloomG.fill(0);
    bloomB.fill(0);
    bloomChar.fill(0);
  }

  function putCell(c, r, z, glyphId, cr, cg, cb) {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
    const idx = r * cols + c;
    if (z <= zBuf[idx]) {
      zBuf[idx] = z;
      charBuf[idx] = glyphId;
      rBuf[idx] = cr > 255 ? 255 : (cr < 0 ? 0 : cr | 0);
      gBuf[idx] = cg > 255 ? 255 : (cg < 0 ? 0 : cg | 0);
      bBuf[idx] = cb > 255 ? 255 : (cb < 0 ? 0 : cb | 0);
      return true;
    }
    return false;
  }

  // Aspect-compensated circular Selective ASCII Bloom with explicit intensity control
  function emitBloom(c, r, br, bg, bb, radius, intensity) {
    const rad = radius || 2;
    const inten = intensity !== undefined ? intensity : 0.55;
    const rx = Math.ceil(rad);
    const ry = Math.max(1, Math.ceil(rad / charAspect));
    const maxD = rad + 0.42;

    for (let dy = -ry; dy <= ry; dy++) {
      const nr = r + dy;
      if (nr < 0 || nr >= rows) continue;
      const dyIso = dy * charAspect;
      for (let dx = -rx; dx <= rx; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nc = c + dx;
        if (nc < 0 || nc >= cols) continue;
        const dist = Math.hypot(dx, dyIso);
        if (dist > maxD) continue;

        const w = Math.pow(1 - dist / (maxD + 0.15), 1.65) * inten;
        if (w <= 0.02) continue;

        const idx = nr * cols + nc;
        // [#2] Never bleed sky bloom over the solid dark lunar Earthshine disc (z = 912)
        if (zBuf[idx] === 912) continue;
        bloomR[idx] += (br * w) | 0;
        bloomG[idx] += (bg * w) | 0;
        bloomB[idx] += (bb * w) | 0;

        const hChar = w > 0.34 ? ID_PLUS : (w > 0.16 ? ID_COLON : ID_DOT);
        if (bloomChar[idx] === 0 || (hChar === ID_PLUS) || (hChar === ID_COLON && bloomChar[idx] === ID_DOT)) {
          bloomChar[idx] = hChar;
        }
      }
    }
  }

  function flushToCanvas() {
    framePixels32.fill(isLittleEndian ? 0xFF000000 : 0x000000FF);

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const rowPixelBase = r * pCellH * pWidth;
      for (let c = 0; c < cols; c++, idx++) {
        let gid = charBuf[idx];
        let cr = rBuf[idx];
        let cg = gBuf[idx];
        let cb = bBuf[idx];

        const blR = bloomR[idx];
        const blG = bloomG[idx];
        const blB = bloomB[idx];

        if (gid === 0) {
          // [#2] Do not draw bloomChar over solid dark lunar disc (z === 912)
          if (bloomChar[idx] === 0 || zBuf[idx] === 912) continue;
          gid = bloomChar[idx];
          cr = blR;
          cg = blG;
          cb = blB;
          const maxB = cr > cg ? (cr > cb ? cr : cb) : (cg > cb ? cg : cb);
          if (maxB > 255) {
            const sc = 255 / maxB;
            cr = (cr * sc * 0.72 + 255 * 0.28) | 0;
            cg = (cg * sc * 0.72 + 255 * 0.28) | 0;
            cb = (cb * sc * 0.72 + 255 * 0.28) | 0;
          }
        } else if ((blR | blG | blB) && zBuf[idx] !== 912) {
          // [#4] Chroma-preserving tone-mapping (72% hue-ratio + 28% highlight) prevents whiteout blowout!
          cr += blR;
          cg += blG;
          cb += blB;
          const maxC = cr > cg ? (cr > cb ? cr : cb) : (cg > cb ? cg : cb);
          if (maxC > 255) {
            const sc = 255 / maxC;
            cr = (cr * sc * 0.72 + 255 * 0.28) | 0;
            cg = (cg * sc * 0.72 + 255 * 0.28) | 0;
            cb = (cb * sc * 0.72 + 255 * 0.28) | 0;
          }
        }

        const cov = glyphCoverage[gid];
        if (!cov || cov.length === 0) continue;

        const cellOrigin = rowPixelBase + c * pCellW;
        if (isLittleEndian) {
          for (let k = 0; k < cov.length; k += 2) {
            const pIdx = cellOrigin + cov[k];
            const a = cov[k + 1];
            framePixels32[pIdx] = 0xFF000000 | (((cb * a) >> 8) << 16) | (((cg * a) >> 8) << 8) | ((cr * a) >> 8);
          }
        } else {
          for (let k = 0; k < cov.length; k += 2) {
            const pIdx = cellOrigin + cov[k];
            const a = cov[k + 1];
            framePixels32[pIdx] = (((cr * a) >> 8) << 24) | (((cg * a) >> 8) << 16) | (((cb * a) >> 8) << 8) | 0xFF;
          }
        }
      }
    }

    ctx.putImageData(frameImgData, 0, 0);
  }

  /* ------------------------------------------------------------------------
     5. NIGHT SKY (CRESCENT MOON, 220 MULTI-TIER STARS, MILKY WAY / AURORA),
        SHOOTING STARS, 3-LAYER ALPINE TERRAIN & 2-PHASE FIREWORKS
  ------------------------------------------------------------------------ */
  const skyStars = [];
  const fullScreenSnow = [];
  const shootingStars = [];
  const cabinSmoke = [];
  const fireworkShells = [];
  const fireworkSparks = [];
  let hillScroll = 0;
  let nextShootingStarTimer = 0.15;
  let nextSmokeTimer = 0.1;
  let nextFireworkTimer = 1.3;
  let fireworkShapeCycle = 0;

  // Shared Aurora RGB sampler (zero-GC out object) so Sky Curtains & Frozen Pond stay 100% synced during Grand Finale!
  const auroraColOut = { r: 0, g: 0, b: 0 };
  function sampleAuroraRgb(vFrac) {
    // Normal palette: Emerald (bottom) -> Cyan-Blue (mid) -> Violet (top)
    let nr, ng, nb;
    if (vFrac > 0.55) {
      const m = (vFrac - 0.55) / 0.45;
      nr = 32 * m + 45 * (1 - m);
      ng = 242 * m + 192 * (1 - m);
      nb = 155 * m + 232 * (1 - m);
    } else {
      const m = vFrac / 0.55;
      nr = 45 * m + 195 * (1 - m);
      ng = 192 * m + 68 * (1 - m);
      nb = 232 * m + 218 * (1 - m);
    }
    if (finaleBlend <= 0.001) {
      auroraColOut.r = nr; auroraColOut.g = ng; auroraColOut.b = nb;
      return;
    }
    // Grand Finale 6/6 romantic palette: Champagne Gold (bottom) -> Rose Gold (mid) -> Pastel Pink (top)
    let fr, fg, fb;
    if (vFrac > 0.55) {
      const m = (vFrac - 0.55) / 0.45;
      fr = 255;
      fg = 234 * m + 178 * (1 - m);
      fb = 152 * m + 158 * (1 - m);
    } else {
      const m = vFrac / 0.55;
      fr = 255;
      fg = 178 * m + 118 * (1 - m);
      fb = 158 * m + 178 * (1 - m);
    }
    const fbEase = finaleBlend * finaleBlend * (3 - 2 * finaleBlend);
    auroraColOut.r = nr * (1 - fbEase) + fr * fbEase;
    auroraColOut.g = ng * (1 - fbEase) + fg * fbEase;
    auroraColOut.b = nb * (1 - fbEase) + fb * fbEase;
  }

  function updateParallax(dt) {
    // Bounded periodic swing under autoRotate + user hover/drag parallax — landmarks never drift away!
    const autoWave = autoRotate ? Math.sin(treeYaw) * 0.45 : 0;
    const targetNorm = Math.max(-1, Math.min(1, dragParallax + pointerHoverX * 0.34 + autoWave));
    parallaxNorm += (targetNorm - parallaxNorm) * Math.min(1, dt * 6.0);
    if (!isPointerDown && Math.abs(dragParallax) > 0.001) {
      dragParallax *= Math.pow(0.55, dt);
    }
    parallaxBase = parallaxNorm * cols * 0.085;
  }

  function spawnShootingStar(initialProgress) {
    // Steeper natural diagonal trajectories strictly in the upper night sky above the Alpine peaks
    const sx = (0.04 + Math.random() * 0.56) * cols;
    const sy = (0.26 + Math.random() * 0.18) * rows;
    const dxSpan = (0.20 + Math.random() * 0.28) * cols;
    const tx = Math.min(cols * 0.98, sx + dxSpan);
    const ty = Math.max(rows * 0.02, sy - (0.16 + Math.random() * 0.18) * rows);

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy * charAspect) || 1;
    const speed = 34 + Math.random() * 18;
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;
    const maxAge = (dist / speed) * (0.95 + Math.random() * 0.25);
    const age = initialProgress ? maxAge * initialProgress : 0;

    shootingStarSerial++;
    const isBolide = (shootingStarSerial % 5 === 0);
    shootingStars.push({
      x: sx + vx * age,
      y: sy + vy * age,
      vx,
      vy,
      tailLen: (isBolide ? 30 : 26) + Math.floor(Math.random() * 11),
      age,
      maxAge,
      warmTint: isBolide ? true : (Math.random() < 0.65),
      isBolide,
      bolideDropTimer: 0.08
    });
  }

  // [#3] Hidden Upper-Left Constellation "K · L" shifted cleanly into open sky nx:[0.14..0.31], ny:[0.11..0.25]!
  const KL_STARS = [
    [0.145, 0.115], [0.145, 0.180], [0.145, 0.245], // 0,1,2: K spine
    [0.198, 0.118], [0.200, 0.243],                 // 3,4: K upper & lower arms
    [0.224, 0.182],                                 // 5: middle dot ·
    [0.252, 0.118], [0.252, 0.182], [0.252, 0.245], // 6,7,8: L spine
    [0.280, 0.245], [0.306, 0.243],                 // 9,10: L foot
    [0.172, 0.150], [0.173, 0.214]                  // 11,12: K diagonal joints
  ];
  const KL_EDGES = [
    [0, 1], [1, 2], [1, 11], [11, 3], [1, 12], [12, 4], // K
    [6, 7], [7, 8], [8, 9], [9, 10]                     // L
  ];

  // [#10] 10-Star Grand Finale Heart Constellation in clear upper-right sky nx:[0.68..0.77], ny:[0.10..0.22] (clear of Moon at 0.86!)
  const FINALE_HEART_STARS = [
    [0.725, 0.132], // 0: center cleft
    [0.706, 0.106], // 1: left upper lobe
    [0.684, 0.126], // 2: left outer curve
    [0.692, 0.164], // 3: left mid taper
    [0.708, 0.194], // 4: left lower taper
    [0.725, 0.218], // 5: bottom tip
    [0.742, 0.194], // 6: right lower taper
    [0.758, 0.164], // 7: right mid taper
    [0.766, 0.126], // 8: right outer curve
    [0.744, 0.106]  // 9: right upper lobe
  ];
  const FINALE_HEART_EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]
  ];

  // [#6] 5 Soft Milky Way Nebulae Clusters & 3 Color-Contrasting Binary Star Pairs (z = 938.5, synced to pSky!)
  const MILKY_NEBULAE = [
    { nx: 0.14, ny: 0.11, rx: 9, ry: 2.2, rgb: [112, 92, 198] },
    { nx: 0.34, ny: 0.19, rx: 11, ry: 2.5, rgb: [96, 116, 212] },
    { nx: 0.54, ny: 0.26, rx: 10, ry: 2.4, rgb: [134, 96, 194] },
    { nx: 0.72, ny: 0.34, rx: 9, ry: 2.1, rgb: [98, 124, 215] },
    { nx: 0.86, ny: 0.40, rx: 8, ry: 1.9, rgb: [122, 92, 186] }
  ];
  const BINARY_STARS = [
    { nx: 0.24, ny: 0.14, phase: 0.4 },
    { nx: 0.48, ny: 0.23, phase: 2.1 },
    { nx: 0.76, ny: 0.36, phase: 4.3 }
  ];

  // 2-Layer Soft-Edged Night Clouds (far z=906 slow/dim + near z=904 with Crescent Moon silver-lining!)
  const NIGHT_CLOUDS = [
    { x0: 0.14, ny: 0.13, rx: 16, ry: 2.0, spd: 0.0021, z: 906, dim: 0.70 },
    { x0: 0.62, ny: 0.17, rx: 19, ry: 2.3, spd: 0.0024, z: 906, dim: 0.70 },
    { x0: 0.24, ny: 0.16, rx: 15, ry: 2.1, spd: 0.0044, z: 904, dim: 1.00 },
    { x0: 0.82, ny: 0.15, rx: 16, ry: 2.2, spd: 0.0048, z: 904, dim: 1.00 }
  ];

  function initEnvironment() {
    skyStars.length = 0;
    for (let i = 0; i < 225; i++) {
      // Reserve first 13 tier-2 stars for the hidden upper-left "K · L" constellation!
      const isKL = i < KL_STARS.length;
      const tier = isKL ? 2 : (i < 16 ? 2 : (i < 98 ? 1 : 0));
      const tintPick = i % 3;
      const rgb = isKL
        ? [222, 240, 255]
        : (tintPick === 0 ? [205, 232, 255] : (tintPick === 1 ? [255, 240, 200] : [255, 252, 255]));
      skyStars.push({
        tier,
        isKL,
        nx: isKL ? KL_STARS[i][0] : Math.random(),
        ny: isKL ? KL_STARS[i][1] : (0.02 + Math.random() * 0.62),
        phase: Math.random() * Math.PI * 2,
        speed: isKL ? (1.2 + (i % 4) * 0.35) : (tier === 2 ? (1.6 + Math.random() * 1.8) : (1.1 + Math.random() * 2.5)),
        rgb
      });
    }

    shootingStars.length = 0;
    // Pre-seed 4 staggered upper-sky shooting stars so they blaze across the Aurora immediately
    for (let i = 0; i < 4; i++) {
      spawnShootingStar(0.15 + i * 0.16);
    }

    fullScreenSnow.length = 0;
    for (let i = 0; i < 460; i++) {
      const layer = i < 210 ? 0 : (i < 370 ? 1 : 2); // 0=far, 1=mid, 2=near
      const canLand = (layer === 2 && Math.random() < 0.56);
      fullScreenSnow.push({
        layer,
        nx: Math.random(),
        ny: Math.random(),
        vy: layer === 0 ? (0.028 + Math.random() * 0.022) : (layer === 1 ? 0.055 + Math.random() * 0.036 : 0.092 + Math.random() * 0.05),
        vx: (Math.random() - 0.5) * 0.014,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.007 + layer * 0.0055,
        landNy: canLand ? (0.81 + Math.random() * 0.17) : 2.0,
        landTimer: 0
      });
    }

    // [#9] Fixed 20-slot Diamond Dust pool (Zero-GC)
    diamondDust.length = 0;
    for (let i = 0; i < 20; i++) {
      diamondDust.push({ x: 0, y: 0, life: 0, maxLife: 0.22, glyph: ID_PLUS });
    }
    // [#30] Fixed 18-slot Warm Winter Fireflies pool around lamps & corner reeds (Zero-GC)
    winterFireflies.length = 0;
    for (let i = 0; i < 18; i++) {
      winterFireflies.push({
        anchor: i % 4, // 0=leftLamp, 1=rightLamp, 2=leftReeds, 3=rightReeds
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
        spdX: 0.9 + Math.random() * 1.1,
        spdY: 1.1 + Math.random() * 1.2,
        radX: 3.0 + Math.random() * 6.5,
        radY: 1.5 + Math.random() * 3.5,
        pink: (i % 3 === 0)
      });
    }
    // [#36] Fixed 24-slot Magic Spiral Star Aura pool around tree (Zero-GC)
    spiralMagicAura.length = 0;
    for (let i = 0; i < 24; i++) {
      spiralMagicAura.push({
        u: i / 24,
        phase: Math.random() * Math.PI * 2,
        pink: (i % 2 === 1)
      });
    }
    // Pre-allocated 85-slot Zero-GC burst pool for K · L · Khánh Linh constellation click show
    klBurstSparks.length = 0;
    for (let i = 0; i < MAX_KL_BURST; i++) {
      klBurstSparks.push({
        active: false,
        x: 0, y: 0, vx: 0, vy: 0,
        r: 255, g: 224, b: 162,
        life: 0, maxLife: 1,
        isHeart: false,
        phase: 0
      });
    }
  }

  function spawnConstellationMeteor(startCol, startRow, idx) {
    const sx = Math.max(2, Math.min(cols - 18, startCol + (idx - 1) * 4.5));
    const sy = Math.max(3, Math.min(rows * 0.34, startRow + (idx % 2) * 1.8));
    const speed = 26 + idx * 5.5;
    const vx = (0.76 + idx * 0.08) * speed;
    const vy = (-0.28 + idx * 0.11) * speed;
    shootingStars.push({
      x: sx,
      y: sy,
      vx,
      vy,
      tailLen: 18 + idx * 3,
      age: 0,
      maxAge: 1.05 + idx * 0.18,
      warmTint: idx !== 1,
      isBolide: idx === 0,
      bolideDropTimer: 0.07
    });
  }

  function triggerConstellationShow() {
    klConstellationPulseTimer = 5.2;
    klConstellationAwakened = true;
    klShockwave.active = true;
    klShockwave.cx = lastKlCenterCol;
    klShockwave.cy = lastKlCenterRow;
    klShockwave.age = 0;
    klShockwave.maxAge = 0.95;

    for (let k = 0; k < 3; k++) {
      spawnConstellationMeteor(lastKlCenterCol, lastKlCenterRow, k);
    }

    const safeFwCol = Math.max(cols * 0.11, Math.min(cols * 0.34, lastKlCenterCol + (cols < 110 ? 6 : 12)));
    const safeFwRow = Math.max(rows * 0.12, Math.min(rows * 0.25, lastKlCenterRow - 2));
    launchFireworkShell(safeFwCol, safeFwRow, 'heart', true);

    const palettes = [
      [255, 138, 192],
      [255, 224, 138],
      [154, 232, 255],
      [255, 248, 255]
    ];
    for (let i = 0; i < MAX_KL_BURST; i++) {
      const sp = klBurstSparks[i];
      const ang = (i / MAX_KL_BURST) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 4.5 + Math.random() * 14.0;
      const pal = palettes[i % palettes.length];
      sp.active = true;
      sp.x = lastKlCenterCol + (Math.random() - 0.5) * (cols < 110 ? 12 : 20);
      sp.y = lastKlCenterRow + (Math.random() - 0.5) * 5;
      sp.vx = Math.cos(ang) * spd * 1.15;
      sp.vy = Math.sin(ang) * spd * 0.45 - 2.6;
      sp.r = pal[0];
      sp.g = pal[1];
      sp.b = pal[2];
      sp.maxLife = 1.9 + Math.random() * 1.7;
      sp.life = sp.maxLife;
      sp.isHeart = (i % 5 === 0);
      sp.phase = Math.random() * Math.PI * 2;
    }
  }

  function drawKLConstellationAndVfx(dt, time, pSky) {
    const isNarrow = cssW < 640;
    const yShift = isNarrow ? 0.052 : 0.022;
    const xScale = isNarrow ? 1.15 : 0.92;
    const xOrigin = isNarrow ? 0.04 : -0.055;
    const activePulse = klConstellationPulseTimer > 0 ? Math.min(1, klConstellationPulseTimer / 1.4) : 0;
    const showElapsed = klConstellationPulseTimer > 0 ? (5.2 - klConstellationPulseTimer) : -1;
    const isHovered = klConstellationHovered;
    const awakenBoost = klConstellationAwakened ? 0.30 : 0.0;
    const baseGlow = Math.min(1.6, 1.0 + awakenBoost + (isHovered ? 0.34 : 0) + activePulse * 0.62);
    const heartPulse = klConstellationAwakened ? (0.88 + 0.12 * Math.sin(time * 2.8)) : 1.0;

    // 1) Compute wrapped screen coordinates of all 13 K · L vertices
    let klMinX = Infinity, klMaxX = -Infinity, klMinY = Infinity, klMaxY = -Infinity;
    let sumC = 0, sumR = 0;
    let wrappedSplit = false;
    let prevCol = -1;
    const projC = [];
    const projR = [];

    for (let i = 0; i < KL_STARS.length; i++) {
      const nx = xOrigin + (KL_STARS[i][0] - 0.145) * xScale + 0.145;
      const ny = KL_STARS[i][1] + yShift;
      const c = ((((nx * cols - pSky) % cols) + cols) % cols);
      const r = ny * (rows - 1);
      if (prevCol >= 0 && Math.abs(c - prevCol) > cols * 0.5) wrappedSplit = true;
      prevCol = c;
      projC.push(c);
      projR.push(r);
      sumC += c;
      sumR += r;
      const pxCss = c * cssCellW;
      const pyCss = r * cssCellH;
      if (pxCss < klMinX) klMinX = pxCss;
      if (pxCss > klMaxX) klMaxX = pxCss;
      if (pyCss < klMinY) klMinY = pyCss;
      if (pyCss > klMaxY) klMaxY = pyCss;
    }

    const centerCol = sumC / KL_STARS.length;
    const centerRow = sumR / KL_STARS.length;
    if (!wrappedSplit) {
      lastKlCenterCol = centerCol;
      lastKlCenterRow = centerRow;
    }

    // 2) Flowing luminous K · L edges (z = 901, crisp above clouds 904/906 & Aurora 937)
    const klDensity = cols < 120 ? 0.45 : 0.72;
    const edgeSweepPos = showElapsed >= 0 ? ((showElapsed * 3.2) % (KL_EDGES.length + 2)) : -10;
    for (let e = 0; e < KL_EDGES.length; e++) {
      const iA = KL_EDGES[e][0];
      const iB = KL_EDGES[e][1];
      const ax = projC[iA], ay = projR[iA];
      const bx = projC[iB], by = projR[iB];
      if (Math.abs(bx - ax) > cols * 0.5) continue;
      const segLen = Math.hypot(bx - ax, (by - ay) * charAspect);
      const steps = Math.max(2, Math.floor(segLen * klDensity));
      const edgeBurst = edgeSweepPos >= 0 ? Math.exp(-Math.pow((e - edgeSweepPos) * 1.1, 2)) : 0;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const flow = 0.5 + 0.5 * Math.sin(time * (activePulse > 0 ? 7.2 : 2.6) - t * 5.0 + e * 0.7);
        const lum = Math.min(1.5, (0.68 + 0.34 * flow + awakenBoost * 0.45 + edgeBurst * 0.85 + (isHovered ? 0.25 : 0)) * heartPulse);
        const er = Math.min(255, (192 + 63 * Math.max(flow, edgeBurst)) * lum);
        const eg = Math.min(255, (186 + 44 * flow + 38 * edgeBurst) * lum);
        const eb = Math.min(255, (232 - 58 * edgeBurst + 18 * awakenBoost) * lum);
        const gid = (edgeBurst > 0.45 || (activePulse > 0.4 && flow > 0.82)) ? ID_STAR : (flow > 0.62 ? ID_TILDE : (flow > 0.3 ? ID_COLON : ID_DOT));
        putCell(Math.round(ax + (bx - ax) * t), Math.round(ay + (by - ay) * t), 901, gid, er, eg, eb);
      }
    }

    // 3) Prominent Diamond/Champagne/Blush K · L Star Vertices (z = 900) + Supernova 8-Ray Spikes on click
    const supernova = showElapsed >= 0 && showElapsed < 1.1 ? (1 - showElapsed / 1.1) : 0;
    for (let i = 0; i < KL_STARS.length; i++) {
      const c = Math.round(projC[i]);
      const r = Math.round(projR[i]);
      const tw = 0.78 + 0.22 * Math.sin(time * (2.4 + (i % 3) * 0.6) + i * 0.9);
      const vGlow = baseGlow * tw * heartPulse;
      const isWarm = (i % 2 === 0);
      const sr = Math.min(255, 255 * Math.min(1.15, vGlow));
      const sg = Math.min(255, (isWarm ? 232 : 210) * Math.min(1.12, vGlow));
      const sb = Math.min(255, (isWarm ? 178 : 238) * Math.min(1.12, vGlow));
      const gid = (activePulse > 0.25 || isHovered || klConstellationAwakened || tw > 0.88) ? ID_AT : ID_STAR;
      putCell(c, r, 900, gid, sr, sg, sb);
      emitBloom(c, r, isWarm ? 255 : 255, isWarm ? 216 : 162, isWarm ? 148 : 206,
        1.55 + activePulse * 1.15 + (isHovered ? 0.45 : 0),
        Math.min(0.82, 0.36 + awakenBoost * 0.3 + activePulse * 0.36 + (isHovered ? 0.18 : 0)));

      // Delicate breathing cross rays (always on idle!) + long 8-ray supernova spikes during Phase 1
      const arm = Math.min(1.0, (0.48 + 0.32 * tw + awakenBoost * 0.35 + activePulse * 0.45));
      putCell(c - 1, r, 901, ID_MINUS, sr * arm, sg * arm, sb * arm);
      putCell(c + 1, r, 901, ID_MINUS, sr * arm, sg * arm, sb * arm);
      if (!isNarrow || activePulse > 0.2) {
        putCell(c, r - 1, 901, ID_PIPE, sr * arm * 0.85, sg * arm * 0.85, sb * arm * 0.85);
        putCell(c, r + 1, 901, ID_PIPE, sr * arm * 0.85, sg * arm * 0.85, sb * arm * 0.85);
      }
      if (supernova > 0.08 && (i === 0 || i === 1 || i === 3 || i === 5 || i === 6 || i === 8 || i === 10)) {
        const sLen = 2 + Math.floor(supernova * 3.5);
        for (let k = 2; k <= sLen; k++) {
          const f = supernova * (1 - k / (sLen + 1.5));
          const ch = f > 0.5 ? ID_STAR : ID_APOS;
          putCell(c - k, r, 900, ID_MINUS, 255 * f, 232 * f, 178 * f);
          putCell(c + k, r, 900, ID_MINUS, 255 * f, 232 * f, 178 * f);
          putCell(c - k, r - Math.round(k * 0.5), 900, ch, 255 * f, 178 * f, 212 * f);
          putCell(c + k, r + Math.round(k * 0.5), 900, ch, 255 * f, 178 * f, 212 * f);
        }
      }
    }

    // 4) Luminous Sky Banner "* K H Á N H   L I N H *" (or compact mobile "* KHÁNH LINH *") cleanly under K · L (z = 900)
    const banner = cols < 110 ? '* KHÁNH LINH *' : '* K H Á N H   L I N H *';
    const bannerLen = banner.length;
    const rawBannerCol = Math.round(centerCol - bannerLen * 0.5);
    const bannerCol = wrappedSplit ? rawBannerCol : Math.max(2, Math.min(cols - bannerLen - 2, rawBannerCol));
    const maxKlRow = wrappedSplit ? Math.floor(rows * 0.27) : Math.max(projR[2], projR[4], projR[8], projR[10]);
    const bannerRow = Math.max(3, Math.min(Math.floor(rows * 0.42), Math.round(maxKlRow + (isNarrow ? 1.8 : 2.1))));

    if (!wrappedSplit) {
      for (let i = 0; i < bannerLen; i++) {
        const ch = banner[i];
        if (ch === ' ') continue;
        const gid = CHAR_TO_ID[ch];
        if (!gid) continue;
        const u = i / Math.max(1, bannerLen - 1);
        const wave = ((u * 2.2 - time * (activePulse > 0 ? 1.8 : 0.65)) % 1 + 1) % 1;
        let br, bg, bb;
        if (activePulse > 0.15) {
          // Phase 2 blazing metallic sweep: Ruby -> Gold -> Platinum -> Aurora Violet
          if (wave < 0.25) {
            const m = wave / 0.25;
            br = 255; bg = 82 * (1 - m) + 228 * m; bb = 166 * (1 - m) + 128 * m;
          } else if (wave < 0.5) {
            const m = (wave - 0.25) / 0.25;
            br = 255; bg = 228 * (1 - m) + 252 * m; bb = 128 * (1 - m) + 255 * m;
          } else if (wave < 0.75) {
            const m = (wave - 0.5) / 0.25;
            br = 255 * (1 - m) + 216 * m; bg = 252 * (1 - m) + 168 * m; bb = 255;
          } else {
            const m = (wave - 0.75) / 0.25;
            br = 216 * (1 - m) + 255 * m; bg = 168 * (1 - m) + 82 * m; bb = 255 * (1 - m) + 166 * m;
          }
        } else {
          // Idle/Awakened romantic gradient: Blush Pink -> Champagne Gold -> Starlight White
          if (wave < 0.35) {
            const m = wave / 0.35;
            br = 255; bg = 148 * (1 - m) + 228 * m; bb = 192 * (1 - m) + 150 * m;
          } else if (wave < 0.7) {
            const m = (wave - 0.35) / 0.35;
            br = 255; bg = 228 * (1 - m) + 248 * m; bb = 150 * (1 - m) + 255 * m;
          } else {
            const m = (wave - 0.7) / 0.3;
            br = 255; bg = 248 * (1 - m) + 148 * m; bb = 255 * (1 - m) + 192 * m;
          }
        }
        const mul = Math.min(1.25, (0.86 + awakenBoost * 0.28 + activePulse * 0.38 + (isHovered ? 0.22 : 0)) * heartPulse);
        const bc = bannerCol + i;
        putCell(bc, bannerRow, 900, gid, Math.min(255, br * mul), Math.min(255, bg * mul), Math.min(255, bb * mul));
        if ((i % 4 === 0) || activePulse > 0.2 || isHovered) {
          emitBloom(bc, bannerRow, br, bg, bb, activePulse > 0.2 ? 1.8 : 1.35, Math.min(0.66, 0.26 + activePulse * 0.35 + (isHovered ? 0.14 : 0)));
        }
      }

      // Delicate stardust underline arc beneath banner
      const arcR = bannerRow + 1;
      for (let i = 2; i < bannerLen - 2; i += 2) {
        const u = i / Math.max(1, bannerLen - 1);
        const arch = Math.sin(u * Math.PI);
        const tw = 0.45 + 0.55 * Math.sin(time * 2.1 + i * 0.6);
        const gid = i === Math.floor(bannerLen / 2) ? ID_STAR : (arch > 0.65 ? ID_TILDE : ID_DOT);
        putCell(bannerCol + i, arcR, 901, gid,
          (232 + 23 * activePulse) * tw * (0.7 + awakenBoost),
          (188 + 38 * activePulse) * tw * (0.7 + awakenBoost),
          (205 - 24 * activePulse) * tw * (0.7 + awakenBoost));
      }

      // Expand hitbox to encompass BOTH K · L stars and "KHÁNH LINH" banner!
      const bMinX = bannerCol * cssCellW;
      const bMaxX = (bannerCol + bannerLen) * cssCellW;
      const bMaxY = (arcR + 1) * cssCellH;
      const fMinX = Math.min(klMinX, bMinX);
      const fMaxX = Math.max(klMaxX, bMaxX);
      const fMinY = klMinY;
      const fMaxY = Math.max(klMaxY, bMaxY);
      if (fMaxX - fMinX < cssW * 0.6) {
        klConstellationHitbox = {
          minX: fMinX - 18,
          maxX: fMaxX + 18,
          minY: fMinY - 14,
          maxY: fMaxY + 12,
          cx: (fMinX + fMaxX) * 0.5,
          cy: (fMinY + fMaxY) * 0.5
        };
      } else {
        klConstellationHitbox = null;
      }
    } else {
      klConstellationHitbox = null;
    }

    // 5) Phase 2 Stardust Heart Frame softly blooming around K · L · Khánh Linh
    if (showElapsed >= 0.18 && showElapsed <= 4.8 && !wrappedSplit) {
      const fIn = Math.min(1, (showElapsed - 0.18) / 0.55);
      const fOut = Math.min(1, (4.8 - showElapsed) / 0.85);
      const fA = Math.min(fIn, fOut);
      const hRx = Math.max(10, bannerLen * 0.64);
      const hRy = hRx / charAspect * 0.82;
      const hCx = centerCol;
      const hCy = (centerRow + bannerRow) * 0.52;
      const steps = 34;
      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2 + time * 0.25;
        const st = Math.sin(t);
        const hx = hCx + (16 * st * st * st / 16) * hRx;
        const hy = hCy - ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16) * hRy;
        const tw = 0.65 + 0.35 * Math.sin(time * 5.0 + i * 0.7);
        const g = (i % 3 === 0) ? ID_STAR : ID_DOT;
        putCell(Math.round(hx), Math.round(hy), 901, g, 255 * fA * tw, (148 + 76 * (i & 1)) * fA * tw, (198 - 44 * (i & 1)) * fA * tw);
      }
    }

    // 6) Phase 1 Aspect-True Circular Shockwave Ring (0.0s – 0.95s)
    if (klShockwave.active) {
      klShockwave.age += dt;
      if (klShockwave.age >= klShockwave.maxAge) {
        klShockwave.active = false;
      } else {
        const p = klShockwave.age / klShockwave.maxAge;
        const rad = 1.5 + (1 - Math.pow(1 - p, 2.2)) * (isNarrow ? 14.0 : 19.5);
        const fade = 1 - p;
        const segs = 44;
        for (let s = 0; s < segs; s++) {
          const ang = (s / segs) * Math.PI * 2;
          const sc = Math.round(klShockwave.cx + Math.cos(ang) * rad);
          const sr = Math.round(klShockwave.cy + (Math.sin(ang) * rad) / charAspect);
          const rr = 255 * fade;
          const rg = (246 * (1 - p) + 124 * p) * fade;
          const rb = (232 * (1 - p) + 188 * p) * fade;
          const gid = p < 0.25 ? ID_AT : (p < 0.52 ? ID_STAR : (p < 0.76 ? ID_PLUS : (p < 0.9 ? ID_COLON : ID_DOT)));
          putCell(sc, sr, 900, gid, rr, rg, rb);
        }
      }
    }

    // 7) Phase 3 Zero-GC Burst Sparks Cascade (max 85 slots)
    for (let i = 0; i < MAX_KL_BURST; i++) {
      const sp = klBurstSparks[i];
      if (!sp.active) continue;
      sp.life -= dt;
      if (sp.life <= 0) {
        sp.active = false;
        continue;
      }
      sp.x += (sp.vx + Math.sin(time * 3.8 + sp.phase) * 1.4) * dt;
      sp.y += sp.vy * dt;
      sp.vx *= Math.pow(0.45, dt);
      sp.vy += 4.8 * dt;
      const f = sp.life / sp.maxLife;
      const gid = sp.isHeart ? (f > 0.4 ? ID_AT : ID_STAR) : (f > 0.65 ? ID_STAR : (f > 0.35 ? ID_PLUS : (f > 0.16 ? ID_APOS : ID_DOT)));
      const sc = Math.round(sp.x);
      const sr = Math.round(sp.y);
      if (putCell(sc, sr, 900, gid, sp.r * f, sp.g * f, sp.b * f) && f > 0.65 && (i % 7 === 0)) {
        emitBloom(sc, sr, sp.r, sp.g, sp.b, 1.35, 0.34 * f);
      }
    }
  }

  function drawSkyMoonStarsAndAurora(dt, time) {
    const pSky = parallaxBase * 0.08;
    if (klConstellationPulseTimer > 0) {
      klConstellationPulseTimer = Math.max(0, klConstellationPulseTimer - dt);
    }

    // Update smooth atmospheric multipliers (Moon Halo #5 & 4-Corner Frost Vignette #7)
    const targetHalo = Math.min(1, snowWindBoost * 1.15);
    if (targetHalo > moonHaloAlpha) {
      moonHaloAlpha = Math.min(targetHalo, moonHaloAlpha + dt * 2.2);
    } else {
      moonHaloAlpha = Math.max(0, moonHaloAlpha - dt * 0.40);
    }
    const targetFrost = snowWindBoost > 0.30 ? Math.min(1, (snowWindBoost - 0.30) * 1.45) : 0;
    if (targetFrost > frostLevel) {
      frostLevel = Math.min(targetFrost, frostLevel + dt * 1.8);
    } else {
      frostLevel = Math.max(0, frostLevel - dt * 0.35);
    }

    // 0) [#1, #4] Faint Diagonal Milky Way Band locked to fixed world columns (Zero Shimmer, z = 939)
    const mwMaxR = Math.floor(rows * 0.52);
    const mwSigma = Math.max(2.5, rows * 0.095);
    const invTwoSig2 = 1 / (2 * mwSigma * mwSigma);
    const pSkyRound = Math.round(pSky);
    for (let r = 1; r < mwMaxR; r++) {
      const ny = r / Math.max(1, rows - 1);
      for (let c = 0; c < cols; c++) {
        const wc = c + pSkyRound; // Locked world column eliminates fractional pop shimmer!
        const nx = wc / cols;
        const axisY = 0.05 + ((nx - 0.04) / 0.88) * 0.38 + Math.sin(nx * 7.5) * 0.025;
        const dRow = (ny - axisY) * rows;
        if (Math.abs(dRow) > mwSigma * 2.2) continue;
        const gauss = Math.exp(-dRow * dRow * invTwoSig2);
        if (gauss < 0.14) continue;

        let h = (wc * 374761393 + r * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
        const thresh = (gauss * 16) | 0;
        if ((h % 96) >= thresh) continue;

        const tw = 0.72 + 0.28 * Math.sin(time * 0.9 + (h & 31));
        const b = gauss * tw * 0.68;
        const gid = (h % 5 === 0) ? ID_COLON : ((h & 1) === 0 ? ID_APOS : ID_DOT);
        putCell(c, r, 939, gid, (78 + 48 * gauss) * b, (90 + 48 * gauss) * b, (168 + 50 * gauss) * b);
      }
    }

    // 0b) [#6] 5 Soft Milky Way Nebulae Clusters & 3 Binary Star Pairs (z = 938.5, synced to pSky!)
    for (let n = 0; n < MILKY_NEBULAE.length; n++) {
      const nb = MILKY_NEBULAE[n];
      const ncx = ((((nb.nx * cols - pSky) % cols) + cols) % cols);
      const ncy = nb.ny * rows;
      const minX = Math.max(0, Math.floor(ncx - nb.rx));
      const maxX = Math.min(cols - 1, Math.ceil(ncx + nb.rx));
      const minY = Math.max(1, Math.floor(ncy - nb.ry));
      const maxY = Math.min(mwMaxR, Math.ceil(ncy + nb.ry));
      for (let r = minY; r <= maxY; r++) {
        const lry = Math.round(r - ncy);
        const ny = (r - ncy) / nb.ry;
        for (let c = minX; c <= maxX; c++) {
          const lcx = Math.round(c - ncx);
          const nx = (c - ncx) / nb.rx;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1.0) continue;
          let h = ((lcx + n * 29) * 374761393 + lry * 668265263) | 0;
          h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
          const fall = 1.0 - d2;
          if ((h % 100) >= fall * 46) continue;
          const gid = fall > 0.65 ? ID_TILDE : (fall > 0.35 ? ID_SEMI : ID_COLON);
          const mul = (0.34 + 0.44 * fall) * (0.85 + 0.15 * Math.sin(time * 0.7 + n));
          putCell(c, r, 938.5, gid, nb.rgb[0] * mul, nb.rgb[1] * mul, nb.rgb[2] * mul);
        }
      }
    }
    for (let b = 0; b < BINARY_STARS.length; b++) {
      const bs = BINARY_STARS[b];
      const bc = ((((bs.nx * cols - pSky) % cols) + cols) % cols) | 0;
      const br = (bs.ny * (rows - 1)) | 0;
      const tw1 = 0.65 + 0.35 * Math.sin(time * 2.2 + bs.phase);
      const tw2 = 0.65 + 0.35 * Math.sin(time * 2.6 + bs.phase + 1.8);
      putCell(bc, br, 938.5, tw1 > 0.8 ? ID_STAR : ID_PLUS, 145 * tw1, 225 * tw1, 255 * tw1);
      putCell(bc + 2, br, 938.5, tw2 > 0.8 ? ID_STAR : ID_PLUS, 255 * tw2, 182 * tw2, 96 * tw2);
    }

    // 1) [#1, #8] Dual Vertical Aurora Curtains + Animated Ray Columns + Horizontal Lower Ripple Wave (z = 937..938)
    const maxAuroraRow = Math.floor(rows * 0.48);
    for (let layer = 0; layer < 2; layer++) {
      const baseFrac = layer === 0 ? 0.19 : 0.27;
      for (let c = 0; c < cols; c++) {
        const nx = (c + pSky) / cols;
        const wave = Math.sin(nx * (6.2 + layer * 2.5) + time * (0.48 - layer * 0.15) + layer * 1.9) * (rows * 0.045)
                   + Math.cos(nx * 13.5 - time * 0.35) * (rows * 0.018);
        const rayCol = 0.65 + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(nx * (26 + layer * 12) + time * (0.95 - layer * 0.25)), 2.2);
        // [#8] Traveling horizontal crest wave gliding across lower aurora skirt (vFrac > 0.72)
        const rPhase = (((nx - time * 0.18 + layer * 0.33) % 1) + 1) % 1;
        const rippleWave = Math.exp(-Math.pow((rPhase - 0.5) * 9.0, 2));
        const baseR = Math.floor(rows * baseFrac + wave);
        const streakH = Math.max(4, Math.floor(rows * (0.075 + 0.028 * Math.sin(nx * 19 + time)) * (0.82 + audioEnergy * 0.38) * (0.85 + rayCol * 0.24)));

        for (let dr = -streakH; dr <= 2; dr++) {
          const rr = baseR + dr;
          if (rr < 1 || rr > maxAuroraRow) continue;
          if (((c + layer) % 2 !== 0) && Math.abs(dr) > 2) continue;

          const vFrac = (dr + streakH) / (streakH + 2);
          const peakBoost = vFrac > 0.72
            ? (1.0 + audioEnergy * 0.24 + rippleWave * (0.42 + audioEnergy * 0.65))
            : (vFrac > 0.62 ? (1.0 + audioEnergy * 0.24) : 1.0);
          const inten = Math.sin(vFrac * Math.PI) * (layer === 0 ? 0.72 : 0.48) * rayCol * (0.82 + audioEnergy * 0.28) * peakBoost;
          if (inten < 0.08) continue;

          sampleAuroraRgb(vFrac);
          const gid = inten > 0.52 ? ID_PIPE : (inten > 0.34 ? ID_EXCL : (inten > 0.18 ? ID_COLON : ID_DOT));
          putCell(c, rr, 937 + layer, gid, auroraColOut.r * inten, auroraColOut.g * inten, auroraColOut.b * inten);
        }
      }
    }

    // 2) 212 Multi-Tier Twinkling Stars (K · L stars moved to dedicated drawKLConstellationAndVfx at z = 900..901!)
    for (let i = 0; i < skyStars.length; i++) {
      const st = skyStars[i];
      if (st.isKL) continue;
      const rawTw = 0.5 + 0.5 * Math.sin(time * st.speed + st.phase);
      const tw = 0.28 + 0.72 * rawTw;
      const c = ((((st.nx * cols - pSky) % cols) + cols) % cols) | 0;
      const r = (st.ny * (rows - 1)) | 0;

      if (st.tier === 0) {
        putCell(c, r, 940, ID_DOT, st.rgb[0] * tw * 0.52, st.rgb[1] * tw * 0.52, st.rgb[2] * tw * 0.52);
      } else if (st.tier === 1) {
        const gid = tw > 0.78 ? ID_PLUS : (tw > 0.45 ? ID_COLON : ID_DOT);
        putCell(c, r, 936, gid, st.rgb[0] * tw * 0.82, st.rgb[1] * tw * 0.82, st.rgb[2] * tw * 0.82);
      } else {
        const gid = tw > 0.72 ? ID_STAR : ID_PLUS;
        putCell(c, r, 932, gid, st.rgb[0] * tw, st.rgb[1] * tw, st.rgb[2] * tw);
        if (tw > 0.76) {
          const arm = tw * 0.52;
          putCell(c - 1, r, 933, ID_MINUS, st.rgb[0] * arm, st.rgb[1] * arm, st.rgb[2] * arm);
          putCell(c + 1, r, 933, ID_MINUS, st.rgb[0] * arm, st.rgb[1] * arm, st.rgb[2] * arm);
          putCell(c, r - 1, 933, ID_APOS, st.rgb[0] * arm, st.rgb[1] * arm, st.rgb[2] * arm);
          putCell(c, r + 1, 933, ID_DOT, st.rgb[0] * arm, st.rgb[1] * arm, st.rgb[2] * arm);
        }
      }
    }

    // 2c) [#10] 10-Star Grand Finale Heart Constellation emerging smoothly in upper-right sky (finaleBlend > 0.05!)
    if (finaleBlend > 0.05) {
      const fb = finaleBlend;
      for (let i = 0; i < FINALE_HEART_STARS.length; i++) {
        const hs = FINALE_HEART_STARS[i];
        const hc = ((((hs[0] * cols - pSky) % cols) + cols) % cols) | 0;
        const hr = (hs[1] * (rows - 1)) | 0;
        const tw = (0.80 + 0.20 * Math.sin(time * 2.4 + i * 0.8)) * fb;
        putCell(hc, hr, 932, ID_STAR, 255 * tw, 214 * tw, 186 * tw);
        if (fb > 0.20) {
          emitBloom(hc, hr, 255, 168, 198, 1.45, 0.44 * tw);
        }
      }
      for (let e = 0; e < FINALE_HEART_EDGES.length; e++) {
        const a = FINALE_HEART_STARS[FINALE_HEART_EDGES[e][0]];
        const b = FINALE_HEART_STARS[FINALE_HEART_EDGES[e][1]];
        const ax = ((((a[0] * cols - pSky) % cols) + cols) % cols);
        const ay = a[1] * (rows - 1);
        const bx = ((((b[0] * cols - pSky) % cols) + cols) % cols);
        const by = b[1] * (rows - 1);
        if (Math.abs(bx - ax) > cols * 0.5) continue;
        const segLen = Math.hypot(bx - ax, (by - ay) * charAspect);
        const steps = Math.max(2, Math.floor(segLen * 0.65));
        const cPulse = (0.76 + 0.24 * Math.sin(time * 1.6 + e)) * fb;
        for (let s = 1; s < steps; s++) {
          const t = s / steps;
          putCell(Math.round(ax + (bx - ax) * t), Math.round(ay + (by - ay) * t), 935, ID_DOT,
            255 * cPulse, 178 * cPulse, 198 * cPulse);
        }
      }
    }

    // 3) [#2, #50] Sculpted SDF Crescent Moon with Lunar Maria (z=910), Earthshine + Spherical Limb Rim (z=912) & Finale Warmth (z=915)
    const moonCol = Math.round(cols * 0.86 - pSky);
    currentMoonCol = moonCol;
    const moonRow = Math.round(rows * 0.16);
    const moonR = Math.max(3.6, Math.min(6.4, cols * 0.022));
    const cutOffsetX = -moonR * 0.46;
    const cutOffsetY = -moonR * 0.18;
    const cutR = moonR * 0.86;
    const fWarm = finaleBlend * 0.20; // [#50] Gentle warm champagne-rose Moon tint during Grand Finale 6/6

    const mRx = Math.ceil(moonR + 3);
    const mRy = Math.ceil((moonR + 3) / charAspect);

    for (let dy = -mRy; dy <= mRy; dy++) {
      const iy = dy * charAspect;
      for (let dx = -mRx; dx <= mRx; dx++) {
        const ix = dx;
        const dOuter = Math.hypot(ix, iy) - moonR;
        const dCut = Math.hypot(ix - cutOffsetX, iy - cutOffsetY) - cutR;

        if (dOuter <= 0 && dCut > 0) {
          const edgeDist = Math.min(-dOuter, dCut);
          let lit = Math.min(1, 0.55 + edgeDist * 0.45);
          const mariaWave = Math.sin(ix * 0.72 + iy * 0.55) * Math.cos(ix * 0.45 - iy * 0.82);
          const isMaria = mariaWave > 0.36;
          if (isMaria) lit *= 0.82;
          const gid = isMaria
            ? (lit > 0.65 ? ID_PLUS : ID_COLON)
            : (lit > 0.85 ? ID_AT : (lit > 0.68 ? ID_HASH : ID_STAR));
          const mr = 255 * lit;
          const mg = (248 * (1 - fWarm) + 216 * fWarm) * lit;
          const mb = (215 * (1 - fWarm) + 186 * fWarm) * lit;
          putCell(moonCol + dx, moonRow + dy, 910, gid, mr, mg, mb);
        } else if (dOuter <= 0 && dCut <= 0) {
          // [#2] Crisp faint spherical Earthshine limb outline (-0.75 < dOuter <= 0) + ~18% sparse inner Earthshine dots
          if (dOuter > -0.75) {
            const rimGid = Math.abs(iy) < moonR * 0.55 ? (ix < 0 ? ID_LPAREN : ID_RPAREN) : ID_DOT;
            putCell(moonCol + dx, moonRow + dy, 912, rimGid, 42, 66, 108);
          } else {
            let eh = ((dx + 37) * 374761393 + (dy + 53) * 668265263) | 0;
            eh = ((eh ^ (eh >>> 13)) * 1274126177) >>> 0;
            if ((eh % 100) < 18) {
              putCell(moonCol + dx, moonRow + dy, 912, ID_DOT, 24, 38, 66);
            } else {
              putCell(moonCol + dx, moonRow + dy, 912, ID_SPACE, 0, 0, 0);
            }
          }
        } else if (dOuter > 0 && dOuter < 2.2) {
          const aura = (1 - dOuter / 2.2) * 0.34;
          putCell(moonCol + dx, moonRow + dy, 915, dOuter < 1.1 ? ID_COLON : ID_DOT,
            (245 * (1 - fWarm) + 255 * fWarm) * aura,
            (240 * (1 - fWarm) + 206 * fWarm) * aura,
            (210 * (1 - fWarm) + 188 * fWarm) * aura);
        }
      }
    }

    // 3b) [#5] Crystalline Ice Moon Halo (z = 914) appearing softly during snow wind gusts!
    if (moonHaloAlpha > 0.04) {
      const haloR = moonR * 2.15;
      const hRx = Math.ceil(haloR + 1.5);
      const hRy = Math.ceil((haloR + 1.5) / charAspect);
      const hMul = 0.42 * moonHaloAlpha;
      for (let dy = -hRy; dy <= hRy; dy++) {
        const iy = dy * charAspect;
        for (let dx = -hRx; dx <= hRx; dx++) {
          const ringDist = Math.abs(Math.hypot(dx, iy) - haloR);
          if (ringDist > 0.55) continue;
          const fade = (1 - ringDist / 0.55) * hMul;
          const gid = ringDist < 0.24 ? ID_COLON : ID_DOT;
          putCell(moonCol + dx, moonRow + dy, 914, gid, 180 * fade, 224 * fade, 255 * fade);
        }
      }
    }

    // 3b2) [#9] Diamond Dust (fixed 20-slot pool, z = 909) glittering crisply around Moon & upper sky as snow wind settles!
    const dustActive = (snowWindBoost >= 0.05 && snowWindBoost <= 0.55);
    for (let i = 0; i < diamondDust.length; i++) {
      const dd = diamondDust[i];
      if (dd.life > 0) {
        dd.life -= dt;
        if (dd.life > 0) {
          const flash = Math.sin((dd.life / dd.maxLife) * Math.PI);
          putCell(dd.x, dd.y, 909, dd.glyph, 225 * flash, 246 * flash, 255 * flash);
        }
      } else if (dustActive && Math.random() < 0.14) {
        const nearMoon = (i < 10);
        if (nearMoon) {
          const ang = Math.random() * Math.PI * 2;
          const rad = moonR * (1.2 + Math.random() * 2.2);
          dd.x = Math.round(moonCol + Math.cos(ang) * rad);
          dd.y = Math.round(moonRow + (Math.sin(ang) * rad) / charAspect);
        } else {
          dd.x = (Math.random() * cols) | 0;
          dd.y = (1 + Math.random() * (rows * 0.44)) | 0;
        }
        dd.maxLife = 0.20 + Math.random() * 0.06;
        dd.life = dd.maxLife;
        dd.glyph = (i & 1) === 0 ? ID_STAR : ID_PLUS;
      }
    }

    // 3c) [#6] Snowy Owl / Night Birds gliding across the Crescent Moon every 22..32s (z = 908)
    nextOwlTimer -= dt;
    if (nextOwlTimer <= 0 && nightBirds.length === 0) {
      nextOwlTimer = 22 + Math.random() * 10;
      const fromRight = Math.random() < 0.5;
      const dir = fromRight ? -1 : 1;
      const count = Math.random() < 0.45 ? 1 : (2 + Math.floor(Math.random() * 2));
      const baseSpeed = 7.2 + Math.random() * 3.6;
      const startX = fromRight ? (moonCol + Math.max(28, cols * 0.20)) : (moonCol - Math.max(28, cols * 0.22));
      for (let b = 0; b < count; b++) {
        nightBirds.push({
          x: startX - dir * b * (4.5 + Math.random() * 2.5),
          baseY: moonRow + (b - (count - 1) * 0.5) * 1.6 + (Math.random() - 0.5) * 1.4,
          vx: dir * baseSpeed,
          phase: b * 1.3 + Math.random(),
          idx: b,
          age: 0,
          maxAge: 9.5
        });
      }
    }
    for (let i = nightBirds.length - 1; i >= 0; i--) {
      const bd = nightBirds[i];
      bd.age += dt;
      bd.x += bd.vx * dt;
      const by = bd.baseY + Math.sin(bd.age * 1.2 + bd.phase) * 1.1;
      if (bd.age > bd.maxAge || bd.x < -8 || bd.x > cols + 8) {
        nightBirds.splice(i, 1);
        continue;
      }
      const bc = Math.round(bd.x);
      const br = Math.round(by);
      const flap = Math.sin(time * 7.0 + bd.idx * 1.4 + bd.phase);
      const wL = flap > 0.32 ? ID_MINUS : ID_TILDE;
      const body = flap > 0.32 ? ID_CARET : (flap < -0.32 ? ID_V : ID_MINUS);
      const wR = flap > 0.32 ? ID_MINUS : ID_TILDE;

      const mDist = Math.hypot(bc - moonCol, (br - moonRow) * charAspect);
      const nearMoon = mDist < moonR + 2.6;
      if (nearMoon) {
        putCell(bc - 1, br, 908, wL, 160, 185, 220);
        putCell(bc, br, 908, body, 14, 20, 36);
        putCell(bc + 1, br, 908, wR, 160, 185, 220);
      } else {
        putCell(bc - 1, br, 908, wL, 22, 32, 54);
        putCell(bc, br, 908, body, 22, 32, 54);
        putCell(bc + 1, br, 908, wR, 22, 32, 54);
      }
    }

    // 4) [#1, #3] 2-Layer Soft-Dithered Night Clouds (far z=906 + near z=904) hashed in CLOUD-LOCAL coords (Zero Shimmer!)
    const cloudSpan = cols + 54;
    for (let i = 0; i < NIGHT_CLOUDS.length; i++) {
      const cl = NIGHT_CLOUDS[i];
      const cx = ((((cl.x0 * cols + time * cl.spd * cols - pSky) % cloudSpan) + cloudSpan) % cloudSpan) - 27;
      const cy = cl.ny * rows;
      const cMinX = Math.max(0, Math.floor(cx - cl.rx));
      const cMaxX = Math.min(cols - 1, Math.ceil(cx + cl.rx));
      const cMinY = Math.max(1, Math.floor(cy - cl.ry));
      const cMaxY = Math.min(Math.floor(rows * 0.38), Math.ceil(cy + cl.ry));

      for (let r = cMinY; r <= cMaxY; r++) {
        const ny = (r - cy) / cl.ry;
        const localR = Math.round(r - cy);
        for (let c = cMinX; c <= cMaxX; c++) {
          const nx = (c - cx) / cl.rx;
          const puff = nx * nx + ny * ny + Math.sin(nx * 4.5 + i * 2.1) * 0.20;
          if (puff > 1.0) continue;

          // [#1] Cloud-local hash eliminates horizontal drift shimmer completely!
          const localC = Math.round(c - cx);
          let h = ((localC + i * 23) * 374761393 + localR * 668265263) | 0;
          h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;

          let keepProb;
          if (puff > 0.62) {
            keepProb = Math.max(0.06, (1.0 - puff) / 0.38) * 0.42;
          } else {
            keepProb = puff < 0.42 ? 0.56 : 0.34;
          }
          if ((h % 100) >= keepProb * 100) continue;

          const mDist = Math.hypot(c - moonCol, (r - moonRow) * charAspect);
          const silver = Math.pow(Math.max(0, 1 - mDist / (moonR * 3.1)), 1.65);
          const edgeFade = puff > 0.62 ? Math.max(0.28, (1.0 - puff) / 0.38) : 1.0;
          const edgeBright = (0.68 + 0.32 * (1 - Math.min(1, puff))) * cl.dim * edgeFade;
          const cr = (32 + 183 * silver) * edgeBright;
          const cg = (48 + 184 * silver) * edgeBright;
          const cb = (82 + 173 * silver) * edgeBright;
          const gid = puff > 0.62
            ? ((h & 1) === 0 ? ID_DOT : ID_APOS)
            : (silver > 0.45 ? ID_TILDE : (puff < 0.46 ? ID_MINUS : ID_DOT));
          putCell(c, r, cl.z, gid, cr, cg, cb);
        }
      }
    }

    // 5) Prominent K · L Constellation & "KHÁNH LINH" Sky Banner at z = 900..901 (cleanly above clouds 904/906 & Aurora 937!)
    drawKLConstellationAndVfx(dt, time, pSky);
  }

  // [#7] 4-Corner Crystalline Ice Frost Vignette (z = 5) appearing during snowstorms & melting gently!
  function drawFrostVignette() {
    if (frostLevel <= 0.05) return;
    const maxC = Math.min(9, (cols >> 2));
    const maxR = Math.min(5, (rows >> 2));
    const fBase = frostLevel * 0.72;
    for (let corner = 0; corner < 4; corner++) {
      const rightSide = (corner & 1) !== 0;
      const botSide = (corner & 2) !== 0;
      for (let dy = 0; dy <= maxR; dy++) {
        const ry = botSide ? (rows - 1 - dy) : dy;
        for (let dx = 0; dx <= maxC; dx++) {
          const cx = rightSide ? (cols - 1 - dx) : dx;
          const dist = Math.hypot(dx / (maxC + 0.8), dy / (maxR + 0.8));
          if (dist > 1.08) continue;
          let h = ((dx + corner * 17) * 374761393 + (dy + corner * 31) * 668265263) | 0;
          h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
          const density = (1.08 - dist) * 0.78;
          if ((h % 100) >= density * 100) continue;

          const inten = fBase * Math.pow(Math.max(0, 1.08 - dist), 1.15);
          const gid = dist < 0.34 ? ID_STAR : (dist < 0.62 ? ID_PLUS : (dist < 0.84 ? ID_COLON : ID_DOT));
          putCell(cx, ry, 5, gid, 182 * inten, 230 * inten, 255 * inten);
        }
      }
    }
  }

  // Vivid Upper-Sky Shooting Stars (z = 920..921: behind Moon 910/912/915, IN FRONT of Aurora 925 & Stars 932!)
  function updateAndDrawShootingStars(dt) {
    nextShootingStarTimer -= dt;
    if (nextShootingStarTimer <= 0 && shootingStars.length < 8) {
      nextShootingStarTimer = 0.28 + Math.random() * 0.56;
      spawnShootingStar(0);
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.age >= s.maxAge || s.x > cols + 36 || s.y < -28) {
        shootingStars.splice(i, 1);
        continue;
      }

      const lifeRatio = s.age / s.maxAge;
      const fade = lifeRatio < 0.06
        ? (lifeRatio / 0.06)
        : (lifeRatio < 0.74 ? 1.0 : Math.max(0, 1 - (lifeRatio - 0.74) / 0.26));
      const mag = Math.hypot(s.vx, s.vy) || 1;
      const stepX = -s.vx / mag;
      const stepY = -s.vy / mag;

      const hc = Math.round(s.x);
      const hr = Math.round(s.y);
      const headGid = fade > 0.30 ? ID_AT : ID_STAR;
      const headR = 255 * fade;
      const headG = (s.warmTint ? 250 : 255) * fade;
      const headB = (s.warmTint ? 210 : 255) * fade;

      const headVisible = putCell(hc, hr, 920, headGid, headR, headG, headB);
      if (headVisible && fade > 0.22) {
        emitBloom(hc, hr, headR, headG, headB, 2.5, 0.96 * fade);
      }

      // Crisp cross-glint around blazing meteor head (only if not occluded by Moon!)
      if (headVisible && fade > 0.25) {
        const gMul = fade * 0.92;
        putCell(hc - 1, hr, 920, ID_MINUS, 255 * gMul, 248 * gMul, 205 * gMul);
        putCell(hc + 1, hr, 920, ID_MINUS, 255 * gMul, 248 * gMul, 205 * gMul);
        putCell(hc, hr - 1, 920, ID_PLUS, 255 * gMul, 248 * gMul, 205 * gMul);
        putCell(hc, hr + 1, 920, ID_PLUS, 255 * gMul, 248 * gMul, 205 * gMul);
      }

      // Long luminous tail (# -> * -> = -> / -> + -> :) with slow fade & selective trail glow
      for (let t = 1; t <= s.tailLen; t++) {
        const ratio = t / s.tailLen;
        const tf = fade * Math.pow(1 - t / (s.tailLen + 3), 0.58);
        if (tf <= 0.10) continue;
        const tc = Math.round(s.x + stepX * t * 0.86);
        const tr = Math.round(s.y + stepY * t * 0.86);
        const gid = ratio < 0.16 ? ID_HASH
          : (ratio < 0.34 ? ID_STAR
          : (ratio < 0.52 ? ID_EQ
          : (ratio < 0.72 ? ID_SLASH
          : (ratio < 0.88 ? ID_PLUS : ID_COLON))));

        const trCol = (s.warmTint ? 255 : (240 - ratio * 45)) * tf * (s.isBolide ? 1.15 : 1.0);
        const tgCol = (s.warmTint ? (244 - ratio * 28) : (252 - ratio * 16)) * tf * (s.isBolide ? 1.12 : 1.0);
        const tbCol = (s.warmTint ? (176 + ratio * 52) : 255) * tf;
        if (putCell(tc, tr, 921, gid, trCol, tgCol, tbCol) && ratio < 0.55 && (t % 4 === 0)) {
          emitBloom(tc, tr, trCol, tgCol, tbCol, s.isBolide ? 1.65 : 1.35, (s.isBolide ? 0.56 : 0.44) * tf);
        }
      }

      // [#7] Every 5th meteor is a Bolide shedding 3-4 tiny curved ember sparks (pool capped at 16, z = 921)!
      if (s.isBolide && fade > 0.28) {
        s.bolideDropTimer -= dt;
        if (s.bolideDropTimer <= 0 && bolideSparks.length < 16) {
          s.bolideDropTimer = 0.09 + Math.random() * 0.06;
          bolideSparks.push({
            x: s.x + stepX * 2.5,
            y: s.y + stepY * 2.5,
            vx: s.vx * 0.18 + (Math.random() - 0.5) * 4.5,
            vy: s.vy * 0.12 + 2.5 + Math.random() * 2.5,
            life: 0.50,
            maxLife: 0.50
          });
        }
      }
    }

    for (let i = bolideSparks.length - 1; i >= 0; i--) {
      const bs = bolideSparks[i];
      bs.x += bs.vx * dt;
      bs.y += bs.vy * dt;
      bs.vy += 12.0 * dt;
      bs.life -= dt;
      if (bs.life <= 0) {
        bolideSparks.splice(i, 1);
        continue;
      }
      const f = bs.life / bs.maxLife;
      putCell(Math.round(bs.x), Math.round(bs.y), 921, f > 0.5 ? ID_APOS : ID_DOT, 255 * f, 204 * f, 128 * f);
    }
  }

  // Storytelling Midground & Foreground:
  // 1) Alpine Mountains (0.20x, z=720) -> 2) Mid Hills + Distant Pines + Cozy Snow Cabin & Wind Smoke (0.45x, z=600/580/578)
  // 3) Near Hills (0.75x, z=500) -> 4) Frozen Reflective Pond (0.75x, z=215) -> 5) Snow Ground (z=240..95) + Vintage Street Lamps & Fence (0.75x, z=155/158)
  function computeAndDrawHillsAndSnowGround(dt, time) {
    if (viewMode === 'santa') {
      hillScroll += dt * 32.0;
    }

    const pAlp = parallaxBase * 0.20;
    const pMid = parallaxBase * 0.45;
    const pNear = parallaxBase * 0.75;
    const groundStartRow = Math.floor(rows * (viewMode === 'santa' ? 0.84 : 0.79));

    for (let c = 0; c < cols; c++) {
      // Layer 1: Multi-octave ridged Alpine Mountain Peaks (0.20x Parallax)
      const mx = (c + hillScroll * 0.22 + pAlp) * 0.022;
      const peak1 = 1.0 - Math.abs(Math.sin(mx));
      const peak2 = (1.0 - Math.abs(Math.sin(mx * 2.15 + 1.3))) * 0.45;
      const peak3 = Math.sin(mx * 0.45) * 0.25;
      const hVal = (peak1 + peak2 + peak3) / 1.7;
      alpineRidgeRow[c] = Math.floor(rows * 0.59 - hVal * rows * 0.145);

      // Layer 2: Soft rolling mid hills (0.45x Parallax)
      const hx1 = (c + hillScroll * 0.52 + pMid) * 0.036;
      midHillRow[c] = Math.floor(rows * 0.655 + Math.sin(hx1 + 1.8) * rows * 0.038 + Math.cos(hx1 * 1.65) * rows * 0.018);

      // Layer 3: Foreground snow hills (0.75x Parallax)
      const hx2 = (c + hillScroll * 0.92 + pNear) * 0.048;
      nearHillRow[c] = Math.floor(rows * 0.725 + Math.sin(hx2 + 3.9) * rows * 0.030 + Math.cos(hx2 * 0.85) * rows * 0.015);
    }

    // Dim mountain/hill ridges subtly right behind 3D Morph sculptures ('heart'/'name'/'snowflake') for crystal-clear contrast
    const morphBackdropDim = (isOpened && viewMode !== 'santa' && activeMorph !== 'tree');

    // [#5] Alpine Horizon Glow (z = 941): soft cool twilight band 6 rows above Alpine ridge + warm Finale tint!
    const fGlow = finaleBlend * 0.22;
    for (let c = 0; c < cols; c++) {
      const rTop = alpineRidgeRow[c];
      for (let dg = 1; dg <= 6; dg++) {
        const gr = rTop - dg;
        if (gr < 1) break;
        const idx = gr * cols + c;
        if (941 > zBuf[idx]) continue; // Only softly tint open sky behind stars/aurora
        let gh = ((c + (pAlp | 0)) * 374761393 + gr * 668265263) | 0;
        gh = ((gh ^ (gh >>> 13)) * 1274126177) >>> 0;
        if ((gh % 9) > (dg <= 2 ? 3 : 1)) continue;
        const fall = 1 - (dg - 1) / 6;
        const br = (22 + 24 * fall) * (1 - fGlow) + (158 * fall) * fGlow;
        const bg = (38 + 34 * fall) * (1 - fGlow) + (108 * fall) * fGlow;
        const bb = (92 + 43 * fall) * (1 - fGlow) + (132 * fall) * fGlow;
        putCell(c, gr, 941, dg <= 2 ? ID_COLON : ID_DOT, br, bg, bb);
      }
    }

    // Layer 1 Render: [#8, #13, #1, #29, #50] 3D Moonlit Alpine Mountains with Slope Cornices, Stone Veins & Above-Ridge Mist (z = 720)
    const scrollAlp = (hillScroll * 0.22 + pAlp) | 0;
    const snowLineMaxR = Math.floor(rows * 0.51);
    sampleAuroraRgb(0.75);
    const aurBounceR = auroraColOut.r * 0.18 + finaleBlend * 26;
    const aurBounceG = auroraColOut.g * 0.18 + finaleBlend * 14;
    const aurBounceB = auroraColOut.b * 0.18 + finaleBlend * 8;
    const fwRadiusCols = Math.max(18, cols * 0.24);

    for (let c = 0; c < cols; c++) {
      const rTop = alpineRidgeRow[c];
      const rPrev = alpineRidgeRow[Math.max(0, c - 1)];
      const rNext = alpineRidgeRow[Math.min(cols - 1, c + 1)];
      const slope = rNext - rPrev;
      alpineSlope[c] = slope;
      const moonFacing = slope >= 0;
      const isSharpPeak = (rPrev >= rTop && rNext >= rTop) && (rPrev > rTop || rNext > rTop);
      const isHighPeak = rTop < snowLineMaxR;

      const centerDist = Math.abs(c - cols * 0.5) / (cols * 0.28);
      const ridgeMul = morphBackdropDim ? (0.26 + 0.74 * Math.min(1, Math.pow(centerDist, 1.5))) : 1.0;

      // [#29] Dynamic firework flash illumination across Alpine snow peaks (zero-GC 4-slot loop)
      let fwAddR = 0, fwAddG = 0, fwAddB = 0;
      for (let f = 0; f < 4; f++) {
        const fl = fwFlashLights[f];
        if (fl.life <= 0.01) continue;
        const dc = Math.abs(c - fl.col);
        if (dc >= fwRadiusCols) continue;
        const fall = (1 - dc / fwRadiusCols);
        const w = fall * fall * 0.28 * fl.life;
        fwAddR += fl.r * w;
        fwAddG += fl.g * w;
        fwAddB += fl.b * w;
      }

      const crestGid = isSharpPeak ? ID_CARET : (slope < 0 ? ID_SLASH : (slope > 0 ? ID_BSLASH : ID_CARET));
      const crestBaseR = (moonFacing ? 214 : (isHighPeak ? 176 : 132)) + aurBounceR + fwAddR;
      const crestBaseG = (moonFacing ? 236 : (isHighPeak ? 208 : 164)) + aurBounceG + fwAddG;
      const crestBaseB = (moonFacing ? 255 : (isHighPeak ? 244 : 216)) + aurBounceB + fwAddB;
      putCell(c, rTop, 720, crestGid, crestBaseR * ridgeMul, crestBaseG * ridgeMul, crestBaseB * ridgeMul);

      const rMidHere = midHillRow[c];
      const maxR = Math.min(rows - 1, rMidHere + 3);
      for (let r = rTop + 1; r < maxR; r++) {
        const depthFromPeak = r - rTop;
        const idx = r * cols + c;
        if (720 > zBuf[idx]) continue;
        zBuf[idx] = 720;

        let h = ((c + scrollAlp) * 374761393 + r * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;

        // [#13] Rise baseMist 4 rows ABOVE midHillRow[c] so Alpine foothills visibly melt into valley haze!
        const aboveMid = rMidHere - r;
        const baseMist = (aboveMid <= 4) ? Math.max(0, Math.min(0.68, (1 - Math.max(0, aboveMid) / 4.5) * 0.68)) : 0;
        const capDepth = isHighPeak ? (2 + (h % 3)) : 0;
        const isPeakCornice = (isSharpPeak || Math.abs(slope) <= 1 && isHighPeak) && depthFromPeak <= 2 && !moonFacing;

        let mr, mg, mb, mgid;
        if (isPeakCornice) {
          // [#13] Wind-sculpted snow cornice overhang on sharp peak / leeward shoulder
          const fade = (1 - depthFromPeak * 0.25) * ridgeMul;
          mgid = depthFromPeak === 1 ? ID_TILDE : ID_APOS;
          mr = (205 + aurBounceR + fwAddR) * fade;
          mg = (232 + aurBounceG + fwAddG) * fade;
          mb = (255 + aurBounceB + fwAddB) * fade;
        } else if (depthFromPeak <= capDepth) {
          const fade = (1 - depthFromPeak / (capDepth + 2.2)) * ridgeMul;
          const capMul = moonFacing ? 1.0 : 0.78;
          mgid = depthFromPeak <= 1 ? (moonFacing ? ID_BSLASH : ID_SLASH) : (depthFromPeak <= 2 ? ID_COLON : ID_DOT);
          mr = (192 * capMul + aurBounceR + fwAddR) * fade + 24 * (1 - fade);
          mg = (224 * capMul + aurBounceG + fwAddG) * fade + 40 * (1 - fade);
          mb = (255 * capMul + aurBounceB + fwAddB) * fade + 86 * (1 - fade);
        } else if (moonFacing && depthFromPeak < 5 + (h % 4)) {
          const fade = (1 - depthFromPeak / 9.5) * ridgeMul;
          mgid = depthFromPeak < 2 ? ID_BSLASH : (depthFromPeak < 4 ? ID_COLON : ID_DOT);
          mr = (188 + aurBounceR * 0.7 + fwAddR * 0.7) * fade + 20 * (1 - fade);
          mg = (220 + aurBounceG * 0.7 + fwAddG * 0.7) * fade + 38 * (1 - fade);
          mb = (252 + aurBounceB * 0.7 + fwAddB * 0.7) * fade + 84 * (1 - fade);
        } else {
          // [#13] Clearer shaded rock face (20, 38, 84) with directional geological stone veins
          const veinCoord = (c + scrollAlp) + (moonFacing ? -r * 2 : r * 2);
          let vh = (veinCoord * 2654435761 + (r >> 1) * 374761393) | 0;
          vh = ((vh ^ (vh >>> 13)) * 1274126177) >>> 0;
          const vPat = vh % 16;
          if (vPat < 4) {
            const vShade = 0.70 + ((vh >>> 8) % 34) * 0.01;
            mgid = vPat === 0 ? ID_SLASH : (vPat === 1 ? ID_BSLASH : ID_COLON);
            mr = (32 + 26 * vShade) * ridgeMul + fwAddR * 0.25;
            mg = (54 + 38 * vShade) * ridgeMul + fwAddG * 0.25;
            mb = (110 + 48 * vShade) * ridgeMul + fwAddB * 0.25;
          } else {
            const pat = h & 15;
            mgid = pat === 0 ? ID_COLON : (pat < 5 ? ID_DOT : ID_SPACE);
            mr = 20; mg = 38; mb = 84;
          }
        }

        if (baseMist > 0.01) {
          const mR = 32 + finaleBlend * 32;
          const mG = 54 + finaleBlend * 18;
          const mB = 96 + finaleBlend * 12;
          mr = mr * (1 - baseMist) + mR * baseMist;
          mg = mg * (1 - baseMist) + mG * baseMist;
          mb = mb * (1 - baseMist) + mB * baseMist;
          if (mgid === ID_SPACE && (h % 5) === 0) mgid = ID_DOT;
        }

        charBuf[idx] = mgid;
        rBuf[idx] = Math.min(255, Math.max(0, mr)) | 0;
        gBuf[idx] = Math.min(255, Math.max(0, mg)) | 0;
        bBuf[idx] = Math.min(255, Math.max(0, mb)) | 0;
      }
    }

    // [#18] Frozen Alpine Ice Waterfall cascading down a stable right-flank mountain cleft (z = 719)
    if (cols >= 100 && viewMode !== 'santa') {
      const wfStart = Math.floor(cols * 0.74);
      const wfEnd = Math.min(cols - 3, Math.floor(cols * 0.84));
      let wfCol = Math.floor(cols * 0.78);
      let deepestR = -1;
      for (let c = wfStart; c <= wfEnd; c++) {
        if (alpineRidgeRow[c] > deepestR) {
          deepestR = alpineRidgeRow[c];
          wfCol = c;
        }
      }
      const wfTop = alpineRidgeRow[wfCol] + 1;
      const wfBot = midHillRow[wfCol] - 1;
      const wfDim = morphBackdropDim ? 0.62 : 1.0;
      for (let r = wfTop; r <= wfBot; r++) {
        const dropFrac = (r - wfTop) / Math.max(1, wfBot - wfTop);
        const glint = Math.exp(-Math.pow(((((dropFrac - time * 0.22) % 1) + 1) % 1 - 0.5) * 8.0, 2));
        for (let dx = -1; dx <= 1; dx++) {
          const wc = wfCol + dx;
          if (wc < 0 || wc >= cols) continue;
          const isCenter = (dx === 0);
          const gid = isCenter ? ID_PIPE : (((r + dx) & 1) === 0 ? ID_COLON : ID_SEMI);
          const mul = (isCenter ? 0.92 : 0.66) * (0.82 + glint * 0.35) * wfDim;
          putCell(wc, r, 719, gid, (148 + 70 * glint) * mul, (215 + 30 * glint) * mul, 255 * mul);
        }
      }
    }

    // 1.2a [#1, #50] Shimmer-Free Valley Mist Band 1 between Alpine Peaks (720) & Mid Hills (600) -> z = 660, 0.32x Parallax
    const mistDrift1 = time * 1.2 + parallaxBase * 0.32 + hillScroll * 0.35;
    const mistInt1 = Math.round(mistDrift1);
    const mistWarm = finaleBlend * 0.20;
    for (let c = 0; c < cols; c++) {
      const rMid = midHillRow[c];
      const wc = c + mistInt1; // World-locked hash removes drift shimmer!
      const wave = Math.sin((c + mistDrift1) * 0.048) * 1.8 + Math.cos((c + mistDrift1 * 0.6) * 0.11) * 0.9;
      const mistH = Math.max(2, Math.round(2.4 + wave * 0.65));
      for (let dm = 1; dm <= mistH; dm++) {
        const mr = rMid - dm;
        if (mr <= alpineRidgeRow[c] || mr < 1) continue;
        let h = (wc * 374761393 + mr * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
        if ((h % 12) > (dm === 1 ? 5 : 2)) continue;
        const fade = (1 - dm / (mistH + 1)) * 0.44 * (morphBackdropDim ? 0.6 : 1.0);
        const gid = dm === 1 && (h & 3) === 0 ? ID_TILDE : (dm <= 2 ? ID_COLON : ID_DOT);
        putCell(c, mr, 660, gid,
          (108 * (1 - mistWarm) + 228 * mistWarm) * fade,
          (152 * (1 - mistWarm) + 168 * mistWarm) * fade,
          (218 * (1 - mistWarm) + 195 * mistWarm) * fade);
      }
    }

    // Layer 2 Render: Mid Snow Hills + Distant Pine Forest Silhouettes + Distant Village Lights (z = 600 / 598)
    const scrollMidInt = (hillScroll * 0.52 + pMid) | 0;
    const cabinSpan = cols + 80;
    const cabinCol = viewMode === 'santa'
      ? Math.round((((cols * 0.165 - pMid - hillScroll * 0.52) % cabinSpan) + cabinSpan) % cabinSpan - 30)
      : Math.round(cols * 0.165 - pMid);

    for (let c = 0; c < cols; c++) {
      const rTop = midHillRow[c];
      const worldCol = c + scrollMidInt;
      const centerDist = Math.abs(c - cols * 0.5) / (cols * 0.28);
      const ridgeMul = morphBackdropDim ? (0.26 + 0.74 * Math.min(1, Math.pow(centerDist, 1.5))) : 1.0;

      // Distant miniature pine silhouettes along ridge (leave clean clearing right around the Alpine Cabin!)
      const treeSlot = ((worldCol % 9) + 9) % 9;
      const treeHash = (((worldCol - treeSlot) * 2654435761) >>> 0) % 10;
      const clearOfCabin = Math.abs(c - cabinCol) > 10;
      const outsideTreeCenter = Math.abs(c - cols * 0.5) > cols * 0.19;
      const allowDistantPine = clearOfCabin && (viewMode === 'santa' || outsideTreeCenter);
      if (allowDistantPine && treeHash < 6) {
        const pineH = 2 + (treeHash % 2);
        if (treeSlot === 4) {
          putCell(c, rTop - pineH, 598, ID_CARET, 52 * ridgeMul, 112 * ridgeMul, 118 * ridgeMul);
          for (let py = 1; py < pineH; py++) {
            putCell(c, rTop - py, 598, ID_PIPE, 28 * ridgeMul, 72 * ridgeMul, 78 * ridgeMul);
          }
        } else if (treeSlot === 3 && pineH >= 2) {
          putCell(c, rTop - 1, 598, ID_SLASH, 38 * ridgeMul, 92 * ridgeMul, 98 * ridgeMul);
        } else if (treeSlot === 5 && pineH >= 2) {
          putCell(c, rTop - 1, 598, ID_BSLASH, 38 * ridgeMul, 92 * ridgeMul, 98 * ridgeMul);
        }
      }

      // 1.1 Distant Village Lights nestled among the flanking hillside pines + [#13] Thin Warm Village Smoke (z = 596)
      if (clearOfCabin && outsideTreeCenter) {
        const vBlock = Math.floor(worldCol / 28);
        const vSlot = ((worldCol % 28) + 28) % 28;
        const vHash = ((vBlock * 2654435761) >>> 0) % 10;
        if (vHash < 5 && (vSlot === 6 || vSlot === 8 || vSlot === 11)) {
          const glow = (0.58 + 0.42 * Math.sin(time * (1.1 + (vSlot % 3) * 0.35) + vBlock * 2.7 + vSlot)) * ridgeMul;
          const isWarmBright = (vSlot === 8);
          putCell(
            c,
            rTop - (vSlot === 8 ? 1 : 0),
            597,
            isWarmBright ? ID_COLON : ID_DOT,
            255 * glow,
            (isWarmBright ? 210 : 185) * glow,
            (isWarmBright ? 120 : 85) * glow
          );
          // [#13] Delicate warm chimney wisp rising 2-3 rows above half the distant village cottages
          if (vSlot === 8 && ((vBlock & 1) === 0)) {
            const windLean = Math.round(snowWindBoost * 2.2);
            const sway = Math.round(Math.sin(time * 1.4 + vBlock) * 0.6);
            for (let sh = 1; sh <= 3; sh++) {
              const sMul = (1 - (sh - 1) * 0.28) * 0.55 * ridgeMul;
              const sc = c + Math.round((windLean + sway) * (sh * 0.5));
              const sr = rTop - 1 - sh;
              putCell(sc, sr, 596, sh === 1 ? ID_COLON : ID_DOT, 142 * sMul, 146 * sMul, 170 * sMul);
            }
          }
        }
      }

      const slope = midHillRow[Math.min(cols - 1, c + 1)] - rTop;
      putCell(c, rTop, 600, slope < 0 ? ID_SLASH : (slope > 0 ? ID_BSLASH : ID_TILDE),
        215 * ridgeMul, 236 * ridgeMul, 255 * ridgeMul);

      const maxR = Math.min(rows - 1, nearHillRow[c] + 2);
      for (let r = rTop + 1; r < maxR; r++) {
        const idx = r * cols + c;
        if (600 <= zBuf[idx]) {
          zBuf[idx] = 600;
          let h = (worldCol * 374761393 + r * 668265263) | 0;
          h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
          const pat = h & 15;
          charBuf[idx] = r === rTop + 1 ? ID_MINUS : (pat === 0 ? ID_COLON : (pat < 4 ? ID_DOT : ID_SPACE));
          rBuf[idx] = r === rTop + 1 ? (115 * ridgeMul) | 0 : 18;
          gBuf[idx] = r === rTop + 1 ? (148 * ridgeMul) | 0 : 35;
          bBuf[idx] = r === rTop + 1 ? (195 * ridgeMul) | 0 : 78;
        }
      }
    }

    // [#19] Mini Distant Village Church Steeple on right hillside (nx ~ 0.80 - pMid, z = 597.5) balancing Cabin!
    if (viewMode !== 'santa' && cols >= 100) {
      const stC = Math.round(cols * 0.80 - pMid);
      if (stC > 3 && stC < cols - 3) {
        const stR = midHillRow[stC];
        const stDim = morphBackdropDim ? 0.58 : 1.0;
        putCell(stC, stR - 5, 597.5, ID_PLUS, 224 * stDim, 232 * stDim, 248 * stDim);
        putCell(stC, stR - 4, 597.5, ID_CARET, 178 * stDim, 196 * stDim, 226 * stDim);
        putCell(stC - 1, stR - 3, 597.5, ID_SLASH, 152 * stDim, 174 * stDim, 212 * stDim);
        putCell(stC, stR - 3, 597.5, ID_HASH, 128 * stDim, 146 * stDim, 182 * stDim);
        putCell(stC + 1, stR - 3, 597.5, ID_BSLASH, 152 * stDim, 174 * stDim, 212 * stDim);
        for (let sr = stR - 2; sr <= stR; sr++) {
          putCell(stC - 1, sr, 597.5, ID_PIPE, 108 * stDim, 122 * stDim, 152 * stDim);
          putCell(stC + 1, sr, 597.5, ID_PIPE, 96 * stDim, 110 * stDim, 140 * stDim);
          if (sr === stR - 1) {
            const wFlk = (0.85 + 0.15 * Math.sin(time * 2.2)) * stDim;
            putCell(stC, sr, 597.5, ID_COLON, 255 * wFlk, 212 * wFlk, 118 * wFlk);
          } else {
            putCell(stC, sr, 597.5, ID_HASH, 102 * stDim, 116 * stDim, 146 * stDim);
          }
        }
      }
    }

    // 1.2b [#1, #50] Shimmer-Free Valley Mist Band 2 between Mid Hills (600) & Near Hills (500) -> z = 550, 0.60x Parallax
    const mistDrift2 = time * 1.45 + parallaxBase * 0.60 + hillScroll * 0.72;
    const mistInt2 = Math.round(mistDrift2);
    for (let c = 0; c < cols; c++) {
      const rNear = nearHillRow[c];
      const wc = c + mistInt2;
      const wave = Math.sin((c + mistDrift2) * 0.042 + 1.4) * 1.6 + Math.cos((c + mistDrift2 * 0.5) * 0.09) * 0.8;
      const mistH = Math.max(2, Math.round(2.2 + wave * 0.6));
      for (let dm = 1; dm <= mistH; dm++) {
        const mr = rNear - dm;
        if (mr <= midHillRow[c] || mr < 1) continue;
        let h = (wc * 374761393 + mr * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
        if ((h % 13) > (dm === 1 ? 5 : 2)) continue;
        const fade = (1 - dm / (mistH + 1)) * 0.48 * (morphBackdropDim ? 0.6 : 1.0);
        const gid = dm === 1 && (h & 3) === 0 ? ID_TILDE : (dm <= 2 ? ID_COLON : ID_DOT);
        putCell(c, mr, 550, gid,
          (118 * (1 - mistWarm) + 236 * mistWarm) * fade,
          (166 * (1 - mistWarm) + 178 * mistWarm) * fade,
          (228 * (1 - mistWarm) + 202 * mistWarm) * fade);
      }
    }

    // Compute exact mid-hill parallax delta ONCE per frame for both Polar Express (#11) & Cabin Smoke (#9/#12)
    const deltaPMid = hasPrevPMid ? (pMid - prevPMid) : 0;
    prevPMid = pMid;
    hasPrevPMid = true;

    // [#11, #15, #16] Alpine Stone Viaduct (z=594), Stone Tunnel Portals + Railway Signals (z=591) & Polar Express (z=590)
    // Route strictly stays right of Cabin (cabinCol + 14 .. 0.94*cols) so the train NEVER intersects Cabin!
    const trainMinC = Math.min(cols - 18, Math.max(Math.round(cols * 0.30 - pMid), cabinCol + 14));
    const trainMaxC = Math.min(cols - 3, Math.round(cols * 0.94 - pMid));
    const hasScenicTrack = (viewMode === 'all' && cols >= 100 && trainMaxC - trainMinC > 24);
    const ridgeAt = (colIdx) => midHillRow[Math.max(0, Math.min(cols - 1, colIdx))] - 1;

    if (hasScenicTrack && isOpened) {
      if (!polarTrain.active) {
        nextTrainTimer -= dt;
        if (nextTrainTimer <= 0) {
          polarTrain.active = true;
          polarTrain.x = trainMinC;
          polarTrain.speed = 11.5 + Math.random() * 2.2;
          polarTrain.smoke.length = 0;
          nextTrainTimer = 35 + Math.random() * 10;
        }
      } else {
        // [#11] Lock train & steam plume to mid-hill parallax delta during drag!
        polarTrain.x += polarTrain.speed * dt - deltaPMid;
        const headC = Math.round(polarTrain.x);
        if (headC - 28 > trainMaxC) {
          polarTrain.active = false;
          polarTrain.smoke.length = 0;
        } else {
          const tDim = morphBackdropDim ? 0.65 : 1.0;

          // Warm Headlight Beam projecting 7 cols ahead (clipped inside tunnels)
          for (let b = 1; b <= 7; b++) {
            const bc = headC + b;
            if (bc < trainMinC || bc > trainMaxC) continue;
            const br = ridgeAt(bc);
            const bf = (1 - b / 8) * 0.85 * tDim;
            const bgid = b <= 2 ? ID_EQ : (b <= 4 ? ID_MINUS : (b <= 6 ? ID_COLON : ID_DOT));
            putCell(bc, br, 590, bgid, 255 * bf, 224 * bf, 130 * bf);
            if (b >= 3 && b <= 6 && br > 1) {
              putCell(bc, br - 1, 590, ID_DOT, 255 * bf * 0.42, 224 * bf * 0.42, 130 * bf * 0.42);
            }
          }

          // Steam Locomotive (headC - 4 .. headC)
          for (let dx = -4; dx <= 0; dx++) {
            const lc = headC + dx;
            if (lc < trainMinC || lc > trainMaxC) continue;
            const lr = ridgeAt(lc);
            const isNose = (dx === 0);
            const isStack = (dx === -1);
            const isCab = (dx <= -3);
            putCell(lc, lr, 590, isNose ? ID_GT : ID_HASH,
              (isNose ? 255 : (isCab ? 175 : 118)) * tDim,
              (isNose ? 228 : (isCab ? 34 : 36)) * tDim,
              (isNose ? 132 : (isCab ? 46 : 48)) * tDim);
            if (isStack) {
              putCell(lc, lr - 1, 590, ID_PIPE, 96 * tDim, 98 * tDim, 114 * tDim);
            } else if (isCab) {
              putCell(lc, lr - 1, 590, dx === -3 ? ID_STAR : ID_EQ,
                (dx === -3 ? 255 : 185) * tDim, (dx === -3 ? 216 : 42) * tDim, (dx === -3 ? 114 : 52) * tDim);
            } else if (dx === -2) {
              putCell(lc, lr - 1, 590, ID_EQ, 128 * tDim, 42 * tDim, 52 * tDim);
            }
          }

          // Parallax-locked white steam puffs trailing backward from locomotive stack
          const stackC = headC - 1;
          if (polarTrain.smoke.length < 6 && stackC >= trainMinC && stackC <= trainMaxC && Math.random() < 0.35) {
            polarTrain.smoke.push({
              x: stackC,
              y: ridgeAt(stackC) - 2,
              vx: -(3.2 + Math.random() * 2.2) + snowWindBoost * 8,
              vy: -(1.4 + Math.random() * 0.9),
              life: 1.0
            });
          }
          for (let s = polarTrain.smoke.length - 1; s >= 0; s--) {
            const ps = polarTrain.smoke[s];
            ps.x += ps.vx * dt - deltaPMid;
            ps.y += ps.vy * dt;
            ps.life -= dt * 1.15;
            if (ps.life <= 0) {
              polarTrain.smoke.splice(s, 1);
              continue;
            }
            const sgid = ps.life > 0.6 ? ID_TILDE : (ps.life > 0.28 ? ID_COLON : ID_DOT);
            const sm = ps.life * 0.72 * tDim;
            putCell(Math.round(ps.x), Math.round(ps.y), 590, sgid, 224 * sm, 236 * sm, 250 * sm);
          }

          // 3 Glowing Passenger Cars linked by '-' couplers (clipped cleanly inside tunnels)
          for (let car = 0; car < 3; car++) {
            const carRight = headC - 6 - car * 7;
            const coupC = carRight + 1;
            if (coupC >= trainMinC && coupC <= trainMaxC) {
              putCell(coupC, ridgeAt(coupC), 590, ID_MINUS, 130 * tDim, 118 * tDim, 96 * tDim);
            }
            for (let k = 0; k < 6; k++) {
              const cc = carRight - k;
              if (cc < trainMinC || cc > trainMaxC) continue;
              const cr = ridgeAt(cc);
              const isWin = (k === 1 || k === 3 || k === 4);
              putCell(cc, cr, 590, ID_HASH, 138 * tDim, 34 * tDim, 48 * tDim);
              if (isWin) {
                const flk = (0.88 + 0.12 * Math.sin(time * 3.8 + car * 1.7 + k)) * tDim;
                if (putCell(cc, cr - 1, 590, k === 3 ? ID_STAR : ID_EQ, 255 * flk, 210 * flk, 108 * flk) && k === 3) {
                  emitBloom(cc, cr - 1, 255, 210, 108, 1.25, 0.26 * flk);
                }
              } else {
                putCell(cc, cr - 1, 590, ID_EQ, 168 * tDim, 42 * tDim, 54 * tDim);
              }
            }
          }
        }
      }
    } else if (polarTrain.active) {
      polarTrain.active = false;
      polarTrain.smoke.length = 0;
    }

    // [#15] Alpine Stone Viaduct (z = 594) across open right hillside span [0.64..0.84], lit warmly as train passes over!
    if (hasScenicTrack) {
      const vDim = morphBackdropDim ? 0.58 : 1.0;
      const vStart = Math.max(trainMinC + 4, Math.round(cols * 0.64 - pMid));
      const vEnd = Math.min(trainMaxC - 4, Math.round(cols * 0.84 - pMid));
      const trainHeadC = Math.round(polarTrain.x);
      for (let vc = vStart; vc <= vEnd; vc++) {
        if (vc < 1 || vc >= cols - 1) continue;
        const vr = ridgeAt(vc);
        const rel = (vc - vStart) % 6;
        const trainOver = polarTrain.active && (vc <= trainHeadC && vc >= trainHeadC - 26);
        const litR = trainOver ? 65 : 0;
        const litG = trainOver ? 45 : 0;
        const litB = trainOver ? 12 : 0;

        // Rail deck '=' with frost glint
        putCell(vc, vr, 594, ID_EQ, (118 + litR) * vDim, (124 + litG) * vDim, (142 + litB) * vDim);
        if ((vc & 1) === 0 && !trainOver) {
          putCell(vc, vr - 1, 594, ID_DOT, 206 * vDim, 228 * vDim, 248 * vDim);
        }
        // Stone arch & vertical masonry piers below rail deck
        if (rel === 0) {
          putCell(vc, vr + 1, 594, ID_PIPE, (102 + litR) * vDim, (108 + litG) * vDim, (126 + litB) * vDim);
          putCell(vc, vr + 2, 594, ID_PIPE, (86 + litR * 0.6) * vDim, (92 + litG * 0.6) * vDim, (112 + litB * 0.6) * vDim);
        } else if (rel === 1) {
          putCell(vc, vr + 1, 594, ID_SLASH, (106 + litR) * vDim, (112 + litG) * vDim, (132 + litB) * vDim);
        } else if (rel === 5) {
          putCell(vc, vr + 1, 594, ID_BSLASH, (106 + litR) * vDim, (112 + litG) * vDim, (132 + litB) * vDim);
        } else if (rel === 3) {
          putCell(vc, vr + 1, 594, ID_TILDE, (92 + litR) * vDim, (98 + litG) * vDim, (118 + litB) * vDim);
        }
      }

      // [#16] Left & Right Stone Tunnel Portals + Railway Signal Lamp (Red -> Emerald Green before/during train!) (z = 591)
      const portals = [trainMinC, trainMaxC];
      const signalGreen = polarTrain.active || nextTrainTimer < 2.5;
      for (let p = 0; p < 2; p++) {
        const pc = portals[p];
        if (pc < 2 || pc >= cols - 2) continue;
        const pr = ridgeAt(pc);
        putCell(pc - 1, pr - 2, 591, ID_TILDE, 224 * vDim, 240 * vDim, 255 * vDim);
        putCell(pc, pr - 2, 591, ID_CARET, 224 * vDim, 240 * vDim, 255 * vDim);
        putCell(pc + 1, pr - 2, 591, ID_TILDE, 224 * vDim, 240 * vDim, 255 * vDim);
        putCell(pc - 1, pr - 1, 591, ID_SLASH, 108 * vDim, 114 * vDim, 132 * vDim);
        putCell(pc, pr - 1, 591, ID_HASH, 22, 26, 40);
        putCell(pc + 1, pr - 1, 591, ID_BSLASH, 108 * vDim, 114 * vDim, 132 * vDim);
        putCell(pc - 1, pr, 591, ID_HASH, 94 * vDim, 100 * vDim, 118 * vDim);
        putCell(pc, pr, 591, ID_SPACE, 0, 0, 0);
        putCell(pc + 1, pr, 591, ID_HASH, 94 * vDim, 100 * vDim, 118 * vDim);
        // Signal post right beside left portal (switches red -> bright emerald green!)
        if (p === 0 && pc + 2 < cols) {
          putCell(pc + 2, pr, 591, ID_PIPE, 96 * vDim, 104 * vDim, 120 * vDim);
          const sr = signalGreen ? 72 : 255;
          const sg = signalGreen ? 255 : 68;
          const sb = signalGreen ? 148 : 78;
          putCell(pc + 2, pr - 1, 591, ID_STAR, sr * vDim, sg * vDim, sb * vDim);
        }
      }
    }

    // 1.1 & [#9, #10, #12, #17] Cozy Snow-Covered Alpine Cabin + Stone Foundation, Firewood Stack, Mini Lit Pine & Parallax Smoke
    if (viewMode === 'santa') {
      const wrapBucket = Math.floor((cols * 0.165 - pMid - hillScroll * 0.52) / cabinSpan);
      if (wrapBucket !== lastCabinWrapBucket) {
        lastCabinWrapBucket = wrapBucket;
        cabinSmoke.length = 0; // [#12] Clear orphan smoke on santa wrap-around!
      }
    }
    const cabinDim = morphBackdropDim ? 0.62 : 1.0;
    if (cols >= 76 && cabinCol > -10 && cabinCol < cols + 10) {
      const clampedC = Math.max(0, Math.min(cols - 1, cabinCol));
      const baseR = midHillRow[clampedC] + 1;
      const chimC = cabinCol + 3;
      const chimR = baseR - 6;

      // Stone Chimney protruding through right roof slope
      putCell(chimC, chimR, 580, ID_HASH, 128 * cabinDim, 132 * cabinDim, 146 * cabinDim);
      putCell(chimC + 1, chimR, 580, ID_HASH, 108 * cabinDim, 112 * cabinDim, 126 * cabinDim);
      putCell(chimC, chimR + 1, 580, ID_PIPE, 118 * cabinDim, 122 * cabinDim, 136 * cabinDim);
      putCell(chimC + 1, chimR + 1, 580, ID_PIPE, 98 * cabinDim, 102 * cabinDim, 116 * cabinDim);

      // Thick Snow-Covered Pitched Roof (3 rows: baseR-5 .. baseR-3)
      putCell(cabinCol - 1, baseR - 5, 580, ID_SLASH, 235 * cabinDim, 246 * cabinDim, 255 * cabinDim);
      putCell(cabinCol, baseR - 5, 580, ID_CARET, 242 * cabinDim, 250 * cabinDim, 255 * cabinDim);
      putCell(cabinCol + 1, baseR - 5, 580, ID_BSLASH, 235 * cabinDim, 246 * cabinDim, 255 * cabinDim);

      for (let dx = -3; dx <= 3; dx++) {
        const g = dx === -3 ? ID_SLASH : (dx === 3 ? ID_BSLASH : (Math.abs(dx) === 2 ? ID_TILDE : ID_EQ));
        putCell(cabinCol + dx, baseR - 4, 580, g, 235 * cabinDim, 246 * cabinDim, 255 * cabinDim);
      }
      const f0 = (0.88 + 0.12 * Math.sin(time * 2.8)) * cabinDim;
      if (putCell(cabinCol, baseR - 4, 579, ID_AT, 255 * f0, 207 * f0, 112 * f0)) {
        emitBloom(cabinCol, baseR - 4, 255, 207, 112, 1.5, 0.36 * f0);
      }

      for (let dx = -5; dx <= 5; dx++) {
        const g = dx === -5 ? ID_SLASH : (dx === 5 ? ID_BSLASH : ((dx & 1) === 0 ? ID_TILDE : ID_EQ));
        putCell(cabinCol + dx, baseR - 3, 580, g, 235 * cabinDim, 246 * cabinDim, 255 * cabinDim);
      }

      // Warm Timber Walls (baseR-2 .. baseR) + Small Front Porch (+5..+6) + [#12] Stone Masonry Foundation down to slope!
      for (let dr = -2; dr <= 0; dr++) {
        const wr = baseR + dr;
        for (let dx = -4; dx <= 4; dx++) {
          const isEdge = Math.abs(dx) === 4;
          const isLogTone = ((dx + dr) & 1) === 0;
          const cr = (isEdge ? 112 : (isLogTone ? 148 : 126)) * cabinDim;
          const cg = (isEdge ? 68 : (isLogTone ? 92 : 76)) * cabinDim;
          const cb = (isEdge ? 42 : (isLogTone ? 56 : 46)) * cabinDim;
          const gid = isEdge ? ID_PIPE : (dr === -2 ? ID_EQ : ID_HASH);
          putCell(cabinCol + dx, wr, 580, gid, cr, cg, cb);
        }
        if (dr === -1) {
          putCell(cabinCol + 5, wr, 580, ID_TILDE, 226 * cabinDim, 240 * cabinDim, 255 * cabinDim);
        } else if (dr === 0) {
          putCell(cabinCol + 5, wr, 580, ID_EQ, 122 * cabinDim, 76 * cabinDim, 46 * cabinDim);
          putCell(cabinCol + 6, wr, 580, ID_PIPE, 116 * cabinDim, 70 * cabinDim, 44 * cabinDim);
        }
      }
      // [#12] Stone foundation seals any gap where the hillside slopes beneath the cabin floor
      for (let dx = -4; dx <= 6; dx++) {
        const fc = cabinCol + dx;
        if (fc < 0 || fc >= cols) continue;
        const slopeBot = Math.min(rows - 1, Math.max(baseR + 1, midHillRow[fc] + 1));
        for (let fr = baseR + 1; fr <= slopeBot; fr++) {
          const stoneGid = ((dx + fr) & 1) === 0 ? ID_HASH : ID_EQ;
          putCell(fc, fr, 580, stoneGid, 92 * cabinDim, 96 * cabinDim, 110 * cabinDim);
        }
      }

      // [#17] Stacked Firewood Pile against left wall (cabinCol-7..-5) + Mini Lit Pine beside porch (cabinCol+9) (z = 581)
      for (let wx = -7; wx <= -5; wx++) {
        const wc = cabinCol + wx;
        if (wc < 0 || wc >= cols) continue;
        putCell(wc, baseR - 2, 581, ID_TILDE, 224 * cabinDim, 240 * cabinDim, 255 * cabinDim);
        putCell(wc, baseR - 1, 581, (wx & 1) === 0 ? ID_EQ : ID_HASH, 138 * cabinDim, 86 * cabinDim, 52 * cabinDim);
        putCell(wc, baseR, 581, (wx & 1) === 0 ? ID_HASH : ID_EQ, 118 * cabinDim, 72 * cabinDim, 44 * cabinDim);
      }
      const mpC = cabinCol + 9;
      if (mpC > 1 && mpC < cols - 2) {
        const mpR = midHillRow[mpC] + 1;
        putCell(mpC, mpR, 581, ID_PIPE, 96 * cabinDim, 62 * cabinDim, 40 * cabinDim);
        putCell(mpC, mpR - 4, 581, ID_CARET, 220 * cabinDim, 240 * cabinDim, 255 * cabinDim);
        const tw1 = (0.72 + 0.28 * Math.sin(time * 3.8)) * cabinDim;
        const tw2 = (0.72 + 0.28 * Math.sin(time * 4.4 + 1.8)) * cabinDim;
        putCell(mpC - 1, mpR - 3, 581, ID_SLASH, 36 * cabinDim, 118 * cabinDim, 76 * cabinDim);
        putCell(mpC, mpR - 3, 581, ID_STAR, 255 * tw1, 218 * tw1, 108 * tw1);
        putCell(mpC + 1, mpR - 3, 581, ID_BSLASH, 36 * cabinDim, 118 * cabinDim, 76 * cabinDim);
        putCell(mpC - 1, mpR - 2, 581, ID_STAR, 255 * tw2, 208 * tw2, 102 * tw2);
        putCell(mpC, mpR - 2, 581, ID_HASH, 28 * cabinDim, 102 * cabinDim, 66 * cabinDim);
        putCell(mpC + 1, mpR - 2, 581, ID_HASH, 28 * cabinDim, 102 * cabinDim, 66 * cabinDim);
        putCell(mpC - 2, mpR - 1, 581, ID_SLASH, 32 * cabinDim, 108 * cabinDim, 70 * cabinDim);
        putCell(mpC - 1, mpR - 1, 581, ID_HASH, 26 * cabinDim, 96 * cabinDim, 62 * cabinDim);
        putCell(mpC, mpR - 1, 581, ID_HASH, 26 * cabinDim, 96 * cabinDim, 62 * cabinDim);
        putCell(mpC + 1, mpR - 1, 581, ID_STAR, 255 * tw1, 214 * tw1, 104 * tw1);
        putCell(mpC + 2, mpR - 1, 581, ID_BSLASH, 32 * cabinDim, 108 * cabinDim, 70 * cabinDim);
      }

      // [#10] Centered Arched Oak Door (cabinCol, baseR-1..baseR) + Christmas Wreath (baseR-2) + Porch Lantern (cabinCol+6, baseR-1)
      putCell(cabinCol, baseR - 2, 579, ID_O, 48 * cabinDim, 186 * cabinDim, 92 * cabinDim);
      putCell(cabinCol + 1, baseR - 2, 579, ID_APOS, 242 * cabinDim, 52 * cabinDim, 72 * cabinDim);
      putCell(cabinCol, baseR - 1, 579, ID_CARET, 94 * cabinDim, 54 * cabinDim, 32 * cabinDim);
      putCell(cabinCol, baseR, 579, ID_HASH, 88 * cabinDim, 50 * cabinDim, 30 * cabinDim);
      putCell(cabinCol + 1, baseR, 579, ID_DOT, 248 * cabinDim, 208 * cabinDim, 102 * cabinDim);

      const pFlk = (0.88 + 0.12 * Math.sin(time * 3.4 + 0.9)) * cabinDim;
      if (putCell(cabinCol + 6, baseR - 1, 579, ID_STAR, 255 * pFlk, 207 * pFlk, 112 * pFlk)) {
        emitBloom(cabinCol + 6, baseR - 1, 255, 207, 112, 1.4, 0.38 * pFlk);
      }
      putCell(cabinCol + 5, baseR + 1, 579, ID_TILDE, 210 * pFlk, 168 * pFlk, 96 * pFlk);
      putCell(cabinCol + 6, baseR + 1, 579, ID_COLON, 232 * pFlk, 184 * pFlk, 102 * pFlk);
      putCell(cabinCol + 7, baseR + 1, 579, ID_DOT, 188 * pFlk, 148 * pFlk, 86 * pFlk);

      // 2 Cozy Main Amber Hearth Windows (#ffcf70) cleanly flanking the arched door
      const winOffsets = [-3, 2];
      for (let w = 0; w < 2; w++) {
        const wc = cabinCol + winOffsets[w];
        const wr = baseR - 1;
        const flk = (0.86 + 0.14 * Math.sin(time * 2.4 + w * 2.1)) * cabinDim;
        const hitW = putCell(wc, wr, 579, ID_AT, 255 * flk, 207 * flk, 112 * flk);
        putCell(wc + 1, wr, 579, ID_HASH, 248 * flk, 192 * flk, 96 * flk);
        if (hitW) {
          emitBloom(wc, wr, 255, 207, 112, 1.9, 0.52 * flk);
        }
      }

      // Spawn chimney smoke particles + [#9] ~14% warm orange rising embers
      nextSmokeTimer -= dt;
      if (nextSmokeTimer <= 0 && cabinSmoke.length < 40 && chimC > 2 && chimC < cols - 2) {
        nextSmokeTimer = 0.24 + Math.random() * 0.14;
        cabinSmoke.push({
          x: chimC + 0.4,
          y: chimR - 0.6,
          vy: -(2.3 + Math.random() * 1.2),
          phase: Math.random() * Math.PI * 2,
          life: 1.0,
          decay: 0.24 + Math.random() * 0.10,
          isEmber: false
        });
        if (Math.random() < 0.14 && cabinSmoke.length < 42) {
          cabinSmoke.push({
            x: chimC + 0.2 + Math.random() * 0.6,
            y: chimR - 0.5,
            vy: -(3.4 + Math.random() * 1.5),
            phase: Math.random() * Math.PI * 2,
            life: 1.0,
            decay: 0.92 + Math.random() * 0.35,
            isEmber: true
          });
        }
      }
    }

    // [#9] Update & render Parallax-Anchored Chimney Smoke + Glowing Orange Embers (z = 578)
    const smokeWindCols = (0.014 + snowWindBoost * 0.42) * cols * 0.58 - (viewMode === 'santa' ? 16.5 : 0);
    for (let i = cabinSmoke.length - 1; i >= 0; i--) {
      const sm = cabinSmoke[i];
      sm.life -= sm.decay * dt;
      if (sm.life <= 0) {
        cabinSmoke.splice(i, 1);
        continue;
      }
      sm.x -= deltaPMid;
      const riseFactor = 1.0 - sm.life;
      sm.x += (smokeWindCols * (sm.isEmber ? 0.45 : (0.35 + riseFactor * 1.15)) + Math.sin(time * (sm.isEmber ? 5.2 : 2.6) + sm.phase) * 1.6) * dt;
      sm.y += sm.vy * (0.45 + sm.life * 0.75) * dt;

      if (sm.isEmber) {
        const gid = sm.life > 0.48 ? ID_APOS : ID_DOT;
        const eMul = sm.life * cabinDim;
        putCell(Math.round(sm.x), Math.round(sm.y), 578, gid, 255 * eMul, 162 * eMul, 68 * eMul);
      } else {
        const gid = sm.life > 0.62 ? ID_TILDE : (sm.life > 0.28 ? ID_COLON : ID_DOT);
        const bMul = sm.life * 0.65 * cabinDim;
        putCell(Math.round(sm.x), Math.round(sm.y), 578, gid, 195 * bMul, 210 * bMul, 232 * bMul);
      }
    }

    // [#11, #20] 2-Tier Mid-Ground Framing Pine Trees (Back dark tier z=524 + Front snow-laden tier z=520 + Firework Rim Flash!)
    if (viewMode !== 'santa' && cols >= 110) {
      const pEdgePine = parallaxBase * 0.62;
      const epDim = morphBackdropDim ? 0.64 : 1.0;

      // [#20] 4 Deeper Background Framing Pines (z = 524) for lush edge depth
      const backEdgeTrees = [
        { nx: 0.014, h: 7 }, { nx: 0.082, h: 6 },
        { nx: 0.918, h: 6 }, { nx: 0.986, h: 7 }
      ];
      for (let t = 0; t < backEdgeTrees.length; t++) {
        const bt = backEdgeTrees[t];
        const tc = Math.round(cols * bt.nx - parallaxBase * 0.56);
        if (tc < -5 || tc >= cols + 5) continue;
        const clampTC = Math.max(0, Math.min(cols - 1, tc));
        const baseR = nearHillRow[clampTC] + 1;
        for (let rowOff = 1; rowOff <= bt.h; rowOff++) {
          const r = baseR - rowOff;
          if (r < 1) continue;
          const fracFromTop = (bt.h - rowOff) / Math.max(1, bt.h - 1);
          const halfW = rowOff === bt.h ? 0 : Math.min(3, Math.floor(1 + fracFromTop * 2.5));
          for (let dx = -halfW; dx <= halfW; dx++) {
            const pc = tc + dx;
            if (pc < 0 || pc >= cols) continue;
            const gid = (rowOff === bt.h) ? ID_CARET : (Math.abs(dx) === halfW ? (dx < 0 ? ID_SLASH : ID_BSLASH) : ID_HASH);
            putCell(pc, r, 524, gid, 12 * epDim, 48 * epDim, 58 * epDim);
          }
        }
      }

      const edgeTrees = [
        { nx: 0.030, h: 8, isLeft: true }, { nx: 0.065, h: 6, isLeft: true }, { nx: 0.100, h: 5, isLeft: true },
        { nx: 0.900, h: 5, isLeft: false }, { nx: 0.935, h: 6, isLeft: false }, { nx: 0.970, h: 8, isLeft: false }
      ];
      for (let t = 0; t < edgeTrees.length; t++) {
        const et = edgeTrees[t];
        const tc = Math.round(cols * et.nx - pEdgePine);
        if (tc < -5 || tc >= cols + 5) continue;
        const clampTC = Math.max(0, Math.min(cols - 1, tc));
        const baseR = nearHillRow[clampTC] + 1;
        const th = et.h;

        // [#20] Subtle firework flash spill onto the inward-facing rim of framing pines
        let efwR = 0, efwG = 0, efwB = 0;
        for (let f = 0; f < 4; f++) {
          const fl = fwFlashLights[f];
          if (fl.life <= 0.01) continue;
          const dc = Math.abs(tc - fl.col);
          if (dc >= fwRadiusCols * 1.35) continue;
          const w = Math.pow(1 - dc / (fwRadiusCols * 1.35), 2) * 0.34 * fl.life;
          efwR += fl.r * w; efwG += fl.g * w; efwB += fl.b * w;
        }

        putCell(tc, baseR, 520, ID_PIPE, 78 * epDim, 52 * epDim, 36 * epDim);
        for (let rowOff = 1; rowOff <= th; rowOff++) {
          const r = baseR - rowOff;
          if (r < 1) continue;
          const fracFromTop = (th - rowOff) / Math.max(1, th - 1);
          const halfW = rowOff === th ? 0 : Math.min(4, Math.floor(1 + fracFromTop * 3.1));
          const isTierSnow = (rowOff === th) || (rowOff % 2 === 1);
          for (let dx = -halfW; dx <= halfW; dx++) {
            const pc = tc + dx;
            if (pc < 0 || pc >= cols) continue;
            const isApex = (rowOff === th && dx === 0);
            const isEdge = (Math.abs(dx) === halfW && halfW > 0);
            const isInwardRim = isEdge && ((et.isLeft && dx > 0) || (!et.isLeft && dx < 0));
            const rfR = isInwardRim ? efwR : 0;
            const rfG = isInwardRim ? efwG : 0;
            const rfB = isInwardRim ? efwB : 0;

            if (isApex) {
              putCell(pc, r, 520, ID_CARET, 224 * epDim + efwR * 0.5, 242 * epDim + efwG * 0.5, 255 * epDim + efwB * 0.5);
            } else if (isTierSnow && (isEdge || (Math.abs(dx) === halfW - 1 && ((dx + rowOff) & 1) === 0))) {
              putCell(pc, r, 520, isEdge ? ID_STAR : ID_TILDE, 218 * epDim + rfR, 238 * epDim + rfG, 255 * epDim + rfB);
            } else if (isEdge) {
              putCell(pc, r, 520, dx < 0 ? ID_SLASH : ID_BSLASH, 28 * epDim + rfR, 102 * epDim + rfG, 84 * epDim + rfB);
            } else {
              const gTone = 0.72 + 0.28 * (1 - Math.abs(dx) / (halfW + 1));
              putCell(pc, r, 520, ID_HASH, (18 + 18 * gTone) * epDim, (78 + 40 * gTone) * epDim, (68 + 28 * gTone) * epDim);
            }
          }
        }
      }
    }

    // Layer 3 Render: Foreground Snow Hills (0.75x Parallax, z = 500)
    const scrollNearInt = (hillScroll * 0.92 + pNear) | 0;
    for (let c = 0; c < cols; c++) {
      const rTop = nearHillRow[c];
      const centerDist = Math.abs(c - cols * 0.5) / (cols * 0.28);
      const ridgeMul = morphBackdropDim ? (0.30 + 0.70 * Math.min(1, Math.pow(centerDist, 1.5))) : 1.0;
      const slope = nearHillRow[Math.min(cols - 1, c + 1)] - rTop;
      putCell(c, rTop, 500, slope < 0 ? ID_SLASH : (slope > 0 ? ID_BSLASH : ID_TILDE),
        238 * ridgeMul, 248 * ridgeMul, 255 * ridgeMul);

      const maxR = Math.min(rows - 1, groundStartRow + 1);
      for (let r = rTop + 1; r < maxR; r++) {
        const idx = r * cols + c;
        if (500 <= zBuf[idx]) {
          zBuf[idx] = 500;
          let h = ((c + scrollNearInt) * 374761393 + r * 668265263) | 0;
          h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
          const pat = h % 19;
          charBuf[idx] = r === rTop + 1 ? ID_TILDE : (pat === 0 ? ID_PLUS : (pat < 3 ? ID_COLON : (pat < 8 ? ID_DOT : ID_SPACE)));
          rBuf[idx] = r === rTop + 1 ? (158 * ridgeMul) | 0 : 24;
          gBuf[idx] = r === rTop + 1 ? (188 * ridgeMul) | 0 : 44;
          bBuf[idx] = r === rTop + 1 ? (228 * ridgeMul) | 0 : 92;
        }
      }
    }

    // [#14] Blowing Snow Drifts skimming rapidly over Mid & Near Hill Ridges during wind gusts (z = 498)
    if (snowWindBoost > 0.14) {
      const driftMul = Math.min(1, snowWindBoost * 0.90);
      const driftShift = time * (24 + snowWindBoost * 38);
      for (let pass = 0; pass < 2; pass++) {
        const ridgeArr = pass === 0 ? midHillRow : nearHillRow;
        const speedMul = pass === 0 ? 0.72 : 1.0;
        const alphaBase = (pass === 0 ? 0.72 : 1.0) * driftMul;
        for (let c = 0; c < cols; c++) {
          const wv = Math.sin((c - driftShift * speedMul) * 0.16 + pass * 2.1);
          if (wv < 0.25) continue;
          const rBase = ridgeArr[c];
          const lift = (wv > 0.78 ? 2 : (wv > 0.52 ? 1 : 0));
          const dr = rBase - lift;
          if (dr < 1 || dr >= rows) continue;
          const gid = wv > 0.72 ? ID_TILDE : (wv > 0.48 ? ID_MINUS : ID_DOT);
          const intensity = alphaBase * (0.55 + 0.45 * wv);
          putCell(c, dr, 498, gid, 218 * intensity, 240 * intensity, 255 * intensity);
        }
      }
    }

    // [#21] Clean Non-Overlapping Foreground Landmarks Coordinates (lampRight @ 0.72 guarantees wide clearance before Pier!)
    const showLamps = (viewMode !== 'santa' && cssW >= 560);
    const lampBaseR = groundStartRow + 1;
    const lampLeftCol = Math.round(cols * 0.25 - pNear);
    const lampRightCol = Math.round(cols * 0.72 - pNear);

    // Precompute 4 rotating multi-color tree snow-reflection spots (#38) & 6 curved Fox footprints (#29) — Zero-GC!
    const centerCol = cols * 0.5;
    const pathStartRow = Math.max(
      groundStartRow + 1,
      lastTreeGlowBaseR > 0 ? (lastTreeGlowBaseR + 1) : (groundStartRow + Math.round((rows - groundStartRow) * 0.24))
    );
    const showTreeSpots = (viewMode !== 'santa' && isOpened && activeMorph === 'tree' && timelineSec > 4.5);
    const spotCol0 = centerCol + Math.cos(treeYaw) * cols * 0.095;
    const spotRow0 = groundStartRow + (rows - groundStartRow) * (0.28 + Math.sin(treeYaw) * 0.14);
    const spotCol1 = centerCol + Math.cos(treeYaw + 1.57) * cols * 0.115;
    const spotRow1 = groundStartRow + (rows - groundStartRow) * (0.30 + Math.sin(treeYaw + 1.57) * 0.15);
    const spotCol2 = centerCol + Math.cos(treeYaw + 3.14) * cols * 0.088;
    const spotRow2 = groundStartRow + (rows - groundStartRow) * (0.29 + Math.sin(treeYaw + 3.14) * 0.13);
    const spotCol3 = centerCol + Math.cos(treeYaw + 4.71) * cols * 0.105;
    const spotRow3 = groundStartRow + (rows - groundStartRow) * (0.31 + Math.sin(treeYaw + 4.71) * 0.14);

    // 1) Wide Foreground 3D Snow Ground DRAWN FIRST (z = 240 -> 95)
    const scrollGroundInt = viewMode === 'santa' ? ((hillScroll * 1.48) | 0) : 0;
    const snowFinale = finaleBlend * 0.18; // [#50] Festive champagne-rose glow across snow in Grand Finale 6/6

    for (let r = groundStartRow; r < rows; r++) {
      const depthFrac = (r - groundStartRow) / Math.max(1, rows - 1 - groundStartRow);
      const zGround = 240 - depthFrac * 145; // 240 -> 95
      const inBannerZone = (r >= rows - 7 && r <= rows - 3);

      for (let c = 0; c < cols; c++) {
        const dxNorm = (c - centerCol) / (cols * 0.30);
        const dyNorm = (depthFrac - 0.32) * 1.45;
        const radial = Math.hypot(dxNorm, dyNorm);
        const lightPool = (viewMode !== 'santa' && isOpened) ? Math.pow(Math.max(0, 1 - radial), 1.65) : 0;

        let lampPool = 0;
        if (showLamps) {
          const dL = Math.hypot((c - (lampLeftCol + 2)) / 13.0, (r - (lampBaseR + 1)) * charAspect / 11.5);
          const dR = Math.hypot((c - (lampRightCol - 2)) / 13.0, (r - (lampBaseR + 1)) * charAspect / 11.5);
          if (dL < 1) lampPool += Math.pow(1 - dL, 1.8);
          if (dR < 1) lampPool += Math.pow(1 - dR, 1.8);
        }

        const wc = c + scrollGroundInt;
        let h = (wc * 374761393 + r * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
        const pat = h % 64;

        const driftWave = Math.sin(wc * 0.055 + Math.sin(r * 0.45) * 1.8) * 0.5 + 0.5;
        const isDriftCrest = Math.abs(Math.sin(wc * 0.042 + r * 0.62)) > 0.94;

        let gid;
        if (r === groundStartRow) {
          gid = ID_TILDE;
        } else if (pat === 0 && depthFrac > 0.18) {
          gid = ID_STAR;
        } else if (isDriftCrest && pat < 38) {
          gid = ID_TILDE;
        } else if (lightPool > 0.32 || lampPool > 0.28) {
          gid = pat < 7 ? ID_PLUS : (pat < 18 ? ID_TILDE : (pat < 34 ? ID_COLON : (pat < 52 ? ID_DOT : ID_SPACE)));
        } else {
          gid = pat < 3 ? ID_PLUS : (pat < 9 ? ID_TILDE : (pat < 20 ? ID_COLON : (pat < 38 ? ID_DOT : ID_SPACE)));
        }

        let sr = 78 + depthFrac * 68 + driftWave * 22;
        let sg = 104 + depthFrac * 72 + driftWave * 22;
        let sb = 156 + depthFrac * 68 + driftWave * 16;

        // [#17, #23] Clean S-Curve Snow Footpath starting strictly BELOW Tree Skirt & protecting MERRY CHRISTMAS readability!
        if (viewMode !== 'santa' && r >= pathStartRow) {
          const pFrac = (r - pathStartRow) / Math.max(1, rows - 1 - pathStartRow);
          const pathCenter = centerCol + Math.sin(pFrac * Math.PI * 1.45 - 0.35) * (cols * 0.044 * pFrac) - pNear * 0.22 * (1 - pFrac);
          const pathHalfW = cols * (0.016 + pFrac * 0.048);
          const pDist = Math.abs(c - pathCenter);
          if (pDist < pathHalfW) {
            const stepRow = (r - pathStartRow);
            const stridePhase = stepRow % 3;
            const footSide = ((Math.floor(stepRow / 3)) & 1) === 0 ? -1 : 1;
            const footHalfSpan = pFrac > 0.5 ? 1.75 : 1.2;
            const footCenter = pathCenter + footSide * pathHalfW * (0.24 + pFrac * 0.12);
            const isHeelOrToe = (stridePhase === 1 || (stridePhase === 2 && pFrac > 0.45)) &&
              Math.abs(c - (footCenter + (stridePhase === 2 ? footSide * 0.5 : 0))) < footHalfSpan;
            if (isHeelOrToe && !inBannerZone) {
              gid = (stridePhase === 1) ? ID_COMMA : ID_DOT;
              sr = 46; sg = 64; sb = 108;
            } else {
              gid = pat < 15 ? ID_DOT : ID_SPACE;
              sr *= 0.80; sg *= 0.85; sb *= 0.94;
            }
          } else if (pDist < pathHalfW + 2.5) {
            const edgeH = h % 3;
            gid = edgeH === 0 ? ID_TILDE : (edgeH === 1 ? ID_COMMA : ID_APOS);
            sr += 24; sg += 24; sb += 24;
          }
        }

        // [#49] Light Pool for Tree & Vivid Reflective Halo on Snow for 3D Morphs ('heart', 'name', 'snowflake')
        if (lightPool > 0.02) {
          const pulse = 0.85 + 0.15 * Math.sin(time * 3.6) + audioEnergy * 0.25;
          if (activeMorph === 'heart') {
            sr += lightPool * 208 * pulse;
            sg += lightPool * 82 * pulse;
            sb += lightPool * 134 * pulse;
          } else if (activeMorph === 'name') {
            sr += lightPool * 86 * pulse;
            sg += lightPool * 56 * pulse;
            sb += lightPool * 44 * pulse;
          } else if (activeMorph === 'snowflake') {
            sr += lightPool * 28 * pulse;
            sg += lightPool * 118 * pulse;
            sb += lightPool * 158 * pulse;
          } else if (timelineSec > 4.5) {
            sr += lightPool * 116 * pulse;
            sg += lightPool * 74 * pulse;
            sb -= lightPool * 10;
          }
        }

        // [#38] 4 Rotating Multi-Color Tree Ornament Reflections orbiting smoothly on the snow with treeYaw!
        if (showTreeSpots) {
          const d0 = Math.hypot((c - spotCol0) / 9.5, (r - spotRow0) * charAspect / 8.0);
          if (d0 < 1) { const w = (1 - d0) * 0.55; sr += 255 * w; sg += 208 * w; sb += 72 * w; }
          const d1 = Math.hypot((c - spotCol1) / 9.5, (r - spotRow1) * charAspect / 8.0);
          if (d1 < 1) { const w = (1 - d1) * 0.52; sr += 255 * w; sg += 88 * w; sb += 156 * w; }
          const d2 = Math.hypot((c - spotCol2) / 9.5, (r - spotRow2) * charAspect / 8.0);
          if (d2 < 1) { const w = (1 - d2) * 0.48; sr += 56 * w; sg += 224 * w; sb += 152 * w; }
          const d3 = Math.hypot((c - spotCol3) / 9.5, (r - spotRow3) * charAspect / 8.0);
          if (d3 < 1) { const w = (1 - d3) * 0.50; sr += 255 * w; sg += 142 * w; sb += 52 * w; }
        }

        if (lampPool > 0.01) {
          sr += lampPool * 135;
          sg += lampPool * 92;
          sb += lampPool * 24;
        }

        // [#29] Dynamic firework flash spill across foreground snow ground
        for (let f = 0; f < 4; f++) {
          const fl = fwFlashLights[f];
          if (fl.life <= 0.01) continue;
          const dc = Math.abs(c - fl.col);
          if (dc >= fwRadiusCols) continue;
          const fall = 1 - dc / fwRadiusCols;
          const w = fall * fall * 0.24 * fl.life * (0.65 + 0.35 * (1 - depthFrac));
          sr += fl.r * w;
          sg += fl.g * w;
          sb += fl.b * w;
        }

        // [#50] Grand Finale warm golden-rose atmosphere over foreground snow
        if (snowFinale > 0.004) {
          sr = sr * (1 - snowFinale) + 248 * snowFinale;
          sg = sg * (1 - snowFinale) + 188 * snowFinale;
          sb = sb * (1 - snowFinale) + 168 * snowFinale;
        }

        const idx = r * cols + c;
        if (zGround <= zBuf[idx]) {
          zBuf[idx] = zGround;
          charBuf[idx] = gid;
          rBuf[idx] = Math.min(255, Math.max(0, sr)) | 0;
          gBuf[idx] = Math.min(255, Math.max(0, sg)) | 0;
          bBuf[idx] = Math.min(255, Math.max(0, sb)) | 0;
        }
      }
    }

    // [#29] Tiny Curved Arctic Fox Footprints leading from left fence toward the sitting Arctic Fox (on snow ground!)
    if (viewMode !== 'santa' && isOpened && timelineSec > 9.4 && lastFoxProjC > 4 && lastFoxProjR >= groundStartRow) {
      const fx0 = Math.max(4, lampLeftCol + 5);
      const fy0 = groundStartRow + 1;
      for (let step = 0; step < 6; step++) {
        const t = (step + 0.5) / 6.5;
        const arc = Math.sin(t * Math.PI) * 2.2;
        const fc = Math.round(fx0 + (lastFoxProjC - fx0) * t);
        const fr = Math.round(fy0 + (lastFoxProjR - fy0) * t + arc);
        if (fc >= 1 && fc < cols - 1 && fr >= groundStartRow && fr < rows - 1) {
          const idx = fr * cols + fc;
          if (zBuf[idx] >= 95) {
            charBuf[idx] = (step & 1) === 0 ? ID_COLON : ID_DOT;
            rBuf[idx] = 62; gBuf[idx] = 82; bBuf[idx] = 128;
          }
        }
      }
    }

    // 2) [#21, #22, #24, #26, #49] Frozen Reflective Pond (z = 94.5, cleanly inside snow ground & locked pond-local hash!)
    const pondSpan = cols + 100;
    const pondBaseFrac = cssW < 640 ? 0.80 : 0.885;
    const pondCX = viewMode === 'santa'
      ? ((((cols * pondBaseFrac - pNear - hillScroll * 0.92) % pondSpan) + pondSpan) % pondSpan - 40)
      : (cols * pondBaseFrac - pNear);
    const pondRx = cssW < 640 ? Math.max(9, cols * 0.145) : Math.max(12, cols * 0.105);
    const pondRy = Math.max(2.6, rows * 0.045);
    // [#22] Keep upper shore inside snow ground so pond never slices upward into nearHillRow!
    const pondCY = Math.min(rows - pondRy - 2.2, groundStartRow + pondRy + 0.6);
    lastPondCX = pondCX; lastPondCY = pondCY; lastPondRx = pondRx; lastPondRy = pondRy;

    // [#21, #26] Precompute Pier & Storm Lantern coordinates BEFORE pond loop so lantern reflects right onto the ice!
    const pierStartC = Math.max(showLamps ? (lampRightCol + 5) : 3, Math.round(pondCX - pondRx - 2));
    const pierR = Math.round(pondCY);
    const hasPier = (viewMode !== 'santa' && pierStartC > 2 && pierStartC + 5 < cols - 1 && pierR > 2 && pierR < rows - 2);
    const pierLanSway = snowWindBoost > 0.3 ? Math.round(Math.sin(time * 5.0) * 0.5) : 0;
    const pierLanC = pierStartC + 4 + pierLanSway;

    const pMinC = Math.max(0, Math.floor(pondCX - pondRx - 1));
    const pMaxC = Math.min(cols - 1, Math.ceil(pondCX + pondRx + 1));
    const pMinR = Math.max(0, Math.floor(pondCY - pondRy));
    const pMaxR = Math.min(rows - 2, Math.ceil(pondCY + pondRy));

    if (pMinC < pMaxC) {
      for (let c = pMinC; c <= pMaxC; c++) {
        pondFwR[c] = 0; pondFwG[c] = 0; pondFwB[c] = 0;
      }
      for (let i = 0; i < fireworkSparks.length; i += 4) {
        const sp = fireworkSparks[i];
        const sc = Math.round(sp.x);
        if (sc >= pMinC && sc <= pMaxC && sp.y < pondCY) {
          const w = sp.life * 0.55;
          pondFwR[sc] += sp.r * w; pondFwG[sc] += sp.g * w; pondFwB[sc] += sp.b * w;
          if (sc > pMinC) { pondFwR[sc - 1] += sp.r * w * 0.5; pondFwG[sc - 1] += sp.g * w * 0.5; pondFwB[sc - 1] += sp.b * w * 0.5; }
          if (sc < pMaxC) { pondFwR[sc + 1] += sp.r * w * 0.5; pondFwG[sc + 1] += sp.g * w * 0.5; pondFwB[sc + 1] += sp.b * w * 0.5; }
        }
      }

      // [#24] Zero-GC Pre-lookup for Shooting Star & Polar Express Reflections on the Pond!
      let pondMetC = -999, pondMetWarm = true;
      for (let i = 0; i < shootingStars.length; i++) {
        const ss = shootingStars[i];
        if (ss.x >= pMinC - 4 && ss.x <= pMaxC + 4) {
          pondMetC = ss.x; pondMetWarm = ss.warmTint;
          break;
        }
      }
      const trainHeadRefC = polarTrain.active ? Math.round(polarTrain.x) : -999;
      const pondMorphDim = (morphBackdropDim && viewMode === 'all') ? 0.58 : 1.0; // [#49]
      const treeReflPulse = 0.72 + 0.28 * Math.sin(time * 3.1) + audioEnergy * 0.35;

      for (let r = pMinR; r <= pMaxR; r++) {
        const dy = (r - pondCY) / pondRy;
        const dy2 = dy * dy;
        const localR = Math.round(r - pondCY);
        for (let c = pMinC; c <= pMaxC; c++) {
          const dx = (c - pondCX) / pondRx;
          const d2 = dx * dx + dy2;
          if (d2 > 1.0) continue;

          if (d2 > 0.78) {
            // [#22] Soft icy-cyan -> snowy-white shore blend (0.78..1.0)
            const sf = (d2 - 0.78) / 0.22;
            const edgeGid = dy > 0.2 ? ID_TILDE : ((c & 1) === 0 ? ID_MINUS : ID_COMMA);
            putCell(c, r, 94.5, edgeGid,
              (138 + 94 * sf) * pondMorphDim,
              (198 + 46 * sf) * pondMorphDim,
              (232 + 23 * sf) * pondMorphDim);
            continue;
          }

          const ripple = Math.sin((c - pondCX) * 0.26 + time * 2.5 + r * 1.7) * 0.5 + 0.5;
          const vRef = Math.max(0.05, Math.min(0.95, 0.25 + ripple * 0.55 + dx * 0.15));
          sampleAuroraRgb(vRef);
          const reflMul = 0.54 + ripple * 0.20;
          let ir = 18 + auroraColOut.r * reflMul;
          let ig = 38 + auroraColOut.g * reflMul;
          let ib = 68 + auroraColOut.b * reflMul;

          // Shimmering Crescent Moon reflection column
          const moonShimmer = Math.sin(time * 2.8 + r * 2.2) * 2.1;
          const moonDist = Math.abs(c - (currentMoonCol + moonShimmer));
          if (moonDist < 4.8) {
            const mw = (1 - moonDist / 4.8) * (0.68 + ripple * 0.32);
            ir += 250 * mw; ig += 245 * mw; ib += 215 * mw;
          }

          // Right Vintage Street Lamp warm amber shimmer near left shore of pond
          if (showLamps) {
            const lampDist = Math.abs(c - (lampRightCol - 2));
            if (lampDist < 12) {
              const lw = Math.pow(1 - lampDist / 12, 1.45) * (0.52 + 0.48 * Math.sin(time * 3.4 + r * 2.5)) * 0.65;
              ir += 255 * lw; ig += 204 * lw; ib += 102 * lw;
            }
          }

          // [#26] Vertical golden storm lantern shimmer column directly below wooden pier lantern!
          if (hasPier && r >= pierR) {
            const pDist = Math.abs(c - pierLanC);
            if (pDist < 2.6) {
              const pw = (1 - pDist / 2.6) * (0.62 + 0.38 * ripple) * 0.85;
              ir += 255 * pw; ig += 212 * pw; ib += 108 * pw;
            }
          }

          // [#24] Shooting Star & Polar Express golden window reflections across pond ice!
          if (pondMetC > -900) {
            const md = Math.abs(c - pondMetC);
            if (md < 5.5) {
              const mw = (1 - md / 5.5) * 0.58 * (0.6 + 0.4 * ripple);
              ir += 255 * mw; ig += (pondMetWarm ? 232 : 246) * mw; ib += (pondMetWarm ? 168 : 255) * mw;
            }
          }
          if (polarTrain.active && c <= trainHeadRefC + 4 && c >= trainHeadRefC - 26) {
            const tw = 0.42 * (0.55 + 0.45 * ripple);
            ir += 255 * tw; ig += 206 * tw; ib += 108 * tw;
          }

          // Main 3D Tree / Morph reflection band along left edge of ice (dx < -0.15)
          if (isOpened && viewMode !== 'santa' && dx < -0.15) {
            const tw = Math.min(1, (-0.15 - dx) / 0.65) * 0.38 * treeReflPulse * (0.7 + 0.3 * ripple);
            if (activeMorph === 'heart') {
              ir += 255 * tw * 1.15;
              ig += (122 + 54 * ripple) * tw;
              ib += (176 - 24 * ripple) * tw;
            } else if (activeMorph === 'name') {
              ir += 255 * tw; ig += 116 * tw; ib += 174 * tw;
            } else if (activeMorph === 'snowflake') {
              ir += 70 * tw; ig += 210 * tw; ib += 255 * tw;
            } else {
              ir += (64 + 140 * ripple) * tw;
              ig += (210 + 20 * ripple) * tw;
              ib += (120 - 30 * ripple) * tw;
            }
          }

          // Live Firework reflection vertically mirrored on the ice
          const fwR = pondFwR[c], fwG = pondFwG[c], fwB = pondFwB[c];
          if (fwR > 1 || fwG > 1 || fwB > 1) {
            const fRip = 0.65 + 0.35 * ripple;
            ir += fwR * fRip; ig += fwG * fRip; ib += fwB * fRip;
          }

          const crack1 = Math.abs((dy - 0.12) - (dx + 0.25) * 0.75) < 0.085 && dx > -0.58 && dx < 0.12;
          const crack2 = Math.abs((dy + 0.18) + (dx - 0.15) * 0.62) < 0.080 && dx > -0.10 && dx < 0.62;
          const crack3 = Math.abs(dy - 0.34) < 0.075 && dx > -0.32 && dx < 0.28;
          const moonGlint = Math.sin(dx * 5.0 - time * 1.1);

          // [#22] Pond-local hash prevents surface sparkle swimming during horizontal parallax!
          const localC = Math.round(c - pondCX);
          let h = (localC * 374761393 + localR * 668265263) | 0;
          h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;

          let gid;
          if (crack1 || crack2 || crack3) {
            gid = crack1 ? ID_SLASH : (crack2 ? ID_BSLASH : ID_UNDER);
            ir = 208; ig = 242; ib = 255;
          } else if (moonGlint > 0.86 && (h % 7 === 0)) {
            gid = (h & 1) === 0 ? ID_STAR : ID_PLUS;
            ir = 248; ig = 252; ib = 255;
          } else {
            gid = (moonDist < 2.0 && ripple > 0.55) ? ID_EQ
              : ((h % 29 === 0) ? ID_STAR
              : (ripple > 0.64 ? ID_EQ : (ripple > 0.32 ? ID_TILDE : ID_MINUS)));
          }
          putCell(c, r, 94.5, gid, ir * pondMorphDim, ig * pondMorphDim, ib * pondMorphDim);
        }
      }
    }

    // 3) [#21, #27, #28] Low Wooden Fence (z = 122) + Icicles (122.1) + North Pole Signpost (z = 120) + European Street Lamps (z = 118)
    if (showLamps) {
      const fenceSegments = [
        [lampLeftCol + 2, Math.round(cols * 0.35 - pNear)],
        [Math.round(cols * 0.62 - pNear), lampRightCol - 2]
      ];
      for (let seg = 0; seg < 2; seg++) {
        const c0 = Math.max(1, fenceSegments[seg][0]);
        const c1 = Math.min(cols - 2, fenceSegments[seg][1]);
        for (let fc = c0; fc <= c1; fc++) {
          const rel = (fc - c0) % 5;
          const isPost = (rel === 0) || fc === c1;
          if (isPost) {
            putCell(fc, lampBaseR, 122, ID_PIPE, 106, 80, 66);
            putCell(fc, lampBaseR - 1, 122, ID_PIPE, 122, 94, 78);
            putCell(fc, lampBaseR - 2, 122, ID_TILDE, 228, 242, 255);
          } else {
            putCell(fc, lampBaseR - 1, 122.2, ID_EQ, 124, 96, 80);
            putCell(fc, lampBaseR, 122.2, ID_MINUS, 104, 78, 64);
            if ((fc & 1) === 0) {
              putCell(fc, lampBaseR - 2, 122.2, ID_APOS, 216, 234, 252);
            }
            const isSwagLow = (rel === 2 || rel === 3);
            const gRow = isSwagLow ? lampBaseR : (lampBaseR - 1);
            const bulbOn = isSwagLow && (((fc + Math.floor(time * 2.2)) & 3) === 0 || (rel === 2 && Math.sin(time * 3.4 + fc) > 0.25));
            if (bulbOn) {
              const tw = 0.78 + 0.22 * Math.sin(time * 4.5 + fc * 1.3);
              putCell(fc, gRow, 122, ID_STAR, 255 * tw, 218 * tw, 106 * tw);
            } else {
              putCell(fc, gRow, 122, isSwagLow ? ID_V : ID_TILDE, 32, 136, 62);
            }
            // [#27] Delicate hanging icicles along top fence rail (z = 122.1)
            if (rel === 1 || rel === 4) {
              putCell(fc, lampBaseR, 122.1, rel === 1 ? ID_APOS : ID_COMMA, 198, 236, 255);
            }
          }
        }
      }

      // [#28] Mini North Pole Wooden Signpost 5 cols left of Left Street Lamp (z = 120)
      if (cols >= 120) {
        const signC = lampLeftCol - 5;
        if (signC >= 3 && signC < cols - 3) {
          putCell(signC, lampBaseR - 4, 120, ID_TILDE, 232, 244, 255);
          for (let k = 0; k <= 3; k++) {
            putCell(signC, lampBaseR - k, 120, ID_PIPE, 126, 88, 58);
          }
          // Upper board pointing left '<=' & lower board pointing right '=>'
          putCell(signC - 2, lampBaseR - 3, 120, CHAR_TO_ID['<'], 186, 134, 88);
          putCell(signC - 1, lampBaseR - 3, 120, ID_EQ, 178, 126, 82);
          putCell(signC + 1, lampBaseR - 2, 120, ID_EQ, 178, 126, 82);
          putCell(signC + 2, lampBaseR - 2, 120, ID_GT, 186, 134, 88);
        }
      }

      const lampCols = [lampLeftCol, lampRightCol];
      const lampH = Math.max(6, Math.min(9, Math.round(rows * 0.09)));
      const bowHeightOff = Math.max(3, Math.round(lampH * 0.60));

      for (let s = 0; s < 2; s++) {
        const lc = lampCols[s];
        const dir = s === 0 ? 1 : -1;
        if (lc < 3 || lc >= cols - 3) continue;

        putCell(lc - 1, lampBaseR, 118, ID_EQ, 88, 98, 118);
        putCell(lc, lampBaseR, 118, ID_PLUS, 112, 122, 144);
        putCell(lc + 1, lampBaseR, 118, ID_EQ, 88, 98, 118);

        for (let k = 1; k < lampH; k++) {
          putCell(lc, lampBaseR - k, 118, ID_PIPE, 96, 108, 130);
        }

        const bowR = lampBaseR - bowHeightOff;
        putCell(lc - 1, bowR, 117.8, ID_EQ, customBowRgb[0] * 0.85, customBowRgb[1] * 0.85, customBowRgb[2] * 0.85);
        putCell(lc, bowR, 117.8, ID_STAR, customBowRgb[0], customBowRgb[1], customBowRgb[2]);
        putCell(lc + 1, bowR, 117.8, ID_EQ, customBowRgb[0] * 0.85, customBowRgb[1] * 0.85, customBowRgb[2] * 0.85);

        const topR = lampBaseR - lampH;
        putCell(lc, topR, 118, ID_PLUS, 116, 128, 152);
        putCell(lc + dir, topR - 1, 118, dir > 0 ? ID_SLASH : ID_BSLASH, 126, 138, 162);
        // [#27] Hanging icicles right beneath curved lamp bracket (z = 118.2)
        putCell(lc + dir, topR, 118.2, ID_APOS, 198, 236, 255);
        putCell(lc - dir, topR + 1, 118.2, ID_COMMA, 184, 224, 248);

        const headC = lc + dir * 2;
        const flk = 0.92 + 0.08 * Math.sin(time * 4.8 + s * 2.5);
        putCell(headC, topR - 1, 118, ID_CARET, 228, 240, 255);
        if (putCell(headC, topR, 117.5, ID_AT, 255 * flk, 214 * flk, 118 * flk)) {
          emitBloom(headC, topR, 255, 214, 118, 2.4, 0.72 * flk);
        }
        putCell(headC, topR + 1, 118, ID_STAR, 255 * flk, 204 * flk, 102 * flk);
      }
    }

    // [#25] 2 Pairs of Mini Footpath Guide Lantern Posts at depthFrac 0.35 & 0.70 (z = 115, desktop/tablet only)
    if (viewMode !== 'santa' && cssW >= 640 && pathStartRow < rows - 4) {
      const pairFracs = [0.35, 0.70];
      for (let p = 0; p < 2; p++) {
        const pf = pairFracs[p];
        const pr = Math.round(pathStartRow + (rows - 1 - pathStartRow) * pf);
        if (pr < pathStartRow + 1 || pr >= rows - 2) continue;
        const pCenter = centerCol + Math.sin(pf * Math.PI * 1.45 - 0.35) * (cols * 0.044 * pf) - pNear * 0.22 * (1 - pf);
        const pHalfW = cols * (0.016 + pf * 0.048);
        const postH = p === 0 ? 2 : 3;
        for (let side = -1; side <= 1; side += 2) {
          const pc = Math.round(pCenter + side * (pHalfW + 3.2));
          if (pc < 2 || pc >= cols - 2) continue;
          for (let h = 0; h < postH - 1; h++) {
            putCell(pc, pr - h, 115, ID_PIPE, 112, 82, 56);
          }
          const lFlk = 0.88 + 0.12 * Math.sin(time * 4.1 + p * 2.1 + side);
          if (putCell(pc, pr - (postH - 1), 115, ID_STAR, 255 * lFlk, 214 * lFlk, 118 * lFlk)) {
            emitBloom(pc, pr - (postH - 1), 255, 214, 118, 1.2, 0.38 * lFlk);
          }
        }
      }
    }

    // 4) [#20, #26] Mini Wooden Pier + Hanging Storm Lantern (z = 86..85.5) & Corner Frosted Reeds + [#30] 18 Warm Fireflies (z = 84)
    if (viewMode !== 'santa') {
      if (hasPier) {
        for (let pc = pierStartC; pc <= pierStartC + 5; pc++) {
          putCell(pc, pierR, 86, ID_EQ, 138, 92, 62);
        }
        const postCols = [pierStartC + 1, pierStartC + 4];
        for (let p = 0; p < 2; p++) {
          const pc = postCols[p];
          putCell(pc, pierR - 1, 86, ID_TILDE, 228, 242, 255);
          putCell(pc, pierR, 86, ID_PIPE, 124, 80, 52);
          putCell(pc, pierR + 1, 86, ID_PIPE, 96, 62, 42);
        }
        // [#26] Warm Storm Lantern hung from outer pier piling (sways gently in strong wind, z = 85.5)
        const sFlk = 0.90 + 0.10 * Math.sin(time * 4.6 + 1.2);
        putCell(pierStartC + 4, pierR - 2, 85.5, ID_CARET, 152, 128, 98);
        if (putCell(pierLanC, pierR - 1, 85.5, ID_STAR, 255 * sFlk, 218 * sFlk, 116 * sFlk)) {
          emitBloom(pierLanC, pierR - 1, 255, 218, 116, 1.35, 0.44 * sFlk);
        }
      }

      if (cols >= 120) {
        const cornerClusters = [
          0.015, 0.032, 0.052, 0.070,
          0.930, 0.948, 0.968, 0.985
        ];
        const windBend = snowWindBoost > 0.1 ? Math.round(Math.sin(time * 5.2) * Math.min(1, snowWindBoost) + snowWindBoost * 0.7) : 0;
        for (let k = 0; k < cornerClusters.length; k++) {
          const baseC = Math.round(cols * cornerClusters[k]);
          const stalkH = 3 + (k % 3);
          const leanBase = (k < 4 ? 1 : -1) * ((k & 1) === 0 ? 1 : 0);
          for (let h = 0; h < stalkH; h++) {
            const rr = rows - 1 - h;
            const bendOff = h >= 2 ? (leanBase + windBend) : 0;
            const cc = baseC + bendOff;
            if (cc < 0 || cc >= cols || rr < 1) continue;
            const isTip = (h === stalkH - 1);
            if (isTip) {
              putCell(cc, rr, 86, (k & 1) === 0 ? ID_STAR : ID_APOS, 220, 242, 255);
            } else {
              const gid = bendOff > 0 ? ID_SLASH : (bendOff < 0 ? ID_BSLASH : ID_PIPE);
              putCell(cc, rr, 86, gid, 92 + h * 10, 68 + h * 8, 52 + h * 6);
            }
          }
        }
      }

      // [#30] 18 Warm Winter Fireflies drifting in soft sin/cos loops around lamps & corner reeds (z = 84, audio-reactive!)
      const ffBoost = 0.72 + audioEnergy * 0.55;
      for (let i = 0; i < winterFireflies.length; i++) {
        const ff = winterFireflies[i];
        let ax, ay;
        if (ff.anchor === 0) {
          if (!showLamps) continue;
          ax = lampLeftCol + 1; ay = lampBaseR - 4;
        } else if (ff.anchor === 1) {
          if (!showLamps) continue;
          ax = lampRightCol - 1; ay = lampBaseR - 4;
        } else if (ff.anchor === 2) {
          if (cols < 120) continue;
          ax = cols * 0.045; ay = rows - 4;
        } else {
          if (cols < 120) continue;
          ax = cols * 0.955; ay = rows - 4;
        }
        const fx = Math.round(ax + Math.sin(time * ff.spdX + ff.phaseX) * ff.radX);
        const fy = Math.round(ay + Math.cos(time * ff.spdY + ff.phaseY) * ff.radY);
        const pulse = (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.8 + ff.phaseX * 2), 1.6)) * ffBoost;
        if (pulse < 0.30) continue;
        const gid = pulse > 0.88 ? ID_PLUS : (pulse > 0.58 ? ID_APOS : ID_DOT);
        const fr = ff.pink ? 255 : 255;
        const fg = ff.pink ? 172 : 234;
        const fb = ff.pink ? 208 : 162;
        putCell(fx, fy, 84, gid, Math.min(255, fr * pulse), Math.min(255, fg * pulse), Math.min(255, fb * pulse));
      }
    }
  }

  // 2-Phase Fireworks with 3 Shapes ('sphere', 'heart', 'doubleRing') + Grand Finale 6/6 Automatic Heart Salvos!
  const FW_PALETTES = [
    [[255, 58, 80], [255, 220, 88]],
    [[68, 248, 128], [255, 250, 224]],
    [[255, 95, 182], [255, 222, 136]],
    [[96, 220, 255], [255, 255, 255]],
    [[255, 208, 66], [255, 102, 58]]
  ];

  function pickFireworkShape() {
    fireworkShapeCycle = (fireworkShapeCycle + 1) % 5;
    if (fireworkShapeCycle === 0 || fireworkShapeCycle === 3) return 'heart';
    if (fireworkShapeCycle === 1 || fireworkShapeCycle === 4) return 'doubleRing';
    return 'sphere';
  }

  function launchFireworkShell(targetCol, targetRow, forcedShape, isAccent) {
    let launchCol = targetCol;
    if (launchCol === undefined) {
      if (viewMode === 'all') {
        launchCol = Math.random() < 0.5
          ? cols * (0.09 + Math.random() * 0.21)
          : cols * (0.70 + Math.random() * 0.21);
      } else {
        launchCol = cols * (0.14 + Math.random() * 0.72);
      }
    }
    const cIdx = Math.max(0, Math.min(cols - 1, Math.round(launchCol)));
    const startY = midHillRow[cIdx] + 5; // Occluded behind Mid Hill (z=600) until cresting!
    const apexY = targetRow !== undefined
      ? Math.max(4, Math.min(alpineRidgeRow[cIdx] - 3, targetRow))
      : rows * (0.12 + Math.random() * 0.21);

    const distY = Math.max(8, startY - apexY);
    const gravity = 28.0;
    const vy0 = -Math.sqrt(2 * gravity * distY);
    const flightTime = Math.abs(vy0) / gravity;
    const vx0 = targetCol !== undefined
      ? ((targetCol - launchCol) / Math.max(0.4, flightTime))
      : (Math.random() - 0.5) * 8.0;

    const shape = forcedShape || pickFireworkShape();
    fireworkShells.push({
      x: launchCol,
      y: startY,
      vx: vx0,
      vy: vy0,
      gravity,
      apexY,
      shape,
      isAccent: Boolean(isAccent),
      palette: shape === 'heart'
        ? [[255, 76, 138], [255, 224, 132]]
        : FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)],
      trail: []
    });
  }

  function explodeFirework(x, y, palette, shapeType, isAccent) {
    emitBloom(Math.round(x), Math.round(y), 255, 242, 200, 2.8, 0.85);
    if (callbacks.onFireworkBurst) {
      callbacks.onFireworkBurst(shapeType, Boolean(isAccent));
    }

    // [#29] Record firework flash into 4-slot Zero-GC buffer to illuminate Alpine peaks & foreground snow!
    const fSlot = fwFlashLights[fwFlashCursor];
    fwFlashCursor = (fwFlashCursor + 1) & 3;
    fSlot.col = Math.round(x);
    fSlot.life = 1.0;
    if (shapeType === 'heart') {
      fSlot.r = 255; fSlot.g = 118; fSlot.b = 172;
    } else if (shapeType === 'doubleRing') {
      fSlot.r = 255; fSlot.g = 166; fSlot.b = 162;
    } else {
      const p0 = palette[0];
      fSlot.r = p0[0]; fSlot.g = p0[1]; fSlot.b = p0[2];
    }

    if (shapeType === 'heart') {
      // Parametric 2D Heart Firework (outer dense contour + inner 55% rose/champagne contour, aspect-corrected!)
      const heartColors = [[255, 72, 138], [255, 134, 188], [255, 226, 132]];
      for (let layer = 0; layer < 2; layer++) {
        const count = layer === 0 ? 58 : 28;
        const speedScale = layer === 0 ? 1.55 : 0.86;
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const st = Math.sin(t);
          const hx = 16 * st * st * st;
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const jitter = 0.94 + Math.random() * 0.12;
          const col = heartColors[(i + layer) % heartColors.length];
          fireworkSparks.push({
            x,
            y,
            vx: hx * speedScale * jitter * charAspect * 1.05,
            vy: hy * speedScale * jitter * 1.05,
            r: col[0],
            g: col[1],
            b: col[2],
            life: 1.0,
            decay: 0.30 + Math.random() * 0.16,
            twinkle: Math.random() * Math.PI * 2,
            gravMul: 0.42
          });
        }
      }
      return;
    }

    if (shapeType === 'doubleRing') {
      // Concentric Double-Ring Firework: Outer Pastel Pink + Inner 56% Champagne Gold
      const outerCount = 48;
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
        const spd = 27 + Math.random() * 3.5;
        fireworkSparks.push({
          x,
          y,
          vx: Math.cos(angle) * spd * charAspect,
          vy: Math.sin(angle) * spd,
          r: 255, g: 108, b: 178,
          life: 1.0,
          decay: 0.34 + Math.random() * 0.15,
          twinkle: Math.random() * Math.PI * 2,
          gravMul: 0.58
        });
      }
      const innerCount = 34;
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
        const spd = 15.5 + Math.random() * 2.0; // ~56% of outer speed
        fireworkSparks.push({
          x,
          y,
          vx: Math.cos(angle) * spd * charAspect,
          vy: Math.sin(angle) * spd,
          r: 255, g: 224, b: 112,
          life: 1.0,
          decay: 0.32 + Math.random() * 0.16,
          twinkle: Math.random() * Math.PI * 2,
          gravMul: 0.58
        });
      }
      return;
    }

    // Classic 360° Sphere Burst
    const count = 76 + Math.floor(Math.random() * 26);
    for (let i = 0; i < count; i++) {
      const ring = (i % 4 === 0) ? 0.56 : 1.0;
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.09;
      const speed = (17 + Math.random() * 24) * ring;
      const col = palette[i % palette.length];
      fireworkSparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed * charAspect,
        vy: Math.sin(angle) * speed,
        r: col[0],
        g: col[1],
        b: col[2],
        life: 1.0,
        decay: 0.34 + Math.random() * 0.24,
        twinkle: Math.random() * Math.PI * 2,
        gravMul: 1.0
      });
    }
  }

  function updateAndDrawFireworks(dt, time) {
    // [#29] Decay dynamic firework flash slots over 0.45s
    for (let f = 0; f < 4; f++) {
      if (fwFlashLights[f].life > 0) {
        fwFlashLights[f].life = Math.max(0, fwFlashLights[f].life - dt / 0.45);
      }
    }

    // Process Grand Finale 6/6 & choreography scheduled firework salvos in ALL view modes!
    for (let i = finaleSalvoTimers.length - 1; i >= 0; i--) {
      const sv = finaleSalvoTimers[i];
      sv.delay -= dt;
      if (sv.delay <= 0) {
        launchFireworkShell(cols * sv.xFrac, rows * sv.yFrac, sv.shape || 'heart', true);
        finaleSalvoTimers.splice(i, 1);
      }
    }

    if (isOpened && viewMode !== 'tree') {
      nextFireworkTimer -= dt;
      if (nextFireworkTimer <= 0 && fireworkShells.length < 3) {
        nextFireworkTimer = viewMode === 'santa' ? (1.1 + Math.random() * 1.5) : (1.8 + Math.random() * 2.3);
        launchFireworkShell();
      }
    }

    for (let i = fireworkShells.length - 1; i >= 0; i--) {
      const sh = fireworkShells[i];
      sh.trail.unshift({ x: sh.x, y: sh.y });
      if (sh.trail.length > 10) sh.trail.pop();

      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += sh.gravity * dt;

      const sc = Math.round(sh.x);
      const sr = Math.round(sh.y);
      if (putCell(sc, sr, 650, ID_AT, 255, 245, 200)) {
        emitBloom(sc, sr, 190, 145, 80, 1.5, 0.55);
      }

      for (let t = 0; t < sh.trail.length; t++) {
        const tp = sh.trail[t];
        const fade = 1 - (t + 1) / (sh.trail.length + 1);
        const gid = t < 2 ? ID_STAR : (t < 5 ? ID_PLUS : (t < 8 ? ID_COLON : ID_DOT));
        putCell(Math.round(tp.x), Math.round(tp.y), 652, gid, 255 * fade, 188 * fade, 92 * fade);
      }

      if (sh.vy >= -1.2 || sh.y <= sh.apexY) {
        explodeFirework(sh.x, sh.y, sh.palette, sh.shape, sh.isAccent);
        fireworkShells.splice(i, 1);
      }
    }

    for (let i = fireworkSparks.length - 1; i >= 0; i--) {
      const sp = fireworkSparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const drag = Math.pow(0.28, dt);
      sp.vx *= drag;
      sp.vy = sp.vy * drag + 6.2 * (sp.gravMul || 1.0) * dt;
      sp.life -= sp.decay * dt;

      if (sp.life <= 0) {
        fireworkSparks.splice(i, 1);
        continue;
      }

      const tw = 0.74 + 0.26 * Math.sin(time * 20 + sp.twinkle);
      const lv = sp.life * tw;
      const gid = sp.life > 0.78 ? ID_AT
        : (sp.life > 0.56 ? ID_STAR
        : (sp.life > 0.36 ? ID_PLUS
        : (sp.life > 0.18 ? ID_COLON : ID_DOT)));

      const c = Math.round(sp.x);
      const r = Math.round(sp.y);
      // [#14] Fireworks sparks at z = 640 (behind mid hills 600, Cabin 580, near hills 500; in front of Alps 720 & Mist 660!)
      if (putCell(c, r, 640, gid, sp.r * lv, sp.g * lv, sp.b * lv) && sp.life > 0.78 && (i % 5 === 0)) {
        emitBloom(c, r, sp.r, sp.g, sp.b, 1.4, 0.38);
      }
    }
  }

  function updateAndDrawFullScreenSnow(dt, time) {
    snowWindBoost = Math.max(0, snowWindBoost - dt * 0.55);
    // [#47] Layer-weighted parallax snow shift + natural gentle alternating breeze when calm!
    const deltaParallaxNorm = parallaxNorm - prevParallaxNorm;
    prevParallaxNorm = parallaxNorm;
    const gentleBreeze = snowWindBoost < 0.05 ? Math.sin(time * 0.35) * 0.012 : 0;
    const windX = snowWindBoost * 0.42 + gentleBreeze;

    for (let i = 0; i < fullScreenSnow.length; i++) {
      const f = fullScreenSnow[i];

      if (f.landTimer > 0) {
        f.landTimer += dt;
        if (f.landTimer >= 0.28) {
          f.landTimer = 0;
          f.ny = -0.02;
          f.nx = Math.random();
          f.landNy = 0.81 + Math.random() * 0.17;
          continue;
        }
        const fade = 1 - f.landTimer / 0.28;
        const c = (f.nx * cols) | 0;
        const r = (f.ny * rows) | 0;
        const gid = f.landTimer < 0.14 ? ID_STAR : ID_PLUS;
        putCell(c, r, 11, gid, 255 * fade, 252 * fade, 255 * fade);
        continue;
      }

      const turbY = snowWindBoost > 0.05 ? Math.sin(time * 7 + i) * snowWindBoost * 0.09 : 0;
      f.ny += (f.vy + turbY) * dt;
      f.nx += (f.vx + windX * (0.5 + f.layer * 0.45) + Math.sin(time * 1.4 + f.swayPhase) * f.swayAmp) * dt
            - deltaParallaxNorm * (0.04 + f.layer * 0.05);

      if (f.nx > 1.02) f.nx -= 1.04;
      if (f.nx < -0.02) f.nx += 1.04;

      if (f.layer === 2 && f.ny >= f.landNy) {
        // [#47] Only settle onto open snow/ice (zBuf >= 94.5) — NEVER land on gifts, tree, Fox, Snowman, or MERRY CHRISTMAS!
        const lc = Math.max(0, Math.min(cols - 1, (f.nx * cols) | 0));
        const lr = Math.max(0, Math.min(rows - 1, (f.landNy * rows) | 0));
        if (zBuf[lr * cols + lc] >= 94.5) {
          f.ny = f.landNy;
          f.landTimer = 0.001;
        } else if (f.ny > 1.02) {
          f.ny = -0.02;
          f.nx = Math.random();
        }
      } else if (f.ny > 1.02) {
        f.ny = -0.02;
        f.nx = Math.random();
      }

      const c = (f.nx * cols) | 0;
      const r = (f.ny * rows) | 0;

      if (f.layer === 0) {
        putCell(c, r, 760, ID_DOT, 112, 138, 178);
      } else if (f.layer === 1) {
        putCell(c, r, 215, (i % 3 === 0) ? ID_PLUS : ID_COLON, 196, 222, 250);
      } else {
        putCell(c, r, 12, ID_STAR, 248, 252, 255);
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. REDESIGNED 3D CHRISTMAS TREE:
        - Watertight Opaque Dark Inner Cone (0.70 * maxReach)
        - 14 Tiered Pine Whorls with Inter-Tier Shadow Gaps & Snow Tips
        - Large Outset High-Contrast 3D Baubles with Gold Hanger Caps
        - 1,120-Point Spiraling Chasing Multi-Color LED Garland
        - Geometric 5-Pointed Star Polygon Topper + 8 Starburst Rays
        - Stationary Ground-Anchored 3D Gift Boxes with Contact Shadows!
  ------------------------------------------------------------------------ */
  const treeBranchPts = [];
  const garlandPts = [];
  const baubles3D = [];
  const bells3D = [];
  const fairyLights3D = [];
  const giftBoxes3D = [];
  const snowmanPts = [];
  const foxPts = [];
  const MAX_CUSTOM_ORNAMENTS = 24;
  const customOrnaments3D = [];
  const userWishStars3D = [];

  function treeMaxReachAt(hFrac) {
    return Math.pow(Math.max(0.015, 1 - hFrac * 0.925), 0.85) * 0.94;
  }

  function build3DTreeGeometry() {
    treeBranchPts.length = 0;
    garlandPts.length = 0;
    baubles3D.length = 0;
    bells3D.length = 0;
    fairyLights3D.length = 0;
    giftBoxes3D.length = 0;

    // 1) [#21, #26] 14 Distinct Lush Tiered Pine Whorls cleared above Tree Skirt + Layered Snow Patches!
    const numWhorls = 14;
    for (let w = 0; w < numWhorls; w++) {
      const hFrac = 0.082 + (w / (numWhorls - 1)) * 0.868; // 0.082 -> 0.95 (bottom boughs float cleanly above red skirt!)
      const yWhorl = hFrac * 1.94;
      const maxReach = treeMaxReachAt(hFrac);
      const numBranches = Math.round(26 - hFrac * 14); // 26 lush boughs at base -> 12 near apex
      const whorlTwist = w * 0.72;
      const droopScale = w === 0 ? 0.42 : (w === 1 ? 0.68 : 1.0);

      for (let b = 0; b < numBranches; b++) {
        const az = whorlTwist + (b / numBranches) * Math.PI * 2;
        const steps = Math.max(11, Math.round(30 * (1 - hFrac * 0.50)));

        for (let s = 1; s <= steps; s++) {
          const sf = s / steps;
          const r = sf * maxReach;
          const droop = (0.058 + (1 - hFrac) * 0.098) * Math.pow(sf, 1.48) * droopScale;
          const bx = Math.cos(az) * r;
          const bz = Math.sin(az) * r;
          const by = Math.max(0.036, yWhorl - droop);

          const subCount = sf > 0.24 ? 5 : 3;
          const centerSub = Math.floor(subCount * 0.5);
          const snowArcOn = Math.sin(az * 3.0 + w) > 0.15;
          for (let sub = 0; sub < subCount; sub++) {
            const fanIdx = sub - ((subCount - 1) * 0.5);
            const latOffset = fanIdx * (0.016 + sf * 0.036);
            const px = bx - Math.sin(az) * latOffset;
            const pz = bz + Math.cos(az) * latOffset;
            let py = Math.max(0.034, by - Math.abs(latOffset) * 0.24);

            // [#26] Structured tiered snow patches clinging to upper-outer boughs across all 14 whorls
            const isSnowPatch = sf > 0.56 && (sub === centerSub || (sub === centerSub + 1 && sf > 0.72)) && snowArcOn;
            const isFrostEdge = sf > 0.88 && sub === centerSub && ((w + b) % 2 === 0);
            let cr, cg, cb, gid;
            if (isSnowPatch) {
              py += 0.012;
              cr = 214; cg = 238; cb = 255;
              gid = sf > 0.84 ? ID_STAR : (sf > 0.70 ? ID_CARET : ID_TILDE);
            } else if (isFrostEdge) {
              cr = 225; cg = 245; cb = 255;
              gid = ID_STAR;
            } else if (sf < 0.36) {
              cr = 14; cg = 76; cb = 32; // Deep inner moss green
              gid = ID_EQ;
            } else if (sf < 0.74) {
              cr = 28; cg = 142; cb = 58; // Mid pine green
              gid = fanIdx > 0.3 ? ID_SLASH : (fanIdx < -0.3 ? ID_BSLASH : ID_STAR);
            } else {
              cr = 72; cg = 216; cb = 98; // Bright outer jade tip
              gid = sf > 0.90 ? ID_CARET : ID_PLUS;
            }

            treeBranchPts.push({
              x: px, y: py, z: pz,
              hFrac,
              lowSkirtBounce: w <= 1,
              cr, cg, cb, gid
            });
          }

          // Saturated Fairy Lights along branch tips
          if (sf > 0.76 && ((s + b * 3 + w) % 3 === 0) && fairyLights3D.length < 780) {
            const lightPalette = [
              [255, 230, 95],  // Vivid warm gold
              [255, 136, 32],  // Saturated amber-orange
              [255, 42, 68],   // Ruby red
              [255, 255, 250], // Pure diamond white
              [55, 255, 128],  // Emerald neon green
              [70, 185, 255]   // Crystal sapphire blue
            ];
            const lp = lightPalette[fairyLights3D.length % lightPalette.length];
            fairyLights3D.push({
              x: bx * 1.035,
              y: by + 0.012,
              z: bz * 1.035,
              cr: lp[0], cg: lp[1], cb: lp[2],
              phase: Math.random() * Math.PI * 2,
              speed: 2.6 + Math.random() * 3.6
            });
          }
        }
      }
    }

    // 2) 1,120-Point Spiraling Chasing LED Garland (6.5 turns, outset rad + 0.048)
    const gTotal = 1120;
    const ledBulbColors = [
      [255, 252, 220], // Warm white-gold
      [255, 110, 175], // Pastel rose neon
      [80, 255, 170],  // Emerald mint
      [255, 65, 95]    // Ruby crimson
    ];
    for (let i = 0; i < gTotal; i++) {
      const u = i / (gTotal - 1);
      const hFrac = 0.06 + u * 0.86;
      const turns = 6.5;
      const az = u * Math.PI * 2 * turns;
      const swagsPerTurn = 7;
      const swagVal = Math.abs(Math.sin(az * (swagsPerTurn * 0.5)));
      const sag = (1 - swagVal) * (0.058 * (1 - hFrac * 0.52));
      const rad = treeMaxReachAt(hFrac) + 0.048; // Outset clearly beyond pine tips!
      const y = hFrac * 1.94 - sag;
      const isBulbNode = (i % 7 === 0);
      const bulbRgb = ledBulbColors[(i / 7 | 0) % ledBulbColors.length];

      garlandPts.push({
        u,
        x: Math.cos(az) * rad,
        y,
        z: Math.sin(az) * rad,
        isBulbNode,
        bulbRgb
      });
    }

    // 3) 22 Large Outset High-Contrast 3D Baubles with 6 Evenly Spaced Wish Baubles (wishIdx: 0..5)
    const baublePalettes = [
      { lit: [248, 36, 64], dark: [115, 10, 26] },   // Ruby Red
      { lit: [255, 212, 64], dark: [132, 88, 16] },  // Antique Gold
      { lit: [255, 92, 168], dark: [122, 22, 74] },  // Rose Garnet
      { lit: [232, 242, 255], dark: [96, 114, 142] } // Sterling Silver
    ];
    const wishBaubleIndices = [2, 6, 9, 13, 16, 19];
    const baubleCount = 22;
    for (let i = 0; i < baubleCount; i++) {
      const u = (i + 0.5) / baubleCount;
      const hFrac = 0.11 + u * 0.76;
      const az = i * 2.39996;
      const rad = treeMaxReachAt(hFrac) + 0.068;
      const y = hFrac * 1.94 - 0.055;
      const wishPos = wishBaubleIndices.indexOf(i);
      const isWish = wishPos !== -1;
      const wishIdx = isWish ? wishPos : -1;
      const pal = isWish ? baublePalettes[2] : baublePalettes[i % baublePalettes.length];

      baubles3D.push({
        orderFrac: u,
        x: Math.cos(az) * rad,
        y,
        z: Math.sin(az) * rad,
        radius: isWish ? 0.084 : 0.068,
        isWish,
        wishIdx,
        isChime: !isWish && (i % 2 === 0),
        chimeIdx: i % 8,
        litRgb: pal.lit,
        darkRgb: pal.dark
      });
    }

    // 3b) [#35] 7 Mini Golden Christmas Bells distributed across mid-canopy (hFrac: 0.24..0.72)
    for (let i = 0; i < 7; i++) {
      const u = (i + 0.5) / 7;
      const hFrac = 0.24 + u * 0.48;
      const az = i * 2.39996 + 1.15;
      const rad = treeMaxReachAt(hFrac) + 0.055;
      bells3D.push({
        x: Math.cos(az) * rad,
        y: hFrac * 1.94 - 0.04,
        z: Math.sin(az) * rad,
        phase: i * 1.1
      });
    }

    // 4) 6 Balanced, Well-Proportioned (~76% scale) Stationary 3D Gift Boxes hugging the Tree Skirt (wishIdx 0..5)
    const giftConfigs = [
      { x: -0.94, z: -0.32, w: 0.25, h: 0.21, d: 0.22, yaw: 0.34, box: [238, 38, 62], rib: [255, 228, 88], wishIdx: 0 },
      { x: -0.58, z: -0.58, w: 0.22, h: 0.18, d: 0.21, yaw: -0.26, box: [246, 250, 255], rib: [245, 44, 78], wishIdx: 1 },
      { x: -0.20, z: -0.72, w: 0.26, h: 0.19, d: 0.21, yaw: 0.16, box: [36, 182, 86], rib: [255, 224, 82], wishIdx: 2 },
      { x: 0.21, z: -0.70, w: 0.21, h: 0.25, d: 0.21, yaw: -0.32, box: [52, 132, 248], rib: [255, 232, 105], wishIdx: 3 },
      { x: 0.59, z: -0.55, w: 0.25, h: 0.20, d: 0.22, yaw: 0.24, box: [232, 54, 146], rib: [255, 252, 255], wishIdx: 4 },
      { x: 0.94, z: -0.30, w: 0.23, h: 0.18, d: 0.20, yaw: -0.38, box: [240, 172, 42], rib: [242, 42, 68], wishIdx: 5 }
    ];

    giftConfigs.forEach((gc, idx) => {
      const pts = [];
      const cosG = Math.cos(gc.yaw);
      const sinG = Math.sin(gc.yaw);
      const step = 0.011; // Fine surface density keeps scaled-down faces crisp & solid
      const halfW = gc.w * 0.5;
      const halfD = gc.d * 0.5;
      const edgeTol = step * 0.85;

      // Classify each face & cube edge cleanly using world normal against camera (+Z away, -Z toward camera)
      const cosTot = Math.cos(gc.yaw + STATIC_GROUND_YAW);
      const sinTot = Math.sin(gc.yaw + STATIC_GROUND_YAW);

      for (let lx = -halfW; lx <= halfW + 0.001; lx += step) {
        const onX = Math.abs(Math.abs(lx) - halfW) < edgeTol;
        const nxSign = lx >= 0 ? 1 : -1;
        for (let ly = 0; ly <= gc.h + 0.001; ly += step) {
          const onY = Math.abs(ly - gc.h) < edgeTol;
          const onBot = ly < edgeTol;
          for (let lz = -halfD; lz <= halfD + 0.001; lz += step) {
            const onZ = Math.abs(Math.abs(lz) - halfD) < edgeTol;
            if (!onX && !onY && !onZ) continue;
            const nzSign = lz >= 0 ? 1 : -1;

            if (!onY) {
              const xFaceCamZ = nxSign * sinTot;
              const zFaceCamZ = nzSign * cosTot;
              const visX = onX && xFaceCamZ < 0.15;
              const visZ = onZ && zFaceCamZ < 0.15;
              if (!visX && !visZ) continue;
            }

            const isCorner = (onX && onZ && (onY || onBot));
            const isVertEdge = (onX && onZ && !onY && !onBot);
            const isLidRim = (onY && (onX || onZ));
            const isBotRim = (onBot && (onX || onZ));

            const isRibbon = !isCorner && !isVertEdge && (
              Math.abs(lx) < 0.024 ||
              Math.abs(lz) < 0.024 ||
              (!onY && Math.abs(ly - gc.h * 0.56) < 0.017)
            );

            let shade, fixedGid = 0;
            if (isCorner) {
              fixedGid = ID_PLUS;
              shade = onY ? 1.28 : 0.45;
            } else if (isLidRim) {
              fixedGid = isRibbon ? ID_PLUS : ID_EQ;
              shade = 1.25;
            } else if (isVertEdge) {
              fixedGid = ID_PIPE;
              shade = 0.48;
            } else if (isBotRim) {
              fixedGid = ID_UNDER;
              shade = 0.42;
            } else if (onY) {
              shade = isRibbon ? 1.25 : 1.16;
            } else {
              const xFaceLit = onX ? -(nxSign * sinTot) : -1;
              const zFaceLit = onZ ? -(nzSign * cosTot) : -1;
              const isFrontFace = (zFaceLit >= xFaceLit);
              shade = isRibbon ? (isFrontFace ? 1.08 : 0.76) : (isFrontFace ? 0.94 : 0.50);
              if (!isRibbon && !isFrontFace) fixedGid = ID_COLON;
            }

            const wx = gc.x + lx * cosG - lz * sinG;
            const wz = gc.z + lx * sinG + lz * cosG;
            // [#39] Fine snow dusting near outer lid edges of 6 gift boxes
            const isSnowDust = onY && !isRibbon && !isCorner && !isLidRim &&
              (Math.abs(lx) > halfW * 0.54 || Math.abs(lz) > halfD * 0.54) &&
              ((((Math.round(lx * 100) + Math.round(lz * 100) * 7 + idx) % 5) + 5) % 5 === 0);

            pts.push({
              x: wx, y: ly, z: wz,
              scatterX: wx + (Math.random() - 0.5) * 0.42,
              scatterY: ly + 0.32 + Math.random() * 0.42,
              scatterZ: wz + (Math.random() - 0.5) * 0.42,
              isRibbon,
              isBow: false,
              isSnowDust,
              onTop: onY,
              fixedGid,
              shade
            });
          }
        }
      }

      // Proportional Sculpted 2-Wing Ribbon Bow + Center Knot on Top of the Lid
      for (let wing = -1; wing <= 1; wing += 2) {
        for (let t = 0; t <= 1.0; t += 0.09) {
          const loopX = wing * t * 0.072;
          const loopY = gc.h + 0.012 + Math.sin(t * Math.PI) * 0.050;
          const loopZ = (t - 0.5) * 0.024;
          const bwx = gc.x + loopX * cosG - loopZ * sinG;
          const bwz = gc.z + loopX * sinG + loopZ * cosG;
          pts.push({
            x: bwx, y: loopY, z: bwz,
            scatterX: gc.x, scatterY: loopY + 0.35, scatterZ: gc.z,
            isRibbon: true, isBow: true, onTop: true, fixedGid: ID_AT, shade: 1.28
          });
        }
      }
      pts.push({
        x: gc.x, y: gc.h + 0.022, z: gc.z,
        scatterX: gc.x, scatterY: gc.h + 0.38, scatterZ: gc.z,
        isRibbon: true, isBow: true, onTop: true, fixedGid: ID_STAR, shade: 1.35
      });

      giftBoxes3D.push({
        orderIdx: idx,
        cx: gc.x, cy: gc.h * 0.5, cz: gc.z,
        bowY: gc.h + 0.036,
        shadowRx: gc.w * 0.64,
        shadowRz: gc.d * 0.64,
        boxRgb: gc.box,
        ribRgb: gc.rib,
        wishIdx: gc.wishIdx,
        pts
      });
    });

    // 5) Mini 3D Snowman beside the Gift Boxes (stationary via projectGroundPoint, scarf synced with customBowRgb!)
    snowmanPts.length = 0;
    const spheres = [
      { cy: 0.115, r: 0.132 }, // Base snowball
      { cy: 0.285, r: 0.102 }, // Belly snowball
      { cy: 0.422, r: 0.076 }  // Head snowball
    ];
    for (let s = 0; s < spheres.length; s++) {
      const sp = spheres[s];
      const latSteps = s === 0 ? 11 : (s === 1 ? 10 : 9);
      const lonSteps = s === 0 ? 18 : (s === 1 ? 16 : 14);
      for (let la = 0; la <= latSteps; la++) {
        const phi = -Math.PI * 0.46 + (la / latSteps) * Math.PI * 0.92;
        const cp = Math.cos(phi);
        const sphi = Math.sin(phi);
        for (let lo = 0; lo < lonSteps; lo++) {
          const theta = (lo / lonSteps) * Math.PI * 2;
          const nx = cp * Math.cos(theta);
          const ny = sphi;
          const nz = cp * Math.sin(theta);
          const lit = Math.max(0.25, Math.min(1, 0.45 + nx * -0.35 + ny * 0.42 + nz * -0.72));
          snowmanPts.push({
            x: nx * sp.r,
            y: sp.cy + ny * sp.r,
            z: nz * sp.r,
            role: 'snow',
            gid: lit > 0.78 ? ID_AT : (lit > 0.52 ? ID_HASH : ID_STAR),
            r: 132 + 122 * lit,
            g: 168 + 87 * lit,
            b: 212 + 43 * lit
          });
        }
      }
    }

    // 3 Coal Belly Buttons + 2 Coal Eyes + [#23] 5-Dot Coal Smile & Rosy Cheeks!
    [0.245, 0.288, 0.328].forEach((by) => {
      snowmanPts.push({ x: 0, y: by, z: -0.105, role: 'coal', gid: ID_O, r: 28, g: 30, b: 42 });
    });
    snowmanPts.push({ x: -0.028, y: 0.438, z: -0.075, role: 'coal', gid: ID_O, r: 22, g: 24, b: 36 });
    snowmanPts.push({ x: 0.028, y: 0.438, z: -0.075, role: 'coal', gid: ID_O, r: 22, g: 24, b: 36 });
    for (let m = -2; m <= 2; m++) {
      snowmanPts.push({
        x: m * 0.014,
        y: 0.394 + (m * m) * 0.0028,
        z: -0.074 + Math.abs(m) * 0.004,
        role: 'coal', gid: ID_DOT, r: 24, g: 26, b: 38
      });
    }
    snowmanPts.push({ x: -0.044, y: 0.415, z: -0.068, role: 'cheek', gid: ID_PLUS, r: 255, g: 138, b: 168 });
    snowmanPts.push({ x: 0.044, y: 0.415, z: -0.068, role: 'cheek', gid: ID_PLUS, r: 255, g: 138, b: 168 });

    // Orange Carrot Nose jutting forward
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      snowmanPts.push({
        x: 0.015 * f,
        y: 0.418 - 0.008 * f,
        z: -0.076 - 0.075 * f,
        role: 'carrot',
        gid: k >= 3 ? ID_GT : (k === 2 ? ID_EQ : ID_PLUS),
        r: 255, g: 134, b: 38
      });
    }

    // Black Top Hat (wide brim + tall crown + festive gold-red hatband)
    for (let a = 0; a < Math.PI * 2; a += 0.30) {
      for (let br = 0.065; br <= 0.106; br += 0.018) {
        snowmanPts.push({
          x: Math.cos(a) * br, y: 0.488, z: Math.sin(a) * br,
          role: 'hat', gid: ID_EQ, r: 38, g: 40, b: 54
        });
      }
    }
    for (let hy = 0.495; hy <= 0.605; hy += 0.018) {
      const isBand = hy >= 0.505 && hy <= 0.525;
      for (let a = 0; a < Math.PI * 2; a += 0.34) {
        snowmanPts.push({
          x: Math.cos(a) * 0.066, y: hy, z: Math.sin(a) * 0.066,
          role: isBand ? 'scarf' : 'hat',
          gid: isBand ? ID_EQ : ID_HASH,
          r: 38, g: 40, b: 52
        });
      }
    }
    for (let tr = 0; tr <= 0.064; tr += 0.020) {
      for (let a = 0; a < Math.PI * 2; a += 0.55) {
        snowmanPts.push({
          x: Math.cos(a) * tr, y: 0.608, z: Math.sin(a) * tr,
          role: 'hat', gid: ID_UNDER, r: 52, g: 56, b: 72
        });
      }
    }
    // [#23] Delicate snow trim resting atop hat crown & outer hat brim rim
    for (let a = 0; a < Math.PI * 2; a += 0.48) {
      snowmanPts.push({
        x: Math.cos(a) * 0.056, y: 0.616, z: Math.sin(a) * 0.056,
        role: 'hatSnow', gid: ID_TILDE, r: 236, g: 246, b: 255
      });
      snowmanPts.push({
        x: Math.cos(a) * 0.105, y: 0.495, z: Math.sin(a) * 0.105,
        role: 'hatSnow', gid: ID_TILDE, r: 236, g: 246, b: 255
      });
    }

    // DIY-Synced Cozy Neck Scarf + Flowing Side Tail (uses live customBowRgb every frame!)
    for (let sy = 0.352; sy <= 0.376; sy += 0.012) {
      for (let a = 0; a < Math.PI * 2; a += 0.28) {
        snowmanPts.push({
          x: Math.cos(a) * 0.092, y: sy, z: Math.sin(a) * 0.092,
          role: 'scarf', gid: ID_AT, r: 255, g: 130, b: 172
        });
      }
    }
    for (let t = 0; t <= 1.0; t += 0.14) {
      snowmanPts.push({
        x: 0.072 + t * 0.052,
        y: 0.356 - t * 0.118,
        z: -0.066 - t * 0.018,
        role: 'scarf', gid: t > 0.8 ? ID_STAR : ID_HASH, r: 255, g: 130, b: 172
      });
    }

    // 6) [#28] Cute 3D Sitting Arctic Fox symmetrically on left of gift boxes (creamy-white fur, perked ears & wagging fluffy tail!)
    foxPts.length = 0;
    // Curled oval sitting torso (pale ice-blue belly shadow + creamy white back)
    for (let la = 0; la <= 9; la++) {
      const phi = -Math.PI * 0.44 + (la / 9) * Math.PI * 0.88;
      const cp = Math.cos(phi), sphi = Math.sin(phi);
      for (let lo = 0; lo < 16; lo++) {
        const theta = (lo / 16) * Math.PI * 2;
        const nx = cp * Math.cos(theta), ny = sphi, nz = cp * Math.sin(theta);
        const lit = Math.max(0.28, Math.min(1, 0.50 + nx * 0.25 + ny * 0.45 + nz * -0.68));
        const isBelly = ny < -0.22;
        foxPts.push({
          x: nx * 0.125,
          y: 0.105 + ny * 0.108,
          z: nz * 0.095,
          role: 'body',
          tailT: 0,
          gid: lit > 0.78 ? ID_AT : (lit > 0.52 ? ID_HASH : ID_STAR),
          r: isBelly ? 178 + 45 * lit : 228 + 24 * lit,
          g: isBelly ? 198 + 40 * lit : 234 + 18 * lit,
          b: isBelly ? 228 + 22 * lit : 246 + 9 * lit
        });
      }
    }
    // Raised head tilted slightly right toward the glowing Christmas tree
    for (let la = 0; la <= 8; la++) {
      const phi = -Math.PI * 0.45 + (la / 8) * Math.PI * 0.90;
      const cp = Math.cos(phi), sphi = Math.sin(phi);
      for (let lo = 0; lo < 14; lo++) {
        const theta = (lo / 14) * Math.PI * 2;
        const nx = cp * Math.cos(theta), ny = sphi, nz = cp * Math.sin(theta);
        const lit = Math.max(0.32, Math.min(1, 0.52 + nx * 0.28 + ny * 0.48 + nz * -0.68));
        foxPts.push({
          x: 0.055 + nx * 0.082,
          y: 0.242 + ny * 0.070,
          z: -0.025 + nz * 0.072,
          role: 'head',
          tailT: 0,
          gid: lit > 0.76 ? ID_AT : ID_HASH,
          r: 234 + 18 * lit, g: 240 + 12 * lit, b: 250 + 5 * lit
        });
      }
    }
    // Pointed muzzle facing gently right toward tree + cute black nose + 2 dark eyes
    for (let k = 0; k <= 4; k++) {
      const f = k / 4;
      foxPts.push({
        x: 0.115 + f * 0.055,
        y: 0.232 - f * 0.008,
        z: -0.048 - f * 0.028,
        role: k === 4 ? 'face' : 'head',
        tailT: 0,
        gid: k === 4 ? ID_O : ID_STAR,
        r: k === 4 ? 22 : 244, g: k === 4 ? 24 : 248, b: k === 4 ? 36 : 255
      });
    }
    foxPts.push({ x: 0.095, y: 0.262, z: -0.082, role: 'face', tailT: 0, gid: ID_O, r: 20, g: 22, b: 34 });
    foxPts.push({ x: 0.048, y: 0.260, z: -0.088, role: 'face', tailT: 0, gid: ID_O, r: 20, g: 22, b: 34 });

    // 2 Upright Triangular Fox Ears (role: 'ear' for subtle live twitch!)
    for (let eSide = -1; eSide <= 1; eSide += 2) {
      const ex0 = 0.045 + eSide * 0.044;
      for (let h = 0; h <= 4; h++) {
        const f = h / 4;
        const halfW = (1 - f) * 0.022;
        for (let sx = -1; sx <= 1; sx++) {
          if (h === 4 && sx !== 0) continue;
          const isInner = (h >= 1 && h <= 2 && sx === 0);
          foxPts.push({
            x: ex0 + sx * halfW,
            y: 0.298 + f * 0.072,
            z: -0.022 - (isInner ? 0.008 : 0),
            role: 'ear',
            earSide: eSide,
            tailT: f,
            gid: h === 4 ? ID_CARET : (isInner ? ID_DOT : ID_HASH),
            r: isInner ? 242 : 240, g: isInner ? 182 : 244, b: isInner ? 202 : 255
          });
        }
      }
    }

    // Fluffy Curled Artic Tail curving behind-left (role: 'tail' wags smoothly via Math.sin(time * 2.8)!)
    for (let t = 0; t <= 12; t++) {
      const f = t / 12;
      const rad = 0.036 + Math.sin(f * Math.PI) * 0.028;
      const tx = -0.105 - f * 0.135 + Math.sin(f * Math.PI) * 0.025;
      const ty = 0.068 + f * 0.145;
      const tz = 0.025 - f * 0.055;
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        foxPts.push({
          x: tx + Math.cos(ang) * rad * 0.7,
          y: ty + Math.sin(ang) * rad,
          z: tz + Math.sin(ang) * rad * 0.6,
          role: 'tail',
          tailT: f,
          gid: f > 0.78 ? ID_AT : (a === 0 ? ID_STAR : ID_TILDE),
          r: f > 0.75 ? 252 : 228, g: f > 0.75 ? 252 : 238, b: 255
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     7 & 8. 11,500-PARTICLE LUXURY 3D MORPHING ENGINE:
        - Taubin/Custom Sculpted 3D Ruby Heart (88% dense shell + Final-Shape Normals + Fresnel Rim Light)
        - 3-Layer 3D-Extruded "Khánh Linh" Calligraphy (2400x1150) + Dual Shimmer Glare
        - Razor-Crisp 6-Fold 3D Crystal Snowflake
  ------------------------------------------------------------------------ */
  const MORPH_COUNT = 15000;
  const morphCur = new Float32Array(MORPH_COUNT * 3);
  const morphTree = new Float32Array(MORPH_COUNT * 3);
  const morphHeart = new Float32Array(MORPH_COUNT * 3);
  const morphHeartNorm = new Float32Array(MORPH_COUNT * 3);
  const morphHeartRole = new Uint8Array(MORPH_COUNT); // 0=46% lattice shell, 1=18% blazing core, 2=14% twin ribbons, 3=12% glints/sparks, 4=10% fresnel contour
  const morphHeartMeta = new Float32Array(MORPH_COUNT * 3);
  const morphName = new Float32Array(MORPH_COUNT * 3);
  const morphNameMeta = new Float32Array(MORPH_COUNT * 3); // [xNorm, yNorm, layerRole: 0..7]
  const morphNameExtra = new Float32Array(MORPH_COUNT * 3); // role-specific static params (zero-GC)
  const morphSnow = new Float32Array(MORPH_COUNT * 3);
  const morphPhase = new Float32Array(MORPH_COUNT);

  let morphTransition = 1.0;

  // Unified final-shape 3D Heart implicit surface F(wx, wy, wz) = 0 in Y-up world space centered around (0, 0, 0):
  // Rounded full upper lobes, deep crisp center cleft, plump 3D Z-belly, graceful pointed bottom tip!
  function evalFinalHeartF(wx, wy, wz) {
    const sx = wx / 1.18;
    const sy = wz / 0.92; // Z thickness
    const cleftBoost = 0.24 * Math.exp(-sx * sx * 13.5) * Math.max(0, wy + 0.15);
    const sz = (wy + cleftBoost) / 0.96;
    const taperX = sz < 0 ? sx / Math.max(0.55, 1.0 + sz * 0.16) : sx;

    const a = taperX * taperX + 2.15 * sy * sy + sz * sz - 1.0;
    const sz3 = sz * sz * sz;
    return a * a * a - (taperX * taperX * sz3) - (0.12 * sy * sy * sz3);
  }

  // Exact analytical/finite-difference surface normal directly from the FINAL 3D heart shape!
  function evalFinalHeartNormal(wx, wy, wz) {
    const eps = 0.0025;
    const gx = evalFinalHeartF(wx + eps, wy, wz) - evalFinalHeartF(wx - eps, wy, wz);
    const gy = evalFinalHeartF(wx, wy + eps, wz) - evalFinalHeartF(wx, wy - eps, wz);
    const gz = evalFinalHeartF(wx, wy, wz + eps) - evalFinalHeartF(wx, wy, wz - eps);
    const len = Math.hypot(gx, gy, gz) || 1;
    return [gx / len, gy / len, gz / len];
  }

  function buildMorphClouds() {
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const hRole0End = Math.floor(MORPH_COUNT * 0.46); // 46% Crystal Lattice Outer Shell
    const hRole1End = Math.floor(MORPH_COUNT * 0.64); // 18% Blazing Inner Heart Core (0.54x)
    const hRole2End = Math.floor(MORPH_COUNT * 0.78); // 14% Twin Counter-Rotating Light Ribbons
    const hRole3End = Math.floor(MORPH_COUNT * 0.90); // 12% Crown Glints & Rising Love-Sparks
    const hScale = 0.90;

    function raycastHeart(dx, dy, dz) {
      let lo = 0.0, hi = 1.85;
      for (let it = 0; it < 16; it++) {
        const mid = (lo + hi) * 0.5;
        if (evalFinalHeartF(dx * mid, -0.06 + dy * mid, dz * mid) <= 0) lo = mid;
        else hi = mid;
      }
      return (lo + hi) * 0.5;
    }

    for (let i = 0; i < MORPH_COUNT; i++) {
      const i3 = i * 3;
      morphPhase[i] = Math.random() * Math.PI * 2;

      // 1) Tree cloud coordinates
      const th = Math.pow(Math.random(), 1.08) * 0.95;
      const ta = Math.random() * Math.PI * 2;
      const tr = treeMaxReachAt(th) * (0.35 + Math.pow(Math.random(), 0.5) * 0.65);
      morphTree[i3] = Math.cos(ta) * tr;
      morphTree[i3 + 1] = th * 1.94;
      morphTree[i3 + 2] = Math.sin(ta) * tr;

      morphCur[i3] = morphTree[i3];
      morphCur[i3 + 1] = morphTree[i3 + 1];
      morphCur[i3 + 2] = morphTree[i3 + 2];

      // 2) Luminous Crystal-Core 3D Heart (5 layers: roles 0..4)
      if (i < hRole0End) {
        // Role 0: Translucent Faceted Diamond Lattice Outer Shell
        morphHeartRole[i] = 0;
        const uFib = (i + 0.5) / hRole0End;
        const phi = Math.acos(1 - 2 * uFib);
        const theta = (2 * Math.PI * i) / goldenRatio;
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);

        const rSurf = raycastHeart(dx, dy, dz);
        const wx = dx * rSurf;
        const wy = -0.06 + dy * rSurf;
        const wz = dz * rSurf;
        const norm = evalFinalHeartNormal(wx, wy, wz);

        morphHeart[i3] = wx * hScale;
        morphHeart[i3 + 1] = 1.05 + wy * hScale;
        morphHeart[i3 + 2] = wz * hScale;
        morphHeartNorm[i3] = norm[0];
        morphHeartNorm[i3 + 1] = norm[1];
        morphHeartNorm[i3 + 2] = norm[2];

        const lon = Math.atan2(wz, wx);
        const lat = Math.atan2(wy, Math.hypot(wx, wz));
        const facet = Math.abs(Math.sin(lon * 6.0 + wy * 5.2) * Math.cos(lat * 5.0 - lon * 3.0));
        const rib = Math.pow(1.0 - Math.min(1.0, facet * 1.45), 2.2);
        morphHeartMeta[i3] = rib;
        morphHeartMeta[i3 + 1] = Math.max(0, Math.min(1, (wy + 1.0) / 1.95));
        morphHeartMeta[i3 + 2] = facet;
      } else if (i < hRole1End) {
        // Role 1: Concentric Blazing Inner Heart Core (0.54x scale)
        morphHeartRole[i] = 1;
        const localI = i - hRole0End;
        const n1 = hRole1End - hRole0End;
        const uFib = (localI + 0.5) / n1;
        const phi = Math.acos(1 - 2 * uFib);
        const theta = (2 * Math.PI * localI) / goldenRatio;
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);

        const rSurf = raycastHeart(dx, dy, dz) * 0.54;
        const wx = dx * rSurf;
        const wy = -0.06 + dy * rSurf;
        const wz = dz * rSurf;
        const norm = evalFinalHeartNormal(wx / 0.54, (-0.06 + (wy + 0.06) / 0.54), wz / 0.54);

        morphHeart[i3] = wx * hScale;
        morphHeart[i3 + 1] = 1.05 + wy * hScale;
        morphHeart[i3 + 2] = wz * hScale;
        morphHeartNorm[i3] = norm[0];
        morphHeartNorm[i3 + 1] = norm[1];
        morphHeartNorm[i3 + 2] = norm[2];
        morphHeartMeta[i3] = Math.max(0, Math.min(1, (wy / 0.54 + 1.0) / 1.95));
        morphHeartMeta[i3 + 1] = 0.54;
        morphHeartMeta[i3 + 2] = 0;
      } else if (i < hRole2End) {
        // Role 2: Twin Counter-Rotating Orbiting Light Ribbons (+24 deg & -22 deg)
        morphHeartRole[i] = 2;
        const localI = i - hRole1End;
        const n2 = hRole2End - hRole1End;
        const ribbonSign = (localI & 1) === 0 ? 1 : -1;
        const uRibbon = Math.floor(localI / 2) / Math.max(1, n2 / 2);
        const baseAng = uRibbon * Math.PI * 2;
        const wOff = (Math.random() - 0.5) * 0.096;
        const rad = (ribbonSign > 0 ? 1.28 : 1.32) + wOff * 0.55;
        const rx = Math.cos(baseAng) * rad;
        const rz = Math.sin(baseAng) * (ribbonSign > 0 ? 0.86 : 0.82);
        const tilt = ribbonSign > 0 ? 0.419 : -0.384; // +24°, -22°
        const ry = rx * Math.sin(tilt) + wOff * 0.45;
        morphHeart[i3] = rx * Math.cos(tilt);
        morphHeart[i3 + 1] = 1.05 + ry;
        morphHeart[i3 + 2] = rz;
        morphHeartNorm[i3] = 0;
        morphHeartNorm[i3 + 1] = 1;
        morphHeartNorm[i3 + 2] = 0;
        morphHeartMeta[i3] = ribbonSign;
        morphHeartMeta[i3 + 1] = baseAng;
        morphHeartMeta[i3 + 2] = wOff;
      } else if (i < hRole3End) {
        // Role 3: Crown Glints (55%) & Rising Love-Sparks from Heart Cleft (45%)
        morphHeartRole[i] = 3;
        const localI = i - hRole2End;
        const n3 = hRole3End - hRole2End;
        const u3 = localI / Math.max(1, n3);
        if (u3 < 0.55) {
          const phi = Math.acos(1 - 2 * Math.random());
          const theta = Math.random() * Math.PI * 2;
          const dx = Math.sin(phi) * Math.cos(theta);
          const dy = Math.cos(phi);
          const dz = Math.sin(phi) * Math.sin(theta);
          const rSurf = raycastHeart(dx, dy, dz) * (1.07 + Math.random() * 0.22);
          morphHeart[i3] = dx * rSurf * hScale;
          morphHeart[i3 + 1] = 1.05 + (-0.06 + dy * rSurf) * hScale;
          morphHeart[i3 + 2] = dz * rSurf * hScale;
          morphHeartMeta[i3] = 0; // Crown glint
          morphHeartMeta[i3 + 1] = Math.random() * Math.PI * 2;
          morphHeartMeta[i3 + 2] = Math.random();
        } else {
          morphHeart[i3] = (Math.random() - 0.5) * 0.34;
          morphHeart[i3 + 1] = 1.42;
          morphHeart[i3 + 2] = (Math.random() - 0.5) * 0.28;
          morphHeartMeta[i3] = 1; // Rising love-spark
          morphHeartMeta[i3 + 1] = Math.random(); // seed
          morphHeartMeta[i3 + 2] = 0.24 + Math.random() * 0.22; // rise speed
        }
        morphHeartNorm[i3] = 0;
        morphHeartNorm[i3 + 1] = 1;
        morphHeartNorm[i3 + 2] = 0;
      } else {
        // Role 4: Razor-Sharp Fresnel Contour Highlight along silhouette & orthogonal meridian
        morphHeartRole[i] = 4;
        const localI = i - hRole3End;
        const n4 = MORPH_COUNT - hRole3End;
        const isMainProfile = (localI % 3 !== 0);
        const ang = (localI / Math.max(1, n4)) * Math.PI * 2;
        const jitter = (Math.random() - 0.5) * 0.04;
        let dx, dy, dz;
        if (isMainProfile) {
          dx = Math.cos(ang);
          dy = Math.sin(ang);
          dz = jitter;
        } else {
          dx = jitter;
          dy = Math.sin(ang);
          dz = Math.cos(ang);
        }
        const dLen = Math.hypot(dx, dy, dz) || 1;
        dx /= dLen; dy /= dLen; dz /= dLen;
        const rSurf = raycastHeart(dx, dy, dz);
        const wx = dx * rSurf;
        const wy = -0.06 + dy * rSurf;
        const wz = dz * rSurf;
        const norm = evalFinalHeartNormal(wx, wy, wz);
        morphHeart[i3] = wx * (hScale + 0.008);
        morphHeart[i3 + 1] = 1.05 + wy * (hScale + 0.008);
        morphHeart[i3 + 2] = wz * (hScale + 0.008);
        morphHeartNorm[i3] = norm[0];
        morphHeartNorm[i3 + 1] = norm[1];
        morphHeartNorm[i3 + 2] = norm[2];
        morphHeartMeta[i3] = Math.max(0, Math.min(1, (wy + 1.0) / 1.95));
        morphHeartMeta[i3 + 1] = 1.0;
        morphHeartMeta[i3 + 2] = 0;
      }

      // 4) [#48] Prismatic Faceted 6-Fold 3D Crystal Snowflake with Raised Hexagonal Jewel Core!
      const arm = i % 6;
      const armA = (arm * Math.PI) / 3;
      const subMode = (i >> 3) % 14;
      const facetSign = (i & 1) === 0 ? 1 : -1;
      let fx = 0, fy = 0, fz = 0;

      if (subMode < 5) {
        const d = 0.14 + Math.random() * 0.92;
        const w = (Math.random() - 0.5) * 0.032;
        fx = Math.cos(armA) * d - Math.sin(armA) * w;
        fy = Math.sin(armA) * d + Math.cos(armA) * w;
        // Diamond-beveled prism spine: thickest along centerline, tapered at blade edges & tip
        fz = facetSign * Math.max(0.008, (0.068 - Math.abs(w) * 1.9) * (1 - d * 0.42));
      } else if (subMode < 11) {
        const tier = (subMode - 5) % 3;
        const baseD = 0.34 + tier * 0.25;
        const side = (i % 2 === 0 ? 1 : -1);
        const brA = armA + side * (Math.PI / 3);
        const brFrac = Math.random();
        const brLen = 0.04 + brFrac * (0.31 - tier * 0.055);
        const bw = (Math.random() - 0.5) * 0.018;
        fx = Math.cos(armA) * baseD + Math.cos(brA) * brLen - Math.sin(brA) * bw;
        fy = Math.sin(armA) * baseD + Math.sin(brA) * brLen + Math.cos(brA) * bw;
        fz = facetSign * Math.max(0.006, (0.048 - Math.abs(bw) * 1.8) * (1 - brFrac * 0.55));
      } else if (subMode === 11 || subMode === 12) {
        // Raised 3D faceted hexagonal jewel core in center
        const tSeg = Math.random();
        const rFill = subMode === 11 ? 0.23 : (0.04 + Math.sqrt(Math.random()) * 0.19);
        const a2 = armA + Math.PI / 3;
        fx = (Math.cos(armA) * (1 - tSeg) + Math.cos(a2) * tSeg) * rFill;
        fy = (Math.sin(armA) * (1 - tSeg) + Math.sin(a2) * tSeg) * rFill;
        fz = facetSign * Math.max(0.012, 0.115 * (1 - rFill / 0.25));
      } else {
        const tipR = 1.07;
        const da = (Math.random() - 0.5) * 0.038;
        fx = Math.cos(armA + da) * tipR;
        fy = Math.sin(armA + da) * tipR;
        fz = facetSign * 0.022;
      }
      morphSnow[i3] = fx;
      morphSnow[i3 + 1] = 1.04 + fy;
      morphSnow[i3 + 2] = fz;
    }

    sampleCalligraphyKhanhLinh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        sampleCalligraphyKhanhLinh();
      }).catch(() => {});
    }
  }

  // High-Res 2400x1150 3D-Extruded "Khánh Linh" Calligraphy (3 Depth Layers + Clear Vietnamese 'á' Diacritic!)
  function sampleCalligraphyKhanhLinh() {
    const W = 2400;
    const H = 1150;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');

    g.fillStyle = '#000000';
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffffff';
    g.strokeStyle = '#ffffff';
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = 3;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 440px "Dancing Script", "Great Vibes", cursive, serif';
    // Light stroke reinforcement keeps thin Dancing Script hairlines visible while preserving crisp open letter counters
    g.strokeText('Khánh', W * 0.47, H * 0.29);
    g.fillText('Khánh', W * 0.47, H * 0.29);
    g.strokeText('Linh', W * 0.53, H * 0.72);
    g.fillText('Linh', W * 0.53, H * 0.72);

    const img = g.getImageData(0, 0, W, H).data;
    const borderPixels = [];
    const facePixels = [];
    const coreSpinePixels = [];

    // Classify stroke pixels into Outer Bevel Edge, Solid Face, and Deep Inner Spine Core!
    for (let y = 6; y < H - 6; y += 2) {
      const rowOff = y * W;
      for (let x = 6; x < W - 6; x += 2) {
        const a = img[(rowOff + x) * 4];
        if (a < 125) continue;

        const e3 = (
          img[((y - 3) * W + x) * 4] < 125 ||
          img[((y + 3) * W + x) * 4] < 125 ||
          img[(rowOff + x - 3) * 4] < 125 ||
          img[(rowOff + x + 3) * 4] < 125
        );

        if (e3) {
          borderPixels.push(x, y);
        } else {
          const deepCore = (
            img[((y - 7) * W + x) * 4] >= 180 &&
            img[((y + 7) * W + x) * 4] >= 180 &&
            img[(rowOff + x - 7) * 4] >= 180 &&
            img[(rowOff + x + 7) * 4] >= 180
          );
          if (deepCore) {
            coreSpinePixels.push(x, y);
          } else {
            facePixels.push(x, y);
          }
        }
      }
    }

    const nBackExtrude = Math.floor(MORPH_COUNT * 0.20); // role 0: deeper back 3D bevel wall
    const nFrontFace = Math.floor(MORPH_COUNT * 0.38);   // role 1: crisp gap-free front face
    const nBrightSpine = Math.floor(MORPH_COUNT * 0.16); // role 2: raised diamond spine ridge
    const nRole3 = Math.floor(MORPH_COUNT * 0.065);      // role 3: double royal scrollwork + center heart jewel + top flourishes
    const nRole4 = Math.floor(MORPH_COUNT * 0.06);       // role 4: 3D tilted Princess Tiara above "K"
    const nRole5 = Math.floor(MORPH_COUNT * 0.055);      // role 5: 3D Z-buffer weaving light ribbon
    const nRole6 = Math.floor(MORPH_COUNT * 0.04);       // role 6: pair of 3D flapping crystal butterflies
    // remaining ~4% -> role 7: 8-pt/4-pt diamond stars, mini hearts & rising fairy dust

    const endR0 = nBackExtrude;
    const endR1 = endR0 + nFrontFace;
    const endR2 = endR1 + nBrightSpine;
    const endR3 = endR2 + nRole3;
    const endR4 = endR3 + nRole4;
    const endR5 = endR4 + nRole5;
    const endR6 = endR5 + nRole6;

    const borderCount = borderPixels.length >> 1;
    const faceCount = facePixels.length >> 1;
    const spineCount = coreSpinePixels.length >> 1;

    const spanW = 3.72;
    const spanH = 1.78;
    const tiaraCos = Math.cos(-0.21);
    const tiaraSin = Math.sin(-0.21);

    for (let i = 0; i < MORPH_COUNT; i++) {
      const i3 = i * 3;
      morphNameExtra[i3] = 0;
      morphNameExtra[i3 + 1] = 0;
      morphNameExtra[i3 + 2] = 0;

      if (i < endR0 && borderCount > 0) {
        // Role 0: Deeper 3D Extruded Back Wall / Bevel
        const pick = Math.floor((i / nBackExtrude) * borderCount) * 2;
        const px = borderPixels[pick];
        const py = borderPixels[pick + 1];
        const zBack = -0.048 - (i % 6) * 0.022;
        morphName[i3] = (px / W - 0.5) * spanW + 0.026;
        morphName[i3 + 1] = (0.5 - py / H) * spanH + 1.15 - 0.018;
        morphName[i3 + 2] = -zBack;
        morphNameMeta[i3] = px / W;
        morphNameMeta[i3 + 1] = py / H;
        morphNameMeta[i3 + 2] = 0;
      } else if (i < endR1 && (faceCount > 0 || borderCount > 0)) {
        // Role 1: Evenly stratified gap-free Front Calligraphy Face
        const localI = i - endR0;
        const useBorder = (localI % 4 === 0) || faceCount === 0;
        const srcArr = useBorder ? borderPixels : facePixels;
        const srcLen = srcArr.length >> 1;
        const pick = Math.min(srcLen - 1, Math.floor((localI / nFrontFace) * srcLen)) * 2;
        const px = srcArr[pick];
        const py = srcArr[pick + 1];
        morphName[i3] = (px / W - 0.5) * spanW;
        morphName[i3 + 1] = (0.5 - py / H) * spanH + 1.15;
        morphName[i3 + 2] = (Math.random() - 0.5) * 0.012;
        morphNameMeta[i3] = px / W;
        morphNameMeta[i3 + 1] = py / H;
        morphNameMeta[i3 + 2] = 1;
      } else if (i < endR2 && (spineCount > 0 || faceCount > 0)) {
        // Role 2: Raised Diamond Spine Ridge protruding toward viewer
        const localI = i - endR1;
        const srcArr = spineCount > 0 ? coreSpinePixels : facePixels;
        const srcLen = srcArr.length >> 1;
        const pick = Math.floor((localI / nBrightSpine) * srcLen) * 2;
        const px = srcArr[pick];
        const py = srcArr[pick + 1];
        morphName[i3] = (px / W - 0.5) * spanW;
        morphName[i3 + 1] = (0.5 - py / H) * spanH + 1.15;
        morphName[i3 + 2] = -0.042;
        morphNameMeta[i3] = px / W;
        morphNameMeta[i3 + 1] = py / H;
        morphNameMeta[i3 + 2] = 2;
      } else if (i < endR3) {
        // Role 3: Double Royal Scrollwork under "Linh" + Center Heart Jewel + Upper Corner Flourishes
        const localI = i - endR2;
        const u = localI / Math.max(1, nRole3);
        if (u < 0.62) {
          const strand = (localI & 1) === 0 ? 1 : -1;
          const t = (u / 0.62) * 2 - 1;
          morphName[i3] = t * 1.54;
          morphName[i3 + 1] = 0.25 + strand * 0.048 * Math.sin(t * Math.PI * 2.2) - 0.032 * Math.cos(t * Math.PI * 1.4);
          morphName[i3 + 2] = strand * 0.014;
          morphNameExtra[i3] = 0; // scrollwork
        } else if (u < 0.80) {
          const ha = ((u - 0.62) / 0.18) * Math.PI * 2 * 6;
          const fill = Math.pow(Math.random(), 0.55);
          const hrx = 16 * Math.pow(Math.sin(ha), 3) * 0.0072 * fill;
          const hry = (13 * Math.cos(ha) - 5 * Math.cos(2 * ha) - 2 * Math.cos(3 * ha)) * 0.0072 * fill;
          morphName[i3] = hrx;
          morphName[i3 + 1] = 0.25 + hry;
          morphName[i3 + 2] = -0.032;
          morphNameExtra[i3] = 1; // center mini ruby heart jewel
        } else {
          // Slender upper corner flourishes (far clear of 'á' acute accent!)
          const side = (localI & 1) === 0 ? -1 : 1;
          const t = ((u - 0.80) / 0.20);
          const fx = side < 0 ? (-1.62 + t * 0.36) : (0.98 + t * 0.64);
          morphName[i3] = fx;
          morphName[i3 + 1] = 1.88 + Math.sin(t * Math.PI * 1.6) * 0.055;
          morphName[i3 + 2] = -0.015;
          morphNameExtra[i3] = 2; // top corner flourish
        }
        morphNameMeta[i3] = (morphName[i3] / spanW) + 0.5;
        morphNameMeta[i3 + 1] = 0.3;
        morphNameMeta[i3 + 2] = 3;
      } else if (i < endR4) {
        // Role 4: 3D Tilted Princess Tiara crowning letter "K" (anchor -0.98, 1.98 — clear of 'á'!)
        const localI = i - endR3;
        const u = localI / Math.max(1, nRole4);
        let lx = 0, ly = 0, lz = -0.02, isGem = 0, gemIdx = 0;
        if (u < 0.32) {
          const t = (u / 0.32) * 2 - 1;
          lx = t * 0.32;
          ly = 0.025 * Math.cos(t * Math.PI * 0.5);
          lz = -0.04 * (1 - t * t);
        } else if (u < 0.78) {
          // 3 royal arched peaks (side peaks lower, center peak tall)
          const t = ((u - 0.32) / 0.46) * 2 - 1;
          lx = t * 0.31;
          const pCenter = Math.max(0, 1 - Math.abs(t) / 0.34) * 0.24;
          const pLeft = Math.max(0, 1 - Math.abs(t + 0.66) / 0.34) * 0.15;
          const pRight = Math.max(0, 1 - Math.abs(t - 0.66) / 0.34) * 0.15;
          const arch = Math.max(pCenter, pLeft, pRight);
          ly = 0.025 + arch + ((localI & 1) === 0 ? 0.01 : -0.01);
          lz = -0.05 * (1 - t * t * 0.8);
        } else {
          // 3 glowing star-gems crowning the tiara peaks
          gemIdx = localI % 3;
          const gx = gemIdx === 0 ? 0 : (gemIdx === 1 ? -0.205 : 0.205);
          const gy = gemIdx === 0 ? 0.295 : 0.195;
          const ga = Math.random() * Math.PI * 2;
          const gr = Math.random() * 0.036;
          lx = gx + Math.cos(ga) * gr;
          ly = gy + Math.sin(ga) * gr;
          lz = -0.058;
          isGem = 1;
        }
        morphName[i3] = -0.98 + lx * tiaraCos - ly * tiaraSin;
        morphName[i3 + 1] = 1.98 + lx * tiaraSin + ly * tiaraCos;
        morphName[i3 + 2] = lz;
        morphNameMeta[i3] = 0.25;
        morphNameMeta[i3 + 1] = 0.1;
        morphNameMeta[i3 + 2] = 4;
        morphNameExtra[i3] = isGem;
        morphNameExtra[i3 + 1] = gemIdx;
      } else if (i < endR5) {
        // Role 5: 3D Z-Buffer Light Ribbon framing cleanly around "Khánh Linh" (never slicing through letters!)
        const localI = i - endR4;
        const u = localI / Math.max(1, nRole5);
        const ang = u * Math.PI * 2;
        const wOff = (Math.random() - 0.5) * 0.068;
        morphName[i3] = Math.cos(ang) * 2.08;
        morphName[i3 + 1] = 1.13 + Math.sin(ang) * 0.80 + wOff * 0.7;
        morphName[i3 + 2] = 0.14 + Math.sin(ang) * 0.34;
        morphNameMeta[i3] = u;
        morphNameMeta[i3 + 1] = 0.5;
        morphNameMeta[i3 + 2] = 5;
        morphNameExtra[i3] = ang;
        morphNameExtra[i3 + 1] = wOff;
      } else if (i < endR6) {
        // Role 6: Pair of 3D Flapping Crystal Butterflies (top-right of Khánh & bottom-left of Linh)
        const localI = i - endR5;
        const sideIdx = localI & 1; // 0=top-right, 1=bottom-left
        const ancX = sideIdx === 0 ? 1.48 : -1.46;
        const ancY = sideIdx === 0 ? 1.72 : 0.56;
        const ancZ = -0.05;
        const u = Math.floor(localI / 2) / Math.max(1, nRole6 / 2);
        let lx = 0, ly = 0;
        if (u < 0.12) {
          // Slender glowing butterfly body
          lx = 0;
          ly = (u / 0.12 - 0.5) * 0.16;
        } else {
          // Parametric upper forewing + lower hindwing
          const wingSide = (localI & 2) === 0 ? 1 : -1;
          const wt = Math.random() * Math.PI;
          const isUpper = Math.random() < 0.58;
          const rScale = isUpper ? (0.045 + Math.pow(Math.random(), 0.55) * 0.145) : (0.03 + Math.pow(Math.random(), 0.55) * 0.095);
          lx = wingSide * Math.sin(wt) * rScale * (isUpper ? 1.05 : 0.85);
          ly = (isUpper ? 0.04 + Math.cos(wt) * 0.11 : -0.045 - Math.cos(wt) * 0.075) * (0.45 + 0.55 * (rScale / 0.19));
        }
        morphName[i3] = ancX;
        morphName[i3 + 1] = ancY;
        morphName[i3 + 2] = ancZ;
        morphNameMeta[i3] = sideIdx === 0 ? 0.86 : 0.14;
        morphNameMeta[i3 + 1] = 0.5;
        morphNameMeta[i3 + 2] = 6;
        morphNameExtra[i3] = sideIdx;
        morphNameExtra[i3 + 1] = lx;
        morphNameExtra[i3 + 2] = ly;
      } else {
        // Role 7: 8-Point/4-Point Diamond Stars, 4 Flanking Mini Hearts & Rising Fairy Dust
        const localI = i - endR6;
        const n7 = Math.max(1, MORPH_COUNT - endR6);
        const u = localI / n7;
        if (u < 0.42) {
          const starAnchors = [
            [-1.62, 1.72, -0.04], [1.66, 1.18, -0.10], [1.34, 0.42, 0.06],
            [-1.28, 0.34, -0.05], [0.58, 1.98, 0.08], [-1.72, 1.08, 0.04]
          ];
          const anc = starAnchors[localI % starAnchors.length];
          const rayIdx = localI % 8;
          const isDiag = rayIdx >= 4;
          const ang = (rayIdx * Math.PI) / 4;
          const dist = Math.pow(Math.random(), 1.65) * (isDiag ? 0.075 : 0.135);
          morphName[i3] = anc[0] + Math.cos(ang) * dist;
          morphName[i3 + 1] = anc[1] + Math.sin(ang) * dist;
          morphName[i3 + 2] = anc[2];
          morphNameExtra[i3] = 0; // 8-pt diamond star
        } else if (u < 0.72) {
          const miniHearts = [
            [-1.72, 1.44, -0.04], [1.74, 1.42, -0.04],
            [-1.08, 0.28, -0.02], [1.08, 0.28, -0.02]
          ];
          const mh = miniHearts[localI % miniHearts.length];
          const ha = Math.random() * Math.PI * 2;
          const hrx = 16 * Math.pow(Math.sin(ha), 3) * 0.0046;
          const hry = (13 * Math.cos(ha) - 5 * Math.cos(2 * ha) - 2 * Math.cos(3 * ha)) * 0.0046;
          morphName[i3] = mh[0] + hrx;
          morphName[i3 + 1] = mh[1] + hry;
          morphName[i3 + 2] = mh[2];
          morphNameExtra[i3] = 1; // mini heart
        } else {
          morphName[i3] = (Math.random() - 0.5) * 3.4;
          morphName[i3 + 1] = 0.28;
          morphName[i3 + 2] = (Math.random() - 0.5) * 0.35;
          morphNameExtra[i3] = 2; // rising fairy dust
          morphNameExtra[i3 + 1] = Math.random(); // seed
          morphNameExtra[i3 + 2] = 0.14 + Math.random() * 0.16; // speed
        }
        morphNameMeta[i3] = (morphName[i3] / spanW) + 0.5;
        morphNameMeta[i3 + 1] = 0.5;
        morphNameMeta[i3 + 2] = 7;
      }
    }
  }

  /* ------------------------------------------------------------------------
     RENDER 3D TREE (TIMELINE 14S + STATIC GIFTS) & 3D MORPHS
  ------------------------------------------------------------------------ */
  // Zero-GC reusable projection outputs (safe because each caller consumes fields before the next projection call)
  const _projOut = { c: 0, r: 0, sxCss: 0, syCss: 0, z: 0, rx: 0, ry: 0, rz: 0, persp: 1 };
  const _projGndOut = { c: 0, r: 0, sxCss: 0, syCss: 0, z: 0, rx: 0, ry: 0, rz: 0, persp: 1 };
  const STAR_RAY_DIRS = [
    { ux: 0, uy: -1, scale: 1.0, ch: ID_PIPE },
    { ux: 0, uy: 1, scale: 0.85, ch: ID_PIPE },
    { ux: 1, uy: 0, scale: 1.0, ch: ID_MINUS },
    { ux: -1, uy: 0, scale: 1.0, ch: ID_MINUS },
    { ux: 0.707, uy: -0.707, scale: 0.55, ch: ID_SLASH },
    { ux: -0.707, uy: 0.707, scale: 0.55, ch: ID_SLASH },
    { ux: -0.707, uy: -0.707, scale: 0.55, ch: ID_BSLASH },
    { ux: 0.707, uy: 0.707, scale: 0.55, ch: ID_BSLASH }
  ];

  // Exact regular 5-pointed star polygon boundary radius R_star(angle) with R_inner = 0.382 * R_outer
  const STAR_SIN36 = Math.sin(Math.PI / 5);
  function exactStarRadius(angFromTop, rOuter) {
    const sector = Math.PI / 5;
    const twoSector = sector * 2;
    const folded = Math.abs((((angFromTop % twoSector) + twoSector) % twoSector) - sector);
    const rInner = 0.382 * rOuter;
    const denom = rInner * Math.sin(sector - folded) + rOuter * Math.sin(folded);
    return (rOuter * rInner * STAR_SIN36) / Math.max(1e-5, denom);
  }

  function render3DCenterpiece(dt, time) {
    if (!isOpened || viewMode === 'santa') return;

    wishHitboxes.length = 0;
    chimeHitboxes.length = 0;
    userStarHitboxes.length = 0;
    starHitbox = null;
    snowmanHitbox = null;
    foxHitbox = null;
    if (snowmanBounceTimer > 0) snowmanBounceTimer = Math.max(0, snowmanBounceTimer - dt);
    if (foxWagBoostTimer > 0) foxWagBoostTimer = Math.max(0, foxWagBoostTimer - dt);

    if (autoRotate && !isPointerDown) {
      if (activeMorph === 'name') {
        targetTreeYaw = Math.sin(time * 0.85) * 0.16;
      } else if (activeMorph === 'heart' || activeMorph === 'snowflake') {
        targetTreeYaw = Math.sin(time * 0.72) * 0.30;
      } else {
        targetTreeYaw += dt * 0.42;
      }
    }
    treeYaw += (targetTreeYaw - treeYaw) * Math.min(1, dt * 9.5);
    userZoom += (targetZoom - userZoom) * Math.min(1, dt * 8.5);
    galaxyExpand += (targetGalaxyExpand - galaxyExpand) * Math.min(1, dt * 7.5);

    const cosY = Math.cos(treeYaw);
    const sinY = Math.sin(treeYaw);
    const cosStatic = Math.cos(STATIC_GROUND_YAW);
    const sinStatic = Math.sin(STATIC_GROUND_YAW);

    // Scale & anchor centerpiece cleanly below dynamic lyrics on Desktop, Laptop 1366px, Mobile Portrait & Landscape!
    const isNarrowMobile = cssW < 640;
    const compactScreen = (cssW < 920 || cssH < 640);
    const modeMult = viewMode === 'tree' ? 1.12 : (activeMorph === 'tree' ? 0.91 : 0.98);
    const treePixelH = Math.min(cssH * 0.65, cssW * 0.60) * modeMult * (isNarrowMobile ? 0.84 : (compactScreen ? 0.92 : 1.0)) * userZoom;
    const unitPx = treePixelH / 2.05;
    const centerCssX = cssW * 0.5;
    const baseCssY = isNarrowMobile
      ? (cssH * 0.742)
      : (cssH * (viewMode === 'tree' ? (compactScreen ? 0.865 : 0.845) : (compactScreen ? 0.86 : 0.835)));
    const fov = 3.6;

    // Rotating 3D Tree / Sculpture projection (zero-GC)
    function projectPoint(wx, wy, wz) {
      const rx = wx * cosY - wz * sinY;
      const rz = wx * sinY + wz * cosY;
      const ry = wy - rz * treePitch;
      const persp = fov / Math.max(0.6, fov + rz);
      const sxCss = centerCssX + rx * persp * unitPx;
      const syCss = baseCssY - ry * persp * unitPx;
      _projOut.c = Math.round(sxCss / cssCellW);
      _projOut.r = Math.round(syCss / cssCellH);
      _projOut.sxCss = sxCss;
      _projOut.syCss = syCss;
      _projOut.z = 82 + rz * 36;
      _projOut.rx = rx;
      _projOut.ry = ry;
      _projOut.rz = rz;
      _projOut.persp = persp;
      return _projOut;
    }

    // Stationary Ground Projection (zero-GC; NEVER rotates with treeYaw or autoRotate!)
    function projectGroundPoint(wx, wy, wz) {
      const rx = wx * cosStatic - wz * sinStatic;
      const rz = wx * sinStatic + wz * cosStatic;
      const ry = wy - rz * STATIC_GROUND_PITCH;
      const persp = fov / Math.max(0.6, fov + rz);
      const sxCss = centerCssX + rx * persp * unitPx;
      const syCss = baseCssY - ry * persp * unitPx;
      _projGndOut.c = Math.round(sxCss / cssCellW);
      _projGndOut.r = Math.round(syCss / cssCellH);
      _projGndOut.sxCss = sxCss;
      _projGndOut.syCss = syCss;
      _projGndOut.z = 82 + rz * 36;
      _projGndOut.rx = rx;
      _projGndOut.ry = ry;
      _projGndOut.rz = rz;
      _projGndOut.persp = persp;
      return _projGndOut;
    }

    // Smooth 11,500-particle morph interpolation
    if (morphTransition < 1) {
      morphTransition = Math.min(1, morphTransition + dt * 1.4);
    }
    const targetArr = activeMorph === 'heart' ? morphHeart
      : (activeMorph === 'name' ? morphName
      : (activeMorph === 'snowflake' ? morphSnow : morphTree));

    const lerpRate = Math.min(0.34, dt * 8.5);
    const swirlKick = (1 - morphTransition) * 0.04;

    for (let i = 0; i < MORPH_COUNT; i++) {
      const i3 = i * 3;
      let tx = targetArr[i3];
      let ty = targetArr[i3 + 1];
      let tz = targetArr[i3 + 2];

      if (galaxyExpand > 0.01) {
        const ga = i * 0.17 + time * 0.9;
        const gr = 1 + galaxyExpand * (1.25 + (i % 7) * 0.18);
        tx = tx * gr + Math.cos(ga) * galaxyExpand * 0.55;
        ty = ty + Math.sin(ga * 1.3) * galaxyExpand * 0.42;
        tz = tz * gr + Math.sin(ga) * galaxyExpand * 0.55;
      }

      const dx = tx - morphCur[i3];
      const dy = ty - morphCur[i3 + 1];
      const dz = tz - morphCur[i3 + 2];

      morphCur[i3] += dx * lerpRate - morphCur[i3 + 2] * swirlKick;
      morphCur[i3 + 1] += dy * lerpRate;
      morphCur[i3 + 2] += dz * lerpRate + morphCur[i3] * swirlKick;
    }

    // =======================================================================
    // CASE A: 3D MORPH SCULPTURES (HEART, "KHÁNH LINH", SNOWFLAKE)
    // =======================================================================
    if (activeMorph !== 'tree' || morphTransition < 0.85 || galaxyExpand > 0.08) {
      const beatCycle = (time * 1.25) % 1;
      const lub = Math.exp(-Math.pow((beatCycle - 0.14) * 14, 2));
      const dub = Math.exp(-Math.pow((beatCycle - 0.34) * 16, 2)) * 0.72;
      const heartPulse = 1 + (lub + dub) * 0.055 + audioEnergy * 0.09;

      // Inner blazing core leads outer shell by 0.06s for outward energy ripple
      const coreCycle = ((time + 0.06) * 1.25) % 1;
      const coreLub = Math.exp(-Math.pow((coreCycle - 0.14) * 14, 2));
      const coreDub = Math.exp(-Math.pow((coreCycle - 0.34) * 16, 2)) * 0.78;
      const corePulse = 1 + (coreLub + coreDub) * 0.088 + audioEnergy * 0.12;
      const waveY = (beatCycle * 1.35) % 1.25;
      const waveStrength = 0.35 + (lub + dub) * 0.95 + audioEnergy * 0.75;

      // Counter-rotating ribbon trig cached once per frame (zero-GC)
      const ribCosA = Math.cos(time * 0.68), ribSinA = Math.sin(time * 0.68);
      const ribCosB = Math.cos(-time * 0.60), ribSinB = Math.sin(-time * 0.60);
      const iriMix = 0.5 + 0.5 * Math.sin(treeYaw * 1.6 + time * 0.9);
      const TWO_THIRD_PI = (Math.PI * 2) / 3;

      // Triple diagonal shimmer glare sweeping continuously across "Khánh Linh"
      const glare1 = ((time * 0.50) % 1.6) - 0.3;
      const glare2 = (((time * 0.50) + 0.533) % 1.6) - 0.3;
      const glare3 = (((time * 0.50) + 1.066) % 1.6) - 0.3;
      const tiaraBob = Math.sin(time * 2.2) * 0.025;
      const flap0 = Math.sin(time * 6.2) * 0.85;
      const flap1 = Math.sin(time * 6.2 + 1.9) * 0.85;
      const b0TiltC = Math.cos(-0.26), b0TiltS = Math.sin(-0.26);
      const b1TiltC = Math.cos(0.24), b1TiltS = Math.sin(0.24);
      const audioGlow = audioEnergy * 42;

      for (let i = 0; i < MORPH_COUNT; i++) {
        const i3 = i * 3;
        let px = morphCur[i3];
        let py = morphCur[i3 + 1];
        let pz = morphCur[i3 + 2];

        if (activeMorph === 'heart') {
          const hRole = morphHeartRole[i];
          if (perfTier >= 2 && (i & 3) === 3 && hRole >= 2) continue;

          if (hRole === 0 || hRole === 4) {
            px *= heartPulse;
            py = 1.05 + (py - 1.05) * heartPulse;
            pz *= heartPulse;
          } else if (hRole === 1) {
            px *= corePulse;
            py = 1.05 + (py - 1.05) * corePulse;
            pz *= corePulse;
          } else if (hRole === 2) {
            const sign = morphHeartMeta[i3];
            const ca = sign > 0 ? ribCosA : ribCosB;
            const sa = sign > 0 ? ribSinA : ribSinB;
            const ox = px * ca - pz * sa;
            const oz = px * sa + pz * ca;
            px = ox;
            pz = oz;
          } else if (hRole === 3 && morphHeartMeta[i3] === 1) {
            const uRise = (morphHeartMeta[i3 + 1] + time * morphHeartMeta[i3 + 2]) % 1;
            px += Math.sin(uRise * 6.5 + morphPhase[i]) * 0.22;
            py = 1.42 + uRise * 0.88;
            pz += Math.cos(uRise * 5.2 + morphPhase[i]) * 0.14;
          } else if (hRole === 3) {
            py += Math.sin(time * 2.2 + morphHeartMeta[i3 + 1]) * 0.032;
          }
        } else if (activeMorph === 'name') {
          const lRole = morphNameMeta[i3 + 2];
          if (perfTier >= 2 && (i & 3) === 3 && lRole >= 3) continue;

          if (lRole === 4) {
            py += tiaraBob;
          } else if (lRole === 6) {
            const sideIdx = morphNameExtra[i3];
            const lx = morphNameExtra[i3 + 1];
            const ly = morphNameExtra[i3 + 2];
            const flap = sideIdx === 0 ? flap0 : flap1;
            const fx = lx * Math.cos(flap);
            const fz = -Math.abs(lx) * Math.sin(flap) * 0.85;
            const tc = sideIdx === 0 ? b0TiltC : b1TiltC;
            const ts = sideIdx === 0 ? b0TiltS : b1TiltS;
            const hov = Math.sin(time * 2.8 + sideIdx * 1.7) * 0.028;
            px = morphCur[i3] + (fx * tc - ly * ts);
            py = morphCur[i3 + 1] + hov + (fx * ts + ly * tc);
            pz = morphCur[i3 + 2] + fz;
          } else if (lRole === 7 && morphNameExtra[i3] === 2) {
            const uDust = (morphNameExtra[i3 + 1] + time * (morphNameExtra[i3 + 2] + audioEnergy * 0.10)) % 1;
            px += Math.sin(uDust * 6.0 + morphPhase[i]) * 0.14;
            py = 0.28 + uDust * 1.85;
          }
        }

        const pt = projectPoint(px, py, pz);
        if (pt.c < 0 || pt.c >= cols || pt.r < 0 || pt.r >= rows) continue;

        const tw = 0.5 + 0.5 * Math.sin(time * 4.8 + morphPhase[i]);
        let cr = 255, cg = 180, cb = 210, gid = ID_STAR, bloomRad = 0, bloomInten = 0;

        if (activeMorph === 'heart') {
          const hRole = morphHeartRole[i];
          if (hRole === 0) {
            const rib = morphHeartMeta[i3];
            const yNorm = morphHeartMeta[i3 + 1];
            const nx = morphHeartNorm[i3] * cosY - morphHeartNorm[i3 + 2] * sinY;
            const ny = morphHeartNorm[i3 + 1];
            const nz = morphHeartNorm[i3] * sinY + morphHeartNorm[i3 + 2] * cosY;

            // NO hard backface culling — render translucent crystal rear lattice so blazing inner core shines through!
            if (nz > 0.22) {
              if (perfTier >= 1 && (i & 1) === 1) continue;
              const backDim = (0.26 + 0.12 * rib);
              gid = rib > 0.45 ? ID_COLON : ID_DOT;
              cr = (212 + 43 * iriMix) * backDim;
              cg = (92 + 54 * iriMix) * backDim;
              cb = (182 + 62 * iriMix) * backDim;
            } else {
              // Subtle clear crystal facet windows so Role 1 blazing core reads unmistakably inside
              if (rib < 0.34 && Math.abs(nz) > 0.50 && (i & 3) !== 0) continue;

              const ndotl = Math.max(0, nx * -0.40 + ny * 0.52 + nz * -0.75);
              const spec = Math.pow(Math.max(0, nx * -0.22 + ny * 0.38 + nz * -0.89), 18);
              const fresnel = Math.pow(1 - Math.min(1, Math.abs(nz)), 2.2);
              const waveHit = Math.exp(-Math.pow((yNorm - waveY) * 5.0, 2)) * waveStrength;
              const diamond = tw > 0.95 ? 0.55 : 0;

              // Iridescent Rose-Diamond: (155,18,86) -> (255,58,138) -> (255,132,182) + Champagne/Lilac Fresnel Rim
              const rimR = 255 * iriMix + 235 * (1 - iriMix);
              const rimG = 214 * iriMix + 145 * (1 - iriMix);
              const rimB = 158 * iriMix + 255 * (1 - iriMix);
              const lit = Math.min(1, ndotl * 0.78 + fresnel * 0.48 + rib * 0.36 + waveHit * 0.42);
              cr = Math.min(255, 155 + lit * 100 + fresnel * (rimR - 180) + spec * 75 + waveHit * 52);
              cg = Math.min(255, 18 + Math.pow(lit, 1.32) * 116 + fresnel * (rimG - 120) + rib * 54 + waveHit * 92 + spec * 205 + diamond * 95);
              cb = Math.min(255, 86 + lit * 98 + fresnel * (rimB - 140) + rib * 38 + waveHit * 58 + spec * 185 + diamond * 85);

              if (spec > 0.55 || waveHit > 0.78) gid = ID_AT;
              else if (rib > 0.52) gid = (lit > 0.65 ? ID_HASH : ID_STAR);
              else {
                const rampVal = Math.min(1, 0.22 + lit * 0.65 + fresnel * 0.25);
                const dIdx = Math.min(DENSITY_IDS.length - 1, Math.max(3, Math.round(rampVal * (DENSITY_IDS.length - 2))));
                gid = DENSITY_IDS[dIdx];
              }
              if ((spec > 0.58 || diamond > 0 || waveHit > 0.85) && (i % 24 === 0)) {
                bloomRad = 1.9;
                bloomInten = 0.54;
              }
            }
          } else if (hRole === 1) {
            // Role 1: Blazing Inner Heart Core (Champagne Gold -> Warm Peach -> Vivid Ruby)
            const yNorm = morphHeartMeta[i3];
            const coreHit = 0.88 + 0.22 * (coreLub + coreDub) + audioEnergy * 0.18;
            if (yNorm > 0.55) {
              const m = (yNorm - 0.55) / 0.45;
              cr = 255;
              cg = Math.min(255, (162 * (1 - m) + 236 * m) * coreHit);
              cb = Math.min(255, (108 * (1 - m) + 150 * m) * coreHit);
            } else {
              const m = yNorm / 0.55;
              cr = 255;
              cg = Math.min(255, (68 * (1 - m) + 162 * m) * coreHit);
              cb = Math.min(255, (132 * (1 - m) + 108 * m) * coreHit);
            }
            gid = (tw > 0.62 || coreLub > 0.45) ? ID_AT : (tw > 0.28 ? ID_HASH : ID_STAR);
            if (i % 26 === 0) {
              bloomRad = 1.95;
              bloomInten = Math.min(0.62, 0.42 + (coreLub + coreDub) * 0.18);
            }
          } else if (hRole === 2) {
            // Role 2: Twin Counter-Rotating Light Ribbons with 3 Comet Heads
            const sign = morphHeartMeta[i3];
            const ang0 = morphHeartMeta[i3 + 1];
            const phase = (((ang0 - sign * time * 1.9) % TWO_THIRD_PI) + TWO_THIRD_PI) % TWO_THIRD_PI;
            const headDist = Math.min(phase, TWO_THIRD_PI - phase);
            const comet = Math.exp(-headDist * headDist * 22.0);
            const trail = Math.exp(-phase * 2.1);
            const b = Math.min(1.25, 0.48 + 0.52 * trail + 0.65 * comet);
            if (sign > 0) {
              cr = Math.min(255, 255 * b);
              cg = Math.min(255, (210 + 42 * comet) * b);
              cb = Math.min(255, (132 + 102 * comet) * b);
            } else {
              cr = Math.min(255, 255 * b);
              cg = Math.min(255, (124 + 120 * comet) * b);
              cb = Math.min(255, (188 + 64 * comet) * b);
            }
            gid = comet > 0.68 ? ID_AT : (comet > 0.30 ? ID_STAR : (trail > 0.45 ? ID_TILDE : (tw > 0.55 ? ID_PLUS : ID_DOT)));
            if (comet > 0.62 && (i % 12 === 0)) {
              bloomRad = 1.8;
              bloomInten = 0.50;
            }
          } else if (hRole === 3) {
            // Role 3: Crown Glints & Rising Love-Sparks
            const isRise = morphHeartMeta[i3] === 1;
            const fade = isRise ? Math.sin(((morphHeartMeta[i3 + 1] + time * morphHeartMeta[i3 + 2]) % 1) * Math.PI) : (0.52 + 0.48 * tw);
            const pick = i % 3;
            cr = Math.min(255, (pick === 0 ? 255 : (pick === 1 ? 255 : 255)) * fade);
            cg = Math.min(255, (pick === 0 ? 248 : (pick === 1 ? 156 : 222)) * fade);
            cb = Math.min(255, (pick === 0 ? 255 : (pick === 1 ? 202 : 148)) * fade);
            gid = fade > 0.78 ? ID_STAR : (fade > 0.48 ? ID_PLUS : (fade > 0.24 ? ID_APOS : ID_DOT));
            if (fade > 0.85 && (i % 18 === 0)) {
              bloomRad = 1.4;
              bloomInten = 0.38;
            }
          } else {
            // Role 4: Razor-Sharp Fresnel Contour Highlight
            const yNorm = morphHeartMeta[i3];
            const waveHit = Math.exp(-Math.pow((yNorm - waveY) * 5.0, 2)) * waveStrength;
            const b = Math.min(1.25, 0.82 + 0.32 * tw + waveHit * 0.42);
            cr = Math.min(255, 255 * b);
            cg = Math.min(255, (198 + 44 * waveHit) * b);
            cb = Math.min(255, (218 - 30 * iriMix + 28 * waveHit) * b);
            gid = (tw > 0.65 || waveHit > 0.65) ? ID_AT : (tw > 0.32 ? ID_STAR : ID_HASH);
            if (i % 22 === 0) {
              bloomRad = 1.75;
              bloomInten = 0.46;
            }
          }
        } else if (activeMorph === 'name') {
          const xNorm = morphNameMeta[i3];
          const yNorm = morphNameMeta[i3 + 1];
          const layerRole = morphNameMeta[i3 + 2];

          const diagCoord = xNorm * 0.82 + yNorm * 0.28;
          const d1 = diagCoord - glare1, d2 = diagCoord - glare2, d3 = diagCoord - glare3;
          const g1 = Math.abs(d1) < 0.32 ? Math.exp(-d1 * d1 * 60.84) : 0;
          const g2 = Math.abs(d2) < 0.30 ? Math.exp(-d2 * d2 * 70.56) * 0.85 : 0;
          const g3 = Math.abs(d3) < 0.28 ? Math.exp(-d3 * d3 * 81.0) * 0.72 : 0;
          const glare = Math.min(1, g1 + g2 + g3);

          if (layerRole === 0) {
            // Deeper antique gold / royal ruby-crimson 3D extruded bevel wall
            const mixB = 0.5 + 0.5 * Math.sin(xNorm * 5.4 + time);
            cr = 188 * mixB + 218 * (1 - mixB);
            cg = 28 * mixB + 124 * (1 - mixB);
            cb = 98 * mixB + 42 * (1 - mixB);
            gid = ID_HASH;
          } else if (layerRole === 1 || layerRole === 2) {
            // Royal Champagne Gold -> Rose-Gold -> Ruby Rose -> Diamond White
            const phase = (xNorm * 2.4 - time * 0.48 + yNorm * 0.32);
            const cyc = ((phase % 1) + 1) % 1;
            if (cyc < 0.25) {
              const m = cyc / 0.25;
              cr = 255; cg = 228 * (1 - m) + 148 * m; cb = 112 * (1 - m) + 178 * m;
            } else if (cyc < 0.5) {
              const m = (cyc - 0.25) / 0.25;
              cr = 255; cg = 148 * (1 - m) + 64 * m; cb = 178 * (1 - m) + 136 * m;
            } else if (cyc < 0.75) {
              const m = (cyc - 0.5) / 0.25;
              cr = 255; cg = 64 * (1 - m) + 244 * m; cb = 136 * (1 - m) + 252 * m;
            } else {
              const m = (cyc - 0.75) / 0.25;
              cr = 255; cg = 244 * (1 - m) + 228 * m; cb = 252 * (1 - m) + 112 * m;
            }

            if (layerRole === 2) {
              cr = 255;
              cg = Math.min(255, cg * 0.48 + 142 + glare * 68 + audioGlow);
              cb = Math.min(255, cb * 0.48 + 132 + glare * 78 + audioGlow);
              gid = ID_AT;
              if (glare > 0.45 && (i % 26 === 0)) {
                bloomRad = 1.95;
                bloomInten = 0.52;
              }
            } else {
              cg = Math.min(255, cg + glare * 118 + audioGlow * 0.48);
              cb = Math.min(255, cb + glare * 112 + audioGlow * 0.48);
              gid = glare > 0.52 ? ID_AT : (tw > 0.45 ? ID_HASH : ID_PCT);
            }
          } else if (layerRole === 3) {
            // Double Royal Scrollwork + Center Heart Jewel + Upper Corner Flourishes
            const sub = morphNameExtra[i3];
            if (sub === 1) {
              cr = 255; cg = Math.min(255, 88 + tw * 105); cb = Math.min(255, 152 + tw * 70);
              gid = ID_AT;
              if (i % 10 === 0) { bloomRad = 1.7; bloomInten = 0.48; }
            } else {
              const warm = (i & 1) === 0;
              cr = 255;
              cg = Math.min(255, (warm ? 222 : 164) + glare * 40);
              cb = Math.min(255, (warm ? 128 : 196) + tw * 42);
              gid = tw > 0.72 ? ID_STAR : (sub === 2 ? ID_PLUS : ID_TILDE);
            }
          } else if (layerRole === 4) {
            // 3D Princess Tiara crowning letter "K"
            const isGem = morphNameExtra[i3] === 1;
            if (isGem) {
              const gIdx = morphNameExtra[i3 + 1];
              cr = 255;
              cg = gIdx === 0 ? 248 : 138;
              cb = gIdx === 0 ? 255 : 204;
              gid = ID_AT;
              if (i % 5 === 0) { bloomRad = 1.85; bloomInten = 0.56; }
            } else {
              cr = 255;
              cg = Math.min(255, 214 + tw * 34);
              cb = Math.min(255, 108 + tw * 48);
              gid = tw > 0.74 ? ID_STAR : (tw > 0.4 ? ID_HASH : ID_EQ);
            }
          } else if (layerRole === 5) {
            // 3D Z-Buffer Light Ribbon weaving around text with 3 comet heads
            const ang0 = morphNameExtra[i3];
            const phase = (((ang0 - time * 1.45) % TWO_THIRD_PI) + TWO_THIRD_PI) % TWO_THIRD_PI;
            const headDist = Math.min(phase, TWO_THIRD_PI - phase);
            const comet = Math.exp(-headDist * headDist * 20.0);
            const trail = Math.exp(-phase * 2.2);
            const lum = Math.min(1.2, 0.45 + 0.50 * trail + 0.65 * comet);
            cr = Math.min(255, 255 * lum);
            cg = Math.min(255, (192 + 52 * comet) * lum);
            cb = Math.min(255, (148 + 96 * comet) * lum);
            gid = comet > 0.64 ? ID_AT : (comet > 0.30 ? ID_STAR : (trail > 0.42 ? ID_TILDE : (tw > 0.5 ? ID_PLUS : ID_DOT)));
            if (comet > 0.65 && (i % 10 === 0)) { bloomRad = 1.75; bloomInten = 0.48; }
          } else if (layerRole === 6) {
            // Pair of 3D Flapping Crystal Butterflies (Ice Cyan -> Blush Pink -> Champagne Gold)
            const wingFrac = Math.min(1, Math.abs(morphNameExtra[i3 + 1]) / 0.16);
            const shift = (wingFrac * 1.5 + time * 0.7 + morphNameExtra[i3] * 0.45) % 1;
            if (shift < 0.35) {
              const m = shift / 0.35;
              cr = 118 * (1 - m) + 255 * m; cg = 232 * (1 - m) + 138 * m; cb = 255 * (1 - m) + 198 * m;
            } else if (shift < 0.7) {
              const m = (shift - 0.35) / 0.35;
              cr = 255; cg = 138 * (1 - m) + 226 * m; cb = 198 * (1 - m) + 136 * m;
            } else {
              const m = (shift - 0.7) / 0.3;
              cr = 255 * (1 - m) + 118 * m; cg = 226 * (1 - m) + 232 * m; cb = 136 * (1 - m) + 255 * m;
            }
            gid = (wingFrac > 0.72 && tw > 0.55) ? ID_AT : (tw > 0.62 ? ID_STAR : (wingFrac > 0.4 ? ID_PLUS : ID_COLON));
            if (wingFrac > 0.78 && (i % 14 === 0)) { bloomRad = 1.5; bloomInten = 0.42; }
          } else {
            // Role 7: 8-Point Stars, Mini Hearts & Rising Fairy Dust
            const sub = morphNameExtra[i3];
            const dustFade = sub === 2 ? Math.sin(((morphNameExtra[i3 + 1] + time * (morphNameExtra[i3 + 2] + audioEnergy * 0.10)) % 1) * Math.PI) : 1.0;
            cr = Math.min(255, 255 * dustFade);
            cg = Math.min(255, (sub === 1 ? (102 + tw * 86) : (214 + tw * 40)) * dustFade);
            cb = Math.min(255, (sub === 1 ? (168 + tw * 62) : (144 + tw * 88)) * dustFade);
            gid = sub === 1 ? (tw > 0.45 ? ID_AT : ID_STAR) : (dustFade > 0.68 && tw > 0.62 ? ID_STAR : (dustFade > 0.38 ? ID_PLUS : ID_DOT));
            if (sub !== 2 && tw > 0.90 && (i % 14 === 0)) {
              bloomRad = 1.55;
              bloomInten = 0.42;
            }
          }
        } else if (activeMorph === 'snowflake') {
          // [#48] Prismatic iridescent refraction (cyan -> diamond white -> soft lavender) driven by treeYaw & prism axes!
          const refr = 0.5 + 0.5 * Math.sin(treeYaw * 2.4 + px * 3.2 - (py - 1.04) * 2.6 + pz * 14.0);
          const facetSpark = Math.pow(0.5 + 0.5 * Math.cos(treeYaw * 3.0 + px * 4.5 + pz * 18.0), 4.0);
          const frost = 0.65 + 0.35 * tw;
          if (refr < 0.5) {
            const m = refr * 2.0; // Cyan (86,224,255) -> Diamond White (248,252,255)
            cr = (86 * (1 - m) + 248 * m) * frost + facetSpark * 55;
            cg = (224 * (1 - m) + 252 * m) * frost + facetSpark * 35;
            cb = 255;
          } else {
            const m = (refr - 0.5) * 2.0; // Diamond White (248,252,255) -> Soft Lavender (208,178,255)
            cr = (248 * (1 - m) + 208 * m) * frost + facetSpark * 45;
            cg = (252 * (1 - m) + 178 * m) * frost + facetSpark * 45;
            cb = 255;
          }
          gid = (tw > 0.80 || facetSpark > 0.72) ? ID_AT : (tw > 0.40 ? ID_STAR : ID_PLUS);
          if ((tw > 0.96 || facetSpark > 0.88) && (i % 20 === 0)) {
            bloomRad = 1.5;
            bloomInten = 0.42;
          }
        } else {
          cr = 55 + tw * 165; cg = 198 + tw * 55; cb = 90 + tw * 110;
          gid = tw > 0.6 ? ID_STAR : ID_PLUS;
        }

        if (putCell(pt.c, pt.r, pt.z, gid, cr, cg, cb) && bloomRad > 0) {
          emitBloom(pt.c, pt.r, cr, cg, cb, bloomRad, bloomInten);
        }
      }

      if (activeMorph !== 'tree') return;
    }

    // =======================================================================
    // CASE B: FULL Z-BUFFERED 3D CHRISTMAS TREE (TIMELINE 14S + STATIC GIFTS)
    // =======================================================================
    const tSeq = timelineSec;
    const growP = Math.min(1, Math.max(0.02, tSeq / 4.5));
    const growEase = 1 - Math.pow(1 - growP, 2.2);
    const maxTreeH = growEase * 1.96;

    // 0) Tree Base Ground Shadow (z = 94) + Festive Crimson/White Fur Tree Skirt (z = 92) anchoring tree solidly to snow!
    if (growEase > 0.15) {
      const skirtScale = Math.min(1, (growEase - 0.15) / 0.35);
      // Base elliptical shadow beneath tree skirt
      const shMaxR = 1.14 * skirtScale;
      for (let sr = 0.12; sr <= shMaxR; sr += 0.075) {
        const aStep = Math.max(0.11, 0.075 / Math.max(0.12, sr));
        const edgeF = sr / shMaxR;
        const gid = edgeF < 0.72 ? ID_COLON : ID_DOT;
        const cr = 12 + edgeF * 8;
        const cg = 20 + edgeF * 12;
        const cb = 52 + edgeF * 22;
        for (let sa = 0; sa < Math.PI * 2; sa += aStep) {
          const pt = projectGroundPoint(Math.cos(sa) * sr, -0.006, Math.sin(sa) * sr);
          putCell(pt.c, pt.r, 94, gid, cr, cg, cb);
        }
      }

      // [#40] Embroidered Festive Tree Skirt (crimson body + 10 golden radial seams + stitched snowflakes + white fur trim!)
      const skMaxR = 0.98 * skirtScale;
      const skirtFrontPt = projectGroundPoint(0, 0.004, -skMaxR);
      lastTreeGlowBaseR = skirtFrontPt.r;
      for (let sr = 0.08; sr <= skMaxR; sr += 0.046) {
        const frac = sr / skMaxR;
        const aStep = Math.max(0.075, 0.048 / Math.max(0.08, sr));
        for (let sa = 0; sa < Math.PI * 2; sa += aStep) {
          const pt = projectGroundPoint(Math.cos(sa) * sr, 0.004, Math.sin(sa) * sr);
          if (frac >= 0.87) {
            const gid = ((sa * 10 | 0) & 1) === 0 ? ID_STAR : ID_TILDE;
            putCell(pt.c, pt.r, 92, gid, 242, 246, 255);
          } else if (frac >= 0.82) {
            putCell(pt.c, pt.r, 92, ID_PLUS, 255, 220, 110);
          } else {
            const wedgePos = ((sa / (Math.PI * 2)) * 10) % 1;
            const isGoldSeam = frac >= 0.35 && frac <= 0.78 && (wedgePos < 0.08 || wedgePos > 0.92);
            const isEmbroSnow = Math.abs(frac - 0.58) < 0.075 && Math.abs(wedgePos - 0.5) < 0.11;
            if (isEmbroSnow) {
              putCell(pt.c, pt.r, 92, ID_STAR, 252, 242, 212);
            } else if (isGoldSeam) {
              putCell(pt.c, pt.r, 92, ID_PLUS, 255, 220, 112);
            } else {
              const fold = 0.76 + 0.24 * (0.5 + 0.5 * Math.sin(sa * 7.0 + sr * 4.0));
              const gid = fold > 0.90 ? ID_HASH : (fold > 0.82 ? ID_PCT : ID_EQ);
              putCell(pt.c, pt.r, 92, gid, 186 * fold, 26 * fold, 52 * fold);
            }
          }
        }
      }
    }

    // 2.3 Height-dependent Wind Sway helper (keeps tree base hF=0 & ground gifts rock-solid!)
    const hasWindSway = snowWindBoost > 0.01;
    function windSwayAtY(wy) {
      if (!hasWindSway || wy <= 0.02) return 0;
      const hF = Math.min(1, wy / 1.96);
      return (snowWindBoost * 0.11 + Math.sin(time * 9.5 + hF * 3.0) * snowWindBoost * 0.045) * Math.pow(hF, 1.35);
    }

    // 1) [#33] Textured Bark Wooden Trunk with Snow Base Collar anchored into Snow Ground
    const trunkTop = Math.min(1.84, maxTreeH * 0.92);
    for (let ty = -0.02; ty <= trunkTop; ty += 0.020) {
      const trRad = 0.082 * (1 - (ty / 2.15) * 0.62);
      const swT = windSwayAtY(ty);
      const isBaseSnow = ty <= 0.022;
      const ringIdx = Math.round(ty * 50);
      for (let ta = 0; ta < Math.PI * 2; ta += 0.32) {
        const wx = Math.cos(ta) * trRad + swT;
        const wz = Math.sin(ta) * trRad;
        const pt = projectPoint(wx, ty, wz);
        if (pt.rz > 0.04) continue;
        if (isBaseSnow) {
          putCell(pt.c, pt.r, pt.z - 0.1, ID_TILDE, 226, 240, 255);
        } else {
          const grain = ((ringIdx + ((ta * 5) | 0)) % 5 + 5) % 5;
          const shade = (0.58 + 0.42 * Math.max(0, -pt.rz / (trRad + 0.001))) * (grain === 0 ? 0.78 : 1.0);
          const barkGid = grain === 0 ? ID_COLON : (grain === 2 ? ID_HASH : ID_PIPE);
          putCell(pt.c, pt.r, pt.z, barkGid, 128 * shade, 76 * shade, 40 * shade);
        }
      }
    }

    // 2) [#33] Optimized Watertight Opaque Inner Cone (single projection per sample, zero redundant trig!)
    const coneTop = maxTreeH * 0.955;
    for (let cy = 0.04; cy < coneTop; cy += 0.013) {
      const hF = cy / 1.94;
      const coneR = treeMaxReachAt(hF) * 0.72;
      const aStep = Math.min(0.072, 0.013 / Math.max(0.04, coneR));
      const swC = windSwayAtY(cy);
      for (let ca = 0; ca < Math.PI * 2; ca += aStep) {
        const pt = projectPoint(Math.cos(ca) * coneR + swC, cy, Math.sin(ca) * coneR);
        if (pt.rz > 0.06) continue;
        const sideLit = Math.max(0, -pt.rx / Math.max(0.04, coneR)) * 0.5 + 0.5;
        putCell(pt.c, pt.r, pt.z, ID_COLON, 7 + sideLit * 8, 30 + sideLit * 24, 13 + sideLit * 10);
      }
    }

    // 3) 14 Layered Pine Whorls (0.0s - 4.5s, [#33] warm crimson-gold bounce from Tree Skirt on lowest 2 whorls!)
    for (let i = 0; i < treeBranchPts.length; i++) {
      const bp = treeBranchPts[i];
      if (bp.hFrac > growEase) continue;
      const localSprout = Math.min(1, (growEase - bp.hFrac) * 7.5 + 0.25);
      const pt = projectPoint(bp.x * localSprout + windSwayAtY(bp.y), bp.y, bp.z * localSprout);
      const depthShade = Math.max(0.55, Math.min(1.14, 0.88 - pt.rz * 0.28));
      const skR = bp.lowSkirtBounce ? 22 : 0;
      const skG = bp.lowSkirtBounce ? 10 : 0;
      const skB = bp.lowSkirtBounce ? -4 : 0;
      putCell(pt.c, pt.r, pt.z, bp.gid, bp.cr * depthShade + skR, bp.cg * depthShade + skG, bp.cb * depthShade + skB);
    }

    // [#36] 24-Star Magic Spiral Aura ascending around tree during growth (tSeq < 11.2) & softly during Grand Finale (finaleBlend > 0.2)!
    const spiralGrowAlpha = tSeq < 11.2 ? Math.min(1, Math.max(0, (11.2 - tSeq) / 1.4)) : 0;
    const spiralFinaleAlpha = finaleBlend > 0.2 ? (finaleBlend - 0.2) * 0.58 : 0;
    const spiralAlpha = Math.max(spiralGrowAlpha, spiralFinaleAlpha);
    if (spiralAlpha > 0.03) {
      const spSpeed = spiralGrowAlpha > 0.1 ? 0.34 : 0.14;
      for (let i = 0; i < spiralMagicAura.length; i++) {
        const sp = spiralMagicAura[i];
        const prog = (sp.u + time * spSpeed) % 1;
        const hF = 0.05 + prog * 0.90;
        if (hF > growEase + 0.06) continue;
        const rad = treeMaxReachAt(hF) + 0.14 + Math.sin(time * 3.0 + sp.phase) * 0.04;
        const az = prog * Math.PI * 6.0 + time * 1.4 + sp.phase;
        const wy = hF * 1.94;
        const pt = projectPoint(Math.cos(az) * rad + windSwayAtY(wy), wy, Math.sin(az) * rad);
        if (pt.rz > 0.15) continue;
        const fade = Math.sin(prog * Math.PI) * spiralAlpha * (0.65 + 0.35 * Math.sin(time * 6.0 + sp.phase));
        const gid = fade > 0.58 ? ID_STAR : (fade > 0.30 ? ID_PLUS : ID_DOT);
        const cr = 255 * fade;
        const cg = (sp.pink ? 158 : 226) * fade;
        const cb = (sp.pink ? 204 : 118) * fade;
        if (putCell(pt.c, pt.r, pt.z - 1.2, gid, cr, cg, cb) && fade > 0.65 && (i % 3 === 0)) {
          emitBloom(pt.c, pt.r, cr, cg, cb, 1.35, 0.34 * fade);
        }
      }
    }

    // [#27] Shake snow flakes straight off the pine canopy during strong wind gusts (pool capped at 65, z = 22)
    if (snowWindBoost > 0.22 && treeBranchPts.length > 0 && growEase > 0.25) {
      const spawnN = snowWindBoost > 0.6 ? 3 : (snowWindBoost > 0.35 ? 2 : 1);
      for (let s = 0; s < spawnN; s++) {
        if (treeShedSnow.length >= 65) break;
        const bp = treeBranchPts[(Math.random() * treeBranchPts.length) | 0];
        if (bp.hFrac > growEase) continue;
        const pt = projectPoint(bp.x + windSwayAtY(bp.y), bp.y, bp.z);
        treeShedSnow.push({
          x: pt.c,
          y: pt.r,
          vx: snowWindBoost * (22 + Math.random() * 14),
          vy: 8 + Math.random() * 8,
          life: 1.0,
          decay: 0.62 + Math.random() * 0.42
        });
      }
    }
    for (let i = treeShedSnow.length - 1; i >= 0; i--) {
      const ts = treeShedSnow[i];
      ts.x += (ts.vx + Math.sin(time * 8 + i) * 2.5) * dt;
      ts.y += ts.vy * dt;
      ts.vy += 6.5 * dt;
      ts.life -= ts.decay * dt;
      if (ts.life <= 0 || ts.y >= rows - 2 || ts.x >= cols + 2) {
        treeShedSnow.splice(i, 1);
        continue;
      }
      const gid = ts.life > 0.62 ? ID_STAR : (ts.life > 0.32 ? ID_PLUS : ID_DOT);
      putCell(Math.round(ts.x), Math.round(ts.y), 22, gid, 232 * ts.life, 246 * ts.life, 255 * ts.life);
    }

    // Rising Snow Cap pushed upward during 0.0s - 4.5s
    const capBaseY = maxTreeH - 0.11;
    for (let sy = 0; sy <= 0.15; sy += 0.016) {
      const capFrac = sy / 0.15;
      const capR = (1 - capFrac) * 0.14;
      const capY = Math.max(0.02, capBaseY + sy);
      const swCap = windSwayAtY(capY);
      for (let sa = 0; sa < Math.PI * 2; sa += 0.30) {
        const pt = projectPoint(Math.cos(sa) * capR + swCap, capY, Math.sin(sa) * capR);
        putCell(pt.c, pt.r, pt.z - 0.3, capFrac > 0.65 ? ID_STAR : ID_HASH, 238, 248, 255);
      }
    }

    // 4) 1,120-Point Chasing Multi-Color LED Spiral Garland (4.5s - 6.2s+, [#22] back-hemisphere depth dimming!)
    if (tSeq > 4.5) {
      const gProg = Math.min(1, (tSeq - 4.5) / 1.7);
      const maxIdx = Math.floor(garlandPts.length * gProg);
      for (let i = 0; i < maxIdx; i++) {
        const gp = garlandPts[i];
        const pt = projectPoint(gp.x + windSwayAtY(gp.y), gp.y, gp.z);
        const backDim = pt.rz > 0.08 ? Math.max(0.45, 1.0 - (pt.rz - 0.08) * 0.85) : 1.0;

        const chasePhase = ((gp.u * 4.0 - time * 0.92) % 1 + 1) % 1;
        const primaryPulse = Math.exp(-Math.pow((chasePhase - 0.5) * 7.5, 2));
        const counterPulse = Math.exp(-Math.pow((((gp.u * 2.0 + time * 0.65) % 1) - 0.5) * 8.5, 2)) * (0.35 + audioEnergy * 0.55);
        const wave = Math.min(1, primaryPulse + counterPulse);

        let cr, cg, cb, gid;
        if (gp.isBulbNode || wave > 0.58) {
          const bCol = gp.bulbRgb;
          const boost = (0.72 + wave * 0.45 + audioEnergy * 0.2) * backDim;
          cr = Math.min(255, bCol[0] * boost);
          cg = Math.min(255, bCol[1] * boost);
          cb = Math.min(255, bCol[2] * boost);
          gid = wave > 0.68 ? ID_AT : ID_STAR;
          if (putCell(pt.c, pt.r, pt.z - 0.7, gid, cr, cg, cb) && wave > 0.74 && (i % 6 === 0) && pt.rz <= 0.08) {
            emitBloom(pt.c, pt.r, cr, cg, cb, 1.7, 0.48);
          }
        } else {
          const baseGlow = (0.78 + wave * 0.35) * backDim;
          cr = Math.min(255, 255 * baseGlow);
          cg = Math.min(255, 200 * baseGlow);
          cb = Math.min(255, 75 * baseGlow);
          gid = (i & 1) === 0 ? ID_TILDE : ID_PLUS;
          putCell(pt.c, pt.r, pt.z - 0.55, gid, cr, cg, cb);
        }
      }
    }

    // 5) [#22, #31] Cell-Rasterized Gap-Free 3D Shaded Baubles + Hanging String + Wind Sway!
    if (tSeq > 6.2) {
      const bProg = Math.min(1, (tSeq - 6.2) / 1.3);
      for (let i = 0; i < baubles3D.length; i++) {
        const b = baubles3D[i];
        if (b.orderFrac > bProg) continue;
        const swayB = snowWindBoost > 0.05 ? Math.sin(time * 5.4 + i) * snowWindBoost * 0.025 : 0;
        const centerPt = projectPoint(b.x + windSwayAtY(b.y) + swayB, b.y, b.z);
        if (centerPt.rz > 0.35) continue;

        const isWishUnlocked = b.isWish && b.wishIdx >= 0 && unlockedWishIds[b.wishIdx] === 1;

        if (centerPt.rz < 0.20) {
          if (b.isWish) {
            wishHitboxes.push({ x: centerPt.sxCss, y: centerPt.syCss, r: 24, wishIdx: b.wishIdx, z: centerPt.z });
          } else if (b.isChime) {
            chimeHitboxes.push({ x: centerPt.sxCss, y: centerPt.syCss, r: 18, chimeIdx: b.chimeIdx, z: centerPt.z });
          }
        }

        const radPx = b.radius * centerPt.persp * unitPx;
        const rxCells = Math.max(1, Math.ceil(radPx / cssCellW));
        const ryCells = Math.max(1, Math.ceil(radPx / cssCellH));
        // Gold cap '^' & hanging thread '|' connecting cap up to pine branch (#31)
        const capR = centerPt.r - ryCells;
        putCell(centerPt.c, capR - 1, centerPt.z - 0.9, ID_PIPE, 198, 172, 88);
        putCell(centerPt.c, capR, centerPt.z - 1.1, ID_CARET, 255, 224, 98);

        for (let dr = -ryCells; dr <= ryCells; dr++) {
          const dyPx = -dr * cssCellH;
          const ny = dyPx / Math.max(1, radPx);
          const ny2 = ny * ny;
          for (let dc = -rxCells; dc <= rxCells; dc++) {
            const dxPx = dc * cssCellW;
            const nx = dxPx / Math.max(1, radPx);
            const r2 = nx * nx + ny2;
            if (r2 > 1.0) continue;

            const rNorm = Math.sqrt(r2);
            const nz = -Math.sqrt(Math.max(0, 1.0 - r2));
            const zVal = centerPt.z + nz * b.radius * 18 - 1.0;

            const isSpec = Math.hypot(nx + 0.36, ny - 0.38) < 0.28;
            const isOuterRim = rNorm > 0.84;
            const lit = Math.max(0, nx * -0.45 + ny * 0.52 + nz * -0.72);

            let cr, cg, cb, gid;
            if (isSpec) {
              cr = 255; cg = 255; cb = 255;
              gid = ID_AT;
            } else if (isOuterRim) {
              if (isWishUnlocked) {
                cr = 255; cg = 224; cb = 128;
                gid = ID_STAR;
              } else {
                cr = b.darkRgb[0] * 0.55;
                cg = b.darkRgb[1] * 0.55;
                cb = b.darkRgb[2] * 0.55;
                gid = ID_PLUS;
              }
            } else {
              cr = b.darkRgb[0] * (1 - lit) + b.litRgb[0] * lit;
              cg = b.darkRgb[1] * (1 - lit) + b.litRgb[1] * lit;
              cb = b.darkRgb[2] * (1 - lit) + b.litRgb[2] * lit;
              if (isWishUnlocked) {
                cr = Math.min(255, cr + 28);
                cg = Math.min(255, cg + 48);
                cb = Math.min(255, cb + 18);
              }
              gid = lit > 0.68 ? ID_AT : (lit > 0.38 ? ID_HASH : ID_STAR);
            }
            putCell(centerPt.c + dc, centerPt.r + dr, zVal, gid, cr, cg, cb);
          }
        }

        if (b.isWish && centerPt.rz < 0.12) {
          const pulse = 0.55 + 0.45 * Math.sin(time * 4.4 + b.wishIdx * 2);
          if (isWishUnlocked) {
            emitBloom(centerPt.c, centerPt.r, 255, 224, 132, 2.5, 0.72 * pulse);
            if (unlockedRiseSparks.length < 48 && Math.random() < 0.05) {
              unlockedRiseSparks.push({
                x: centerPt.c + (Math.random() - 0.5) * 2,
                y: centerPt.r - 1,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -(4.2 + Math.random() * 3.0),
                life: 1.0,
                decay: 0.75 + Math.random() * 0.35
              });
            }
          } else {
            emitBloom(centerPt.c, centerPt.r, 255, 115, 180, 2.2, 0.48 * pulse);
          }
        }
      }
    }

    // 5b) [#35] 7 Mini Golden Bells hanging on mid-canopy with wind-swaying clapper (hidden on back rz > 0.22)
    if (tSeq > 6.6) {
      for (let i = 0; i < bells3D.length; i++) {
        const bl = bells3D[i];
        const pt = projectPoint(bl.x + windSwayAtY(bl.y), bl.y, bl.z);
        if (pt.rz > 0.22) continue;
        const clapperOff = snowWindBoost > 0.08 ? Math.round(Math.sin(time * 6.5 + bl.phase) * Math.min(1, snowWindBoost)) : 0;
        const glint = 0.85 + 0.15 * Math.sin(time * 3.2 + bl.phase);
        putCell(pt.c, pt.r - 1, pt.z - 1.15, ID_CARET, 255 * glint, 224 * glint, 96 * glint);
        putCell(pt.c - 1, pt.r, pt.z - 1.15, ID_SLASH, 232 * glint, 186 * glint, 62 * glint);
        putCell(pt.c, pt.r, pt.z - 1.2, ID_TILDE, 255 * glint, 214 * glint, 74 * glint);
        putCell(pt.c + 1, pt.r, pt.z - 1.15, ID_BSLASH, 212 * glint, 166 * glint, 52 * glint);
        putCell(pt.c + clapperOff, pt.r + 1, pt.z - 1.15, ID_DOT, 255, 240, 152);
      }
    }

    // 2.5 & [#31] Custom DIY Candy Canes & 3x3 Baubles (hide back ornaments rz > 0.22 & emitBloom ONLY on visible front hit!)
    for (let i = 0; i < customOrnaments3D.length; i++) {
      const co = customOrnaments3D[i];
      const pt = projectPoint(co.x + windSwayAtY(co.y), co.y, co.z);
      if (pt.rz > 0.22) continue; // [#31] Prevent back DIY ornaments & bloom bleeding through tree!
      if (co.kind === 'candy') {
        for (let s = -2; s <= 2; s++) {
          const isRed = (s & 1) === 0;
          putCell(pt.c, pt.r + s, pt.z - 1.3, ID_HASH,
            isRed ? 255 : 252, isRed ? 46 : 252, isRed ? 74 : 255);
        }
        putCell(pt.c, pt.r - 3, pt.z - 1.3, ID_SLASH, 252, 252, 255);
        putCell(pt.c + 1, pt.r - 3, pt.z - 1.3, ID_EQ, 255, 46, 74);
        putCell(pt.c + 2, pt.r - 2, pt.z - 1.3, ID_BSLASH, 252, 252, 255);
      } else {
        const r0 = co.rgb[0], g0 = co.rgb[1], b0 = co.rgb[2];
        let centerHit = false;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const isCorner = (dx !== 0 && dy !== 0);
            if (dx === -1 && dy === -1) {
              putCell(pt.c - 1, pt.r - 1, pt.z - 1.4, ID_STAR, 255, 255, 255);
            } else if (isCorner) {
              if (dx === 1 && dy === 1) continue;
              putCell(pt.c + dx, pt.r + dy, pt.z - 1.2, ID_DOT, r0 * 0.58, g0 * 0.58, b0 * 0.58);
            } else {
              const lit = (dx === 0 && dy === 0) ? 1.05 : (dx < 0 || dy < 0 ? 0.90 : 0.62);
              const gid = (dx === 0 && dy === 0) ? ID_AT : (lit > 0.75 ? ID_HASH : ID_PLUS);
              const drew = putCell(pt.c + dx, pt.r + dy, pt.z - 1.3, gid, Math.min(255, r0 * lit), Math.min(255, g0 * lit), Math.min(255, b0 * lit));
              if (dx === 0 && dy === 0 && drew) centerHit = true;
            }
          }
        }
        if (centerHit) {
          emitBloom(pt.c, pt.r, r0, g0, b0, 1.8, 0.50);
        }
      }
    }

    // Personal Wish Shooting Stars landed on the Tree (swaying with wind!)
    for (let i = 0; i < userWishStars3D.length; i++) {
      const ws = userWishStars3D[i];
      if (ws.prog < 1) ws.prog = Math.min(1, ws.prog + dt * 0.55);
      const e = 1 - Math.pow(1 - ws.prog, 3);
      const curA = (ws.targetAz - Math.PI * 3.2) * (1 - e) + ws.targetAz * e;
      const curR = 1.65 * (1 - e) + ws.targetR * e;
      const curY = 0.2 * (1 - e) + ws.targetY * e + Math.sin(e * Math.PI) * 0.55;
      const pt = projectPoint(Math.cos(curA) * curR + windSwayAtY(curY), curY, Math.sin(curA) * curR);
      if (putCell(pt.c, pt.r, pt.z - 1.6, ID_AT, 255, 240, 155)) {
        emitBloom(pt.c, pt.r, 255, 175, 205, 2.2, 0.6);
      }
      userStarHitboxes.push({
        x: pt.sxCss,
        y: pt.syCss,
        r: 22,
        wishText: ws.wishText,
        senderName: ws.senderName || '',
        starIdx: i,
        z: pt.z
      });
    }

    // 6) Saturated Twinkling Fairy Lights on Branch Tips (7.5s - 9.0s, [#22] back-hemisphere depth dimming!)
    if (tSeq > 7.5) {
      const lProg = Math.min(1, (tSeq - 7.5) / 1.5);
      const activeCount = Math.floor(fairyLights3D.length * lProg);
      const beatBoost = audioEnergy * 0.42;

      for (let i = 0; i < activeCount; i++) {
        const fl = fairyLights3D[i];
        const wave = 0.5 + 0.5 * Math.sin(time * fl.speed + fl.phase);
        const pt = projectPoint(fl.x + windSwayAtY(fl.y), fl.y, fl.z);
        const backDim = pt.rz > 0.08 ? Math.max(0.45, 1.0 - (pt.rz - 0.08) * 0.85) : 1.0;
        const inten = Math.min(1.35, 0.34 + Math.pow(wave, 1.6) * 0.88 + beatBoost) * backDim;

        const gid = inten > 0.96 ? ID_AT : (inten > 0.66 ? ID_STAR : ID_PLUS);
        const cr = Math.min(255, fl.cr * inten);
        const cg = Math.min(255, fl.cg * inten);
        const cb = Math.min(255, fl.cb * inten);

        if (putCell(pt.c, pt.r, pt.z - 0.65, gid, cr, cg, cb) && wave > 0.93 && (i % 6 === 0) && pt.rz <= 0.08) {
          emitBloom(pt.c, pt.r, cr, cg, cb, 1.4, 0.42);
        }
      }
    }

    // 7) 6 BALANCED STATIONARY 3D GIFT BOXES (Live Unlocked Glow + Rising Sparks!) + MINI 3D SNOWMAN
    let lowestGiftCssY = baseCssY;
    if (tSeq > 9.0) {
      for (let g = 0; g < giftBoxes3D.length; g++) {
        const gb = giftBoxes3D[g];
        const gStart = 9.0 + (g / giftBoxes3D.length) * 1.25;
        if (tSeq < gStart) continue;
        const localP = Math.min(1, (tSeq - gStart) / 0.72);
        const scatter = Math.pow(1 - localP, 2.2);
        const isUnlocked = unlockedWishIds[gb.wishIdx] === 1;

        const cPt = projectGroundPoint(gb.cx, gb.cy, gb.cz);
        if (localP > 0.7) {
          wishHitboxes.push({ x: cPt.sxCss, y: cPt.syCss, r: 27, wishIdx: gb.wishIdx, z: cPt.z - 12.0 });
        }

        // Compact dark-indigo contact shadow cleanly grounded on snow directly beneath the box
        if (localP > 0.45) {
          for (let sz = -gb.shadowRz; sz <= gb.shadowRz; sz += 0.020) {
            for (let sx = -gb.shadowRx; sx <= gb.shadowRx; sx += 0.020) {
              const eDist = Math.hypot(sx / gb.shadowRx, sz / gb.shadowRz);
              if (eDist > 1.0) continue;
              const sPt = projectGroundPoint(gb.cx + sx, -0.005, gb.cz + sz);
              if (sPt.syCss > lowestGiftCssY) lowestGiftCssY = sPt.syCss;
              putCell(sPt.c, sPt.r, sPt.z - 5.0, eDist < 0.65 ? ID_COLON : ID_DOT, 14, 24, 58);
            }
          }
        }

        const rawRib = (g % 2 === 0) ? customBowRgb : gb.ribRgb;
        // Blend warm champagne gold & extra luster onto unlocked gift ribbons/bows!
        const ribR = isUnlocked ? Math.min(255, rawRib[0] * 0.55 + 255 * 0.55) : rawRib[0];
        const ribG = isUnlocked ? Math.min(255, rawRib[1] * 0.55 + 228 * 0.55) : rawRib[1];
        const ribB = isUnlocked ? Math.min(255, rawRib[2] * 0.55 + 135 * 0.55) : rawRib[2];

        for (let k = 0; k < gb.pts.length; k++) {
          const p = gb.pts[k];
          const wx = p.x * (1 - scatter) + p.scatterX * scatter;
          const wy = p.y * (1 - scatter) + p.scatterY * scatter;
          const wz = p.z * (1 - scatter) + p.scatterZ * scatter;
          const pt = projectGroundPoint(wx, wy, wz);
          if (scatter < 0.08 && pt.syCss > lowestGiftCssY) lowestGiftCssY = pt.syCss;

          const rBase = p.isSnowDust ? 228 : (p.isRibbon ? ribR : gb.boxRgb[0]);
          const gBase = p.isSnowDust ? 242 : (p.isRibbon ? ribG : gb.boxRgb[1]);
          const bBase = p.isSnowDust ? 255 : (p.isRibbon ? ribB : gb.boxRgb[2]);
          const unlockBoost = (isUnlocked && p.isRibbon) ? 1.18 : 1.0;
          const gid = scatter > 0.15 ? ID_STAR
            : (p.isSnowDust ? ((k & 1) === 0 ? ID_TILDE : ID_DOT)
            : (p.fixedGid !== 0 ? p.fixedGid
            : (p.isRibbon ? ID_AT
            : (p.onTop ? ID_AT : ID_HASH))));
          const zBoost = p.isBow ? -13.5 : (p.isRibbon ? -12.6 : (p.isSnowDust ? -12.3 : -12.0));
          const sh = p.isSnowDust ? 1.0 : p.shade;
          putCell(pt.c, pt.r, pt.z + zBoost, gid,
            rBase * sh * unlockBoost,
            gBase * sh * unlockBoost,
            bBase * sh * unlockBoost
          );
        }

        if (localP > 0.85) {
          const bowPt = projectGroundPoint(gb.cx, gb.bowY, gb.cz);
          const pulse = 0.72 + 0.28 * Math.sin(time * 3.6 + g * 1.1);
          if (isUnlocked) {
            emitBloom(bowPt.c, bowPt.r, 255, 228, 136, 2.2, 0.74 * pulse);
            if (unlockedRiseSparks.length < 48 && Math.random() < 0.07) {
              unlockedRiseSparks.push({
                x: bowPt.c + (Math.random() - 0.5) * 3.2,
                y: bowPt.r - 0.5,
                vx: (Math.random() - 0.5) * 2.2,
                vy: -(4.6 + Math.random() * 3.2),
                life: 1.0,
                decay: 0.72 + Math.random() * 0.35
              });
            }
          } else {
            emitBloom(bowPt.c, bowPt.r, ribR, ribG, ribB, 1.5, 0.40 * pulse);
          }
        }
      }

      // [#23, #34, #37] Zoom-Safe Snowman (gentle arm wave + Y-twigs + hat bounce click) & Arctic Fox (blink + warm glow + breath + click!)
      if (tSeq > 9.4) {
        const smP = Math.min(1, (tSeq - 9.4) / 0.65);
        const smPop = 1 - Math.pow(1 - smP, 3) + Math.sin(smP * Math.PI) * 0.08;
        const edgeClamp = Math.min(1.0, 1.08 / Math.max(1.0, userZoom)); // [#34] Prevent clipping when zoomed in!
        const smX = (cssW < 640 ? 1.36 : 1.44) * edgeClamp;
        const smZ = -0.18;
        const smCenterPt = projectGroundPoint(smX, 0.30, smZ);
        if (smP > 0.7) {
          snowmanHitbox = { x: smCenterPt.sxCss, y: smCenterPt.syCss, r: 28, c: smCenterPt.c, rCell: smCenterPt.r };
        }
        const hatBounceY = snowmanBounceTimer > 0 ? Math.sin((snowmanBounceTimer / 0.5) * Math.PI) * 0.14 : 0;

        for (let sz = -0.17; sz <= 0.17; sz += 0.028) {
          for (let sx = -0.17; sx <= 0.17; sx += 0.028) {
            if (Math.hypot(sx, sz) > 0.17) continue;
            const sPt = projectGroundPoint(smX + sx, -0.005, smZ + sz);
            putCell(sPt.c, sPt.r, sPt.z - 5.0, ID_COLON, 14, 24, 58);
          }
        }

        for (let i = 0; i < snowmanPts.length; i++) {
          const p = snowmanPts[i];
          const isHat = (p.role === 'hat' || p.role === 'hatSnow');
          const pt = projectGroundPoint(smX + p.x * smPop, (p.y + (isHat ? hatBounceY : 0)) * smPop, smZ + p.z * smPop);
          const isScarf = (p.role === 'scarf');
          const cr = isScarf ? customBowRgb[0] : p.r;
          const cg = isScarf ? customBowRgb[1] : p.g;
          const cb = isScarf ? customBowRgb[2] : p.b;
          const zOff = (p.role === 'coal' || p.role === 'cheek' || p.role === 'carrot' || isScarf || p.role === 'hatSnow') ? -13.4 : -12.2;
          putCell(pt.c, pt.r, pt.z + zOff, p.gid, cr, cg, cb);
        }

        // [#34] Smoother relaxed arm wave (time * 2.6) + tiny Y-forked wooden twig fingers at ends!
        const armLift = Math.sin(time * 2.6) * (0.04 + audioEnergy * 0.12);
        for (let side = -1; side <= 1; side += 2) {
          const sx0 = smX + side * 0.092 * smPop;
          const sy0 = 0.295 * smPop;
          const ex = sx0 + side * 0.165 * smPop;
          const ey = sy0 + (0.075 + armLift * (side > 0 ? 1 : -0.75)) * smPop;
          for (let step = 0; step <= 6; step++) {
            const f = step / 6;
            const pt = projectGroundPoint(sx0 + (ex - sx0) * f, sy0 + (ey - sy0) * f, smZ - 0.015);
            const gid = step === 6 ? (side > 0 ? ID_SLASH : ID_BSLASH) : (ey > sy0 ? (side > 0 ? ID_SLASH : ID_BSLASH) : ID_MINUS);
            putCell(pt.c, pt.r, pt.z - 12.6, gid, 142, 88, 48);
          }
          // 2 tiny Y-branch twig fingers at end of arm (emit f1 before reusing _projGndOut for f2)
          const f1 = projectGroundPoint(ex + side * 0.032 * smPop, ey + 0.036 * smPop, smZ - 0.015);
          putCell(f1.c, f1.r, f1.z - 12.6, side > 0 ? ID_SLASH : ID_BSLASH, 152, 96, 54);
          const f2 = projectGroundPoint(ex + side * 0.036 * smPop, ey - 0.022 * smPop, smZ - 0.015);
          putCell(f2.c, f2.r, f2.z - 12.6, ID_MINUS, 134, 82, 46);
        }

        // [#28, #34, #37] Zoom-Safe 3D Sitting Arctic Fox (natural blink, warm right-cheek tree glow, winter breath & click wag!)
        const foxX = (cssW < 640 ? -1.35 : -1.42) * edgeClamp;
        const foxZ = -0.20;
        const foxBasePt = projectGroundPoint(foxX, 0.02, foxZ);
        lastFoxProjC = foxBasePt.c;
        lastFoxProjR = foxBasePt.r;
        const foxCenterPt = projectGroundPoint(foxX, 0.20, foxZ);
        if (smP > 0.7) {
          foxHitbox = { x: foxCenterPt.sxCss, y: foxCenterPt.syCss, r: 28, c: foxCenterPt.c, rCell: foxCenterPt.r };
        }

        for (let sz = -0.15; sz <= 0.15; sz += 0.028) {
          for (let sx = -0.21; sx <= 0.17; sx += 0.028) {
            if (Math.hypot((sx + 0.02) / 0.19, sz / 0.14) > 1.0) continue;
            const sPt = projectGroundPoint(foxX + sx, -0.005, foxZ + sz);
            putCell(sPt.c, sPt.r, sPt.z - 5.0, ID_COLON, 14, 24, 58);
          }
        }
        const tailWag = foxWagBoostTimer > 0
          ? Math.sin(time * 14.0) * 0.075
          : Math.sin(time * 2.8) * 0.042;
        const earTwitchCycle = Math.sin(time * 0.9);
        const earTwitch = earTwitchCycle > 0.92 ? Math.sin(time * 24) * 0.014 : 0;
        const isFoxBlinking = (time % 4.2) > 4.05; // [#34] 0.15s natural blink every 4.2s

        for (let i = 0; i < foxPts.length; i++) {
          const p = foxPts[i];
          let px = p.x, py = p.y, pz = p.z;
          if (p.role === 'tail') {
            px += tailWag * p.tailT * 0.65;
            pz += tailWag * p.tailT;
          } else if (p.role === 'ear' && p.earSide > 0) {
            px += earTwitch * p.tailT;
          }
          const pt = projectGroundPoint(foxX + px * smPop, py * smPop, foxZ + pz * smPop);
          const isEye = (p.role === 'face' && p.y > 0.25);
          const gid = (isEye && isFoxBlinking) ? ID_MINUS : p.gid;
          // [#34] Warm golden bounce light from Christmas tree onto Fox's right side facing tree!
          const warmGlow = (p.x > 0.04 && (p.role === 'head' || p.role === 'body'));
          const fr = warmGlow ? Math.min(255, p.r + 24) : p.r;
          const fg = warmGlow ? Math.min(255, p.g + 14) : p.g;
          const fb = warmGlow ? Math.max(0, p.b - 8) : p.b;
          const zOff = (p.role === 'face') ? -13.5 : (p.role === 'tail' ? -12.6 : -12.2);
          putCell(pt.c, pt.r, pt.z + zOff, gid, fr, fg, fb);
        }

        // [#37] Delicate white winter breath rising every ~4.5s from Fox's muzzle (pool max 8)
        if (((time % 4.5) < 0.22) && foxBreath.length < 8 && Math.random() < 0.28) {
          const muzPt = projectGroundPoint(foxX + 0.18 * smPop, 0.24 * smPop, foxZ - 0.08 * smPop);
          foxBreath.push({
            x: muzPt.c + 0.5,
            y: muzPt.r - 0.5,
            vx: 1.8 + snowWindBoost * 8,
            vy: -(2.6 + Math.random() * 1.4),
            life: 1.0,
            decay: 0.95 + Math.random() * 0.35
          });
        }
        for (let i = foxBreath.length - 1; i >= 0; i--) {
          const fb = foxBreath[i];
          fb.x += fb.vx * dt;
          fb.y += fb.vy * dt;
          fb.life -= fb.decay * dt;
          if (fb.life <= 0) {
            foxBreath.splice(i, 1);
            continue;
          }
          putCell(Math.round(fb.x), Math.round(fb.y), 40, fb.life > 0.5 ? ID_APOS : ID_DOT,
            218 * fb.life, 238 * fb.life, 255 * fb.life);
        }
      }
    }

    // Update & render floating golden sparkles rising from unlocked 3D gifts & wish baubles
    for (let i = unlockedRiseSparks.length - 1; i >= 0; i--) {
      const sp = unlockedRiseSparks[i];
      sp.x += (sp.vx + Math.sin(time * 5.0 + i) * 1.4) * dt;
      sp.y += sp.vy * dt;
      sp.life -= sp.decay * dt;
      if (sp.life <= 0) {
        unlockedRiseSparks.splice(i, 1);
        continue;
      }
      const gid = sp.life > 0.65 ? ID_STAR : (sp.life > 0.35 ? ID_PLUS : ID_DOT);
      putCell(Math.round(sp.x), Math.round(sp.y), 25, gid, 255 * sp.life, 232 * sp.life, 138 * sp.life);
    }

    // 8) TRUE GEOMETRIC 5-POINTED STAR POLYGON TOPPER + 8 STARBURST RAYS (11.0s - 12.6s+, swaying with wind!)
    if (tSeq > 11.0) {
      const starAge = tSeq - 11.0;
      const flash = Math.max(0, 1 - starAge / 0.52);
      const apex = projectPoint(windSwayAtY(2.04), 2.04, 0);
      starHitbox = { x: apex.sxCss, y: apex.syCss, r: 38 };

      const unlockMult = finalStarUnlocked ? 1.26 : 1.0;
      // [#32] Zoom-responsive geometric 5-point star radius (clamped 4.2..8.2) + rotating 3D metallic sheen!
      const baseStarR = Math.max(4.2, Math.min(8.2, (unitPx / Math.max(1, cssCellW)) * 0.195));
      const rOuter = (baseStarR + flash * 2.0 + audioEnergy * 0.60) * unlockMult;
      const boxRx = Math.ceil(rOuter + 1);
      const boxRy = Math.ceil((rOuter + 1) / charAspect);

      for (let dy = -boxRy; dy <= boxRy; dy++) {
        const iy = dy * charAspect;
        for (let dx = -boxRx; dx <= boxRx; dx++) {
          const ix = dx;
          const rDist = Math.hypot(ix, iy);
          const angFromTop = Math.atan2(iy, ix) + Math.PI * 0.5;
          const rEdge = exactStarRadius(angFromTop, rOuter);

          if (rDist <= rEdge) {
            const frac = rDist / Math.max(0.01, rEdge);
            const sheen = 0.5 + 0.5 * Math.sin(treeYaw * 2.0 + angFromTop); // [#32] 3D rotating metallic luster
            let cr, cg, cb, gid;
            if (frac < 0.35) {
              cr = 255; cg = 255; cb = 245;
              gid = ID_AT;
            } else if (frac < 0.78) {
              cr = 255;
              cg = Math.min(255, 212 + sheen * 40 + flash * 30);
              cb = Math.min(255, 72 + sheen * 115 + flash * 140);
              gid = (frac < 0.58 || sheen > 0.78) ? ID_HASH : ID_STAR;
            } else {
              cr = 255;
              cg = Math.min(255, 168 + sheen * 52 + flash * 70);
              cb = Math.min(255, 35 + sheen * 75 + flash * 160);
              gid = sheen > 0.72 ? ID_STAR : ID_PLUS;
            }
            putCell(apex.c + dx, apex.r + dy, apex.z - 2.5, gid, cr, cg, cb);
          }
        }
      }

      emitBloom(apex.c, apex.r, 255, 218, 110, flash > 0.2 ? 3.4 : 2.6, flash > 0.2 ? 0.95 : 0.68);

      // 8 Crisp Starburst Rays (4 long cardinal rays + 4 diagonal rays at 55% length)
      const breath = 0.88 + 0.18 * Math.sin(time * (finalStarUnlocked ? 6.2 : 3.0)) + audioEnergy * 0.28;
      const cardLen = (8.5 + flash * 4.5) * unlockMult * breath;

      const startStep = Math.ceil(rOuter * 0.48);
      for (let d = 0; d < STAR_RAY_DIRS.length; d++) {
        const ray = STAR_RAY_DIRS[d];
        const rayLen = cardLen * ray.scale;
        for (let s = startStep; s <= rayLen; s += 0.85) {
          const rf = Math.max(0, 1 - s / (rayLen + 1.0));
          if (rf <= 0.08) continue;
          const rc = Math.round(apex.c + ray.ux * s);
          const rr = Math.round(apex.r + (ray.uy * s) / charAspect);
          const idx = rr * cols + rc;
          if (rc < 0 || rc >= cols || rr < 0 || rr >= rows) continue;
          // Don't overwrite the solid star polygon interior
          if (zBuf[idx] <= apex.z - 2.4) continue;
          const gid = rf < 0.25 ? ID_DOT : (rf < 0.48 ? ID_COLON : ray.ch);
          putCell(rc, rr, apex.z - 1.5, gid, 255 * rf, 224 * rf, 125 * rf);
        }
      }
    }

    // 9) Clean Translucent Typewriter "M E R R Y   C H R I S T M A S" (No Black Box! Never Clips Gifts!)
    if (tSeq > 12.6) {
      const greeting = cols < 35 ? 'MERRY CHRISTMAS' : 'M E R R Y   C H R I S T M A S';
      const typedP = Math.min(1, (tSeq - 12.6) / 1.4);
      const visibleLen = Math.max(1, Math.floor(greeting.length * typedP));
      const maxSafeRow = cssW < 640 ? Math.floor(rows * 0.855) : (rows - 4);
      const dynamicBannerY = Math.max(baseCssY + cssH * 0.042, lowestGiftCssY + cssCellH * 1.35);
      const bannerRow = Math.min(maxSafeRow, Math.round(dynamicBannerY / cssCellH));
      const startCol = Math.floor((cols - greeting.length) * 0.5);

      // Softly dim ONLY snow ground cells (zBuf >= 95) behind the text — never cuts into gifts or shadows!
      if (bannerRow >= 0 && bannerRow < rows) {
        const dStart = Math.max(0, startCol - 2);
        const dEnd = Math.min(cols - 1, startCol + greeting.length + 1);
        for (let bc = dStart; bc <= dEnd; bc++) {
          const idx = bannerRow * cols + bc;
          if (zBuf[idx] >= 95) {
            rBuf[idx] = (rBuf[idx] * 0.55) | 0;
            gBuf[idx] = (gBuf[idx] * 0.55) | 0;
            bBuf[idx] = (bBuf[idx] * 0.55) | 0;
          }
        }
      }

      const xmasColors = [
        [255, 78, 92],
        [255, 226, 110],
        [255, 252, 255],
        [88, 242, 132]
      ];

      for (let i = 0; i < visibleLen; i++) {
        const ch = greeting[i];
        if (ch === ' ') continue;
        const gid = CHAR_TO_ID[ch];
        if (!gid) continue;
        const wavePos = (i * 0.22 - time * 1.35);
        const cIdx0 = ((Math.floor(wavePos) % 4) + 4) % 4;
        const cIdx1 = (cIdx0 + 1) % 4;
        const frac = wavePos - Math.floor(wavePos);
        const c0 = xmasColors[cIdx0], c1 = xmasColors[cIdx1];
        putCell(
          startCol + i,
          bannerRow,
          2,
          gid,
          c0[0] * (1 - frac) + c1[0] * frac,
          c0[1] * (1 - frac) + c1[1] * frac,
          c0[2] * (1 - frac) + c1[2] * frac
        );
      }
    }
  }

  /* ------------------------------------------------------------------------
     4 & 5. ENLARGED, ICONIC SANTA CLAUS + CLASSIC SLEIGH + REINDEER TEAM
            + 5x3 FALLING GIFTS + HEMISPHERE SPARK IMPACT BURSTS!
  ------------------------------------------------------------------------ */
  let santaFlyX = -0.24;
  const sleighSparkles = [];
  const fallingGifts = [];
  const giftImpactSparks = [];
  const giftImpactFlashes = [];
  const santaFloatingTexts = [];
  let nextGiftDropTimer = 1.9;

  function sdSegment(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay + 1e-6)));
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  function sdCircle(px, py, cx, cy, r) {
    return Math.hypot(px - cx, py - cy) - r;
  }

  function sdEllipse(px, py, cx, cy, rx, ry) {
    return Math.hypot((px - cx) / rx, (py - cy) / ry) - 1.0;
  }

  // [#24] Spawn hemisphere spark rays + snow ripple (or icy-blue ice-shatter splash when landing on Frozen Pond!)
  function spawnGiftImpactBurst(colX, rowY, boxRgb, ribRgb, isSpecial, isIceHit) {
    if (giftImpactSparks.length > 310) {
      giftImpactSparks.splice(0, 48);
    }
    const mult = isSpecial ? 1.6 : 1.0;
    const count = Math.round((28 + Math.floor(Math.random() * 6)) * mult);
    const sparkPalette = isIceHit
      ? [
          [155, 232, 255], // Glacier cyan
          [235, 250, 255], // Ice crystal white
          [112, 206, 255], // Frozen pond blue
          [202, 244, 255]
        ]
      : [
          [255, 228, 145], // Champagne gold
          [255, 250, 245], // Pearl white
          [255, 168, 205], // Pastel pink
          ribRgb,
          boxRgb
        ];

    for (let i = 0; i < count; i++) {
      const deg = -172 + (i / (count - 1)) * 164 + (Math.random() - 0.5) * 6;
      const rad = (deg * Math.PI) / 180;
      const spd = (8.5 + Math.random() * 14.5) * (isSpecial ? 1.38 : 1.0);
      const rgb = sparkPalette[i % sparkPalette.length];

      giftImpactSparks.push({
        x: colX,
        y: rowY - 0.4,
        vx: Math.cos(rad) * spd * charAspect,
        vy: Math.sin(rad) * spd,
        r: rgb[0],
        g: rgb[1],
        b: rgb[2],
        life: 1.0,
        decay: (0.92 + Math.random() * 0.36) / (isSpecial ? 1.25 : 1.0)
      });
    }

    giftImpactFlashes.push({
      x: colX,
      y: rowY,
      life: 1.0,
      isSpecial: Boolean(isSpecial),
      isIce: Boolean(isIceHit)
    });
  }

  // Full 9-Reindeer Christmas Formation: Lead Rudolph + 4 Parallel Pairs (Near Row First -> Far Row for 2.5D Occlusion!)
  const REINDEER_TEAM = [
    { u: 26.2, v: -0.78, isFar: false, isRudolph: true, phase: 0.00 },  // 0: Rudolph (Lead)
    { u: 21.0, v: -0.32, isFar: false, isRudolph: false, phase: 0.55 }, // 1: Pair 1 Near
    { u: 16.0, v: -0.14, isFar: false, isRudolph: false, phase: 1.20 }, // 2: Pair 2 Near
    { u: 11.0, v: 0.02, isFar: false, isRudolph: false, phase: 1.85 },  // 3: Pair 3 Near
    { u: 6.0, v: 0.16, isFar: false, isRudolph: false, phase: 2.50 },   // 4: Pair 4 Near
    { u: 19.85, v: -1.50, isFar: true, isRudolph: false, phase: 1.15 }, // 5: Pair 1 Far (~34% darker 2.5D)
    { u: 14.85, v: -1.32, isFar: true, isRudolph: false, phase: 1.80 }, // 6: Pair 2 Far
    { u: 9.85, v: -1.16, isFar: true, isRudolph: false, phase: 2.45 },  // 7: Pair 3 Far
    { u: 4.85, v: -1.02, isFar: true, isRudolph: false, phase: 3.10 }   // 8: Pair 4 Far
  ];

  // Zero-GC scratch buffers for 9-reindeer SDF evaluation and dual 6-node golden reins
  const deerHitOut = { cr: 0, cg: 0, cb: 0, gid: 0, bloom: false };
  const NEAR_REIN_CHAIN = [4, 3, 2, 1, 0];
  const FAR_REIN_CHAIN = [8, 7, 6, 5, 0];
  const nearReinX = new Float32Array(6);
  const nearReinY = new Float32Array(6);
  const farReinX = new Float32Array(6);
  const farReinY = new Float32Array(6);

  function evalReindeerSDF(u, v, deerX, deerY, gallopPhase, isFar, isRudolph, minThick) {
    const bob = Math.sin(gallopPhase) * 0.36;
    const pitch = Math.cos(gallopPhase) * 0.11;
    const dy = deerY + bob;
    const headX = deerX + 2.68;
    const headY = dy - 1.65 + pitch * 1.3;
    const snoutX = headX + 0.95;
    const snoutY = headY + 0.10;
    const noseX = snoutX + 0.42;
    const noseY = snoutY - 0.02;

    const shadeMul = isFar ? 0.66 : 1.0;

    // Glowing Red Nose strictly on lead Rudolph (other 8 have cute dark noses)
    if (sdCircle(u, v, noseX, noseY, isRudolph ? 0.42 : 0.24) <= 0) {
      if (isRudolph) {
        deerHitOut.cr = 255; deerHitOut.cg = 36; deerHitOut.cb = 58;
        deerHitOut.gid = ID_AT; deerHitOut.bloom = true;
      } else {
        deerHitOut.cr = 78 * shadeMul; deerHitOut.cg = 46 * shadeMul; deerHitOut.cb = 34 * shadeMul;
        deerHitOut.gid = ID_O; deerHitOut.bloom = false;
      }
      return true;
    }

    // Tall Multi-Pronged Golden-Tan Antlers ([#42] scale-aware minThick prevents broken lines!)
    if (u > deerX + 0.5 && u < headX + 1.3 && v < headY - 0.15) {
      const ax = headX - 0.20, ay = headY - 0.46;
      const dStem = sdSegment(u, v, ax, ay, ax - 0.95, ay - 2.05);
      const dP1 = sdSegment(u, v, ax - 0.34, ay - 0.75, ax + 0.42, ay - 1.48);
      const dP2 = sdSegment(u, v, ax - 0.65, ay - 1.36, ax + 0.02, ay - 2.15);
      const dP3 = sdSegment(u, v, ax - 0.52, ay - 1.12, ax - 1.38, ay - 1.52);
      if (Math.min(dStem, dP1, dP2, dP3) < minThick) {
        deerHitOut.cr = 238 * shadeMul; deerHitOut.cg = 204 * shadeMul; deerHitOut.cb = 142 * shadeMul;
        deerHitOut.gid = u < ax - 0.3 ? ID_BSLASH : ID_SLASH; deerHitOut.bloom = false;
        return true;
      }
    }

    const inHead = sdEllipse(u, v, headX + 0.1, headY, 0.78, 0.54) <= 0;
    const inSnout = sdEllipse(u, v, snoutX, snoutY, 0.55, 0.34) <= 0;
    const inEar = sdSegment(u, v, headX - 0.42, headY - 0.32, headX - 1.02, headY - 0.76) < 0.22;
    const inNeck = sdSegment(u, v, deerX + 1.35, dy + 0.05, headX - 0.12, headY + 0.18) < 0.58;
    const inTorso = sdEllipse(u, v, deerX, dy + 0.22, 2.25, 0.96) <= 0;
    const inTail = sdSegment(u, v, deerX - 2.12, dy - 0.05, deerX - 2.75, dy - 0.62) < 0.25;

    if ((inHead || inSnout) && !isFar && sdCircle(u, v, headX + 0.28, headY - 0.12, 0.16) <= 0) {
      deerHitOut.cr = 255; deerHitOut.cg = 252; deerHitOut.cb = 245;
      deerHitOut.gid = ID_AT; deerHitOut.bloom = false;
      return true;
    }
    if (inTail) {
      deerHitOut.cr = 250 * shadeMul; deerHitOut.cg = 242 * shadeMul; deerHitOut.cb = 228 * shadeMul;
      deerHitOut.gid = ID_STAR; deerHitOut.bloom = false;
      return true;
    }
    if (inHead || inSnout || inEar || inNeck || inTorso) {
      const isBellCollar = inNeck && Math.abs((u - (deerX + 1.68)) + (v - dy) * 0.58) < 0.26;
      const isCreamBelly = inTorso && v > dy + 0.52;
      if (isBellCollar) {
        deerHitOut.cr = 255 * shadeMul; deerHitOut.cg = 216 * shadeMul; deerHitOut.cb = 72 * shadeMul;
        deerHitOut.gid = ID_AT; deerHitOut.bloom = false;
        return true;
      }
      if (isCreamBelly) {
        deerHitOut.cr = 242 * shadeMul; deerHitOut.cg = 214 * shadeMul; deerHitOut.cb = 174 * shadeMul;
        deerHitOut.gid = ID_EQ; deerHitOut.bloom = false;
        return true;
      }
      const lit = Math.min(1.15, Math.max(0.62, 0.80 - (v - dy) * 0.26));
      deerHitOut.cr = 192 * lit * shadeMul;
      deerHitOut.cg = 112 * lit * shadeMul;
      deerHitOut.cb = 54 * lit * shadeMul;
      deerHitOut.gid = lit > 0.92 ? ID_HASH : ID_PCT;
      deerHitOut.bloom = false;
      return true;
    }

    // 4 Articulated Galloping Legs (Thigh -> Knee -> Hoof, zero array allocation!)
    for (let L = 0; L < 4; L++) {
      const hx = deerX + (L === 0 ? 1.50 : (L === 1 ? 1.18 : (L === 2 ? -1.48 : -1.80)));
      const hy = dy + ((L === 0 || L === 2) ? 0.66 : 0.70);
      const ph = gallopPhase + (L >= 2 ? Math.PI : 0) + ((L === 1 || L === 3) ? 0.68 : 0);
      const isBackLeg = (L === 1 || L === 3);

      const sw = Math.sin(ph);
      const lift = Math.max(0, -Math.cos(ph));
      const kx = hx + sw * 0.98;
      const ky = hy + 1.18 - lift * 0.36;
      const fx = kx + sw * 0.88 - lift * 0.46;
      const fy = ky + 1.08 - lift * 0.66;

      const dThigh = sdSegment(u, v, hx, hy, kx, ky);
      const dShin = sdSegment(u, v, kx, ky, fx, fy);
      if (dThigh < Math.max(0.26, minThick) || dShin < minThick) {
        const m = (isBackLeg ? 0.68 : 0.96) * shadeMul;
        const isHoof = Math.hypot(u - fx, v - fy) < 0.30;
        deerHitOut.cr = (isHoof ? 88 : 178) * m;
        deerHitOut.cg = (isHoof ? 58 : 102) * m;
        deerHitOut.cb = (isHoof ? 42 : 48) * m;
        deerHitOut.gid = dShin < minThick ? ID_SLASH : ID_HASH;
        deerHitOut.bloom = false;
        return true;
      }
    }
    return false;
  }

  function evalPiecewiseRein(u, v, xs, ys, time, minThick) {
    if (u < xs[0] - 0.1 || u > xs[5] + 0.1) return false;
    for (let k = 0; k < 5; k++) {
      const ax = xs[k], bx = xs[k + 1];
      if (u >= ax && u <= bx) {
        const t = (u - ax) / Math.max(0.1, bx - ax);
        const sagAmp = (k === 0 ? 0.56 : 0.28) + Math.sin(time * 4.5 + k * 0.7) * 0.08;
        const ry = ys[k] * (1 - t) + ys[k + 1] * t + Math.sin(t * Math.PI) * sagAmp;
        return Math.abs(v - ry) < minThick;
      }
    }
    return false;
  }

  function updateAndDrawSantaRig(dt, time) {
    if (!isOpened || viewMode === 'tree') {
      santaHitbox = null;
      return;
    }

    // Total rig span u in [-7.8, +30.7] = 38.5 units, visual midpoint uMid = 11.45
    const RIG_SPAN_U = 38.5;
    const RIG_MID_U = 11.45;
    const isCloseUp = (viewMode === 'santa');
    let rigCenterCol, rigCenterRow, rigScale;

    if (isCloseUp) {
      // Leave clean margins inside left/right side rails on desktop while filling mobile width nicely
      const widthFill = cssW < 920 ? 0.86 : 0.72;
      rigScale = Math.min((cols * widthFill) / RIG_SPAN_U, (rows * charAspect * 0.42) / 9.4);
      rigCenterCol = cols * 0.5 - RIG_MID_U * rigScale + Math.sin(time * 1.1) * cols * 0.012;
      rigCenterRow = rows * 0.42 + Math.sin(time * 2.4) * 1.5;
    } else {
      santaFlyX += dt * 0.068;
      if (santaFlyX > 1.36) santaFlyX = -0.36;
      rigScale = Math.min((cols * 0.54) / RIG_SPAN_U, (rows * charAspect * 0.23) / 9.4);
      rigCenterCol = santaFlyX * cols - RIG_MID_U * rigScale;
      rigCenterRow = rows * 0.22 + Math.sin(time * 2.3) * 1.1;
    }

    const gallopPhase = time * 8.6;
    const sleighBob = Math.sin(time * 3.8) * 0.18;
    const waveArm = Math.sin(time * 5.6) * 0.55;

    const minC = Math.max(0, Math.floor(rigCenterCol - 8.6 * rigScale));
    const maxC = Math.min(cols - 1, Math.ceil(rigCenterCol + 31.4 * rigScale));
    const minR = Math.max(0, Math.floor(rigCenterRow - (6.2 * rigScale) / charAspect));
    const maxR = Math.min(rows - 1, Math.ceil(rigCenterRow + (4.5 * rigScale) / charAspect));

    // Update interactive CSS Hitbox for clicking Santa, Sleigh & Reindeer directly!
    if (maxC > minC + 4 && maxR > minR + 2) {
      santaHitbox = {
        minX: minC * cssCellW - 10,
        maxX: (maxC + 1) * cssCellW + 10,
        minY: minR * cssCellH - 10,
        maxY: (maxR + 1) * cssCellH + 10,
        dropCol: rigCenterCol - 4.2 * rigScale,
        dropRow: rigCenterRow + ((1.2 + sleighBob) * rigScale) / charAspect,
        textCol: rigCenterCol - 7.2 * rigScale,
        textRow: rigCenterRow - ((2.2 - sleighBob) * rigScale) / charAspect,
        isCloseUp
      };
    } else {
      santaHitbox = null;
    }

    const zSanta = isCloseUp ? 45 : 300;
    const minThick = Math.max(0.21, 0.52 / Math.max(0.5, rigScale)); // [#42] Scale-aware SDF stroke thickness!
    const groundStartRowRef = Math.floor(rows * (isCloseUp ? 0.84 : 0.79));

    const santaX = -2.30;
    const santaY = -0.88 + sleighBob;
    const reinHandX = santaX + 1.52;
    const reinHandY = santaY + 0.12;
    const shX = santaX - 0.20;
    const shY = santaY - 0.42;
    const handWaveX = shX - 1.15 + Math.sin(waveArm) * 0.85;
    const handWaveY = shY - 1.75 - Math.cos(waveArm) * 0.28;

    // Precompute dynamic collar anchors for both Near & Far golden reins (Santa -> Pair 4..1 -> Rudolph)
    nearReinX[0] = reinHandX; nearReinY[0] = reinHandY;
    farReinX[0] = reinHandX; farReinY[0] = reinHandY - 0.18;

    for (let k = 0; k < 5; k++) {
      const dn = REINDEER_TEAM[NEAR_REIN_CHAIN[k]];
      nearReinX[k + 1] = dn.u + 1.65;
      nearReinY[k + 1] = dn.v + Math.sin(gallopPhase + dn.phase) * 0.36 - 0.08;

      const df = REINDEER_TEAM[FAR_REIN_CHAIN[k]];
      farReinX[k + 1] = df.u + 1.65;
      farReinY[k + 1] = df.v + Math.sin(gallopPhase + df.phase) * 0.36 - 0.08;
    }

    for (let r = minR; r <= maxR; r++) {
      const v = ((r - rigCenterRow) * charAspect) / rigScale;
      for (let c = minC; c <= maxC; c++) {
        const u = (c - rigCenterCol) / rigScale;

        let hit = false;
        let cr = 0, cg = 0, cb = 0, gid = ID_HASH, bloom = false;

        // 1) Full 9-Reindeer Team (1 Lead Rudolph + 4 Parallel Pairs with AABB culling & [#42] minThick)
        if (u > 1.4 && u < 31.2 && v > -6.0 && v < 3.8) {
          for (let d = 0; d < 9; d++) {
            const rd = REINDEER_TEAM[d];
            if (u < rd.u - 3.2 || u > rd.u + 4.7 || v < rd.v - 4.4 || v > rd.v + 3.5) continue;
            if (evalReindeerSDF(u, v, rd.u, rd.v, gallopPhase + rd.phase, rd.isFar, rd.isRudolph, minThick)) {
              hit = true;
              cr = deerHitOut.cr;
              cg = deerHitOut.cg;
              cb = deerHitOut.cb;
              gid = deerHitOut.gid;
              bloom = deerHitOut.bloom;
              break;
            }
          }
        }

        // 2) Iconic Santa Claus + [#45] Fluttering Hat Tail & Crimson-White Streaming Scarf!
        if (!hit && u > santaX - 2.9 && u < santaX + 2.3 && v > santaY - 3.5 && v < santaY + 2.1) {
          const sy = v - sleighBob;
          const faceX = santaX + 0.18, faceY = -1.78;

          const dArm = sdSegment(u, v, shX, shY, handWaveX, handWaveY);
          const dMitten = sdCircle(u, v, handWaveX, handWaveY, 0.33);
          const dCuff = sdCircle(u, v, shX + (handWaveX - shX) * 0.74, shY + (handWaveY - shY) * 0.74, 0.30);

          // [#45] Wind-fluttering drooping Santa cap tail & pom-pom!
          const capWave = Math.sin(time * 9.0 + u * 2.2) * 0.14;
          const pomX = santaX - 1.55, pomY = -2.42 + Math.sin(time * 9.0 + pomX * 2.2) * 0.14;
          const dPom = sdCircle(u, sy, pomX, pomY, 0.36);
          const dFurBrim = sdSegment(u, sy, faceX - 0.62, faceY - 0.48, faceX + 0.58, faceY - 0.40);
          const dHatTop = sdSegment(u, sy, faceX - 0.08, faceY - 0.78, santaX - 0.75, -2.68 + capWave * 0.5);
          const dHatTail = sdSegment(u, sy, santaX - 0.75, -2.68 + capWave * 0.5, pomX + 0.12, pomY + 0.05);

          // [#45] Short streaming red-and-white scarf fluttering behind Santa's neck!
          const scarfY = -1.24 + Math.sin(time * 9.5 + u * 2.6) * 0.18 + (santaX - u) * 0.08;
          const inFlowScarf = (u >= santaX - 2.25 && u <= santaX - 0.42 && Math.abs(sy - scarfY) < 0.22);

          const beardWave = Math.sin(u * 6.0 + sy * 4.0) * 0.08;
          const inBeard = (
            sdEllipse(u, sy, faceX + 0.28, faceY + 0.72, 0.82 + beardWave, 0.92) <= 0 &&
            sy > faceY - 0.06
          );
          const inMustache = sdEllipse(u, sy, faceX + 0.32, faceY + 0.12, 0.52, 0.22) <= 0;
          const inFace = sdCircle(u, sy, faceX, faceY, 0.58) <= 0;
          const inTorso = sdEllipse(u, sy, santaX, -0.45, 1.18, 1.22) <= 0;
          const dReinArm = sdSegment(u, v, santaX + 0.35, santaY - 0.22, reinHandX, reinHandY);
          const dReinGlove = sdCircle(u, v, reinHandX, reinHandY, 0.26);

          if (dMitten <= 0 || dReinGlove <= 0) {
            hit = true; cr = 238; cg = 36; cb = 52; gid = ID_AT;
          } else if (dCuff <= 0 || dPom <= 0 || dFurBrim < 0.27) {
            hit = true; cr = 252; cg = 254; cb = 255; gid = ID_AT;
          } else if (dArm < 0.30) {
            hit = true; cr = 235; cg = 28; cb = 46; gid = ID_HASH;
          } else if (inMustache || inBeard) {
            hit = true;
            cr = 252; cg = 254; cb = 255;
            gid = inMustache ? ID_W : (sy > faceY + 0.95 ? ID_STAR : ID_AT);
          } else if (dHatTop < 0.42 || dHatTail < 0.32) {
            hit = true; cr = 238; cg = 28; cb = 46; gid = ID_HASH;
          } else if (inFace) {
            const isEye = sdCircle(u, sy, faceX + 0.22, faceY - 0.12, 0.14) <= 0;
            const isCheek = sdCircle(u, sy, faceX + 0.32, faceY + 0.02, 0.16) <= 0;
            hit = true;
            if (isEye) {
              cr = 24; cg = 18; cb = 22; gid = ID_O;
            } else if (isCheek) {
              cr = 255; cg = 142; cb = 148; gid = ID_STAR;
            } else {
              cr = 255; cg = 202; cb = 172; gid = ID_HASH;
            }
          } else if (inFlowScarf) {
            hit = true;
            const isScarfTrim = u < santaX - 1.85;
            cr = isScarfTrim ? 252 : 242; cg = isScarfTrim ? 252 : 34; cb = isScarfTrim ? 255 : 58;
            gid = isScarfTrim ? ID_STAR : ID_TILDE;
          } else if (dReinArm < 0.27 || inTorso) {
            hit = true;
            const isBelt = inTorso && Math.abs(sy - (-0.18)) < 0.21;
            const isBuckle = isBelt && Math.abs(u - (santaX + 0.62)) < 0.26;
            const isFurTrim = Math.abs(u - (santaX + 0.65)) < 0.22;
            if (isBuckle) {
              cr = 255; cg = 216; cb = 77; gid = ID_AT;
            } else if (isBelt) {
              cr = 38; cg = 34; cb = 42; gid = ID_EQ;
            } else if (isFurTrim) {
              cr = 250; cg = 252; cb = 255; gid = ID_STAR;
            } else {
              cr = 235; cg = 28; cb = 46; gid = ID_HASH;
            }
          }
        }

        // 3) Classic Curved Sleigh, Plump Toy Sack & Golden Spiral-Curled Runners
        if (!hit && u > -9.5 && u < 3.1 && v > sleighBob - 2.9 && v < sleighBob + 3.5) {
          const sy = v - sleighBob;

          let onRunner = false;
          if (u >= -7.6 && u <= 0.9 && Math.abs(sy - 2.30) < 0.20) onRunner = true;
          if (u > 0.9 && u <= 2.55) {
            const curlY = 2.30 - Math.pow((u - 0.9) * 0.92, 1.85);
            if (Math.abs(sy - curlY) < 0.22) onRunner = true;
          }
          if (u > 1.3 && sy < 1.35 && Math.abs(sdCircle(u, sy, 1.88, 0.70, 0.48)) < 0.20) onRunner = true;
          const strut1 = sdSegment(u, sy, -5.4, 1.28, -5.7, 2.28) < 0.19;
          const strut2 = sdSegment(u, sy, -1.5, 1.28, -1.2, 2.28) < 0.19;

          if (onRunner || strut1 || strut2) {
            hit = true;
            cr = 255; cg = 218; cb = 76;
            gid = (strut1 || strut2) ? ID_PIPE : ID_EQ;
          } else {
            const hullBot = 1.36 - (u > -0.5 ? Math.pow((u + 0.5) * 0.62, 2) : 0)
                                 - (u < -5.9 ? Math.pow((-5.9 - u) * 0.55, 2) : 0);
            const hullTop = u < -4.3
              ? -1.42 + (u + 7.2) * 0.30
              : (u > -0.8 ? -0.34 - Math.pow((u + 0.8) * 0.64, 1.7) : -0.32);

            if (u >= -7.5 && u <= 1.35 && sy >= hullTop && sy <= hullBot) {
              hit = true;
              const isGoldTrim = Math.abs(sy - hullTop) < 0.23 || Math.abs(sy - (hullTop + 0.68)) < 0.13;
              if (isGoldTrim) {
                cr = 255; cg = 220; cb = 88; gid = ID_TILDE;
              } else {
                const shade = 0.62 + 0.42 * (1 - (sy - hullTop) / Math.max(0.4, hullBot - hullTop));
                cr = Math.min(255, 232 * shade);
                cg = Math.min(255, 26 * shade);
                cb = Math.min(255, 44 * shade);
                gid = shade > 0.88 ? ID_AT : ID_HASH;
              }
            } else if (u >= -7.1 && u <= -3.5 && sy >= -2.65 && sy <= -0.15) {
              // Plump warm-brown toy sack + 2 colorful ribboned boxes + [#45] red-white Candy Cane peeking out!
              const inGiftA = (u >= -4.85 && u <= -3.65 && sy >= -1.95 && sy <= -0.60);
              const inGiftB = (u >= -6.15 && u <= -5.05 && sy >= -2.35 && sy <= -1.25);
              const inCandyStem = (u >= -6.58 && u <= -6.22 && sy >= -2.35 && sy <= -1.10);
              const inCandyHook = (u >= -6.92 && u <= -6.22 && sy >= -2.60 && sy <= -2.22 && Math.hypot(u - (-6.58), sy - (-2.26)) < 0.36);
              const inSack = sdEllipse(u, sy, -5.65, -1.05, 1.25, 1.05) <= 0;

              if (inGiftA) {
                hit = true;
                const rib = Math.abs(u - (-4.25)) < 0.17 || Math.abs(sy - (-1.28)) < 0.17;
                cr = rib ? 255 : 44; cg = rib ? 222 : 202; cb = rib ? 78 : 98;
                gid = rib ? ID_PLUS : ID_HASH;
              } else if (inGiftB) {
                hit = true;
                const rib = Math.abs(u - (-5.60)) < 0.16 || Math.abs(sy - (-1.80)) < 0.16;
                cr = rib ? 255 : 245; cg = rib ? 248 : 68; cb = rib ? 120 : 158;
                gid = rib ? ID_PLUS : ID_HASH;
              } else if (inCandyStem || inCandyHook) {
                hit = true;
                const isRedStripe = (Math.floor((sy * 3.8 + u * 2.0)) & 1) === 0;
                cr = 255; cg = isRedStripe ? 44 : 252; cb = isRedStripe ? 72 : 255;
                gid = inCandyHook ? ID_TILDE : ID_HASH;
              } else if (inSack) {
                hit = true;
                const sShade = 0.78 + 0.25 * Math.max(0, -(sy + 1.0));
                cr = 188 * sShade; cg = 126 * sShade; cb = 68 * sShade;
                gid = ID_PCT;
              }
            }
          }
        }

        // 4) Dual Dynamic Golden Reins connecting Santa's hand -> all 4 Reindeer Pairs -> Lead Rudolph ([#42] minThick!)
        if (!hit && u >= reinHandX - 0.1 && u <= 28.1 && v >= -3.0 && v <= 2.4) {
          if (evalPiecewiseRein(u, v, nearReinX, nearReinY, time, minThick)) {
            hit = true;
            cr = 255; cg = 212; cb = 96;
            gid = ID_TILDE;
          } else if (evalPiecewiseRein(u, v, farReinX, farReinY, time + 0.4, minThick)) {
            hit = true;
            cr = 185; cg = 148; cb = 64;
            gid = ID_MINUS;
          }
        }

        if (hit) {
          if (putCell(c, r, zSanta, gid, cr, cg, cb) && bloom) {
            emitBloom(c, r, 255, 44, 68, isCloseUp ? 2.7 : 2.1, 0.88);
          }
        }
      }
    }

    // [#30] Sleigh Bow Lantern (u≈1.82, sy≈-0.42) + Short Warm Golden Forward Light Cone!
    const lanC = Math.round(rigCenterCol + 1.82 * rigScale);
    const lanR = Math.round(rigCenterRow + ((-0.42 + sleighBob) * rigScale) / charAspect);
    if (lanC >= 0 && lanC < cols && lanR >= 0 && lanR < rows) {
      if (putCell(lanC, lanR, zSanta - 0.5, ID_AT, 255, 226, 118)) {
        emitBloom(lanC, lanR, 255, 226, 118, 1.8, 0.65);
      }
      const coneStartC = Math.round(rigCenterCol + 2.1 * rigScale);
      const coneEndC = Math.round(rigCenterCol + 5.2 * rigScale);
      const coneSpan = Math.max(1, coneEndC - coneStartC);
      for (let bc = coneStartC; bc <= coneEndC; bc++) {
        if (bc < 0 || bc >= cols) continue;
        const frac = (bc - coneStartC) / coneSpan;
        const spread = Math.max(0, Math.round(frac * (isCloseUp ? 1.8 : 1.1)));
        for (let dr = -spread; dr <= spread; dr++) {
          const br = lanR + dr;
          if (br < 0 || br >= rows) continue;
          const edge = 1 - Math.abs(dr) / (spread + 1.1);
          const f = (1 - frac * 0.82) * edge * 0.72;
          if (f < 0.14) continue;
          putCell(bc, br, zSanta + 1, frac < 0.45 ? ID_COLON : ID_DOT, 255 * f, 220 * f, 122 * f);
        }
      }
    }

    // [#44] Twinkling Collar Bell Glint on the 5 Near-Row Reindeer (indices 0..4) at gallop crest!
    for (let d = 0; d < 5; d++) {
      const rd = REINDEER_TEAM[d];
      const ph = gallopPhase + rd.phase;
      if (Math.sin(ph) > 0.85) {
        const db = Math.sin(ph) * 0.36;
        const bc = Math.round(rigCenterCol + (rd.u + 1.72) * rigScale);
        const br = Math.round(rigCenterRow + ((rd.v + db - 0.08) * rigScale) / charAspect);
        putCell(bc, br, zSanta - 0.5, ID_STAR, 255, 240, 125);
      }
    }

    // [#30, #42] Soft Translucent Gliding Sleigh Shadow dimming existing near-hill snow directly in-buffer (0.58..0.82)!
    if (!isCloseUp) {
      const shCenter = rigCenterCol + RIG_MID_U * rigScale;
      const shHalfW = Math.max(8, Math.round(16.5 * rigScale));
      const scMin = Math.max(0, Math.floor(shCenter - shHalfW));
      const scMax = Math.min(cols - 1, Math.ceil(shCenter + shHalfW));
      for (let sc = scMin; sc <= scMax; sc++) {
        const edgeNorm = Math.abs(sc - shCenter) / shHalfW;
        if (edgeNorm > 1.0) continue;
        const dimF = 0.58 + 0.24 * edgeNorm;
        const rBase = nearHillRow[sc];
        for (let dr = 0; dr <= 2; dr++) {
          const sr = rBase + dr;
          if (sr < 0 || sr >= rows) continue;
          const idx = sr * cols + sc;
          if (zBuf[idx] >= 495 && zBuf[idx] <= 600 && charBuf[idx] !== 0) {
            const localDim = dr === 2 ? (dimF + (1 - dimF) * 0.45) : dimF;
            rBuf[idx] = (rBuf[idx] * localDim) | 0;
            gBuf[idx] = (gBuf[idx] * localDim) | 0;
            bBuf[idx] = (bBuf[idx] * localDim) | 0;
          }
        }
      }
    }

    // 5) Long Glistening Gold-White-Amber Stardust Stream behind Runners + [#43] Red-Gold Rudolph Nose Trail!
    const spawnCount = isCloseUp ? 7 : 4;
    for (let s = 0; s < spawnCount; s++) {
      if (sleighSparkles.length > 260) break;
      const spCol = rigCenterCol - (7.0 + Math.random() * 1.6) * rigScale;
      const spRow = rigCenterRow + ((2.15 + sleighBob + (Math.random() - 0.5) * 0.5) * rigScale) / charAspect;
      sleighSparkles.push({
        x: spCol,
        y: spRow,
        vx: -(isCloseUp ? (22 + Math.random() * 18) : (11 + Math.random() * 10)),
        vy: (Math.random() - 0.5) * 3.4,
        life: 1.0,
        decay: 0.52 + Math.random() * 0.38,
        warm: Math.random(),
        rudolph: false
      });
    }
    // [#43] Fiery red-gold stardust sparks streaming from lead Rudolph's nose in BOTH 'all' & 'santa' modes!
    if (sleighSparkles.length < 270 && Math.random() < (isCloseUp ? 0.72 : 0.45)) {
      const rud = REINDEER_TEAM[0];
      const rBob = Math.sin(gallopPhase + rud.phase) * 0.36;
      const rPitch = Math.cos(gallopPhase + rud.phase) * 0.11;
      const rnC = rigCenterCol + (rud.u + 3.95) * rigScale;
      const rnR = rigCenterRow + ((rud.v + rBob - 1.56 + rPitch * 1.3) * rigScale) / charAspect;
      if (rnC > 1 && rnC < cols - 1) {
        sleighSparkles.push({
          x: rnC,
          y: rnR,
          vx: -(isCloseUp ? (16 + Math.random() * 10) : (8 + Math.random() * 7)),
          vy: (Math.random() - 0.5) * 2.2,
          life: 0.85,
          decay: 1.05 + Math.random() * 0.4,
          warm: Math.random(),
          rudolph: true
        });
      }
    }

    for (let i = sleighSparkles.length - 1; i >= 0; i--) {
      const sp = sleighSparkles[i];
      sp.x += sp.vx * dt;
      sp.y += (sp.vy + Math.sin(time * 6 + i) * 1.3) * dt;
      sp.life -= sp.decay * dt;
      if (sp.life <= 0 || sp.x < -6) {
        sleighSparkles.splice(i, 1);
        continue;
      }
      const gid = sp.life > 0.74 ? ID_STAR : (sp.life > 0.46 ? ID_PLUS : (sp.life > 0.22 ? ID_COLON : ID_DOT));
      if (sp.rudolph) {
        putCell(
          Math.round(sp.x),
          Math.round(sp.y),
          zSanta + 1,
          gid,
          255 * sp.life,
          (64 + sp.warm * 145) * sp.life,
          (58 + sp.warm * 42) * sp.life
        );
      } else {
        putCell(
          Math.round(sp.x),
          Math.round(sp.y),
          zSanta + 2,
          gid,
          255 * sp.life,
          (188 + sp.warm * 65) * sp.life,
          (78 + sp.warm * 170) * sp.life
        );
      }
    }

    // 6) Parabolic 5x3 Falling Gift Parcels & Hemisphere Spark Burst on Ground Impact!
    nextGiftDropTimer -= dt;
    const dropX = rigCenterCol - 4.9 * rigScale;
    const dropFrac = dropX / Math.max(1, cols);
    const inDropZone = isCloseUp || (dropFrac > 0.06 && dropFrac < 0.94 && Math.abs(dropFrac - 0.5) > 0.15);
    if (nextGiftDropTimer <= 0 && inDropZone) {
      nextGiftDropTimer = isCloseUp ? (1.7 + Math.random() * 1.3) : (2.2 + Math.random() * 1.6);
      const dropY = rigCenterRow + ((1.4 + sleighBob) * rigScale) / charAspect;
      const giftCols = [
        { box: [242, 46, 68], rib: [255, 226, 95] },
        { box: [46, 212, 104], rib: [255, 78, 98] },
        { box: [255, 108, 178], rib: [255, 250, 220] },
        { box: [68, 148, 255], rib: [255, 224, 92] }
      ];
      const pal = giftCols[Math.floor(Math.random() * giftCols.length)];
      fallingGifts.push({
        x: dropX,
        y: dropY,
        vx: isCloseUp ? (-7.0 + Math.random() * 3.5) : (5.0 + Math.random() * 3.8),
        vy: -2.5,
        age: 0,
        landFrac: isCloseUp ? 0 : (0.785 + Math.random() * 0.095),
        box: pal.box,
        rib: pal.rib
      });
    }

    for (let i = fallingGifts.length - 1; i >= 0; i--) {
      const fg = fallingGifts[i];
      fg.age += dt;
      fg.x += (fg.vx + Math.sin(fg.age * 7.5) * 1.4) * dt;
      fg.y += fg.vy * dt;
      fg.vy += 19.5 * dt;

      const gc = Math.round(fg.x);
      const gr = Math.round(fg.y);
      if (gc < 2 || gc >= cols - 2) {
        fallingGifts.splice(i, 1);
        continue;
      }

      const landRow = isCloseUp
        ? Math.min(rows - 3, nearHillRow[gc] + 1)
        : Math.min(rows - 2, Math.floor(rows * (fg.landFrac || 0.81)));

      if (gr >= landRow) {
        // [#24] Detect if gift hits Frozen Pond -> trigger glacier blue ice-shatter splash!
        let inPond = false;
        if (lastPondRx > 0 && lastPondRy > 0) {
          const pdx = (gc - lastPondCX) / lastPondRx;
          const pdy = (landRow - lastPondCY) / lastPondRy;
          inPond = (pdx * pdx + pdy * pdy) <= 1.0;
        }
        spawnGiftImpactBurst(gc, landRow, fg.box, fg.rib, fg.isSpecial, inPond);
        fallingGifts.splice(i, 1);
        continue;
      }

      // Special clicked Santa gift leaves golden sparkles as it falls!
      if (fg.isSpecial && Math.random() < 0.65) {
        sleighSparkles.push({
          x: fg.x + (Math.random() - 0.5) * 2,
          y: fg.y - 1.5,
          vx: (Math.random() - 0.5) * 4,
          vy: -2.0 - Math.random() * 2.5,
          life: 0.75,
          decay: 1.1,
          warm: 0.9
        });
      }

      // [#41] Switch falling gift Z to <= 90 near snow ground so snow/pond NEVER swallow parcels in 'all' mode!
      const zGift = (gr >= groundStartRowRef - 2) ? Math.min(zSanta - 1, 90) : (zSanta - 1);

      // Crisp 5x3 ASCII Ribboned Gift Parcel with Top Bow '*'
      putCell(gc - 1, gr - 2, zGift, ID_LPAREN, fg.rib[0], fg.rib[1], fg.rib[2]);
      if (putCell(gc, gr - 2, zGift, ID_STAR, fg.rib[0], fg.rib[1], fg.rib[2]) && fg.isSpecial) {
        emitBloom(gc, gr - 2, 255, 224, 118, 1.8, 0.72);
      }
      putCell(gc + 1, gr - 2, zGift, ID_RPAREN, fg.rib[0], fg.rib[1], fg.rib[2]);

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const isVertRib = (dx === 0);
          const isHorzRib = (dy === 0);
          const isRib = isVertRib || isHorzRib;
          const col = isRib ? fg.rib : fg.box;
          const shade = dx < 0 ? 1.05 : 0.84;
          const gid = (isVertRib && isHorzRib) ? ID_PLUS : (isVertRib ? ID_PIPE : (isHorzRib ? ID_MINUS : ID_HASH));
          putCell(gc + dx, gr + dy, zGift, gid, col[0] * shade, col[1] * shade, col[2] * shade);
        }
      }
    }

    // [#41] Render Hemisphere Gift Impact Sparks & Expanding Snow/Ice Ripple at z = 42 (ALWAYS visible in 'all' & 'santa'!)
    for (let i = giftImpactSparks.length - 1; i >= 0; i--) {
      const sp = giftImpactSparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const drag = Math.pow(0.24, dt);
      sp.vx *= drag;
      sp.vy = sp.vy * drag + 11.5 * dt;
      sp.life -= sp.decay * dt;

      if (sp.life <= 0) {
        giftImpactSparks.splice(i, 1);
        continue;
      }

      const gid = sp.life > 0.72 ? ID_STAR
        : (sp.life > 0.46 ? ID_PLUS
        : (sp.life > 0.22 ? ID_COLON : ID_DOT));
      putCell(
        Math.round(sp.x),
        Math.round(sp.y),
        42,
        gid,
        sp.r * sp.life,
        sp.g * sp.life,
        sp.b * sp.life
      );
    }

    for (let i = giftImpactFlashes.length - 1; i >= 0; i--) {
      const fl = giftImpactFlashes[i];
      fl.life -= dt * (fl.isSpecial ? 1.55 : 2.25);
      if (fl.life <= 0) {
        giftImpactFlashes.splice(i, 1);
        continue;
      }
      const fr = fl.isIce ? 155 : 255;
      const fg = fl.isIce ? 232 : 236;
      const fb = fl.isIce ? 255 : 175;
      emitBloom(fl.x, fl.y, fr, fg, fb, fl.isSpecial ? 3.4 : 2.4, (fl.isSpecial ? 0.95 : 0.72) * fl.life);
      const ripSpan = Math.round((1 - fl.life) * (fl.isSpecial ? 14 : (fl.isIce ? 11 : 9))) + 1;
      putCell(fl.x - ripSpan, fl.y, 42, ID_TILDE, fr * fl.life, fg * fl.life, fb * fl.life);
      putCell(fl.x + ripSpan, fl.y, 42, ID_TILDE, fr * fl.life, fg * fl.life, fb * fl.life);
    }

    // 7) Floating "Ho Ho Ho! *" ASCII Trail when Santa & Sleigh are Clicked!
    for (let i = santaFloatingTexts.length - 1; i >= 0; i--) {
      const ft = santaFloatingTexts[i];
      ft.x += ft.vx * dt;
      ft.y += ft.vy * dt;
      ft.life -= ft.decay * dt;
      if (ft.life <= 0) {
        santaFloatingTexts.splice(i, 1);
        continue;
      }
      const alpha = ft.life > 0.8 ? 1.0 : ft.life / 0.8;
      const baseC = Math.round(ft.x);
      const baseR = Math.round(ft.y);
      const str = ft.text;
      for (let k = 0; k < str.length; k++) {
        const ch = str[k];
        if (ch === ' ') continue;
        const gid = CHAR_TO_ID[ch];
        if (!gid) continue;
        const isSpark = (ch === '*' || ch === '!');
        const cr = 255 * alpha;
        const cg = (isSpark ? 242 : 226) * alpha;
        const cb = (isSpark ? 170 : 124) * alpha;
        if (putCell(baseC + k, baseR, zSanta - 3, gid, cr, cg, cb) && ch === '*') {
          emitBloom(baseC + k, baseR, 255, 238, 165, 2.0, 0.82 * alpha);
        }
      }
    }

    // 8) 2.4 Close-Up Reindeer Details (Rudolph Nose Light Cone, Frosty Breath & Fast Foreground Pine Tops!)
    if (isCloseUp) {
      // 8a) Rudolph Warm Red-Orange Forward Light Cone (zSanta + 1)
      const rud = REINDEER_TEAM[0];
      const rudBob = Math.sin(gallopPhase + rud.phase) * 0.36;
      const rudPitch = Math.cos(gallopPhase + rud.phase) * 0.11;
      const noseCol = rigCenterCol + (rud.u + 4.10) * rigScale;
      const noseRow = rigCenterRow + ((rud.v + rudBob - 1.57 + rudPitch * 1.3) * rigScale) / charAspect;
      const beamCols = Math.min(34, Math.max(12, Math.round(rigScale * 5.2)));

      for (let dc = 1; dc <= beamCols; dc++) {
        const bc = Math.round(noseCol + dc);
        if (bc < 0 || bc >= cols) break;
        const frac = dc / beamCols;
        const halfSpread = (0.35 + frac * 2.65);
        const minDr = Math.ceil(-halfSpread);
        const maxDr = Math.floor(halfSpread);
        for (let dr = minDr; dr <= maxDr; dr++) {
          const br = Math.round(noseRow + dr);
          if (br < 0 || br >= rows) continue;
          const edgeFade = 1 - Math.abs(dr) / (halfSpread + 0.5);
          const falloff = Math.pow(1 - frac, 1.35) * edgeFade;
          if (falloff < 0.08) continue;
          if (((bc + dr) & 1) !== 0 && frac > 0.38) continue;
          const gid = frac < 0.28 ? ID_MINUS : (frac < 0.62 ? ID_COLON : ID_DOT);
          putCell(bc, br, zSanta + 1, gid, 255 * falloff, 110 * falloff, 65 * falloff);
        }
      }

      // 8b) Cold Winter Breath exhaled rhythmically from near-row reindeer snouts (indices 0..4)
      for (let d = 0; d < 5; d++) {
        const rd = REINDEER_TEAM[d];
        const ph = gallopPhase + rd.phase;
        if (Math.sin(ph) > 0.72 && deerBreath.length < 40 && Math.random() < 0.38) {
          const db = Math.sin(ph) * 0.36;
          const dp = Math.cos(ph) * 0.11;
          const sc = rigCenterCol + (rd.u + 4.05) * rigScale;
          const sr = rigCenterRow + ((rd.v + db - 1.45 + dp * 1.3) * rigScale) / charAspect;
          deerBreath.push({
            x: sc,
            y: sr,
            vx: -(12 + Math.random() * 10),
            vy: -(1.0 + Math.random() * 1.8),
            life: 1.0,
            decay: 1.65 + Math.random() * 0.85
          });
        }
      }

      for (let i = deerBreath.length - 1; i >= 0; i--) {
        const br = deerBreath[i];
        br.x += br.vx * dt;
        br.y += br.vy * dt;
        br.life -= br.decay * dt;
        if (br.life <= 0) {
          deerBreath.splice(i, 1);
          continue;
        }
        const gid = br.life > 0.65 ? ID_COMMA : (br.life > 0.32 ? ID_APOS : ID_DOT);
        putCell(Math.round(br.x), Math.round(br.y), zSanta - 1, gid,
          215 * br.life, 236 * br.life, 255 * br.life);
      }

      // 8c) [#25] Dual-Layer High-Speed Foreground Pine Forest (Back z=24 @ 1.45x + Front Moonlit/Frosted z=19 @ 2.65x!)
      const scrollBack = (hillScroll * 1.45) | 0;
      const backSpacing = 15;
      for (let c = 0; c < cols; c++) {
        const wc = c + scrollBack;
        const slot = ((wc % backSpacing) + backSpacing) % backSpacing;
        const treeId = Math.floor(wc / backSpacing);
        const hHash = ((treeId * 2654435761) >>> 0) % 10;
        if (hHash > 7) continue;
        const peakH = 7 + (hHash % 4); // 7..10 rows tall
        const dx = Math.abs(slot - 7);
        const colH = peakH - dx;
        if (colH <= 0) continue;

        for (let h = 0; h < colH; h++) {
          const r = rows - 1 - h;
          if (r < rows - 11) continue;
          const isTip = (h === colH - 1);
          const gid = (dx === 0 && isTip) ? ID_CARET : (isTip ? (slot < 7 ? ID_SLASH : ID_BSLASH) : ID_HASH);
          const sh = 0.5 + 0.5 * (h / Math.max(1, peakH));
          putCell(c, r, 24, gid, (18 + 16 * sh) | 0, (54 + 28 * sh) | 0, (74 + 28 * sh) | 0);
        }
      }

      const scrollFront = (hillScroll * 2.65) | 0;
      const frontSpacing = 11;
      for (let c = 0; c < cols; c++) {
        const wc = c + scrollFront;
        const slot = ((wc % frontSpacing) + frontSpacing) % frontSpacing;
        const treeId = Math.floor(wc / frontSpacing);
        const hHash = ((treeId * 2246822519) >>> 0) % 10;
        if (hHash > 7) continue;
        const peakH = 5 + (hHash % 4); // 5..8 rows tall
        const dx = Math.abs(slot - 5);
        const colH = peakH - dx;
        if (colH <= 0) continue;

        for (let h = 0; h < colH; h++) {
          const r = rows - 1 - h;
          if (r < rows - 9) continue;
          const isTip = (h === colH - 1);
          const isApex = (dx === 0 && isTip);
          const isMoonlitRight = (isTip && slot > 5);
          const isSnowBough = (!isTip && h >= colH - 2 && ((treeId + h) % 2 === 0));
          if (isApex) {
            putCell(c, r, 19, ID_CARET, 225, 242, 255);
            // [#46] High-speed blown snow whipped backward off rushing front pine peaks (pool max 16, z = 18)!
            if (pineWindSnow.length < 16 && Math.random() < 0.04) {
              pineWindSnow.push({
                x: c - 1,
                y: r,
                vx: -(32 + Math.random() * 13),
                vy: -1.8 + Math.random() * 3.2,
                life: 0.45,
                maxLife: 0.45
              });
            }
          } else if (isMoonlitRight) {
            putCell(c, r, 19, ID_BSLASH, 138, 178, 212);
          } else if (isTip) {
            putCell(c, r, 19, ID_SLASH, 22, 62, 74);
          } else if (isSnowBough) {
            putCell(c, r, 19, ID_TILDE, 210, 236, 255);
          } else {
            const sh = 0.55 + 0.45 * (h / Math.max(1, peakH));
            putCell(c, r, 19, ID_HASH, (10 + 8 * sh) | 0, (32 + 14 * sh) | 0, (42 + 14 * sh) | 0);
          }
        }
      }

      for (let i = pineWindSnow.length - 1; i >= 0; i--) {
        const pw = pineWindSnow[i];
        pw.x += pw.vx * dt;
        pw.y += pw.vy * dt;
        pw.life -= dt;
        if (pw.life <= 0 || pw.x < -2) {
          pineWindSnow.splice(i, 1);
          continue;
        }
        const f = pw.life / pw.maxLife;
        putCell(Math.round(pw.x), Math.round(pw.y), 18, f > 0.5 ? ID_MINUS : ID_DOT, 218 * f, 240 * f, 255 * f);
      }
    }
  }

  /* ------------------------------------------------------------------------
     INPUT HANDLING (ROTATE 3D TREE, ZOOM, SHAKE SNOW, CLICK ORNAMENTS / SKY FIREWORKS)
  ------------------------------------------------------------------------ */
  let isPointerDown = false;
  let downX = 0, downY = 0, lastX = 0, lastY = 0, lastShakeX = 0;
  let lastMoveTime = 0, lastVX = 0, shakeCount = 0;
  let pinchDist0 = 0;

  function attachCanvasEvents() {
    canvas.addEventListener('pointerdown', (e) => {
      isPointerDown = true;
      downX = lastX = lastShakeX = e.clientX;
      downY = lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (lastMoveTime > 0) {
        const dtMs = Math.max(1, now - lastMoveTime);
        const vx = (e.clientX - lastShakeX) / dtMs;
        if (Math.abs(vx) > 0.65 && vx * lastVX < 0) {
          shakeCount++;
          if (shakeCount >= 4 && isOpened) {
            triggerSnowSwirl(1.25);
            shakeCount = 0;
            if (callbacks.onSnowShake) callbacks.onSnowShake();
          }
        } else if (dtMs > 520) {
          shakeCount = Math.max(0, shakeCount - 1);
        }
        lastVX = vx;
      }
      lastShakeX = e.clientX;
      lastMoveTime = now;

      pointerCssX = e.clientX;
      pointerCssY = e.clientY;
      pointerHoverX = (e.clientX / Math.max(1, cssW)) * 2 - 1;

      if (!isPointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      targetTreeYaw += dx * 0.0085;
      dragParallax = Math.max(-1, Math.min(1, dragParallax + dx / Math.max(240, cssW * 0.45)));
      treePitch = Math.max(-0.10, Math.min(0.22, treePitch + dy * 0.0008));
    });

    window.addEventListener('pointerup', (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (!isOpened) return;

      if (Math.hypot(e.clientX - downX, e.clientY - downY) >= 9) return;
      handleSceneClick(e.clientX, e.clientY);
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      targetZoom = Math.max(0.74, Math.min(1.38, targetZoom + (e.deltaY < 0 ? 0.07 : -0.07)));
    }, { passive: false });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        pinchDist0 = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchDist0 > 0) {
        const cur = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        targetZoom = Math.max(0.74, Math.min(1.38, targetZoom + (cur - pinchDist0) * 0.003));
        pinchDist0 = cur;
      }
    }, { passive: true });
  }

  function handleSceneClick(x, y) {
    if (starHitbox && Math.hypot(x - starHitbox.x, y - starHitbox.y) <= starHitbox.r) {
      if (callbacks.onStarClick) callbacks.onStarClick(finalStarUnlocked);
      return;
    }

    for (let i = 0; i < userStarHitboxes.length; i++) {
      const us = userStarHitboxes[i];
      if (Math.hypot(x - us.x, y - us.y) <= us.r) {
        if (callbacks.onUserStarClick) callbacks.onUserStarClick(us.wishText, us.senderName, us.starIdx);
        return;
      }
    }

    const sortedWishes = wishHitboxes.slice().sort((a, b) => a.z - b.z);
    for (let i = 0; i < sortedWishes.length; i++) {
      const wh = sortedWishes[i];
      if (Math.hypot(x - wh.x, y - wh.y) <= wh.r) {
        if (callbacks.onWishClick) callbacks.onWishClick(wh.wishIdx);
        return;
      }
    }

    for (let i = 0; i < chimeHitboxes.length; i++) {
      const ch = chimeHitboxes[i];
      if (Math.hypot(x - ch.x, y - ch.y) <= ch.r) {
        if (callbacks.onChimeClick) callbacks.onChimeClick(ch.chimeIdx);
        return;
      }
    }

    // [#37] Direct Click on Snowman (bounces top hat + bursts 3 star sparks) & Arctic Fox (excited tail wag + bell chime!)
    if (snowmanHitbox && Math.hypot(x - snowmanHitbox.x, y - snowmanHitbox.y) <= snowmanHitbox.r) {
      snowmanBounceTimer = 0.5;
      for (let k = 0; k < 3; k++) {
        if (unlockedRiseSparks.length < 56) {
          unlockedRiseSparks.push({
            x: snowmanHitbox.c + (k - 1) * 1.5,
            y: snowmanHitbox.rCell - 3,
            vx: (k - 1) * 4.2,
            vy: -(6.5 + Math.random() * 2.5),
            life: 1.0,
            decay: 1.05
          });
        }
      }
      if (callbacks.onSnowmanClick) callbacks.onSnowmanClick(x, y);
      return;
    }
    if (foxHitbox && Math.hypot(x - foxHitbox.x, y - foxHitbox.y) <= foxHitbox.r) {
      foxWagBoostTimer = 1.2;
      if (callbacks.onFoxClick) callbacks.onFoxClick(x, y);
      return;
    }

    // 2.4 Direct Click on Santa, Sleigh & Reindeer -> Special Gift Drop + "Ho Ho Ho! *" Trail + Chime!
    if (
      santaHitbox &&
      x >= santaHitbox.minX && x <= santaHitbox.maxX &&
      y >= santaHitbox.minY && y <= santaHitbox.maxY
    ) {
      fallingGifts.push({
        x: santaHitbox.dropCol,
        y: santaHitbox.dropRow,
        vx: santaHitbox.isCloseUp ? -5.0 : 4.5,
        vy: -3.2,
        age: 0,
        landFrac: santaHitbox.isCloseUp ? 0 : (0.785 + Math.random() * 0.095),
        isSpecial: true,
        box: [255, 224, 96],
        rib: [255, 52, 118]
      });
      santaFloatingTexts.push({
        text: 'Ho Ho Ho! *',
        x: Math.max(2, Math.min(cols - 13, santaHitbox.textCol)),
        y: Math.max(4, santaHitbox.textRow),
        vx: santaHitbox.isCloseUp ? -14.0 : -8.5,
        vy: -1.35,
        life: 1.0,
        decay: 0.45
      });
      if (callbacks.onSantaClick) callbacks.onSantaClick(x, y);
      return;
    }

    if (
      klConstellationHitbox &&
      x >= klConstellationHitbox.minX && x <= klConstellationHitbox.maxX &&
      y >= klConstellationHitbox.minY && y <= klConstellationHitbox.maxY
    ) {
      triggerConstellationShow();
      if (callbacks.onConstellationClick) callbacks.onConstellationClick(klConstellationHitbox.cx, klConstellationHitbox.cy);
      return;
    }

    const clickCol = Math.round(x / cssCellW);
    const clickRow = Math.round(y / cssCellH);
    if (clickRow < rows * 0.74) {
      launchFireworkShell(clickCol, clickRow, undefined, true);
    }
  }

  // 3.2 Hover Highlight & Cursor Feedback on Clickable 3D Objects (exact click priority order)
  function updateHoverHighlight() {
    if (!isOpened) return;
    if (isPointerDown) {
      if (canvas.style.cursor !== 'grabbing') canvas.style.cursor = 'grabbing';
      return;
    }
    if (pointerCssX < 0 || pointerCssY < 0) return;

    const x = pointerCssX;
    const y = pointerCssY;
    let hx = -1, hy = -1, hr = 255, hg = 224, hb = 135;
    klConstellationHovered = false;

    if (starHitbox && Math.hypot(x - starHitbox.x, y - starHitbox.y) <= starHitbox.r) {
      hx = starHitbox.x; hy = starHitbox.y; hr = 255; hg = 236; hb = 148;
    } else {
      for (let i = 0; i < userStarHitboxes.length; i++) {
        const us = userStarHitboxes[i];
        if (Math.hypot(x - us.x, y - us.y) <= us.r) {
          hx = us.x; hy = us.y; hr = 255; hg = 230; hb = 155;
          break;
        }
      }
      if (hx < 0) {
        let bestZ = 1e9;
        for (let i = 0; i < wishHitboxes.length; i++) {
          const wh = wishHitboxes[i];
          if (wh.z < bestZ && Math.hypot(x - wh.x, y - wh.y) <= wh.r) {
            bestZ = wh.z; hx = wh.x; hy = wh.y; hr = 255; hg = 165; hb = 205;
          }
        }
      }
      if (hx < 0) {
        for (let i = 0; i < chimeHitboxes.length; i++) {
          const ch = chimeHitboxes[i];
          if (Math.hypot(x - ch.x, y - ch.y) <= ch.r) {
            hx = ch.x; hy = ch.y; hr = 255; hg = 228; hb = 142;
            break;
          }
        }
      }
      if (hx < 0 && snowmanHitbox && Math.hypot(x - snowmanHitbox.x, y - snowmanHitbox.y) <= snowmanHitbox.r) {
        hx = snowmanHitbox.x; hy = snowmanHitbox.y; hr = 225; hg = 245; hb = 255;
      }
      if (hx < 0 && foxHitbox && Math.hypot(x - foxHitbox.x, y - foxHitbox.y) <= foxHitbox.r) {
        hx = foxHitbox.x; hy = foxHitbox.y; hr = 255; hg = 232; hb = 188;
      }
      if (hx < 0 && santaHitbox && x >= santaHitbox.minX && x <= santaHitbox.maxX && y >= santaHitbox.minY && y <= santaHitbox.maxY) {
        hx = (santaHitbox.minX + santaHitbox.maxX) * 0.5;
        hy = (santaHitbox.minY + santaHitbox.maxY) * 0.5;
        hr = 255; hg = 212; hb = 112;
      }
      if (hx < 0 && klConstellationHitbox && x >= klConstellationHitbox.minX && x <= klConstellationHitbox.maxX && y >= klConstellationHitbox.minY && y <= klConstellationHitbox.maxY) {
        klConstellationHovered = true;
        hx = klConstellationHitbox.cx;
        hy = klConstellationHitbox.cy;
        hr = 255; hg = 224; hb = 162;
      }
    }

    if (hx >= 0) {
      if (canvas.style.cursor !== 'pointer') canvas.style.cursor = 'pointer';
      emitBloom(Math.round(hx / cssCellW), Math.round(hy / cssCellH), hr, hg, hb, 2.3, 0.52);
    } else if (canvas.style.cursor !== 'grab') {
      canvas.style.cursor = 'grab';
    }
  }

  /* ------------------------------------------------------------------------
     MAIN 60FPS ANIMATION LOOP
  ------------------------------------------------------------------------ */
  let lastFrameMs = performance.now();
  let frameLoopRafId = null;
  let resizeDebounceTimer = null;
  let avgFrameMs = 16.7;
  let slowFrameStreak = 0;
  let warmFrames = 0;

  function frameLoop(nowMs) {
    if (document.hidden) {
      frameLoopRafId = null;
      return;
    }
    frameLoopRafId = requestAnimationFrame(frameLoop);
    const rawDtMs = nowMs - lastFrameMs;
    const dt = Math.min(0.05, Math.max(0.001, rawDtMs * 0.001));
    lastFrameMs = nowMs;
    elapsedSec += dt;

    // Bulletproof viewport sync: catches resizes/visualViewport changes even when resize event is throttled or skipped
    const vpNow = getViewportSize();
    if (vpNow.w !== cssW || vpNow.h !== cssH) {
      rebuildGridAndGlyphAtlas();
    }

    if (isOpened) {
      timelineSec = (nowMs - openTimestamp) * 0.001;
      if (rawDtMs > 0 && rawDtMs < 120 && perfTier < 2) {
        warmFrames++;
        if (warmFrames > 30) {
          avgFrameMs += (rawDtMs - avgFrameMs) * 0.08;
          if (avgFrameMs > 25) {
            slowFrameStreak++;
            if (slowFrameStreak >= 45) {
              perfTier++;
              slowFrameStreak = 0;
              avgFrameMs = 16.7;
              warmFrames = 0;
              rebuildGridAndGlyphAtlas();
            }
          } else {
            slowFrameStreak = Math.max(0, slowFrameStreak - 1);
          }
        }
      }
    }
    if (finaleAuroraActive && finaleBlend < 1) {
      finaleBlend = Math.min(1, finaleBlend + dt / 2.0);
    }
    updateParallax(dt);

    clearBuffers();

    drawSkyMoonStarsAndAurora(dt, elapsedSec);
    updateAndDrawShootingStars(dt);
    computeAndDrawHillsAndSnowGround(dt, elapsedSec);
    updateAndDrawFireworks(dt, elapsedSec);
    render3DCenterpiece(dt, elapsedSec);
    updateAndDrawSantaRig(dt, elapsedSec);
    updateHoverHighlight();
    updateAndDrawFullScreenSnow(dt, elapsedSec);
    drawFrostVignette();

    flushToCanvas();
  }

  /* ------------------------------------------------------------------------
     PUBLIC API (100% COMPATIBLE WITH APP.JS)
  ------------------------------------------------------------------------ */
  function hexToRgbArr(hex) {
    const clean = String(hex || '#ff8fab').replace('#', '');
    const n = parseInt(clean, 16) || 0xff8fab;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function init(canvasOrContainer, opts) {
    detectEndianness();
    if (canvasOrContainer.tagName === 'CANVAS') {
      canvas = canvasOrContainer;
    } else {
      canvas = document.createElement('canvas');
      canvasOrContainer.appendChild(canvas);
    }
    ctx = canvas.getContext('2d', { alpha: false });

    if (opts && opts.callbacks) {
      Object.assign(callbacks, opts.callbacks);
    }

    rebuildGridAndGlyphAtlas();
    initEnvironment();
    build3DTreeGeometry();
    buildMorphClouds();
    attachCanvasEvents();

    if (document.fonts && typeof document.fonts.ready === 'object') {
      Promise.allSettled([
        document.fonts.load('700 48px "Dancing Script"'),
        document.fonts.load('600 14px "JetBrains Mono"')
      ]).then(() => document.fonts.ready).then(() => {
        sampleCalligraphyKhanhLinh();
        rebuildGridAndGlyphAtlas();
      });
    }

    const scheduleResize = () => {
      if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
      resizeDebounceTimer = setTimeout(() => {
        resizeDebounceTimer = null;
        const vp = getViewportSize();
        if (vp.w !== cssW || vp.h !== cssH) {
          rebuildGridAndGlyphAtlas();
        }
      }, 100);
    };
    window.addEventListener('resize', scheduleResize);
    window.addEventListener('orientationchange', scheduleResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleResize);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (frameLoopRafId !== null) {
          cancelAnimationFrame(frameLoopRafId);
          frameLoopRafId = null;
        }
      } else if (frameLoopRafId === null) {
        lastFrameMs = performance.now();
        warmFrames = 0;
        slowFrameStreak = 0;
        frameLoopRafId = requestAnimationFrame(frameLoop);
      }
    });

    lastFrameMs = performance.now();
    frameLoopRafId = requestAnimationFrame(frameLoop);
  }

  function openEnvelopeBurst() {
    isOpened = true;
    openTimestamp = performance.now();
    timelineSec = 0;
    santaFlyX = 0.42;
    triggerSnowSwirl(0.5);
  }

  function setViewMode(mode) {
    if (mode !== 'all' && mode !== 'tree' && mode !== 'santa') return;
    viewMode = mode;
  }

  function setMorphShape(shapeKey) {
    if (!['tree', 'heart', 'name', 'snowflake'].includes(shapeKey)) return;
    if (viewMode === 'santa') viewMode = 'all';
    activeMorph = shapeKey;
    morphTransition = 0;
    if (shapeKey !== 'tree') {
      treeYaw = ((treeYaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      targetTreeYaw = 0;
    }
  }

  function setSkyLighting() {
    skyMode = 'aurora';
  }

  function setBowColor(hexStr) {
    customBowRgb = hexToRgbArr(hexStr);
  }

  function getBowRgb() {
    return [customBowRgb[0], customBowRgb[1], customBowRgb[2]];
  }

  function addCandyCaneToTree() {
    if (customOrnaments3D.length >= MAX_CUSTOM_ORNAMENTS) return false;
    if (activeMorph !== 'tree') setMorphShape('tree');
    const hF = 0.16 + Math.random() * 0.68;
    const az = Math.random() * Math.PI * 2;
    const r = treeMaxReachAt(hF) + 0.055;
    customOrnaments3D.push({
      kind: 'candy',
      x: Math.cos(az) * r,
      y: hF * 1.94,
      z: Math.sin(az) * r
    });
    return true;
  }

  function addExtraBaubleToTree() {
    if (customOrnaments3D.length >= MAX_CUSTOM_ORNAMENTS) return false;
    if (activeMorph !== 'tree') setMorphShape('tree');
    const hF = 0.14 + Math.random() * 0.72;
    const az = Math.random() * Math.PI * 2;
    const r = treeMaxReachAt(hF) + 0.062;
    const colsArr = [[255, 95, 168], [255, 224, 92], [100, 235, 255], [88, 250, 138]];
    customOrnaments3D.push({
      kind: 'bauble',
      x: Math.cos(az) * r,
      y: hF * 1.94,
      z: Math.sin(az) * r,
      rgb: colsArr[Math.floor(Math.random() * colsArr.length)]
    });
    return true;
  }

  function getCustomOrnaments() {
    return customOrnaments3D.map((o) => o.rgb
      ? { kind: o.kind, x: o.x, y: o.y, z: o.z, rgb: o.rgb.slice() }
      : { kind: o.kind, x: o.x, y: o.y, z: o.z });
  }

  function setCustomOrnaments(list) {
    customOrnaments3D.length = 0;
    if (!Array.isArray(list)) return;
    const limit = Math.min(MAX_CUSTOM_ORNAMENTS, list.length);
    for (let i = 0; i < limit; i++) {
      const o = list[i];
      if (!o || (o.kind !== 'candy' && o.kind !== 'bauble')) continue;
      if (!isFinite(o.x) || !isFinite(o.y) || !isFinite(o.z)) continue;
      if (o.kind === 'bauble') {
        const rgb = Array.isArray(o.rgb) && o.rgb.length === 3 ? o.rgb.slice() : [255, 95, 168];
        customOrnaments3D.push({ kind: 'bauble', x: Number(o.x), y: Number(o.y), z: Number(o.z), rgb });
      } else {
        customOrnaments3D.push({ kind: 'candy', x: Number(o.x), y: Number(o.y), z: Number(o.z) });
      }
    }
  }

  function undoLastOrnament() {
    return customOrnaments3D.pop() || null;
  }

  function clearCustomOrnaments() {
    const n = customOrnaments3D.length;
    customOrnaments3D.length = 0;
    return n;
  }

  function launchPersonalWishStar(wishText, senderName, emailStatus) {
    if (activeMorph !== 'tree') setMorphShape('tree');
    const hF = 0.24 + Math.random() * 0.58;
    const az = Math.random() * Math.PI * 2;
    const r = treeMaxReachAt(hF) + 0.068;
    userWishStars3D.push({
      wishText,
      senderName: typeof senderName === 'string' ? senderName.trim() : '',
      emailStatus: typeof emailStatus === 'string' ? emailStatus : 'local',
      prog: 0,
      targetAz: az,
      targetR: r,
      targetY: hF * 1.94
    });
    return userWishStars3D.length - 1;
  }

  function setUserWishStarStatus(idx, status) {
    if (userWishStars3D[idx]) userWishStars3D[idx].emailStatus = status;
  }

  function getUserWishStars() {
    return userWishStars3D.map((w) => ({
      wishText: w.wishText,
      senderName: w.senderName || '',
      emailStatus: w.emailStatus || 'local',
      targetAz: w.targetAz,
      targetR: w.targetR,
      targetY: w.targetY
    }));
  }

  function restoreUserWishStars(list) {
    userWishStars3D.length = 0;
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
      const w = list[i];
      if (!w || typeof w.wishText !== 'string' || !w.wishText.trim()) continue;
      if (!isFinite(w.targetAz) || !isFinite(w.targetR) || !isFinite(w.targetY)) continue;
      const rawStatus = w.emailStatus;
      const normalizedStatus = rawStatus === 'sent' ? 'sent'
        : (rawStatus === 'sending' || rawStatus === 'failed') ? 'failed'
        : 'local';
      userWishStars3D.push({
        wishText: w.wishText,
        senderName: typeof w.senderName === 'string' ? w.senderName.trim() : '',
        emailStatus: normalizedStatus,
        prog: 1,
        targetAz: Number(w.targetAz),
        targetR: Number(w.targetR),
        targetY: Number(w.targetY)
      });
    }
  }

  function launchFireworkAt(xFrac, yFrac, forcedShape, delaySec) {
    const xf = Math.max(0.06, Math.min(0.94, Number(xFrac) || 0.5));
    const yf = Math.max(0.08, Math.min(0.45, Number(yFrac) || 0.19));
    const sh = forcedShape || 'heart';
    if (delaySec && delaySec > 0) {
      finaleSalvoTimers.push({ delay: delaySec, xFrac: xf, yFrac: yf, shape: sh });
    } else {
      launchFireworkShell(cols * xf, rows * yf, sh, true);
    }
  }

  function triggerSnowSwirl(power) {
    snowWindBoost = Math.min(1.5, Math.max(snowWindBoost, power || 0.95));
  }

  function setAudioEnergy(val) {
    audioEnergy = Math.max(0.05, Math.min(1.0, val));
  }

  function setGalaxyExpansion(val) {
    targetGalaxyExpand = Math.max(0, Math.min(1.0, val));
  }

  function triggerGrandFinaleFireworks() {
    finaleAuroraActive = true;
    finaleSalvoTimers.push(
      { delay: 0.06, xFrac: 0.27, yFrac: 0.19, shape: 'heart' },
      { delay: 0.68, xFrac: 0.73, yFrac: 0.17, shape: 'heart' },
      { delay: 1.32, xFrac: 0.25, yFrac: 0.15, shape: 'heart' },
      { delay: 1.96, xFrac: 0.75, yFrac: 0.19, shape: 'heart' }
    );
  }

  function setWishUnlocked(wishIdx) {
    if (wishIdx >= 0 && wishIdx < unlockedWishIds.length) {
      unlockedWishIds[wishIdx] = 1;
    }
  }

  function unlockFinalStar(opts) {
    finalStarUnlocked = true;
    if (opts && opts.restoreAurora) {
      finaleAuroraActive = true;
      finaleBlend = 1;
    }
  }

  function toggleAutoRotate() {
    autoRotate = !autoRotate;
    return autoRotate;
  }

  function setAutoRotate(val) {
    autoRotate = Boolean(val);
    return autoRotate;
  }

  function setConstellationAwakened(val) {
    klConstellationAwakened = Boolean(val);
  }

  function getAsciiCanvas() {
    return canvas;
  }

  window.AsciiScene3D = {
    init,
    openEnvelopeBurst,
    setViewMode,
    setMorphShape,
    setSkyLighting,
    setBowColor,
    getBowRgb,
    addCandyCaneToTree,
    addExtraBaubleToTree,
    getCustomOrnaments,
    setCustomOrnaments,
    undoLastOrnament,
    clearCustomOrnaments,
    launchPersonalWishStar,
    setUserWishStarStatus,
    getUserWishStars,
    restoreUserWishStars,
    launchFireworkAt,
    triggerSnowSwirl,
    setAudioEnergy,
    setGalaxyExpansion,
    setWishUnlocked,
    unlockFinalStar,
    triggerGrandFinaleFireworks,
    setConstellationAwakened,
    toggleAutoRotate,
    setAutoRotate,
    getAsciiCanvas
  };
})();
