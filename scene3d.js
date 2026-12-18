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
    " .'`^\",:;!i><~+_-?][}{1)(|/\\*#%&@WMov023456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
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

  /* ------------------------------------------------------------------------
     2. RENDERER & ZERO-GC FLAT TYPED-ARRAY CELL BUFFERS
  ------------------------------------------------------------------------ */
  let canvas, ctx;
  let cssW = 0, cssH = 0, renderScale = 1.6;
  let pWidth = 0, pHeight = 0;
  let pCellW = 8, pCellH = 14;
  let cssCellW = 4.6, cssCellH = 8.9;
  let charAspect = 1.92;
  let cols = 260, rows = 88, totalCells = 22880;

  let charBuf, rBuf, gBuf, bBuf, zBuf;
  let bloomR, bloomG, bloomB, bloomChar;
  let alpineRidgeRow, midHillRow, nearHillRow;
  let alpineSlope;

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
  let skyMode = 'pastel';   // 'pastel' | 'aurora' | 'sunset'

  let autoRotate = true;
  let treeYaw = 0.25;
  let targetTreeYaw = 0.25;
  let treePitch = 0.075;
  const STATIC_GROUND_YAW = 0.18;
  const STATIC_GROUND_PITCH = 0.075;

  let userZoom = 1.0;
  let targetZoom = 1.0;

  let audioEnergy = 0.18;
  let galaxyExpand = 0;
  let targetGalaxyExpand = 0;
  let snowWindBoost = 0;
  let finalStarUnlocked = false;
  let customBowRgb = [255, 130, 172];
  let droppedGiftCount = 0;

  // Interactive 2D Projected Hitboxes (in CSS coordinates)
  let starHitbox = null;
  const wishHitboxes = [];
  const chimeHitboxes = [];
  const userStarHitboxes = [];

  const callbacks = {
    onWishClick: null,
    onStarClick: null,
    onChimeClick: null,
    onUserStarClick: null,
    onSnowShake: null,
    onGiftCountChange: null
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

  function rebuildGridAndGlyphAtlas() {
    cssW = Math.max(320, window.innerWidth);
    cssH = Math.max(320, window.innerHeight);

    // Supersample at >= 1.65x on 1x displays so small 7.6px CSS glyphs stay razor-crisp!
    const nativeDpr = window.devicePixelRatio || 1;
    renderScale = Math.min(2.0, Math.max(1.65, nativeDpr));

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

    frameImgData = ctx.createImageData(pWidth, pHeight);
    framePixels32 = new Uint32Array(frameImgData.data.buffer);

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
          if (bloomChar[idx] === 0) continue;
          gid = bloomChar[idx];
          cr = blR > 255 ? 255 : blR;
          cg = blG > 255 ? 255 : blG;
          cb = blB > 255 ? 255 : blB;
        } else if (blR | blG | blB) {
          cr = cr + blR > 255 ? 255 : cr + blR;
          cg = cg + blG > 255 ? 255 : cg + blG;
          cb = cb + blB > 255 ? 255 : cb + blB;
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
  const milkyWayDots = [];
  const fullScreenSnow = [];
  const shootingStars = [];
  const fireworkShells = [];
  const fireworkSparks = [];
  let hillScroll = 0;
  let nextShootingStarTimer = 0.9;
  let nextFireworkTimer = 1.3;

  function initEnvironment() {
    skyStars.length = 0;
    for (let i = 0; i < 225; i++) {
      // Tier 2 = 14 major beacon stars with cross-glints, Tier 1 = mid twinkle, Tier 0 = faint bg
      const tier = i < 14 ? 2 : (i < 95 ? 1 : 0);
      const tintPick = i % 3;
      const rgb = tintPick === 0 ? [205, 232, 255] : (tintPick === 1 ? [255, 240, 200] : [255, 252, 255]);
      skyStars.push({
        tier,
        nx: Math.random(),
        ny: 0.02 + Math.random() * 0.62,
        phase: Math.random() * Math.PI * 2,
        speed: tier === 2 ? (1.6 + Math.random() * 1.8) : (1.1 + Math.random() * 2.5),
        rgb
      });
    }

    milkyWayDots.length = 0;
    for (let i = 0; i < 260; i++) {
      const u = Math.random();
      const bandY = 0.52 - u * 0.42 + (Math.random() - 0.5) * 0.11;
      if (bandY > 0.02 && bandY < 0.62) {
        milkyWayDots.push({
          nx: u,
          ny: bandY,
          bright: 0.18 + Math.random() * 0.35
        });
      }
    }

    fullScreenSnow.length = 0;
    for (let i = 0; i < 460; i++) {
      const layer = i < 210 ? 0 : (i < 370 ? 1 : 2); // 0=far, 1=mid, 2=near
      fullScreenSnow.push({
        layer,
        nx: Math.random(),
        ny: Math.random(),
        vy: layer === 0 ? (0.028 + Math.random() * 0.022) : (layer === 1 ? 0.055 + Math.random() * 0.036 : 0.092 + Math.random() * 0.05),
        vx: (Math.random() - 0.5) * 0.014,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.007 + layer * 0.0055
      });
    }
  }

  function drawSkyMoonStarsAndAurora(time) {
    // 1) Sky Atmosphere Layer (Milky Way in 'pastel', Dual Vertical Aurora Curtains in 'aurora', Horizon Glow in 'sunset')
    if (skyMode === 'pastel') {
      for (let i = 0; i < milkyWayDots.length; i++) {
        const mw = milkyWayDots[i];
        const c = (mw.nx * (cols - 1)) | 0;
        const r = (mw.ny * (rows - 1)) | 0;
        putCell(c, r, 950, mw.bright > 0.38 ? ID_COLON : ID_DOT,
          135 * mw.bright, 118 * mw.bright, 175 * mw.bright);
      }
    } else if (skyMode === 'aurora') {
      const maxAuroraRow = Math.floor(rows * 0.48);
      for (let layer = 0; layer < 2; layer++) {
        const baseFrac = layer === 0 ? 0.19 : 0.27;
        for (let c = 0; c < cols; c++) {
          const nx = c / cols;
          const wave = Math.sin(nx * (6.2 + layer * 2.5) + time * (0.48 - layer * 0.15) + layer * 1.9) * (rows * 0.045)
                     + Math.cos(nx * 13.5 - time * 0.35) * (rows * 0.018);
          const baseR = Math.floor(rows * baseFrac + wave);
          const streakH = Math.max(4, Math.floor(rows * (0.075 + 0.025 * Math.sin(nx * 19 + time)) * (0.85 + audioEnergy * 0.35)));

          for (let dr = -streakH; dr <= 2; dr++) {
            const rr = baseR + dr;
            if (rr < 1 || rr > maxAuroraRow) continue;
            if (((c + layer) % 2 !== 0) && Math.abs(dr) > 2) continue;

            const vFrac = (dr + streakH) / (streakH + 2); // 0 at top violet tip -> 1 at bright emerald bottom curtain
            const inten = Math.sin(vFrac * Math.PI) * (layer === 0 ? 0.78 : 0.55) * (0.82 + audioEnergy * 0.32);
            if (inten < 0.08) continue;

            // Emerald green (bottom) -> Cyan-blue (mid) -> Violet-magenta (top)
            let cr, cg, cb;
            if (vFrac > 0.55) {
              const m = (vFrac - 0.55) / 0.45;
              cr = (32 * m + 45 * (1 - m)) * inten;
              cg = (245 * m + 195 * (1 - m)) * inten;
              cb = (155 * m + 235 * (1 - m)) * inten;
            } else {
              const m = vFrac / 0.55;
              cr = (45 * m + 198 * (1 - m)) * inten;
              cg = (195 * m + 68 * (1 - m)) * inten;
              cb = (235 * m + 220 * (1 - m)) * inten;
            }
            const gid = inten > 0.52 ? ID_PIPE : (inten > 0.34 ? ID_EXCL : (inten > 0.18 ? ID_COLON : ID_DOT));
            putCell(c, rr, 880 + layer, gid, cr, cg, cb);
          }
        }
      }
    } else if (skyMode === 'sunset') {
      // Soft rose-violet twilight horizon glow behind distant Alpine peaks
      const hStart = Math.floor(rows * 0.32);
      const hEnd = Math.floor(rows * 0.62);
      for (let r = hStart; r < hEnd; r++) {
        const vf = (r - hStart) / Math.max(1, hEnd - hStart);
        for (let c = 0; c < cols; c += 2) {
          if (((c + r) & 3) !== 0) continue;
          const cr = (88 + vf * 125) * 0.55;
          const cg = (34 + vf * 58) * 0.55;
          const cb = (82 + vf * 64) * 0.55;
          putCell(c, r, 885, vf > 0.6 ? ID_COLON : ID_DOT, cr, cg, cb);
        }
      }
    }

    // 2) 225 Multi-Tier Twinkling Stars (z = 935)
    for (let i = 0; i < skyStars.length; i++) {
      const st = skyStars[i];
      const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(time * st.speed + st.phase));
      const c = (st.nx * (cols - 1)) | 0;
      const r = (st.ny * (rows - 1)) | 0;

      if (st.tier === 0) {
        putCell(c, r, 940, ID_DOT, st.rgb[0] * tw * 0.52, st.rgb[1] * tw * 0.52, st.rgb[2] * tw * 0.52);
      } else if (st.tier === 1) {
        const gid = tw > 0.78 ? ID_PLUS : (tw > 0.45 ? ID_COLON : ID_DOT);
        putCell(c, r, 936, gid, st.rgb[0] * tw * 0.82, st.rgb[1] * tw * 0.82, st.rgb[2] * tw * 0.82);
      } else {
        // Major beacon star with subtle cross glint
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

    // 3) Sculpted SDF Crescent Moon in Upper-Right Sky (z = 910, clears HUD & Santa path)
    const moonCol = Math.round(cols * 0.86);
    const moonRow = Math.round(rows * 0.16);
    const moonR = Math.max(3.6, Math.min(6.4, cols * 0.022));
    const cutOffsetX = -moonR * 0.46;
    const cutOffsetY = -moonR * 0.18;
    const cutR = moonR * 0.86;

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
          const lit = Math.min(1, 0.55 + edgeDist * 0.45);
          const gid = lit > 0.85 ? ID_AT : (lit > 0.68 ? ID_HASH : ID_STAR);
          putCell(moonCol + dx, moonRow + dy, 910, gid, 255 * lit, 248 * lit, 215 * lit);
        } else if (dOuter > 0 && dOuter < 2.2) {
          // Delicate circular moonlight aura
          const aura = (1 - dOuter / 2.2) * 0.34;
          putCell(moonCol + dx, moonRow + dy, 915, dOuter < 1.1 ? ID_COLON : ID_DOT,
            245 * aura, 240 * aura, 210 * aura);
        }
      }
    }
  }

  // Diagonal Shooting Stars: Bottom-Left -> Top-Right (z = 840)
  function updateAndDrawShootingStars(dt) {
    nextShootingStarTimer -= dt;
    if (nextShootingStarTimer <= 0 && shootingStars.length < 3) {
      nextShootingStarTimer = 1.6 + Math.random() * 2.9;
      const sx = Math.random() * 0.34 * cols;
      const sy = (0.65 + Math.random() * 0.32) * rows;
      const tx = (0.66 + Math.random() * 0.33) * cols;
      const ty = (0.04 + Math.random() * 0.30) * rows;

      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.hypot(dx, dy * charAspect) || 1;
      const speed = 46 + Math.random() * 24;

      shootingStars.push({
        x: sx,
        y: sy,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        tailLen: 18 + Math.floor(Math.random() * 12),
        age: 0,
        maxAge: (dist / speed) * (0.88 + Math.random() * 0.24)
      });
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.age >= s.maxAge || s.x > cols + 24 || s.y < -24) {
        shootingStars.splice(i, 1);
        continue;
      }

      const lifeRatio = s.age / s.maxAge;
      const fade = lifeRatio < 0.14 ? (lifeRatio / 0.14) : Math.max(0, 1 - (lifeRatio - 0.14) / 0.86);
      const mag = Math.hypot(s.vx, s.vy) || 1;
      const stepX = -s.vx / mag;
      const stepY = -s.vy / mag;

      const hc = Math.round(s.x);
      const hr = Math.round(s.y);
      if (putCell(hc, hr, 840, fade > 0.5 ? ID_AT : ID_STAR, 255 * fade, 250 * fade, 228 * fade) && fade > 0.45) {
        emitBloom(hc, hr, 170 * fade, 205 * fade, 255 * fade, 1.6, 0.5);
      }

      for (let t = 1; t <= s.tailLen; t++) {
        const tf = fade * (1 - t / (s.tailLen + 1));
        if (tf <= 0.05) continue;
        const tc = Math.round(s.x + stepX * t * 0.9);
        const tr = Math.round(s.y + stepY * t * 0.9);
        const ratio = t / s.tailLen;
        const gid = ratio < 0.36 ? ID_SLASH : (ratio < 0.64 ? ID_PLUS : (ratio < 0.84 ? ID_COLON : ID_DOT));
        putCell(tc, tr, 841, gid, (245 - ratio * 95) * tf, (248 - ratio * 50) * tf, 255 * tf);
      }
    }
  }

  // 3-Layer Artistic Landscape: 1) Sharp Moonlit Alpine Peaks (z=720), 2) Pine-Crowned Mid Hills (z=600),
  // 3) Foreground Snow Hills (z=500) + Illuminated Wide Snow Ground (z=180..35)
  function computeAndDrawHillsAndSnowGround(dt, time) {
    if (viewMode === 'santa') {
      hillScroll += dt * 32.0;
    }

    const groundStartRow = Math.floor(rows * (viewMode === 'santa' ? 0.84 : 0.79));

    for (let c = 0; c < cols; c++) {
      // Layer 1: Multi-octave ridged Alpine Mountain Peaks
      const mx = (c + hillScroll * 0.22) * 0.022;
      const peak1 = 1.0 - Math.abs(Math.sin(mx));
      const peak2 = (1.0 - Math.abs(Math.sin(mx * 2.15 + 1.3))) * 0.45;
      const peak3 = Math.sin(mx * 0.45) * 0.25;
      const hVal = (peak1 + peak2 + peak3) / 1.7;
      alpineRidgeRow[c] = Math.floor(rows * 0.59 - hVal * rows * 0.145);

      // Layer 2: Soft rolling mid hills
      const hx1 = (c + hillScroll * 0.52) * 0.036;
      midHillRow[c] = Math.floor(rows * 0.655 + Math.sin(hx1 + 1.8) * rows * 0.038 + Math.cos(hx1 * 1.65) * rows * 0.018);

      // Layer 3: Foreground snow hills
      const hx2 = (c + hillScroll * 0.92) * 0.048;
      nearHillRow[c] = Math.floor(rows * 0.725 + Math.sin(hx2 + 3.9) * rows * 0.030 + Math.cos(hx2 * 0.85) * rows * 0.015);
    }

    // Dim mountain/hill ridges subtly right behind 3D Morph sculptures ('heart'/'name'/'snowflake') for crystal-clear contrast
    const morphBackdropDim = (isOpened && viewMode !== 'santa' && activeMorph !== 'tree');

    // Layer 1 Render: 3D Moonlit Alpine Mountains (z = 720; right-facing slopes catch silver moonlight!)
    for (let c = 0; c < cols; c++) {
      const rTop = alpineRidgeRow[c];
      const rPrev = alpineRidgeRow[Math.max(0, c - 1)];
      const rNext = alpineRidgeRow[Math.min(cols - 1, c + 1)];
      const slope = rNext - rPrev; // > 0 means descending toward right -> faces the upper-right Crescent Moon!
      alpineSlope[c] = slope;
      const moonFacing = slope >= 0;

      const centerDist = Math.abs(c - cols * 0.5) / (cols * 0.28);
      const ridgeMul = morphBackdropDim ? (0.42 + 0.58 * Math.min(1, Math.pow(centerDist, 1.5))) : 1.0;

      const crestGid = slope < 0 ? ID_SLASH : (slope > 0 ? ID_BSLASH : ID_CARET);
      putCell(c, rTop, 720, crestGid,
        (moonFacing ? 210 : 125) * ridgeMul,
        (moonFacing ? 234 : 158) * ridgeMul,
        (moonFacing ? 255 : 212) * ridgeMul
      );

      const scrollAlp = (hillScroll * 0.22) | 0;
      const maxR = Math.min(rows - 1, midHillRow[c] + 3);
      for (let r = rTop + 1; r < maxR; r++) {
        const depthFromPeak = r - rTop;
        const idx = r * cols + c;
        if (720 > zBuf[idx]) continue;
        zBuf[idx] = 720;

        let h = ((c + scrollAlp) * 374761393 + r * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;

        if (moonFacing && depthFromPeak < 5 + (h % 4)) {
          // Silver-ice snow mantle on moon-facing mountain slope
          const fade = (1 - depthFromPeak / 9.5) * ridgeMul;
          charBuf[idx] = depthFromPeak < 2 ? ID_BSLASH : (depthFromPeak < 4 ? ID_COLON : ID_DOT);
          rBuf[idx] = (185 * fade + 18 * (1 - fade)) | 0;
          gBuf[idx] = (218 * fade + 32 * (1 - fade)) | 0;
          bBuf[idx] = (252 * fade + 72 * (1 - fade)) | 0;
        } else {
          // Shadowed indigo mountain flank
          const pat = h & 15;
          charBuf[idx] = pat === 0 ? ID_COLON : (pat < 4 ? ID_DOT : ID_SPACE);
          rBuf[idx] = 15;
          gBuf[idx] = 30;
          bBuf[idx] = 70;
        }
      }
    }

    // Layer 2 Render: Mid Snow Hills + Distant Pine Forest Silhouettes along the Ridge (z = 600)
    const scrollMidInt = (hillScroll * 0.52) | 0;
    for (let c = 0; c < cols; c++) {
      const rTop = midHillRow[c];
      const worldCol = c + scrollMidInt;
      const centerDist = Math.abs(c - cols * 0.5) / (cols * 0.28);
      const ridgeMul = morphBackdropDim ? (0.42 + 0.58 * Math.min(1, Math.pow(centerDist, 1.5))) : 1.0;

      // Distant miniature pine tree silhouettes spaced naturally along the hill crest
      const treeSlot = ((worldCol % 9) + 9) % 9;
      const treeHash = (((worldCol - treeSlot) * 2654435761) >>> 0) % 10;
      const allowDistantPine = viewMode === 'santa' || Math.abs(c - cols * 0.5) > cols * 0.19;
      if (allowDistantPine && treeHash < 6) {
        const pineH = 2 + (treeHash % 2);
        if (treeSlot === 4) {
          putCell(c, rTop - pineH, 598, ID_CARET, 52, 112, 118);
          for (let py = 1; py < pineH; py++) {
            putCell(c, rTop - py, 598, ID_PIPE, 28, 72, 78);
          }
        } else if (treeSlot === 3 && pineH >= 2) {
          putCell(c, rTop - 1, 598, ID_SLASH, 38, 92, 98);
        } else if (treeSlot === 5 && pineH >= 2) {
          putCell(c, rTop - 1, 598, ID_BSLASH, 38, 92, 98);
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

    // Layer 3 Render: Foreground Snow Hills (z = 500)
    const scrollNearInt = (hillScroll * 0.92) | 0;
    for (let c = 0; c < cols; c++) {
      const rTop = nearHillRow[c];
      const centerDist = Math.abs(c - cols * 0.5) / (cols * 0.28);
      const ridgeMul = morphBackdropDim ? (0.48 + 0.52 * Math.min(1, Math.pow(centerDist, 1.5))) : 1.0;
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

    // Wide Foreground 3D Snow Ground (z = 180 -> 35) with Organic Non-Periodic Snowdrifts & Smooth Warm Light Pool
    const centerCol = cols * 0.5;
    const scrollGroundInt = viewMode === 'santa' ? ((hillScroll * 1.48) | 0) : 0;

    for (let r = groundStartRow; r < rows; r++) {
      const depthFrac = (r - groundStartRow) / Math.max(1, rows - 1 - groundStartRow);
      const zGround = 180 - depthFrac * 145; // 180 -> 35

      for (let c = 0; c < cols; c++) {
        const dxNorm = (c - centerCol) / (cols * 0.30);
        const dyNorm = (depthFrac - 0.32) * 1.45;
        const radial = Math.hypot(dxNorm, dyNorm);
        const lightPool = (viewMode !== 'santa' && isOpened) ? Math.pow(Math.max(0, 1 - radial), 1.65) : 0;

        const wc = c + scrollGroundInt;
        // Avalanche 2D integer hash eliminates all periodic horizontal barcode patterns!
        let h = (wc * 374761393 + r * 668265263) | 0;
        h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
        const pat = h % 64;

        // Smooth rolling 3D snowdrift contour waves
        const driftWave = Math.sin(wc * 0.055 + Math.sin(r * 0.45) * 1.8) * 0.5 + 0.5;
        const isDriftCrest = Math.abs(Math.sin(wc * 0.042 + r * 0.62)) > 0.94;

        let gid;
        if (r === groundStartRow) {
          gid = ID_TILDE;
        } else if (pat === 0 && depthFrac > 0.18) {
          gid = ID_STAR; // Sparkling ice crystal on snow
        } else if (isDriftCrest && pat < 38) {
          gid = ID_TILDE;
        } else if (lightPool > 0.32) {
          gid = pat < 7 ? ID_PLUS : (pat < 18 ? ID_TILDE : (pat < 34 ? ID_COLON : (pat < 52 ? ID_DOT : ID_SPACE)));
        } else {
          gid = pat < 3 ? ID_PLUS : (pat < 9 ? ID_TILDE : (pat < 20 ? ID_COLON : (pat < 38 ? ID_DOT : ID_SPACE)));
        }

        let sr = 78 + depthFrac * 68 + driftWave * 22;
        let sg = 104 + depthFrac * 72 + driftWave * 22;
        let sb = 156 + depthFrac * 68 + driftWave * 16;

        if (lightPool > 0.02) {
          const pulse = 0.85 + 0.15 * Math.sin(time * 3.6) + audioEnergy * 0.25;
          if (activeMorph === 'heart' || activeMorph === 'name') {
            sr += lightPool * 128 * pulse;
            sg += lightPool * 42 * pulse;
            sb += lightPool * 66 * pulse;
          } else if (timelineSec > 4.5) {
            sr += lightPool * 122 * pulse;
            sg += lightPool * 78 * pulse;
            sb -= lightPool * 10;
          }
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
  }

  // 2-Phase Fireworks: Rising Shells (z = 650, emerging from behind Mid Hills z=600) + 360° Bursts (z = 380)
  const FW_PALETTES = [
    [[255, 58, 80], [255, 220, 88]],
    [[68, 248, 128], [255, 250, 224]],
    [[255, 95, 182], [255, 222, 136]],
    [[96, 220, 255], [255, 255, 255]],
    [[255, 208, 66], [255, 102, 58]]
  ];

  function launchFireworkShell(targetCol, targetRow) {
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
      : rows * (0.11 + Math.random() * 0.23);

    const distY = Math.max(8, startY - apexY);
    const gravity = 28.0;
    const vy0 = -Math.sqrt(2 * gravity * distY);
    const flightTime = Math.abs(vy0) / gravity;
    const vx0 = targetCol !== undefined
      ? ((targetCol - launchCol) / Math.max(0.4, flightTime))
      : (Math.random() - 0.5) * 8.0;

    fireworkShells.push({
      x: launchCol,
      y: startY,
      vx: vx0,
      vy: vy0,
      gravity,
      apexY,
      palette: FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)],
      trail: []
    });
  }

  function explodeFirework(x, y, palette) {
    const count = 76 + Math.floor(Math.random() * 28);
    emitBloom(Math.round(x), Math.round(y), 255, 242, 200, 2.8, 0.85);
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
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  function updateAndDrawFireworks(dt, time) {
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
        explodeFirework(sh.x, sh.y, sh.palette);
        fireworkShells.splice(i, 1);
      }
    }

    for (let i = fireworkSparks.length - 1; i >= 0; i--) {
      const sp = fireworkSparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const drag = Math.pow(0.28, dt);
      sp.vx *= drag;
      sp.vy = sp.vy * drag + 6.2 * dt;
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
      if (putCell(c, r, 380, gid, sp.r * lv, sp.g * lv, sp.b * lv) && sp.life > 0.78 && (i % 5 === 0)) {
        emitBloom(c, r, sp.r, sp.g, sp.b, 1.4, 0.38);
      }
    }
  }

  function updateAndDrawFullScreenSnow(dt, time) {
    snowWindBoost = Math.max(0, snowWindBoost - dt * 0.55);
    const windX = snowWindBoost * 0.42;

    for (let i = 0; i < fullScreenSnow.length; i++) {
      const f = fullScreenSnow[i];
      const turbY = snowWindBoost > 0.05 ? Math.sin(time * 7 + i) * snowWindBoost * 0.09 : 0;
      f.ny += (f.vy + turbY) * dt;
      f.nx += (f.vx + windX * (0.5 + f.layer * 0.45) + Math.sin(time * 1.4 + f.swayPhase) * f.swayAmp) * dt;

      if (f.ny > 1.02) { f.ny = -0.02; f.nx = Math.random(); }
      if (f.nx > 1.02) f.nx -= 1.04;
      if (f.nx < -0.02) f.nx += 1.04;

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
  const fairyLights3D = [];
  const giftBoxes3D = [];
  const customOrnaments3D = [];
  const userWishStars3D = [];

  function treeMaxReachAt(hFrac) {
    return Math.pow(Math.max(0.015, 1 - hFrac * 0.925), 0.85) * 0.94;
  }

  function build3DTreeGeometry() {
    treeBranchPts.length = 0;
    garlandPts.length = 0;
    baubles3D.length = 0;
    fairyLights3D.length = 0;
    giftBoxes3D.length = 0;

    // 1) 14 Distinct Lush Tiered Pine Whorls with Clear Layered Skirts
    const numWhorls = 14;
    for (let w = 0; w < numWhorls; w++) {
      const hFrac = 0.045 + (w / (numWhorls - 1)) * 0.905; // 0.045 -> 0.95
      const yWhorl = hFrac * 1.94;
      const maxReach = treeMaxReachAt(hFrac);
      const numBranches = Math.round(26 - hFrac * 14); // 26 lush boughs at base -> 12 near apex
      const whorlTwist = w * 0.72;

      for (let b = 0; b < numBranches; b++) {
        const az = whorlTwist + (b / numBranches) * Math.PI * 2;
        const steps = Math.max(11, Math.round(30 * (1 - hFrac * 0.50)));

        for (let s = 1; s <= steps; s++) {
          const sf = s / steps;
          const r = sf * maxReach;
          // Scalloped tier droop creates unmistakable pine skirt separation between the 14 whorls
          const droop = (0.058 + (1 - hFrac) * 0.098) * Math.pow(sf, 1.48);
          const bx = Math.cos(az) * r;
          const bz = Math.sin(az) * r;
          const by = yWhorl - droop;

          const subCount = sf > 0.24 ? 5 : 3;
          for (let sub = 0; sub < subCount; sub++) {
            const fanIdx = sub - ((subCount - 1) * 0.5);
            const latOffset = fanIdx * (0.016 + sf * 0.036);
            const px = bx - Math.sin(az) * latOffset;
            const pz = bz + Math.cos(az) * latOffset;
            const py = by - Math.abs(latOffset) * 0.24;

            // Frost snow flecks strictly on upper-outer bough edge
            const isFrostEdge = sf > 0.88 && sub === Math.floor(subCount * 0.5) && ((w + b) % 2 === 0);
            let cr, cg, cb, gid;
            if (isFrostEdge) {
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

    // 3) 22 Large Outset High-Contrast 3D Baubles (rad + 0.068, radius 0.068 / 0.084)
    const baublePalettes = [
      { lit: [248, 36, 64], dark: [115, 10, 26] },   // Ruby Red
      { lit: [255, 212, 64], dark: [132, 88, 16] },  // Antique Gold
      { lit: [255, 92, 168], dark: [122, 22, 74] },  // Rose Garnet
      { lit: [232, 242, 255], dark: [96, 114, 142] } // Sterling Silver
    ];
    const baubleCount = 22;
    for (let i = 0; i < baubleCount; i++) {
      const u = (i + 0.5) / baubleCount;
      const hFrac = 0.11 + u * 0.76;
      const az = i * 2.39996;
      const rad = treeMaxReachAt(hFrac) + 0.068;
      const y = hFrac * 1.94 - 0.055;
      const isWish = (i === 3 || i === 10 || i === 16);
      const wishIdx = i === 3 ? 0 : (i === 10 ? 1 : 2);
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

    // 4) 7 Stationary Ground-Anchored 3D Gift Boxes (varied shapes, flanking & in front of trunk, ly=0 on snow!)
    const giftConfigs = [
      { x: -0.78, z: -0.18, w: 0.27, h: 0.24, d: 0.24, yaw: 0.28, box: [228, 36, 56], rib: [255, 222, 82], wishIdx: 0 },
      { x: -0.46, z: -0.52, w: 0.24, h: 0.18, d: 0.24, yaw: -0.22, box: [244, 248, 255], rib: [235, 42, 72], wishIdx: 1 },
      { x: -0.04, z: -0.68, w: 0.29, h: 0.20, d: 0.22, yaw: 0.12, box: [34, 166, 76], rib: [255, 218, 82], wishIdx: 2 },
      { x: 0.44, z: -0.54, w: 0.23, h: 0.27, d: 0.23, yaw: -0.34, box: [46, 116, 232], rib: [255, 224, 92], wishIdx: 0 },
      { x: 0.80, z: -0.20, w: 0.28, h: 0.21, d: 0.25, yaw: -0.18, box: [228, 36, 56], rib: [250, 252, 255], wishIdx: 1 },
      { x: -1.06, z: 0.16, w: 0.22, h: 0.17, d: 0.22, yaw: 0.45, box: [186, 52, 132], rib: [255, 226, 110], wishIdx: 2 },
      { x: 1.05, z: 0.14, w: 0.24, h: 0.18, d: 0.22, yaw: -0.42, box: [34, 166, 76], rib: [245, 52, 72], wishIdx: 0 }
    ];

    giftConfigs.forEach((gc, idx) => {
      const pts = [];
      const cosG = Math.cos(gc.yaw);
      const sinG = Math.sin(gc.yaw);
      const step = 0.017;

      // 3 distinct shaded visible faces (Top Lid brightest 1.14, Front Face 0.95, Side Face 0.68) + Cross Ribbons
      for (let lx = -gc.w / 2; lx <= gc.w / 2 + 0.001; lx += step) {
        for (let ly = 0; ly <= gc.h + 0.001; ly += step) {
          for (let lz = -gc.d / 2; lz <= gc.d / 2 + 0.001; lz += step) {
            const onX = Math.abs(Math.abs(lx) - gc.w / 2) < step * 0.72;
            const onY = Math.abs(ly - gc.h) < step * 0.72;
            const onZ = Math.abs(Math.abs(lz) - gc.d / 2) < step * 0.72;
            if (!onX && !onY && !onZ) continue;

            const isRibbon = (Math.abs(lx) < step * 1.25) || (Math.abs(lz) < step * 1.25) || (Math.abs(ly - gc.h * 0.52) < step * 0.9 && !onY);
            const shade = onY ? 1.14 : (onZ && lz < 0 ? 0.96 : 0.68);
            const wx = gc.x + lx * cosG - lz * sinG;
            const wz = gc.z + lx * sinG + lz * cosG;

            pts.push({
              x: wx, y: ly, z: wz,
              scatterX: wx + (Math.random() - 0.5) * 0.45,
              scatterY: ly + 0.35 + Math.random() * 0.45,
              scatterZ: wz + (Math.random() - 0.5) * 0.45,
              isRibbon,
              isBow: false,
              onTop: onY,
              shade
            });
          }
        }
      }

      // Curved 2-wing ribbon bow on top of the lid
      for (let wing = -1; wing <= 1; wing += 2) {
        for (let t = 0; t <= 1.0; t += 0.12) {
          const loopX = wing * t * 0.075;
          const loopY = gc.h + 0.015 + Math.sin(t * Math.PI) * 0.048;
          const loopZ = (t - 0.5) * 0.025;
          pts.push({
            x: gc.x + loopX, y: loopY, z: gc.z + loopZ,
            scatterX: gc.x, scatterY: loopY + 0.4, scatterZ: gc.z,
            isRibbon: true, isBow: true, onTop: true, shade: 1.2
          });
        }
      }

      giftBoxes3D.push({
        orderIdx: idx,
        cx: gc.x, cy: gc.h * 0.5, cz: gc.z,
        shadowRx: gc.w * 0.78,
        shadowRz: gc.d * 0.78,
        boxRgb: gc.box,
        ribRgb: gc.rib,
        wishIdx: gc.wishIdx,
        pts
      });
    });
  }

  /* ------------------------------------------------------------------------
     7 & 8. 11,500-PARTICLE LUXURY 3D MORPHING ENGINE:
        - Taubin/Custom Sculpted 3D Ruby Heart (88% dense shell + Final-Shape Normals + Fresnel Rim Light)
        - 3-Layer 3D-Extruded "Khánh Linh" Calligraphy (2400x1150) + Dual Shimmer Glare
        - Razor-Crisp 6-Fold 3D Crystal Snowflake
  ------------------------------------------------------------------------ */
  const MORPH_COUNT = 12000;
  const morphCur = new Float32Array(MORPH_COUNT * 3);
  const morphTree = new Float32Array(MORPH_COUNT * 3);
  const morphHeart = new Float32Array(MORPH_COUNT * 3);
  const morphHeartNorm = new Float32Array(MORPH_COUNT * 3);
  const morphHeartRole = new Uint8Array(MORPH_COUNT); // 0=88% dense shell, 1=12% orbiting star ring
  const morphName = new Float32Array(MORPH_COUNT * 3);
  const morphNameMeta = new Float32Array(MORPH_COUNT * 3); // [xNorm, yNorm, layerRole: 0=backBevel, 1=frontFace, 2=brightSpine, 3=decorFrame]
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
    const shellCount = Math.floor(MORPH_COUNT * 0.88); // 88% dense outer surface shell!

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

      // 2) Luxury 3D Ruby Heart (88% surface shell + 12% delicate orbiting star ring)
      if (i < shellCount) {
        morphHeartRole[i] = 0;
        const uFib = (i + 0.5) / shellCount;
        const phi = Math.acos(1 - 2 * uFib);
        const theta = (2 * Math.PI * i) / goldenRatio;
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);

        let lo = 0.0, hi = 1.85;
        for (let it = 0; it < 16; it++) {
          const mid = (lo + hi) * 0.5;
          if (evalFinalHeartF(dx * mid, -0.06 + dy * mid, dz * mid) <= 0) lo = mid;
          else hi = mid;
        }
        const rSurf = (lo + hi) * 0.5;
        const wx = dx * rSurf;
        const wy = -0.06 + dy * rSurf;
        const wz = dz * rSurf;
        const norm = evalFinalHeartNormal(wx, wy, wz);

        const hScale = 0.88;
        morphHeart[i3] = wx * hScale;
        morphHeart[i3 + 1] = 1.05 + wy * hScale;
        morphHeart[i3 + 2] = wz * hScale;

        morphHeartNorm[i3] = norm[0];
        morphHeartNorm[i3 + 1] = norm[1];
        morphHeartNorm[i3 + 2] = norm[2];
      } else {
        // 12% Thin graceful starlight ring orbiting obliquely around the 3D Heart
        morphHeartRole[i] = 1;
        const uRing = (i - shellCount) / Math.max(1, MORPH_COUNT - shellCount);
        const ang = uRing * Math.PI * 2 * 3;
        const ringRad = 1.24 + (Math.random() - 0.5) * 0.09;
        const rx = Math.cos(ang) * ringRad;
        const rz = Math.sin(ang) * ringRad * 0.72;
        const ry = rx * 0.24 + (Math.random() - 0.5) * 0.05;
        morphHeart[i3] = rx;
        morphHeart[i3 + 1] = 1.04 + ry;
        morphHeart[i3 + 2] = rz;
        morphHeartNorm[i3] = 0;
        morphHeartNorm[i3 + 1] = 1;
        morphHeartNorm[i3 + 2] = 0;
      }

      // 4) Razor-Sharp 6-Fold Symmetrical 3D Crystal Snowflake
      const arm = i % 6;
      const armA = (arm * Math.PI) / 3;
      const subMode = (i >> 3) % 14;
      let fx = 0, fy = 0, fz = (Math.random() - 0.5) * 0.055;

      if (subMode < 5) {
        const d = 0.14 + Math.random() * 0.92;
        const w = (Math.random() - 0.5) * 0.010;
        fx = Math.cos(armA) * d - Math.sin(armA) * w;
        fy = Math.sin(armA) * d + Math.cos(armA) * w;
      } else if (subMode < 11) {
        const tier = (subMode - 5) % 3;
        const baseD = 0.34 + tier * 0.25;
        const side = (i % 2 === 0 ? 1 : -1);
        const brA = armA + side * (Math.PI / 3);
        const brLen = 0.04 + Math.random() * (0.31 - tier * 0.055);
        fx = Math.cos(armA) * baseD + Math.cos(brA) * brLen;
        fy = Math.sin(armA) * baseD + Math.sin(brA) * brLen;
      } else if (subMode === 11) {
        const tSeg = Math.random();
        const a2 = armA + Math.PI / 3;
        const ringR = 0.22;
        fx = (Math.cos(armA) * (1 - tSeg) + Math.cos(a2) * tSeg) * ringR;
        fy = (Math.sin(armA) * (1 - tSeg) + Math.sin(a2) * tSeg) * ringR;
      } else {
        const tipR = 1.07;
        const da = (Math.random() - 0.5) * 0.038;
        fx = Math.cos(armA + da) * tipR;
        fy = Math.sin(armA + da) * tipR;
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
    g.lineWidth = 14;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 440px "Dancing Script", "Great Vibes", cursive, serif';
    // Gentle stroke reinforcement preserves thick-thin calligraphy elegance while making every thin upstroke & 'á' accent 100% unbroken!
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

    const nBackExtrude = Math.floor(MORPH_COUNT * 0.24); // Layer 1: Back 3D extruded bevel wall (z < -0.04)
    const nFrontFace = Math.floor(MORPH_COUNT * 0.46);   // Layer 2: Solid gap-free front face (z ~ 0)
    const nBrightSpine = Math.floor(MORPH_COUNT * 0.19); // Layer 3: Blazing diamond spine ridge (z > +0.025)
    const nTextTotal = nBackExtrude + nFrontFace + nBrightSpine;

    const borderCount = borderPixels.length >> 1;
    const faceCount = facePixels.length >> 1;
    const spineCount = coreSpinePixels.length >> 1;

    const spanW = 3.88;
    const spanH = 1.92;

    for (let i = 0; i < MORPH_COUNT; i++) {
      const i3 = i * 3;

      if (i < nBackExtrude && borderCount > 0) {
        // Layer 1: 3D Extruded Back Wall / Bevel (z in [-0.13, -0.045])
        const pick = Math.floor((i / nBackExtrude) * borderCount) * 2;
        const px = borderPixels[pick];
        const py = borderPixels[pick + 1];
        const zBack = -0.045 - (i % 5) * 0.019;
        morphName[i3] = (px / W - 0.5) * spanW + 0.022;
        morphName[i3 + 1] = (0.5 - py / H) * spanH + 1.04 - 0.016;
        morphName[i3 + 2] = -zBack; // positive Z is farther from camera in projectPoint!
        morphNameMeta[i3] = px / W;
        morphNameMeta[i3 + 1] = py / H;
        morphNameMeta[i3 + 2] = 0;
      } else if (i < nBackExtrude + nFrontFace && (faceCount > 0 || borderCount > 0)) {
        // Layer 2: Evenly stratified Front Calligraphy Face across full stroke height (zero horizontal gaps!)
        const localI = i - nBackExtrude;
        const useBorder = (localI % 4 === 0) || faceCount === 0;
        const srcArr = useBorder ? borderPixels : facePixels;
        const srcLen = srcArr.length >> 1;
        const pick = Math.min(srcLen - 1, Math.floor((localI / nFrontFace) * srcLen)) * 2;
        const px = srcArr[pick];
        const py = srcArr[pick + 1];
        morphName[i3] = (px / W - 0.5) * spanW;
        morphName[i3 + 1] = (0.5 - py / H) * spanH + 1.04;
        morphName[i3 + 2] = (Math.random() - 0.5) * 0.014;
        morphNameMeta[i3] = px / W;
        morphNameMeta[i3 + 1] = py / H;
        morphNameMeta[i3 + 2] = 1;
      } else if (i < nTextTotal && (spineCount > 0 || faceCount > 0)) {
        // Layer 3: Raised Diamond Spine Ridge (closer to camera: negative rz in projectPoint!)
        const localI = i - (nBackExtrude + nFrontFace);
        const srcArr = spineCount > 0 ? coreSpinePixels : facePixels;
        const srcLen = srcArr.length >> 1;
        const pick = Math.floor((localI / nBrightSpine) * srcLen) * 2;
        const px = srcArr[pick];
        const py = srcArr[pick + 1];
        morphName[i3] = (px / W - 0.5) * spanW;
        morphName[i3 + 1] = (0.5 - py / H) * spanH + 1.04;
        morphName[i3 + 2] = -0.036; // Protrudes toward viewer!
        morphNameMeta[i3] = px / W;
        morphNameMeta[i3 + 1] = py / H;
        morphNameMeta[i3 + 2] = 2;
      } else {
        // 12% Luxury Decorative Frame: Glowing Calligraphic Swash + 2 Hearts + 4-Point Stars + Glitter
        const remIdx = i - nTextTotal;
        const remTotal = Math.max(1, MORPH_COUNT - nTextTotal);
        const u = remIdx / remTotal;

        if (u < 0.48) {
          const t = (u / 0.48) * 2 - 1;
          morphName[i3] = t * 1.52;
          morphName[i3 + 1] = 0.07 - 0.055 * Math.cos(t * Math.PI * 1.4) + 0.026 * Math.sin(t * 7.0);
          morphName[i3 + 2] = 0;
        } else if (u < 0.72) {
          const side = (remIdx % 2 === 0) ? -1 : 1;
          const ha = ((u - 0.48) / 0.24) * Math.PI * 2 * 8;
          const hrx = 16 * Math.pow(Math.sin(ha), 3) * 0.0058;
          const hry = (13 * Math.cos(ha) - 5 * Math.cos(2 * ha) - 2 * Math.cos(3 * ha)) * 0.0058;
          morphName[i3] = side * 1.62 + hrx;
          morphName[i3 + 1] = 1.04 + side * 0.26 + hry;
          morphName[i3 + 2] = -0.02;
        } else {
          const starAnchors = [
            [-1.42, 1.74], [1.42, 1.76], [1.22, 1.34],
            [-1.28, 0.34], [1.35, 0.30], [-1.68, 1.05], [1.68, 0.90]
          ];
          const anc = starAnchors[remIdx % starAnchors.length];
          const arm = remIdx % 4;
          const dist = Math.pow(Math.random(), 1.7) * 0.115;
          morphName[i3] = anc[0] + (arm === 0 ? dist : (arm === 1 ? -dist : 0));
          morphName[i3 + 1] = anc[1] + (arm === 2 ? dist : (arm === 3 ? -dist : 0));
          morphName[i3 + 2] = -0.01;
        }
        morphNameMeta[i3] = (morphName[i3] / spanW) + 0.5;
        morphNameMeta[i3 + 1] = 0.5;
        morphNameMeta[i3 + 2] = 3;
      }
    }
  }

  /* ------------------------------------------------------------------------
     RENDER 3D TREE (TIMELINE 14S + STATIC GIFTS) & 3D MORPHS
  ------------------------------------------------------------------------ */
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

    // Scale & anchor centerpiece so the 5-pointed star + upper starburst ray sit cleanly below the floating lyrics pill!
    const modeMult = viewMode === 'tree' ? 1.12 : (activeMorph === 'tree' ? 0.91 : 0.98);
    const treePixelH = Math.min(cssH * 0.65, cssW * 0.60) * modeMult * userZoom;
    const unitPx = treePixelH / 2.05;
    const centerCssX = cssW * 0.5;
    const baseCssY = cssH * (viewMode === 'tree' ? 0.845 : 0.835);
    const fov = 3.6;

    // Rotating 3D Tree / Sculpture projection
    function projectPoint(wx, wy, wz) {
      const rx = wx * cosY - wz * sinY;
      const rz = wx * sinY + wz * cosY;
      const ry = wy - rz * treePitch;
      const persp = fov / Math.max(0.6, fov + rz);
      const sxCss = centerCssX + rx * persp * unitPx;
      const syCss = baseCssY - ry * persp * unitPx;
      return {
        c: Math.round(sxCss / cssCellW),
        r: Math.round(syCss / cssCellH),
        sxCss,
        syCss,
        z: 82 + rz * 36,
        rx, ry, rz, persp
      };
    }

    // Stationary Ground Projection (NEVER rotates with treeYaw or autoRotate!)
    function projectGroundPoint(wx, wy, wz) {
      const rx = wx * cosStatic - wz * sinStatic;
      const rz = wx * sinStatic + wz * cosStatic;
      const ry = wy - rz * STATIC_GROUND_PITCH;
      const persp = fov / Math.max(0.6, fov + rz);
      const sxCss = centerCssX + rx * persp * unitPx;
      const syCss = baseCssY - ry * persp * unitPx;
      return {
        c: Math.round(sxCss / cssCellW),
        r: Math.round(syCss / cssCellH),
        sxCss,
        syCss,
        z: 82 + rz * 36,
        rx, ry, rz, persp
      };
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
      const heartPulse = 1 + (lub + dub) * 0.055 + audioEnergy * 0.04;

      // Dual diagonal shimmer glare sweeping across "Khánh Linh"
      const glare1 = ((time * 0.52) % 1.6) - 0.3;
      const glare2 = (((time * 0.52) + 0.8) % 1.6) - 0.3;

      for (let i = 0; i < MORPH_COUNT; i++) {
        const i3 = i * 3;
        let px = morphCur[i3];
        let py = morphCur[i3 + 1];
        let pz = morphCur[i3 + 2];

        if (activeMorph === 'heart' && morphHeartRole[i] === 0) {
          px *= heartPulse;
          py = 1.05 + (py - 1.05) * heartPulse;
          pz *= heartPulse;
        } else if (activeMorph === 'heart' && morphHeartRole[i] === 1) {
          // Gentle orbit of the thin starlight ring around the heart
          const oa = time * 0.45;
          const ca = Math.cos(oa), sa = Math.sin(oa);
          const ox = px * ca - pz * sa;
          const oz = px * sa + pz * ca;
          px = ox;
          pz = oz;
        }

        const pt = projectPoint(px, py, pz);
        if (pt.c < 0 || pt.c >= cols || pt.r < 0 || pt.r >= rows) continue;

        const tw = 0.5 + 0.5 * Math.sin(time * 4.8 + morphPhase[i]);
        let cr = 255, cg = 180, cb = 210, gid = ID_STAR, bloomRad = 0, bloomInten = 0;

        if (activeMorph === 'heart') {
          if (morphHeartRole[i] === 1) {
            gid = tw > 0.75 ? ID_STAR : (tw > 0.4 ? ID_PLUS : ID_DOT);
            const b = 0.45 + 0.55 * tw;
            cr = 255 * b; cg = 224 * b; cb = 185 * b;
          } else {
            // Rotate true final-shape normal into camera space (camera looks toward +Z, so front face has nz < 0)
            const nx = morphHeartNorm[i3] * cosY - morphHeartNorm[i3 + 2] * sinY;
            const ny = morphHeartNorm[i3 + 1];
            const nz = morphHeartNorm[i3] * sinY + morphHeartNorm[i3 + 2] * cosY;

            const ndotl = Math.max(0, nx * -0.42 + ny * 0.54 + nz * -0.73);
            const spec = Math.pow(Math.max(0, nx * -0.24 + ny * 0.40 + nz * -0.88), 20);
            const fresnel = Math.pow(1 - Math.min(1, Math.abs(nz)), 2.4);
            const diamond = tw > 0.96 ? 0.55 : 0;

            // Wine Dark (115,12,45) -> Ruby (225,32,84) -> Coral Rose (255,108,158) -> Specular (255,240,248) + Fresnel Rim!
            const lit = Math.min(1, ndotl * 0.88 + fresnel * 0.45);
            cr = Math.min(255, 115 + lit * 140 + spec * 80 + fresnel * 85);
            cg = Math.min(255, 12 + Math.pow(lit, 1.45) * 104 + spec * 225 + fresnel * 115 + diamond * 95);
            cb = Math.min(255, 45 + lit * 118 + spec * 195 + fresnel * 95 + diamond * 85);

            const rampVal = Math.min(1, 0.16 + lit * 0.68 + spec * 0.45 + fresnel * 0.28);
            const dIdx = Math.min(DENSITY_IDS.length - 1, Math.max(2, Math.round(rampVal * (DENSITY_IDS.length - 2))));
            gid = spec > 0.55 ? ID_AT : DENSITY_IDS[dIdx];

            if ((spec > 0.62 || diamond > 0) && (i % 22 === 0)) {
              bloomRad = 1.6;
              bloomInten = 0.42;
            }
          }
        } else if (activeMorph === 'name') {
          const xNorm = morphNameMeta[i3];
          const yNorm = morphNameMeta[i3 + 1];
          const layerRole = morphNameMeta[i3 + 2];

          const diagCoord = xNorm * 0.82 + yNorm * 0.28;
          const g1 = Math.exp(-Math.pow((diagCoord - glare1) * 7.2, 2));
          const g2 = Math.exp(-Math.pow((diagCoord - glare2) * 8.0, 2)) * 0.75;
          const glare = Math.min(1, g1 + g2);

          if (layerRole === 0) {
            // Layer 1: Back 3D extruded bevel wall (deep rose-crimson / antique gold bronze)
            const mixB = 0.5 + 0.5 * Math.sin(xNorm * 5.0 + time);
            cr = 195 * mixB + 210 * (1 - mixB);
            cg = 35 * mixB + 118 * (1 - mixB);
            cb = 105 * mixB + 38 * (1 - mixB);
            gid = ID_HASH;
          } else if (layerRole === 1 || layerRole === 2) {
            // High-saturation metallic gradient: Vivid Gold -> Neon Rose -> Diamond White -> Champagne Amber
            const phase = (xNorm * 2.6 - time * 0.45);
            const cyc = ((phase % 1) + 1) % 1;
            if (cyc < 0.33) {
              const m = cyc / 0.33;
              cr = 255;
              cg = 224 * (1 - m) + 72 * m;
              cb = 72 * (1 - m) + 152 * m;
            } else if (cyc < 0.66) {
              const m = (cyc - 0.33) / 0.33;
              cr = 255;
              cg = 72 * (1 - m) + 232 * m;
              cb = 152 * (1 - m) + 215 * m;
            } else {
              const m = (cyc - 0.66) / 0.34;
              cr = 255;
              cg = 232 * (1 - m) + 224 * m;
              cb = 215 * (1 - m) + 72 * m;
            }

            const audioBoost = audioEnergy * 38;
            if (layerRole === 2) {
              // Layer 3: Blazing diamond spine ridge!
              cr = 255;
              cg = Math.min(255, cg * 0.45 + 145 + glare * 65 + audioBoost);
              cb = Math.min(255, cb * 0.45 + 135 + glare * 75 + audioBoost);
              gid = ID_AT;
              if (glare > 0.48 && (i % 14 === 0)) {
                bloomRad = 2.0;
                bloomInten = 0.52;
              }
            } else {
              // Layer 2: Solid front face
              cg = Math.min(255, cg + glare * 125 + audioBoost * 0.5);
              cb = Math.min(255, cb + glare * 115 + audioBoost * 0.5);
              gid = glare > 0.55 ? ID_AT : (tw > 0.45 ? ID_HASH : ID_PCT);
            }
          } else {
            // Layer 4: Decorative calligraphic swash, flanking hearts & 4-point diamond stars
            gid = tw > 0.72 ? ID_AT : (tw > 0.38 ? ID_STAR : ID_PLUS);
            cr = 255;
            cg = Math.min(255, 205 + glare * 50);
            cb = Math.min(255, 138 + tw * 85);
            if (tw > 0.94 && (i % 16 === 0)) {
              bloomRad = 1.5;
              bloomInten = 0.4;
            }
          }
        } else if (activeMorph === 'snowflake') {
          const frost = 0.62 + 0.38 * tw;
          cr = 152 + 103 * frost;
          cg = 220 + 35 * frost;
          cb = 255;
          gid = tw > 0.82 ? ID_AT : (tw > 0.42 ? ID_STAR : ID_PLUS);
          if (tw > 0.96 && (i % 24 === 0)) {
            bloomRad = 1.4;
            bloomInten = 0.38;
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

    // 1) Sturdy Wooden Trunk anchored into the Snow Ground
    const trunkTop = Math.min(1.84, maxTreeH * 0.92);
    for (let ty = -0.02; ty <= trunkTop; ty += 0.020) {
      const trRad = 0.082 * (1 - (ty / 2.15) * 0.62);
      for (let ta = 0; ta < Math.PI * 2; ta += 0.32) {
        const wx = Math.cos(ta) * trRad;
        const wz = Math.sin(ta) * trRad;
        const pt = projectPoint(wx, ty, wz);
        if (pt.rz > 0.04) continue;
        const shade = 0.62 + 0.38 * Math.max(0, -pt.rz / (trRad + 0.001));
        putCell(pt.c, pt.r, pt.z, ID_PIPE, 126 * shade, 74 * shade, 38 * shade);
      }
    }

    // 2) WATERTIGHT OPAQUE DARK INNER CONE (0.72 * maxReach — blocks 100% of back-side clutter while giving lush evergreen depth!)
    const coneTop = maxTreeH * 0.955;
    for (let cy = 0.04; cy < coneTop; cy += 0.013) {
      const hF = cy / 1.94;
      const coneR = treeMaxReachAt(hF) * 0.72;
      const aStep = Math.min(0.072, 0.013 / Math.max(0.04, coneR));
      for (let ca = 0; ca < Math.PI * 2; ca += aStep) {
        const wx = Math.cos(ca) * coneR;
        const wz = Math.sin(ca) * coneR;
        const rx = wx * cosY - wz * sinY;
        const rz = wx * sinY + wz * cosY;
        if (rz > 0.06) continue; // front hemisphere seals the entire cone silhouette seamlessly!
        const pt = projectPoint(wx, cy, wz);
        const sideLit = Math.max(0, -rx / Math.max(0.04, coneR)) * 0.5 + 0.5;
        putCell(pt.c, pt.r, pt.z, ID_COLON, 7 + sideLit * 8, 30 + sideLit * 24, 13 + sideLit * 10);
      }
    }

    // 3) 14 Layered Pine Whorls (0.0s - 4.5s)
    for (let i = 0; i < treeBranchPts.length; i++) {
      const bp = treeBranchPts[i];
      if (bp.hFrac > growEase) continue;
      const localSprout = Math.min(1, (growEase - bp.hFrac) * 7.5 + 0.25);
      const pt = projectPoint(bp.x * localSprout, bp.y, bp.z * localSprout);
      const depthShade = Math.max(0.55, Math.min(1.14, 0.88 - pt.rz * 0.28));
      putCell(pt.c, pt.r, pt.z, bp.gid, bp.cr * depthShade, bp.cg * depthShade, bp.cb * depthShade);
    }

    // Rising Snow Cap pushed upward during 0.0s - 4.5s
    const capBaseY = maxTreeH - 0.11;
    for (let sy = 0; sy <= 0.15; sy += 0.016) {
      const capFrac = sy / 0.15;
      const capR = (1 - capFrac) * 0.14;
      for (let sa = 0; sa < Math.PI * 2; sa += 0.30) {
        const pt = projectPoint(Math.cos(sa) * capR, Math.max(0.02, capBaseY + sy), Math.sin(sa) * capR);
        putCell(pt.c, pt.r, pt.z - 0.3, capFrac > 0.65 ? ID_STAR : ID_HASH, 238, 248, 255);
      }
    }

    // 4) 1,120-Point Chasing Multi-Color LED Spiral Garland (4.5s - 6.2s+)
    if (tSeq > 4.5) {
      const gProg = Math.min(1, (tSeq - 4.5) / 1.7);
      const maxIdx = Math.floor(garlandPts.length * gProg);
      for (let i = 0; i < maxIdx; i++) {
        const gp = garlandPts[i];
        const pt = projectPoint(gp.x, gp.y, gp.z);

        // 4 primary chasing light pulses sliding base -> apex + secondary beat counter-ripple
        const chasePhase = ((gp.u * 4.0 - time * 0.92) % 1 + 1) % 1;
        const primaryPulse = Math.exp(-Math.pow((chasePhase - 0.5) * 7.5, 2));
        const counterPulse = Math.exp(-Math.pow((((gp.u * 2.0 + time * 0.65) % 1) - 0.5) * 8.5, 2)) * (0.35 + audioEnergy * 0.55);
        const wave = Math.min(1, primaryPulse + counterPulse);

        let cr, cg, cb, gid;
        if (gp.isBulbNode || wave > 0.58) {
          const bCol = gp.bulbRgb;
          const boost = 0.72 + wave * 0.45 + audioEnergy * 0.2;
          cr = Math.min(255, bCol[0] * boost);
          cg = Math.min(255, bCol[1] * boost);
          cb = Math.min(255, bCol[2] * boost);
          gid = wave > 0.68 ? ID_AT : ID_STAR;
          if (putCell(pt.c, pt.r, pt.z - 0.7, gid, cr, cg, cb) && wave > 0.74 && (i % 6 === 0) && pt.rz < 0) {
            emitBloom(pt.c, pt.r, cr, cg, cb, 1.7, 0.48);
          }
        } else {
          const baseGlow = 0.78 + wave * 0.35;
          cr = Math.min(255, 255 * baseGlow);
          cg = Math.min(255, 200 * baseGlow);
          cb = Math.min(255, 75 * baseGlow);
          gid = (i & 1) === 0 ? ID_TILDE : ID_PLUS;
          putCell(pt.c, pt.r, pt.z - 0.55, gid, cr, cg, cb);
        }
      }
    }

    // 5) Outset High-Contrast 3D Shaded Baubles with Dark Rim, Gold Cap & White Specular Dot (6.2s - 7.5s)
    if (tSeq > 6.2) {
      const bProg = Math.min(1, (tSeq - 6.2) / 1.3);
      for (let i = 0; i < baubles3D.length; i++) {
        const b = baubles3D[i];
        if (b.orderFrac > bProg) continue;
        const centerPt = projectPoint(b.x, b.y, b.z);

        // Quick depth cull against opaque inner cone before rasterizing bauble sphere
        if (centerPt.c >= 0 && centerPt.c < cols && centerPt.r >= 0 && centerPt.r < rows) {
          if (centerPt.z - 2.5 > zBuf[centerPt.r * cols + centerPt.c]) continue;
        }

        if (centerPt.rz < 0.20) {
          if (b.isWish) {
            wishHitboxes.push({ x: centerPt.sxCss, y: centerPt.syCss, r: 24, wishIdx: b.wishIdx, z: centerPt.z });
          } else if (b.isChime) {
            chimeHitboxes.push({ x: centerPt.sxCss, y: centerPt.syCss, r: 18, chimeIdx: b.chimeIdx, z: centerPt.z });
          }
        }

        // Golden hanger cap on top of bauble
        const capR = Math.round((centerPt.syCss - (b.radius + 0.016) * centerPt.persp * unitPx) / cssCellH);
        putCell(centerPt.c, capR, centerPt.z - 1.1, ID_CARET, 255, 220, 88);

        const rad = b.radius;
        const step = 0.016;
        for (let dy = -rad; dy <= rad; dy += step) {
          for (let dx = -rad; dx <= rad; dx += step) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const rNorm = Math.sqrt(d2) / rad;
            const dz = -Math.sqrt(Math.max(0, rad * rad - d2));

            const c = Math.round((centerPt.sxCss + dx * centerPt.persp * unitPx) / cssCellW);
            const r = Math.round((centerPt.syCss - dy * centerPt.persp * unitPx) / cssCellH);
            const zVal = centerPt.z + dz * 18 - 1.0;

            const nx = dx / rad, ny = dy / rad, nz = dz / rad;
            const isSpec = Math.hypot(nx + 0.36, ny - 0.38) < 0.26;
            const isOuterRim = rNorm > 0.85;
            const lit = Math.max(0, nx * -0.45 + ny * 0.52 + nz * -0.72);

            let cr, cg, cb, gid;
            if (isSpec) {
              cr = 255; cg = 255; cb = 255;
              gid = ID_AT;
            } else if (isOuterRim) {
              // Crisp dark contrast contour separating bauble cleanly from pine foliage
              cr = b.darkRgb[0] * 0.55;
              cg = b.darkRgb[1] * 0.55;
              cb = b.darkRgb[2] * 0.55;
              gid = ID_PLUS;
            } else {
              cr = b.darkRgb[0] * (1 - lit) + b.litRgb[0] * lit;
              cg = b.darkRgb[1] * (1 - lit) + b.litRgb[1] * lit;
              cb = b.darkRgb[2] * (1 - lit) + b.litRgb[2] * lit;
              gid = lit > 0.68 ? ID_AT : (lit > 0.38 ? ID_HASH : ID_STAR);
            }
            putCell(c, r, zVal, gid, cr, cg, cb);
          }
        }

        if (b.isWish && centerPt.rz < 0.12) {
          const pulse = 0.55 + 0.45 * Math.sin(time * 4.4 + b.wishIdx * 2);
          emitBloom(centerPt.c, centerPt.r, 255, 115, 180, 2.2, 0.48 * pulse);
        }
      }
    }

    // Custom DIY Candy Canes & Extra Baubles
    for (let i = 0; i < customOrnaments3D.length; i++) {
      const co = customOrnaments3D[i];
      const pt = projectPoint(co.x, co.y, co.z);
      if (co.kind === 'candy') {
        for (let s = -2; s <= 2; s++) {
          const isRed = (s & 1) === 0;
          putCell(pt.c + (s === 2 ? 1 : 0), pt.r - s, pt.z - 1.2, ID_HASH,
            isRed ? 255 : 252, isRed ? 48 : 252, isRed ? 78 : 255);
        }
      } else {
        putCell(pt.c, pt.r, pt.z - 1.2, ID_AT, co.rgb[0], co.rgb[1], co.rgb[2]);
        emitBloom(pt.c, pt.r, co.rgb[0], co.rgb[1], co.rgb[2], 1.5, 0.45);
      }
    }

    // Personal Wish Shooting Stars landed on the Tree
    for (let i = 0; i < userWishStars3D.length; i++) {
      const ws = userWishStars3D[i];
      if (ws.prog < 1) ws.prog = Math.min(1, ws.prog + dt * 0.55);
      const e = 1 - Math.pow(1 - ws.prog, 3);
      const curA = (ws.targetAz - Math.PI * 3.2) * (1 - e) + ws.targetAz * e;
      const curR = 1.65 * (1 - e) + ws.targetR * e;
      const curY = 0.2 * (1 - e) + ws.targetY * e + Math.sin(e * Math.PI) * 0.55;
      const pt = projectPoint(Math.cos(curA) * curR, curY, Math.sin(curA) * curR);
      if (putCell(pt.c, pt.r, pt.z - 1.6, ID_AT, 255, 240, 155)) {
        emitBloom(pt.c, pt.r, 255, 175, 205, 2.2, 0.6);
      }
      userStarHitboxes.push({ x: pt.sxCss, y: pt.syCss, r: 22, wishText: ws.wishText, z: pt.z });
    }

    // 6) Saturated Twinkling Fairy Lights on Branch Tips (7.5s - 9.0s)
    if (tSeq > 7.5) {
      const lProg = Math.min(1, (tSeq - 7.5) / 1.5);
      const activeCount = Math.floor(fairyLights3D.length * lProg);
      const beatBoost = audioEnergy * 0.42;

      for (let i = 0; i < activeCount; i++) {
        const fl = fairyLights3D[i];
        const wave = 0.5 + 0.5 * Math.sin(time * fl.speed + fl.phase);
        const inten = Math.min(1.35, 0.34 + Math.pow(wave, 1.6) * 0.88 + beatBoost);
        const pt = projectPoint(fl.x, fl.y, fl.z);

        const gid = inten > 0.96 ? ID_AT : (inten > 0.66 ? ID_STAR : ID_PLUS);
        const cr = Math.min(255, fl.cr * inten);
        const cg = Math.min(255, fl.cg * inten);
        const cb = Math.min(255, fl.cb * inten);

        if (putCell(pt.c, pt.r, pt.z - 0.65, gid, cr, cg, cb) && wave > 0.93 && (i % 6 === 0)) {
          emitBloom(pt.c, pt.r, cr, cg, cb, 1.4, 0.42);
        }
      }
    }

    // 7) STATIONARY GROUND-ANCHORED 3D GIFT BOXES WITH CONTACT SHADOWS (9.0s - 11.0s — NEVER ROTATES!)
    if (tSeq > 9.0) {
      for (let g = 0; g < giftBoxes3D.length; g++) {
        const gb = giftBoxes3D[g];
        const gStart = 9.0 + (g / giftBoxes3D.length) * 1.25;
        if (tSeq < gStart) continue;
        const localP = Math.min(1, (tSeq - gStart) / 0.72);
        const scatter = Math.pow(1 - localP, 2.2);

        const cPt = projectGroundPoint(gb.cx, gb.cy, gb.cz);
        if (localP > 0.7) {
          wishHitboxes.push({ x: cPt.sxCss, y: cPt.syCss, r: 28, wishIdx: gb.wishIdx, z: cPt.z });
        }

        // Elliptical dark-indigo contact shadow directly on the snow plane beneath each stationary box!
        if (localP > 0.45) {
          for (let sz = -gb.shadowRz; sz <= gb.shadowRz; sz += 0.025) {
            for (let sx = -gb.shadowRx; sx <= gb.shadowRx; sx += 0.025) {
              const eDist = Math.hypot(sx / gb.shadowRx, sz / gb.shadowRz);
              if (eDist > 1.0) continue;
              const sPt = projectGroundPoint(gb.cx + sx, -0.006, gb.cz + sz);
              putCell(sPt.c, sPt.r, sPt.z + 1.2, ID_COLON, 16, 28, 64);
            }
          }
        }

        const ribCol = (g % 2 === 0) ? customBowRgb : gb.ribRgb;
        for (let k = 0; k < gb.pts.length; k++) {
          const p = gb.pts[k];
          const wx = p.x * (1 - scatter) + p.scatterX * scatter;
          const wy = p.y * (1 - scatter) + p.scatterY * scatter;
          const wz = p.z * (1 - scatter) + p.scatterZ * scatter;
          const pt = projectGroundPoint(wx, wy, wz);

          const base = p.isRibbon ? ribCol : gb.boxRgb;
          const gid = scatter > 0.15 ? ID_STAR
            : (p.isBow ? ID_AT
            : (p.isRibbon ? ID_PLUS
            : (p.onTop ? ID_AT : ID_HASH)));
          putCell(pt.c, pt.r, pt.z, gid, base[0] * p.shade, base[1] * p.shade, base[2] * p.shade);
        }
      }
    }

    // 8) TRUE GEOMETRIC 5-POINTED STAR POLYGON TOPPER + 8 STARBURST RAYS (11.0s - 12.6s+)
    if (tSeq > 11.0) {
      const starAge = tSeq - 11.0;
      const flash = Math.max(0, 1 - starAge / 0.52);
      const apex = projectPoint(0, 2.04, 0);
      starHitbox = { x: apex.sxCss, y: apex.syCss, r: 38 };

      const unlockMult = finalStarUnlocked ? 1.26 : 1.0;
      const rOuter = (6.3 + flash * 2.2 + audioEnergy * 0.65) * unlockMult;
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
            let cr, cg, cb, gid;
            if (frac < 0.35) {
              // Blazing diamond-white core
              cr = 255; cg = 255; cb = 245;
              gid = ID_AT;
            } else if (frac < 0.78) {
              // Radiant golden star body
              cr = 255;
              cg = Math.min(255, 225 + flash * 30);
              cb = Math.min(255, 85 + flash * 160);
              gid = frac < 0.58 ? ID_HASH : ID_STAR;
            } else {
              // Warm amber-gold crisp polygon edge
              cr = 255;
              cg = Math.min(255, 175 + flash * 70);
              cb = Math.min(255, 35 + flash * 180);
              gid = ID_PLUS;
            }
            putCell(apex.c + dx, apex.r + dy, apex.z - 2.5, gid, cr, cg, cb);
          }
        }
      }

      emitBloom(apex.c, apex.r, 255, 218, 110, flash > 0.2 ? 3.4 : 2.6, flash > 0.2 ? 0.95 : 0.68);

      // 8 Crisp Starburst Rays (4 long cardinal rays + 4 diagonal rays at 55% length)
      const breath = 0.88 + 0.18 * Math.sin(time * (finalStarUnlocked ? 6.2 : 3.0)) + audioEnergy * 0.28;
      const cardLen = (8.5 + flash * 4.5) * unlockMult * breath;
      const diagLen = cardLen * 0.55;

      const rays = [
        { ux: 0, uy: -1, len: cardLen, ch: ID_PIPE },
        { ux: 0, uy: 1, len: cardLen * 0.85, ch: ID_PIPE },
        { ux: 1, uy: 0, len: cardLen, ch: ID_MINUS },
        { ux: -1, uy: 0, len: cardLen, ch: ID_MINUS },
        { ux: 0.707, uy: -0.707, len: diagLen, ch: ID_SLASH },
        { ux: -0.707, uy: 0.707, len: diagLen, ch: ID_SLASH },
        { ux: -0.707, uy: -0.707, len: diagLen, ch: ID_BSLASH },
        { ux: 0.707, uy: 0.707, len: diagLen, ch: ID_BSLASH }
      ];

      const startStep = Math.ceil(rOuter * 0.48);
      for (let d = 0; d < rays.length; d++) {
        const ray = rays[d];
        for (let s = startStep; s <= ray.len; s += 0.85) {
          const rf = Math.max(0, 1 - s / (ray.len + 1.0));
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

    // 9) Clear Band + Spaced Typewriter "M E R R Y   C H R I S T M A S" on Foreground Snow (12.6s+)
    if (tSeq > 12.6) {
      const greeting = 'M E R R Y   C H R I S T M A S';
      const typedP = Math.min(1, (tSeq - 12.6) / 1.4);
      const visibleLen = Math.max(1, Math.floor(greeting.length * typedP));
      const bannerRow = Math.min(rows - 5, Math.max(Math.floor(rows * 0.875), Math.round((baseCssY + 28) / cssCellH)));
      const startCol = Math.floor((cols - greeting.length) * 0.5);

      const bandHalfW = Math.floor(greeting.length * 0.5) + 4;
      const midCol = Math.floor(cols * 0.5);
      for (let br = bannerRow - 1; br <= bannerRow + 1; br++) {
        if (br < 0 || br >= rows) continue;
        for (let bc = midCol - bandHalfW; bc <= midCol + bandHalfW; bc++) {
          if (bc < 0 || bc >= cols) continue;
          const idx = br * cols + bc;
          zBuf[idx] = 3;
          if (br === bannerRow) {
            charBuf[idx] = ID_SPACE;
            rBuf[idx] = 0; gBuf[idx] = 0; bBuf[idx] = 0;
          } else {
            charBuf[idx] = (bc === midCol - bandHalfW || bc === midCol + bandHalfW) ? ID_PLUS : ID_MINUS;
            rBuf[idx] = 112; gBuf[idx] = 88; bBuf[idx] = 52;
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

  // Spawn 28-32 hemisphere spark rays + snow ripple + soft bloom when a dropped gift touches the snow!
  function spawnGiftImpactBurst(colX, rowY, boxRgb, ribRgb) {
    if (giftImpactSparks.length > 270) {
      giftImpactSparks.splice(0, 36);
    }
    const count = 28 + Math.floor(Math.random() * 6);
    const sparkPalette = [
      [255, 228, 145], // Champagne gold
      [255, 250, 245], // Pearl white
      [255, 168, 205], // Pastel pink
      ribRgb,
      boxRgb
    ];

    for (let i = 0; i < count; i++) {
      // Upward & lateral dome angles from -172 deg to -8 deg
      const deg = -172 + (i / (count - 1)) * 164 + (Math.random() - 0.5) * 6;
      const rad = (deg * Math.PI) / 180;
      const spd = 8.5 + Math.random() * 14.5;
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
        decay: 0.92 + Math.random() * 0.36
      });
    }

    giftImpactFlashes.push({
      x: colX,
      y: rowY,
      life: 1.0
    });
  }

  function evalReindeerSDF(u, v, deerX, deerY, gallopPhase, isCompanion) {
    const bob = Math.sin(gallopPhase) * 0.38;
    const pitch = Math.cos(gallopPhase) * 0.11;
    const dy = deerY + bob;
    const headX = deerX + 2.68;
    const headY = dy - 1.65 + pitch * 1.3;
    const snoutX = headX + 0.95;
    const snoutY = headY + 0.10;
    const noseX = snoutX + 0.42;
    const noseY = snoutY - 0.02;

    // Glowing Red Nose on lead Rudolph!
    if (!isCompanion && sdCircle(u, v, noseX, noseY, 0.36) <= 0) {
      return { cr: 255, cg: 38, cb: 60, gid: ID_AT, bloom: true };
    }

    // Tall Multi-Pronged Golden-Tan Antlers
    if (u > deerX + 0.5 && u < headX + 1.3 && v < headY - 0.15) {
      const ax = headX - 0.20, ay = headY - 0.46;
      const dStem = sdSegment(u, v, ax, ay, ax - 0.95, ay - 2.05);
      const dP1 = sdSegment(u, v, ax - 0.34, ay - 0.75, ax + 0.42, ay - 1.48);
      const dP2 = sdSegment(u, v, ax - 0.65, ay - 1.36, ax + 0.02, ay - 2.15);
      const dP3 = sdSegment(u, v, ax - 0.52, ay - 1.12, ax - 1.38, ay - 1.52);
      if (Math.min(dStem, dP1, dP2, dP3) < 0.20) {
        const m = isCompanion ? 0.65 : 1.0;
        return { cr: 235 * m, cg: 200 * m, cb: 140 * m, gid: u < ax - 0.3 ? ID_BSLASH : ID_SLASH, bloom: false };
      }
    }

    const inHead = sdEllipse(u, v, headX + 0.1, headY, 0.78, 0.54) <= 0;
    const inSnout = sdEllipse(u, v, snoutX, snoutY, 0.55, 0.34) <= 0;
    const inEar = sdSegment(u, v, headX - 0.42, headY - 0.32, headX - 1.02, headY - 0.76) < 0.22;
    const inNeck = sdSegment(u, v, deerX + 1.35, dy + 0.05, headX - 0.12, headY + 0.18) < 0.58;
    const inTorso = sdEllipse(u, v, deerX, dy + 0.22, 2.25, 0.96) <= 0;
    const inTail = sdSegment(u, v, deerX - 2.12, dy - 0.05, deerX - 2.75, dy - 0.62) < 0.25;

    const shadeMul = isCompanion ? 0.60 : 1.0;

    if ((inHead || inSnout) && !isCompanion && sdCircle(u, v, headX + 0.28, headY - 0.12, 0.16) <= 0) {
      return { cr: 255, cg: 252, cb: 245, gid: ID_AT, bloom: false };
    }
    if (inTail) {
      return { cr: 250 * shadeMul, cg: 242 * shadeMul, cb: 228 * shadeMul, gid: ID_STAR, bloom: false };
    }
    if (inHead || inSnout || inEar || inNeck || inTorso) {
      const isBellCollar = inNeck && Math.abs((u - (deerX + 1.68)) + (v - dy) * 0.58) < 0.26;
      const isCreamBelly = inTorso && v > dy + 0.52;
      if (isBellCollar) {
        return { cr: 255 * shadeMul, cg: 216 * shadeMul, cb: 72 * shadeMul, gid: ID_AT, bloom: false };
      }
      if (isCreamBelly) {
        return { cr: 242 * shadeMul, cg: 214 * shadeMul, cb: 174 * shadeMul, gid: ID_EQ, bloom: false };
      }
      const lit = Math.min(1.15, Math.max(0.62, 0.80 - (v - dy) * 0.26));
      return {
        cr: 192 * lit * shadeMul,
        cg: 112 * lit * shadeMul,
        cb: 54 * lit * shadeMul,
        gid: lit > 0.92 ? ID_HASH : ID_PCT,
        bloom: false
      };
    }

    // 4 Articulated Galloping Legs (Thigh -> Knee -> Hoof)
    const legs = [
      { hx: deerX + 1.50, hy: dy + 0.66, ph: gallopPhase, back: false },
      { hx: deerX + 1.18, hy: dy + 0.70, ph: gallopPhase + 0.68, back: true },
      { hx: deerX - 1.48, hy: dy + 0.66, ph: gallopPhase + Math.PI, back: false },
      { hx: deerX - 1.80, hy: dy + 0.70, ph: gallopPhase + Math.PI + 0.68, back: true }
    ];
    for (let L = 0; L < 4; L++) {
      const lg = legs[L];
      const sw = Math.sin(lg.ph);
      const lift = Math.max(0, -Math.cos(lg.ph));
      const kx = lg.hx + sw * 0.98;
      const ky = lg.hy + 1.18 - lift * 0.36;
      const fx = kx + sw * 0.88 - lift * 0.46;
      const fy = ky + 1.08 - lift * 0.66;

      const dThigh = sdSegment(u, v, lg.hx, lg.hy, kx, ky);
      const dShin = sdSegment(u, v, kx, ky, fx, fy);
      if (dThigh < 0.26 || dShin < 0.21) {
        const m = (lg.back ? 0.68 : 0.96) * shadeMul;
        const isHoof = Math.hypot(u - fx, v - fy) < 0.30;
        return {
          cr: (isHoof ? 88 : 178) * m,
          cg: (isHoof ? 58 : 102) * m,
          cb: (isHoof ? 42 : 48) * m,
          gid: dShin < 0.21 ? ID_SLASH : ID_HASH,
          bloom: false
        };
      }
    }
    return null;
  }

  function updateAndDrawSantaRig(dt, time) {
    if (!isOpened || viewMode === 'tree') return;

    const isCloseUp = (viewMode === 'santa');
    let rigCenterCol, rigCenterRow, rigScale;

    if (isCloseUp) {
      rigCenterCol = cols * 0.47 + Math.sin(time * 1.1) * cols * 0.025;
      rigCenterRow = rows * 0.43 + Math.sin(time * 2.4) * 1.8;
      rigScale = Math.min(cols * 0.041, rows * charAspect * 0.033);
    } else {
      // ~1.95x larger Santa rig in 'all' mode (~52-64 cols wide x 16-20 rows tall!), flying cleanly below HUD & lyrics
      santaFlyX += dt * 0.088;
      if (santaFlyX > 1.28) santaFlyX = -0.28;
      rigCenterCol = santaFlyX * cols;
      rigCenterRow = rows * 0.215 + Math.sin(time * 2.5) * 1.5;
      rigScale = Math.min(cols * 0.0225, rows * charAspect * 0.0205);
    }

    const gallopPhase = time * 8.6;
    const sleighBob = Math.sin(time * 3.8) * 0.18;
    const waveArm = Math.sin(time * 5.6) * 0.55;

    const minC = Math.max(0, Math.floor(rigCenterCol - 10.5 * rigScale));
    const maxC = Math.min(cols - 1, Math.ceil(rigCenterCol + 15.2 * rigScale));
    const minR = Math.max(0, Math.floor(rigCenterRow - (5.8 * rigScale) / charAspect));
    const maxR = Math.min(rows - 1, Math.ceil(rigCenterRow + (5.6 * rigScale) / charAspect));

    const zSanta = isCloseUp ? 45 : 300;

    const deerX = 7.6;
    const deerY = -0.22;
    const santaX = -2.30;
    const santaY = -0.88 + sleighBob;
    const reinHandX = santaX + 1.52;
    const reinHandY = santaY + 0.12;
    const shX = santaX - 0.20;
    const shY = santaY - 0.42;
    const handWaveX = shX - 1.15 + Math.sin(waveArm) * 0.85;
    const handWaveY = shY - 1.75 - Math.cos(waveArm) * 0.28;

    for (let r = minR; r <= maxR; r++) {
      const v = ((r - rigCenterRow) * charAspect) / rigScale;
      for (let c = minC; c <= maxC; c++) {
        const u = (c - rigCenterCol) / rigScale;

        let hit = false;
        let cr = 0, cg = 0, cb = 0, gid = ID_HASH, bloom = false;

        // 1) Lead Red-Nosed Rudolph + Companion Reindeer Team
        if (u > deerX - 4.2 && u < deerX + 5.2) {
          const leadHit = evalReindeerSDF(u, v, deerX, deerY, gallopPhase, false);
          if (leadHit) {
            hit = true;
            cr = leadHit.cr; cg = leadHit.cg; cb = leadHit.cb; gid = leadHit.gid; bloom = leadHit.bloom;
          } else {
            const compHit = evalReindeerSDF(u, v, deerX - 1.35, deerY - 0.32, gallopPhase + 1.1, true);
            if (compHit) {
              hit = true;
              cr = compHit.cr; cg = compHit.cg; cb = compHit.cb; gid = compHit.gid;
            }
          }
        }

        // 2) Iconic Santa Claus (Long Curved Cap + Thick White Fur Brim + Pom-Pom, Rosy Face,
        //    Big Fluffy White Beard, Vivid Red Coat, Black Belt + Gold Buckle, Waving Arm!)
        if (!hit && u > santaX - 2.9 && u < santaX + 2.3 && v > santaY - 3.5 && v < santaY + 2.1) {
          const sy = v - sleighBob;
          const faceX = santaX + 0.18, faceY = -1.78;

          // Raised Waving Arm + White Fur Cuff + Red Mitten
          const dArm = sdSegment(u, v, shX, shY, handWaveX, handWaveY);
          const dMitten = sdCircle(u, v, handWaveX, handWaveY, 0.33);
          const dCuff = sdCircle(u, v, shX + (handWaveX - shX) * 0.74, shY + (handWaveY - shY) * 0.74, 0.30);

          // Long Drooping Santa Hat + Thick White Fur Headband + Fluffy Pom-Pom
          const pomX = santaX - 1.55, pomY = -2.42;
          const dPom = sdCircle(u, sy, pomX, pomY, 0.36);
          const dFurBrim = sdSegment(u, sy, faceX - 0.62, faceY - 0.48, faceX + 0.58, faceY - 0.40);
          const dHatTop = sdSegment(u, sy, faceX - 0.08, faceY - 0.78, santaX - 0.75, -2.68);
          const dHatTail = sdSegment(u, sy, santaX - 0.75, -2.68, pomX + 0.12, pomY + 0.05);

          // Big, Long, Fluffy Snow-White Beard cascading down over chest!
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
            } else if (u >= -7.1 && u <= -3.5 && sy >= -2.55 && sy <= -0.15) {
              // Plump warm-brown toy sack + 2 colorful ribboned boxes peeking out
              const inGiftA = (u >= -4.85 && u <= -3.65 && sy >= -1.95 && sy <= -0.60);
              const inGiftB = (u >= -6.15 && u <= -5.05 && sy >= -2.35 && sy <= -1.25);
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
              } else if (inSack) {
                hit = true;
                const sShade = 0.78 + 0.25 * Math.max(0, -(sy + 1.0));
                cr = 188 * sShade; cg = 126 * sShade; cb = 68 * sShade;
                gid = ID_PCT;
              }
            }
          }
        }

        // 4) Dynamic Golden Reins connecting Santa's hand -> Reindeer Collars
        if (!hit && u >= reinHandX - 0.1 && u <= deerX + 1.75) {
          const deerBobNow = Math.sin(gallopPhase) * 0.38;
          const tRein = (u - reinHandX) / Math.max(0.1, (deerX + 1.68) - reinHandX);
          const sagAmp = 0.64 + Math.sin(time * 4.5) * 0.15;
          const reinY = reinHandY * (1 - tRein) + (deerY + deerBobNow - 0.08) * tRein + Math.sin(tRein * Math.PI) * sagAmp;
          if (Math.abs(v - reinY) < 0.21) {
            hit = true;
            cr = 255; cg = 208; cb = 98;
            gid = ID_TILDE;
          }
        }

        if (hit) {
          if (putCell(c, r, zSanta, gid, cr, cg, cb) && bloom) {
            emitBloom(c, r, 255, 48, 72, isCloseUp ? 2.6 : 1.8, 0.78);
          }
        }
      }
    }

    // 5) Long Glistening Gold-White-Amber Stardust Stream behind Sleigh Runners
    const spawnCount = isCloseUp ? 7 : 4;
    for (let s = 0; s < spawnCount; s++) {
      const spCol = rigCenterCol - (7.0 + Math.random() * 1.6) * rigScale;
      const spRow = rigCenterRow + ((2.15 + sleighBob + (Math.random() - 0.5) * 0.5) * rigScale) / charAspect;
      sleighSparkles.push({
        x: spCol,
        y: spRow,
        vx: -(isCloseUp ? (22 + Math.random() * 18) : (11 + Math.random() * 10)),
        vy: (Math.random() - 0.5) * 3.4,
        life: 1.0,
        decay: 0.52 + Math.random() * 0.38,
        warm: Math.random()
      });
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

    // 6) Parabolic 5x3 Falling Gift Parcels & Hemisphere Spark Burst on Ground Impact!
    nextGiftDropTimer -= dt;
    const inDropZone = isCloseUp || (santaFlyX > 0.07 && santaFlyX < 0.93 && Math.abs(santaFlyX - 0.5) > 0.14);
    if (nextGiftDropTimer <= 0 && inDropZone) {
      nextGiftDropTimer = isCloseUp ? (1.7 + Math.random() * 1.3) : (2.2 + Math.random() * 1.6);
      const dropX = rigCenterCol - 4.9 * rigScale;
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
        : Math.floor(rows * 0.805);

      if (gr >= landRow) {
        spawnGiftImpactBurst(gc, landRow, fg.box, fg.rib);
        fallingGifts.splice(i, 1);
        droppedGiftCount++;
        if (callbacks.onGiftCountChange) callbacks.onGiftCountChange(droppedGiftCount);
        continue;
      }

      // Crisp 5x3 ASCII Ribboned Gift Parcel with Top Bow '*'
      putCell(gc - 1, gr - 2, zSanta - 1, ID_LPAREN, fg.rib[0], fg.rib[1], fg.rib[2]);
      putCell(gc, gr - 2, zSanta - 1, ID_STAR, fg.rib[0], fg.rib[1], fg.rib[2]);
      putCell(gc + 1, gr - 2, zSanta - 1, ID_RPAREN, fg.rib[0], fg.rib[1], fg.rib[2]);

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const isVertRib = (dx === 0);
          const isHorzRib = (dy === 0);
          const isRib = isVertRib || isHorzRib;
          const col = isRib ? fg.rib : fg.box;
          const shade = dx < 0 ? 1.05 : 0.84;
          const gid = (isVertRib && isHorzRib) ? ID_PLUS : (isVertRib ? ID_PIPE : (isHorzRib ? ID_MINUS : ID_HASH));
          putCell(gc + dx, gr + dy, zSanta - 1, gid, col[0] * shade, col[1] * shade, col[2] * shade);
        }
      }
    }

    // Render Hemisphere Gift Impact Sparks & Expanding Snow Ripple!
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
        zSanta - 2,
        gid,
        sp.r * sp.life,
        sp.g * sp.life,
        sp.b * sp.life
      );
    }

    for (let i = giftImpactFlashes.length - 1; i >= 0; i--) {
      const fl = giftImpactFlashes[i];
      fl.life -= dt * 2.25; // ~0.45s soft bloom + ripple
      if (fl.life <= 0) {
        giftImpactFlashes.splice(i, 1);
        continue;
      }
      emitBloom(fl.x, fl.y, 255, 236, 175, 2.4, 0.72 * fl.life);
      const ripSpan = Math.round((1 - fl.life) * 9) + 1;
      putCell(fl.x - ripSpan, fl.y, zSanta - 2, ID_TILDE, 255 * fl.life, 235 * fl.life, 185 * fl.life);
      putCell(fl.x + ripSpan, fl.y, zSanta - 2, ID_TILDE, 255 * fl.life, 235 * fl.life, 185 * fl.life);
    }
  }

  /* ------------------------------------------------------------------------
     INPUT HANDLING (ROTATE 3D TREE, ZOOM, SHAKE SNOW, CLICK ORNAMENTS / SKY FIREWORKS)
  ------------------------------------------------------------------------ */
  let isPointerDown = false;
  let downX = 0, downY = 0, lastX = 0, lastY = 0;
  let lastMoveTime = 0, lastVX = 0, shakeCount = 0;
  let pinchDist0 = 0;

  function attachCanvasEvents() {
    canvas.addEventListener('pointerdown', (e) => {
      isPointerDown = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      const now = performance.now();
      const dtMs = Math.max(1, now - lastMoveTime);
      const vx = (e.clientX - lastX) / dtMs;
      if (Math.abs(vx) > 1.85 && vx * lastVX < 0) {
        shakeCount++;
        if (shakeCount >= 4 && isOpened) {
          triggerSnowSwirl(1.0);
          shakeCount = 0;
          if (callbacks.onSnowShake) callbacks.onSnowShake();
        }
      } else if (dtMs > 240) {
        shakeCount = Math.max(0, shakeCount - 1);
      }
      lastVX = vx;
      lastMoveTime = now;

      if (!isPointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      targetTreeYaw += dx * 0.0085;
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
        if (callbacks.onUserStarClick) callbacks.onUserStarClick(us.wishText);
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

    const clickCol = Math.round(x / cssCellW);
    const clickRow = Math.round(y / cssCellH);
    if (clickRow < rows * 0.74) {
      launchFireworkShell(clickCol, clickRow);
    }
  }

  /* ------------------------------------------------------------------------
     MAIN 60FPS ANIMATION LOOP
  ------------------------------------------------------------------------ */
  let lastFrameMs = performance.now();

  function frameLoop(nowMs) {
    requestAnimationFrame(frameLoop);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) * 0.001));
    lastFrameMs = nowMs;
    elapsedSec += dt;

    if (isOpened) {
      timelineSec = (nowMs - openTimestamp) * 0.001;
    }

    clearBuffers();

    drawSkyMoonStarsAndAurora(elapsedSec);
    updateAndDrawShootingStars(dt);
    computeAndDrawHillsAndSnowGround(dt, elapsedSec);
    updateAndDrawFireworks(dt, elapsedSec);
    render3DCenterpiece(dt, elapsedSec);
    updateAndDrawSantaRig(dt, elapsedSec);
    updateAndDrawFullScreenSnow(dt, elapsedSec);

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

    window.addEventListener('resize', () => {
      rebuildGridAndGlyphAtlas();
    });

    lastFrameMs = performance.now();
    requestAnimationFrame(frameLoop);
  }

  function openEnvelopeBurst() {
    isOpened = true;
    openTimestamp = performance.now();
    timelineSec = 0;
    santaFlyX = 0.28;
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

  function setSkyLighting(mode) {
    skyMode = mode || 'pastel';
  }

  function setBowColor(hexStr) {
    customBowRgb = hexToRgbArr(hexStr);
  }

  function addCandyCaneToTree() {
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
  }

  function addExtraBaubleToTree() {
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
  }

  function launchPersonalWishStar(wishText) {
    if (activeMorph !== 'tree') setMorphShape('tree');
    const hF = 0.24 + Math.random() * 0.58;
    const az = Math.random() * Math.PI * 2;
    const r = treeMaxReachAt(hF) + 0.068;
    userWishStars3D.push({
      wishText,
      prog: 0,
      targetAz: az,
      targetR: r,
      targetY: hF * 1.94
    });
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

  function unlockFinalStar() {
    finalStarUnlocked = true;
  }

  function toggleAutoRotate() {
    autoRotate = !autoRotate;
    return autoRotate;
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
    addCandyCaneToTree,
    addExtraBaubleToTree,
    launchPersonalWishStar,
    triggerSnowSwirl,
    setAudioEnergy,
    setGalaxyExpansion,
    unlockFinalStar,
    toggleAutoRotate,
    getAsciiCanvas
  };
})();
