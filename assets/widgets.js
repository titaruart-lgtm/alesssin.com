/**
 * ALESSSIN — 7 Completely Different Streamer ELO & CS2 Stats Models (v5)
 * 1. Apex Carbon Pro (Mirage)       — Classic Dark-Matte Pro Box
 * 2. Ghost Transparent (Inferno)    — 100% Transparent-BG Frameless Floating HUD
 * 3. Orbit 360° Disc (Dust2)        — 100% Pure Round Circle (252x252, border-radius: 50%)
 * 4. Round Coin Cluster (Nuke)      — Transparent-BG Cluster of 5 Round Circles
 * 5. Crystal Clear Pill (Ancient)   — See-Through Frosted Glass Stadium Capsule
 * 6. Royal Dome Arch (Anubis)       — Round-Topped Gold Medallion Arch
 * 7. Transparent Spine (Train)      — Vertical Transparent-BG Laser Spine
 */
(function () {
  const LEVEL_FILES = {
    1: "levels/level_01_100-500_elo.png",
    2: "levels/level_02_501-750_elo.png",
    3: "levels/level_03_751-900_elo.png",
    4: "levels/level_04_901-1050_elo.png",
    5: "levels/level_05_1051-1200_elo.png",
    6: "levels/level_06_1201-1350_elo.png",
    7: "levels/level_07_1351-1530_elo.png",
    8: "levels/level_08_1531-1750_elo.png",
    9: "levels/level_09_1751-2000_elo.png",
    10: "levels/level_10_2001-plus_elo.png",
  };

  const LEVEL_BANDS = [
    [1, 100, 500],
    [2, 501, 750],
    [3, 751, 900],
    [4, 901, 1050],
    [5, 1051, 1200],
    [6, 1201, 1350],
    [7, 1351, 1530],
    [8, 1531, 1750],
    [9, 1751, 2000],
  ];

  const WIDGET_MODELS = [
    {
      id: "probox",
      mapName: "Mirage",
      mapImg: "maps/de_mirage.png",
      name: "Apex Carbon Box",
      tag: "Dark Matte Pro",
    },
    {
      id: "ticker",
      mapName: "Inferno",
      mapImg: "maps/de_inferno.png",
      name: "Ghost Transparent",
      tag: "Zero-Box Floating BG",
    },
    {
      id: "radial",
      mapName: "Dust2",
      mapImg: "maps/de_dust2.png",
      name: "Orbit 360° Circle",
      tag: "100% Round Disc",
    },
    {
      id: "cyber",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "Round Coin Cluster",
      tag: "5 Floating Circles",
    },
    {
      id: "split",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Crystal Clear Pill",
      tag: "See-Through Glass",
    },
    {
      id: "royal",
      mapName: "Anubis",
      mapImg: "maps/de_anubis.png",
      name: "Royal Gold Dome",
      tag: "Round Arch Crest",
    },
    {
      id: "tower",
      mapName: "Train",
      mapImg: "maps/de_train.png",
      name: "Transparent Spine",
      tag: "Clear Vertical HUD",
      tier: "primary",
    },
    // ===== +10 EXTRA DISTINCT MODELS (REVEALED VIA "+10 MORE MODELS" BUTTON) =====
    {
      id: "radar",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "CS2 Radar Scope",
      tag: "Round Tactical Circle",
      tier: "extra",
    },
    {
      id: "neonwire",
      mapName: "Mirage",
      mapImg: "maps/de_mirage.png",
      name: "Neon Wireframe",
      tag: "Transparent Outline",
      tier: "extra",
    },
    {
      id: "hexpod",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Honeycomb Hexes",
      tag: "5 Floating Hexagons",
      tier: "extra",
    },
    {
      id: "minimalbar",
      mapName: "Inferno",
      mapImg: "maps/de_inferno.png",
      name: "Micro Bezel Tape",
      tag: "Clear 40px Top Strip",
      tier: "extra",
    },
    {
      id: "lbracket",
      mapName: "Dust2",
      mapImg: "maps/de_dust2.png",
      name: "Corner L-Bracket",
      tag: "Transparent Webcam L",
      tier: "extra",
    },
    {
      id: "vinyl",
      mapName: "Anubis",
      mapImg: "maps/de_anubis.png",
      name: "Twin Round Dials",
      tag: "2 Circular Gauges",
      tier: "extra",
    },
    {
      id: "prism",
      mapName: "Train",
      mapImg: "maps/de_train.png",
      name: "Pop-Out Prism Glass",
      tag: "Clear Aurora Blur",
      tier: "extra",
    },
    {
      id: "scoreboard",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "CS2 Top Scoreboard",
      tag: "Center Core + Wings",
      tier: "extra",
    },
    {
      id: "dogtag",
      mapName: "Mirage",
      mapImg: "maps/de_mirage.png",
      name: "Titanium Dog-Tag",
      tag: "Rounded Metal Tag",
      tier: "extra",
    },
    {
      id: "floatingstack",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Detached Micro-Pills",
      tag: "5 Clear Floating Pills",
      tier: "extra",
    },
  ];

  const MODEL_ALIASES = {
    mirage: "probox",
    classic: "probox",
    inferno: "ticker",
    esports: "ticker",
    dust2: "radial",
    nuke: "cyber",
    hud: "cyber",
    ancient: "split",
    anubis: "royal",
    challenger: "royal",
    train: "tower",
    vertical: "tower",
  };

  function resolveModelMeta(rawId) {
    const mapped = MODEL_ALIASES[rawId] || rawId;
    return WIDGET_MODELS.find((m) => m.id === mapped) || WIDGET_MODELS[0];
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function flagUrl(countryCode) {
    const cc = String(countryCode || "").trim().toLowerCase();
    if (!/^[a-z]{2}$/.test(cc)) return "";
    return `https://flagcdn.com/w40/${cc}.png`;
  }

  function flagImgHtml(countryCode) {
    const url = flagUrl(countryCode);
    if (!url) return "";
    const upper = String(countryCode).toUpperCase();
    return `<img class="aw-flag" src="${url}" alt="${esc(upper)}" title="${esc(upper)}" />`;
  }

  function getLevelProgressPct(elo) {
    if (elo >= 2001) {
      return Math.max(30, Math.min(96, Math.round(((elo - 2000) / 1600) * 100)));
    }
    for (const [, lo, hi] of LEVEL_BANDS) {
      if (elo <= hi) {
        return Math.max(12, Math.min(96, Math.round(((elo - lo) / (hi - lo)) * 100)));
      }
    }
    return 96;
  }

  function autoAccentForModel(modelId, lvl, elo) {
    if (modelId === "royal") return "challenger";
    if (elo >= 3500) return "challenger";
    return `lvl${Math.max(1, Math.min(10, lvl))}`;
  }

  function fmtRank(n) {
    if (!n || n <= 0) return null;
    return `#${Number(n).toLocaleString()}`;
  }

  async function fetchLiveElo(nick, optionalApiKey) {
    const headers = {};
    const savedKey =
      optionalApiKey ||
      (typeof localStorage !== "undefined" ? localStorage.getItem("alesssin_v4_key") || "" : "");
    if (savedKey) headers["x-faceit-key"] = savedKey;
    const res = await fetch(`/api/elo?nick=${encodeURIComponent(nick)}`, { headers });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json.error || `Player "${nick}" not found on FACEIT.`);
    }
    return json;
  }

  function buildRankTokens(data, effectiveCountry) {
    const cty = (effectiveCountry || data.country || "DE").toLowerCase();
    const reg = (data.region || "EU").toUpperCase();
    const regFlagCode = reg === "NA" ? "us" : reg === "SA" ? "br" : "eu";

    const ctyChip =
      data.countryRank && data.countryRank > 0
        ? `<span class="aw-rk-chip"><i>#</i>${Number(data.countryRank).toLocaleString()}${flagImgHtml(cty)}</span>`
        : `<span class="aw-rk-chip">${esc(cty.toUpperCase())}${flagImgHtml(cty)}</span>`;

    const regChip =
      data.regionRank && data.regionRank > 0
        ? `<span class="aw-rk-chip"><i>#</i>${Number(data.regionRank).toLocaleString()}${flagImgHtml(regFlagCode)}</span>`
        : `<span class="aw-rk-chip">${esc(reg)}${flagImgHtml(regFlagCode)}</span>`;

    const ctyBare =
      data.countryRank && data.countryRank > 0
        ? `<span class="aw-rk-bare"><i>#</i>${Number(data.countryRank).toLocaleString()}${flagImgHtml(cty)}</span>`
        : `<span class="aw-rk-bare">${esc(cty.toUpperCase())}${flagImgHtml(cty)}</span>`;

    const regBare =
      data.regionRank && data.regionRank > 0
        ? `<span class="aw-rk-bare"><i>#</i>${Number(data.regionRank).toLocaleString()}${flagImgHtml(regFlagCode)}</span>`
        : `<span class="aw-rk-bare">${esc(reg)}${flagImgHtml(regFlagCode)}</span>`;

    return {
      ctyChip,
      regChip,
      ctyBare,
      regBare,
      chipsHtml: `<div class="aw-ranks-pair">${ctyChip}${regChip}</div>`,
      inlineHtml: `<div class="aw-ranks-inline">${ctyBare}${regBare}</div>`,
    };
  }

  function hashNick(str) {
    let h = 2166136261;
    const s = String(str || "player").toLowerCase();
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function buildCombatTelemetry(data, previewSample, sessionDeltaOverride) {
    const hasRealV4 = data.avgKills > 0 || data.kdRatio > 0 || data.hsPercent > 0 || data.krRatio > 0;
    if (hasRealV4) {
      const avgNum = Number(data.avgKills || 0);
      const hsNum = Number(data.hsPercent || 0);
      const kdNum = Number(data.kdRatio || 0);
      const krNum = Number(data.krRatio || 0);
      const kdCls = kdNum >= 1.15 ? "aw-kd-hi" : kdNum >= 0.95 ? "aw-kd-mid" : "aw-kd-low";
      const dVal = sessionDeltaOverride ?? ((data.todayWins - data.todayLosses) * 25 || 0);
      return {
        avg: avgNum > 0 ? avgNum.toFixed(1) : "—",
        hs: hsNum > 0 ? `${hsNum}%` : "—",
        kd: kdNum > 0 ? kdNum.toFixed(2) : "—",
        kr: krNum > 0 ? krNum.toFixed(2) : "—",
        kdCls,
        delta: dVal,
        wl: Array.isArray(data.recentResults) && data.recentResults.length ? data.recentResults.slice(0, 5) : [],
      };
    }

    if (previewSample) {
      const elo = Math.max(600, Number(data.elo || 2000));
      const h = hashNick(data.nickname);
      const tier = Math.max(0, Math.min(1, (elo - 800) / 3700));
      const jitterA = ((h % 19) - 9) / 100;
      const jitterB = (((h >> 4) % 11) - 5);

      const kdNum = Number((1.01 + tier * 0.44 + jitterA * 0.65).toFixed(2));
      const krNum = Number((0.69 + tier * 0.24 + jitterA * 0.35).toFixed(2));
      const avgNum = Number((15.4 + tier * 6.4 + jitterB * 0.24).toFixed(1));
      const hsNum = Math.max(41, Math.min(68, Math.round(47 + tier * 12 + jitterB)));

      const patternsHigh = [
        ["W", "W", "W", "L", "W"],
        ["W", "W", "W", "W", "L"],
        ["W", "L", "W", "W", "W"],
      ];
      const patternsMid = [
        ["W", "W", "L", "W", "W"],
        ["W", "L", "W", "W", "L"],
        ["L", "W", "W", "L", "W"],
        ["W", "W", "L", "L", "W"],
      ];
      const pool = elo >= 3400 ? patternsHigh : patternsMid;
      const wl = pool[h % pool.length];
      const winsIn5 = wl.filter((x) => x === "W").length;
      const delta = (winsIn5 - (5 - winsIn5)) * 24 + ((h % 5) - 2);
      const kdCls = kdNum >= 1.15 ? "aw-kd-hi" : kdNum >= 0.95 ? "aw-kd-mid" : "aw-kd-low";

      return {
        avg: avgNum.toFixed(1),
        hs: `${hsNum}%`,
        kd: kdNum.toFixed(2),
        kr: krNum.toFixed(2),
        kdCls,
        delta,
        wl,
      };
    }

    return {
      avg: "—",
      hs: "—",
      kd: "—",
      kr: "—",
      kdCls: "aw-kd-mid",
      delta: sessionDeltaOverride || 0,
      wl: [],
    };
  }

  function renderWlRounds(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-rounds">${wl
      .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
      .join("")}</div>`;
  }

  function renderWlClean(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-clean">${wl
      .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
      .join("")}</div>`;
  }

  function renderDeltaTag(delta) {
    if (!delta) return "";
    const sign = delta > 0 ? `+${delta}` : `${delta}`;
    const cls = delta > 0 ? "aw-delta-pos" : "aw-delta-neg";
    return `<span class="aw-delta-tag ${cls}">${sign} ELO</span>`;
  }

  const DEFAULT_CUSTOM = {
    shape: "box",       // box | pill | circle | bar | vertical
    bgHex: "#0D0F15",   // custom background hex
    bgOp: 86,           // 0 .. 100 (%)
    blur: true,         // frosted glass blur
    accentHex: "#FF5500",
    textHex: "#FFFFFF",
    bdr: "neon",        // thin | none | neon | toplaser | leftblade
    rad: 14,            // 0 .. 40 (px)
    font: "inter",      // inter | oxanium | chakra | play
    scale: 100,         // 80 .. 125 (%)
    av: "circle",       // circle | square | none
    nick: true,
    lvl: true,
    delta: true,
    avg: true,
    hs: true,
    kd: true,
    kr: true,
    ranks: true,
    wl: "rounds",       // rounds | letters | leds | none
  };

  function cleanHex(v, fallback) {
    const s = String(v || "").trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
  }

  function hexToRgba(hex, alphaPct) {
    const h = cleanHex(hex, "#0D0F15").slice(1);
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = Math.max(0, Math.min(100, Number(alphaPct))) / 100;
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
  }

  function serializeCustomParams(cfg, params) {
    const c = { ...DEFAULT_CUSTOM, ...(cfg || {}) };
    const p = params || new URLSearchParams();
    p.set("c_shape", c.shape);
    p.set("c_bg", cleanHex(c.bgHex, "#0D0F15").slice(1));
    p.set("c_op", String(Math.round(Number(c.bgOp ?? 86))));
    p.set("c_blur", c.blur ? "1" : "0");
    p.set("c_col", cleanHex(c.accentHex, "#FF5500").slice(1));
    p.set("c_txt", cleanHex(c.textHex, "#FFFFFF").slice(1));
    p.set("c_bdr", c.bdr);
    p.set("c_rad", String(Math.round(Number(c.rad ?? 14))));
    p.set("c_font", c.font);
    if (Number(c.scale) && Number(c.scale) !== 100) p.set("c_sc", String(Math.round(Number(c.scale))));
    p.set("c_av", c.av);
    if (!c.nick) p.set("c_nick", "0");
    if (!c.lvl) p.set("c_lvl", "0");
    if (!c.delta) p.set("c_dlt", "0");
    if (!c.avg) p.set("c_avg", "0");
    if (!c.hs) p.set("c_hs", "0");
    if (!c.kd) p.set("c_kd", "0");
    if (!c.kr) p.set("c_kr", "0");
    if (!c.ranks) p.set("c_rk", "0");
    p.set("c_wl", c.wl);
    return p;
  }

  function parseCustomParams(params) {
    if (!params) return { ...DEFAULT_CUSTOM };
    const g = (k) => params.get(k);
    const shape = ["box", "pill", "circle", "bar", "vertical"].includes(g("c_shape")) ? g("c_shape") : DEFAULT_CUSTOM.shape;
    const bgHex = g("c_bg") ? cleanHex(`#${g("c_bg")}`, DEFAULT_CUSTOM.bgHex) : DEFAULT_CUSTOM.bgHex;
    const bgOp = g("c_op") !== null ? Math.max(0, Math.min(100, Number(g("c_op")))) : DEFAULT_CUSTOM.bgOp;
    const blur = g("c_blur") !== null ? g("c_blur") !== "0" : DEFAULT_CUSTOM.blur;
    const accentHex = g("c_col") ? cleanHex(`#${g("c_col")}`, DEFAULT_CUSTOM.accentHex) : DEFAULT_CUSTOM.accentHex;
    const textHex = g("c_txt") ? cleanHex(`#${g("c_txt")}`, DEFAULT_CUSTOM.textHex) : DEFAULT_CUSTOM.textHex;
    const bdr = ["thin", "none", "neon", "toplaser", "leftblade"].includes(g("c_bdr")) ? g("c_bdr") : DEFAULT_CUSTOM.bdr;
    const rad = g("c_rad") !== null ? Math.max(0, Math.min(44, Number(g("c_rad")))) : DEFAULT_CUSTOM.rad;
    const font = ["inter", "oxanium", "chakra", "play"].includes(g("c_font")) ? g("c_font") : DEFAULT_CUSTOM.font;
    const scale = g("c_sc") !== null ? Math.max(75, Math.min(130, Number(g("c_sc")))) : 100;
    const av = ["circle", "square", "none"].includes(g("c_av")) ? g("c_av") : DEFAULT_CUSTOM.av;
    const wl = ["rounds", "letters", "leds", "none"].includes(g("c_wl")) ? g("c_wl") : DEFAULT_CUSTOM.wl;
    return {
      shape,
      bgHex,
      bgOp,
      blur,
      accentHex,
      textHex,
      bdr,
      rad,
      font,
      scale,
      av,
      nick: g("c_nick") !== "0",
      lvl: g("c_lvl") !== "0",
      delta: g("c_dlt") !== "0",
      avg: g("c_avg") !== "0",
      hs: g("c_hs") !== "0",
      kd: g("c_kd") !== "0",
      kr: g("c_kr") !== "0",
      ranks: g("c_rk") !== "0",
      wl,
    };
  }

  function renderWlLeds(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-leds">${wl
      .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
      .join("")}</div>`;
  }

  function renderWidget(data, opts) {
    const isCustomModel = opts?.model === "custom";
    const meta = resolveModelMeta(opts?.model || "probox");
    const model = isCustomModel ? "custom" : meta.id;
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 1)));
    const eloNum = Number(data.elo || 0);
    // Authentic raw FACEIT CS2 ELO digits (e.g. "2224", "4083", never "2,224"!)
    const eloFmt = String(eloNum);

    const customAccent = opts?.accent && opts.accent !== "auto" ? opts.accent : "";
    const accent = ["orange", "gold", "red", "green", "cyan"].includes(customAccent)
      ? customAccent
      : autoAccentForModel(model, lvl, eloNum);

    const effectiveCountry =
      opts?.flag && opts.flag !== "auto" ? String(opts.flag).toUpperCase() : (data.country || "").toUpperCase();

    const flashCls = opts?.flash === "gain" ? "aw-flash-gain" : opts?.flash === "loss" ? "aw-flash-loss" : "";
    const iconSrc = eloNum >= 3500 ? "levels/challenger_top_1000.png" : LEVEL_FILES[lvl];
    const avatarSrc = data.avatar || "assets/icon128.png";
    const progPct = getLevelProgressPct(eloNum);
    const sessionLiveDelta =
      opts?.sessionBaseElo && opts.sessionBaseElo > 0 ? eloNum - Number(opts.sessionBaseElo) : 0;

    const rk = buildRankTokens(data, effectiveCountry);
    const st = buildCombatTelemetry(data, Boolean(opts?.previewSample), sessionLiveDelta);
    const wlRounds = renderWlRounds(st.wl);
    const wlClean = renderWlClean(st.wl);
    const deltaHtml = renderDeltaTag(st.delta);

    if (model === "custom") {
      const c = { ...DEFAULT_CUSTOM, ...(opts?.custom || {}) };
      const bgRgba = hexToRgba(c.bgHex, c.bgOp);
      const acc = cleanHex(c.accentHex, "#FF5500");
      const txt = cleanHex(c.textHex, "#FFFFFF");
      const radPx = `${Math.max(0, Math.min(44, Number(c.rad || 14)))}px`;
      const scaleNum = Math.max(75, Math.min(130, Number(c.scale || 100))) / 100;
      const scaleStyle = scaleNum !== 1 ? `transform:scale(${scaleNum.toFixed(2)});` : "";
      const styleVars = `--cm-accent:${acc};--cm-text:${txt};--cm-bg:${bgRgba};--cm-radius:${radPx};${scaleStyle}`;
      const blurCls = c.blur && Number(c.bgOp) > 0 ? "cm-blur" : "";
      const clearShadowCls = Number(c.bgOp) <= 30 ? "cm-clear-shadow" : "";

      const avHtml =
        c.av === "none"
          ? ""
          : `<img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" style="width:36px;height:36px;border-radius:${c.av === "circle" ? "50%" : "9px"};border-color:${acc}" />`;
      const nickHtml = c.nick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : "";
      const crestHtml = c.lvl ? `<img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />` : "";
      const dltHtml = c.delta ? deltaHtml : "";
      const rkHtml = c.ranks ? rk.inlineHtml : "";
      const wlHtml =
        c.wl === "none"
          ? ""
          : c.wl === "letters"
            ? wlClean
            : c.wl === "leds"
              ? renderWlLeds(st.wl)
              : wlRounds;

      const enabledStats = [];
      if (c.avg) enabledStats.push({ k: "AVG", v: st.avg, cls: "" });
      if (c.hs) enabledStats.push({ k: "HS", v: st.hs, cls: "" });
      if (c.kd) enabledStats.push({ k: "K/D", v: st.kd, cls: st.kdCls });
      if (c.kr) enabledStats.push({ k: "K/R", v: st.kr, cls: "" });

      // Custom Shape: CIRCLE (256x256 Pure Round Disc)
      if (c.shape === "circle") {
        const r = 120;
        const circ = Number((2 * Math.PI * r).toFixed(1));
        const offset = Number((circ - (progPct / 100) * circ).toFixed(1));
        return `
          <div class="aw-card aw-m-custom cm-shape-circle ${blurCls} ${clearShadowCls} ${flashCls}" data-bdr="${esc(c.bdr)}" data-font="${esc(c.font)}" style="${styleVars}">
            <svg class="aw-orb-svg" viewBox="0 0 256 256" style="width:256px;height:256px">
              <circle cx="128" cy="128" r="${r}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="5"></circle>
              <circle cx="128" cy="128" r="${r}" fill="none" stroke="${acc}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
            </svg>
            <div style="position:relative;z-index:2;display:inline-flex;align-items:center;gap:6px;max-width:162px">
              ${avHtml ? `<img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" style="width:24px;height:24px;border-radius:${c.av === "circle" ? "50%" : "6px"};border-color:${acc}" />` : crestHtml}
              ${c.nick ? `<span class="aw-nick" style="font-size:14px;max-width:120px">${esc(data.nickname)}</span>` : ""}
            </div>
            <div style="position:relative;z-index:2;display:inline-flex;align-items:center;gap:6px">
              <span class="aw-elo-num" style="font-size:29px">${eloFmt}</span>
              ${avHtml && c.lvl ? `<img class="aw-crest" src="${iconSrc}" alt="Lvl ${lvl}" style="width:25px;height:25px" />` : ""}
            </div>
            ${
              enabledStats.length
                ? `<div class="aw-orb-equator" style="width:206px;grid-template-columns:repeat(${enabledStats.length},1fr)">${enabledStats
                    .map((x) => `<div class="aw-orb-eq-col"><span>${x.k}</span><b class="${x.cls}">${esc(x.v)}</b></div>`)
                    .join("")}</div>`
                : ""
            }
            ${rkHtml ? `<div class="aw-orb-ranks">${rkHtml}</div>` : ""}
            ${wlHtml ? `<div class="aw-orb-south">${wlHtml}</div>` : ""}
          </div>
        `;
      }

      // Custom Shape: PILL or BAR (Horizontal Single-Row)
      if (c.shape === "pill" || c.shape === "bar") {
        return `
          <div class="aw-card aw-m-custom cm-shape-${c.shape} ${blurCls} ${clearShadowCls} ${flashCls}" data-bdr="${esc(c.bdr)}" data-font="${esc(c.font)}" style="${styleVars}">
            <div style="display:inline-flex;align-items:center;gap:9px;flex-shrink:0">
              ${avHtml}
              ${nickHtml}
              ${dltHtml}
            </div>
            <div style="display:inline-flex;align-items:center;gap:7px;flex-shrink:0">
              <span class="aw-elo-num" style="font-size:22px">${eloFmt}</span>
              ${crestHtml}
            </div>
            ${
              enabledStats.length
                ? `<span class="aw-tk-sep"></span><div style="display:inline-flex;align-items:center;gap:14px;flex-shrink:0">${enabledStats
                    .map((x) => `<div style="text-align:center"><span class="aw-stat-lbl" style="margin-bottom:1px">${x.k}</span><b class="aw-stat-val ${x.cls}" style="font-size:14px">${esc(x.v)}</b></div>`)
                    .join("")}</div>`
                : ""
            }
            ${rkHtml ? `<span class="aw-tk-sep"></span>${rkHtml}` : ""}
            ${wlHtml ? `<span class="aw-tk-sep"></span>${wlHtml}` : ""}
          </div>
        `;
      }

      // Custom Shape: VERTICAL (Webcam Sidebar)
      if (c.shape === "vertical") {
        return `
          <div class="aw-card aw-m-custom cm-shape-vertical ${blurCls} ${clearShadowCls} ${flashCls}" data-bdr="${esc(c.bdr)}" data-font="${esc(c.font)}" style="${styleVars}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
              <div style="display:inline-flex;align-items:center;gap:9px;min-width:0">
                ${avHtml}
                ${c.nick ? `<span class="aw-nick" style="font-size:15.5px;max-width:110px">${esc(data.nickname)}</span>` : ""}
              </div>
              <div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0">
                <span class="aw-elo-num" style="font-size:21px">${eloFmt}</span>
                ${crestHtml}
              </div>
            </div>
            ${dltHtml || rkHtml ? `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px">${rkHtml}${dltHtml}</div>` : ""}
            ${
              enabledStats.length
                ? `<div class="cm-vert-list">${enabledStats
                    .map((x) => `<div class="cm-vert-item"><span>${x.k}</span><b class="${x.cls}">${esc(x.v)}</b></div>`)
                    .join("")}</div>`
                : ""
            }
            ${wlHtml ? `<div style="display:flex;justify-content:center">${wlHtml}</div>` : ""}
          </div>
        `;
      }

      // Default Custom Shape: BOX
      return `
        <div class="aw-card aw-m-custom cm-shape-box ${blurCls} ${clearShadowCls} ${flashCls}" data-bdr="${esc(c.bdr)}" data-font="${esc(c.font)}" style="${styleVars}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px">
            <div style="display:inline-flex;align-items:center;gap:9px;min-width:0">
              ${avHtml}
              ${c.nick ? `<span class="aw-nick" style="font-size:18.5px">${esc(data.nickname)}</span>` : ""}
              ${dltHtml}
            </div>
            <div style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0">
              <span class="aw-elo-num" style="font-size:26px">${eloFmt}</span>
              ${crestHtml}
            </div>
          </div>
          ${
            enabledStats.length
              ? `<div class="cm-stats-row">${enabledStats
                  .map((x) => `<div style="text-align:center"><span class="aw-stat-lbl">${x.k}</span><b class="aw-stat-val ${x.cls}">${esc(x.v)}</b></div>`)
                  .join("")}</div>`
              : ""
          }
          ${
            rkHtml || wlHtml
              ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px">${rkHtml}${wlHtml}</div>`
              : ""
          }
        </div>
      `;
    }

    // 1. APEX CARBON PRO (Mirage — Classic Dark-Matte Pro Rectangle)
    if (model === "probox") {
      return `
        <div class="aw-card aw-m-probox ${flashCls}" data-accent="${accent}">
          <div class="aw-pb-header">
            <div class="aw-pb-titles">
              <span class="aw-nick">${esc(data.nickname)}</span>
              ${deltaHtml}
            </div>
            <div class="aw-pb-elo-cluster">
              <span class="aw-elo-num">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
          <div class="aw-pb-tray">
            <div class="aw-pb-cell"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div class="aw-pb-cell"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div class="aw-pb-cell"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-pb-cell"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          <div class="aw-pb-footer">
            ${rk.chipsHtml}
            ${wlClean}
          </div>
        </div>
      `;
    }

    // 2. GHOST TRANSPARENT HUD (Inferno — 100% Transparent Background, Zero Box!)
    if (model === "ticker") {
      return `
        <div class="aw-card aw-m-ticker ${flashCls}" data-accent="${accent}">
          <div class="aw-gh-top">
            <div class="aw-gh-id">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
              <span class="aw-nick">${esc(data.nickname)}</span>
              ${deltaHtml}
            </div>
            <div class="aw-gh-elo">
              <span class="aw-elo-num">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
          <div class="aw-gh-laser"></div>
          <div class="aw-gh-stats">
            <div class="aw-gh-stat"><span>AVG Kills</span><b>${esc(st.avg)}</b></div>
            <div class="aw-gh-stat"><span>Headshots</span><b>${esc(st.hs)}</b></div>
            <div class="aw-gh-stat"><span>K/D Ratio</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-gh-stat"><span>K/R Ratio</span><b>${esc(st.kr)}</b></div>
          </div>
          <div class="aw-gh-bot">
            ${rk.inlineHtml}
            ${wlClean}
          </div>
        </div>
      `;
    }

    // 3. ORBIT 360° ROUND DISC (Dust2 — 100% Pure 252x252 Circle!)
    if (model === "radial") {
      const r = 118;
      const circ = Number((2 * Math.PI * r).toFixed(1));
      const offset = Number((circ - (progPct / 100) * circ).toFixed(1));
      return `
        <div class="aw-card aw-m-radial ${flashCls}" data-accent="${accent}">
          <svg class="aw-orb-svg" viewBox="0 0 252 252">
            <circle class="aw-orb-ring-outer" cx="126" cy="126" r="124"></circle>
            <circle class="aw-orb-ring-track" cx="126" cy="126" r="${r}"></circle>
            <circle class="aw-orb-ring-arc" cx="126" cy="126" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
          </svg>
          <div class="aw-orb-north">
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            <span class="aw-nick">${esc(data.nickname)}</span>
          </div>
          <div class="aw-orb-core">
            <span class="aw-elo-num">${eloFmt}</span>
            <small>ELO</small>
          </div>
          <div class="aw-orb-equator">
            <div class="aw-orb-eq-col"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-orb-eq-col"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-orb-eq-col"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-orb-eq-col"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <div class="aw-orb-ranks">${rk.inlineHtml}</div>
          <div class="aw-orb-south">${wlRounds}</div>
        </div>
      `;
    }

    // 4. ROUND COIN CLUSTER (Nuke — Transparent BG + 1 Master Round Orb & 4 Round Stat Coins!)
    if (model === "cyber") {
      return `
        <div class="aw-card aw-m-cyber ${flashCls}" data-accent="${accent}">
          <div class="aw-coin-master">
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            <span class="aw-elo-num">${eloFmt}</span>
            <small>ELO</small>
          </div>
          <div class="aw-coin-cluster-right">
            <div class="aw-coin-header-pill">
              <div class="aw-coin-user">
                <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
                <span class="aw-nick">${esc(data.nickname)}</span>
              </div>
              ${deltaHtml}
            </div>
            <div class="aw-coins-row">
              <div class="aw-stat-coin"><span>AVG</span><b>${esc(st.avg)}</b></div>
              <div class="aw-stat-coin"><span>HS</span><b>${esc(st.hs)}</b></div>
              <div class="aw-stat-coin aw-coin-accent"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
              <div class="aw-stat-coin"><span>K/R</span><b>${esc(st.kr)}</b></div>
            </div>
            <div class="aw-coin-foot-row">
              ${rk.inlineHtml}
              ${wlRounds}
            </div>
          </div>
        </div>
      `;
    }

    // 5. CRYSTAL CLEAR GLASS PILL (Ancient — See-Through Frosted Stadium Capsule!)
    if (model === "split") {
      return `
        <div class="aw-card aw-m-split ${flashCls}" data-accent="${accent}">
          <div class="aw-cry-avatar-orb">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div class="aw-cry-id">
            <span class="aw-nick">${esc(data.nickname)}</span>
            ${rk.inlineHtml}
          </div>
          <div class="aw-cry-elo-bubble">
            <span class="aw-elo-num">${eloFmt}</span>
            <small>ELO</small>
          </div>
          <div class="aw-cry-bubbles">
            <div class="aw-cry-bub"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-cry-bub"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-cry-bub"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-cry-bub"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          ${wlRounds}
        </div>
      `;
    }

    // 6. ROYAL DOME ARCH (Anubis — Round-Topped Gold Medallion Arch!)
    if (model === "royal") {
      return `
        <div class="aw-card aw-m-royal ${flashCls}" data-accent="${accent}">
          <div class="aw-dome-halo">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <span class="aw-nick">${esc(data.nickname)}</span>
          <div class="aw-dome-elo">
            <span class="aw-elo-num">${eloFmt}</span>
            <small>ELO</small>
          </div>
          <div class="aw-dome-stats">
            <div><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          <div class="aw-dome-ranks">${rk.inlineHtml}</div>
          ${wlRounds}
        </div>
      `;
    }

    // 8. RADAR (Nuke — Round Tactical CS2 Radar Scope Circle)
    if (model === "radar") {
      return `
        <div class="aw-card aw-m-radar ${flashCls}" data-accent="green">
          <div class="aw-rad-z aw-rad-user">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <span class="aw-nick">${esc(data.nickname)}</span>
          </div>
          <div class="aw-rad-z aw-rad-center">
            <span class="aw-elo-num">${eloFmt}</span>
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div class="aw-rad-z aw-rad-quads">
            <div class="aw-rad-q"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-rad-q"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-rad-q"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-rad-q"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <div class="aw-rad-z">${rk.inlineHtml}</div>
          <div class="aw-rad-z">${wlRounds}</div>
        </div>
      `;
    }

    // 9. NEONWIRE (Mirage — 100% Transparent Inside + Glowing Neon Outline Frame)
    if (model === "neonwire") {
      return `
        <div class="aw-card aw-m-neonwire ${flashCls}" data-accent="${accent}">
          <div class="aw-nw-top">
            <div style="display:inline-flex;align-items:center;gap:9px">
              <span class="aw-nick">${esc(data.nickname)}</span>
              ${deltaHtml}
            </div>
            <div class="aw-pb-elo-cluster">
              <span class="aw-elo-num" style="font-size:26px">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
          <div class="aw-nw-cols">
            <div><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          <div class="aw-nw-bot">
            ${rk.inlineHtml}
            ${wlClean}
          </div>
        </div>
      `;
    }

    // 10. HEXPOD (Ancient — Transparent-BG Honeycomb Hexagon Cluster)
    if (model === "hexpod") {
      return `
        <div class="aw-card aw-m-hexpod ${flashCls}" data-accent="${accent}">
          <div class="aw-hex-outer aw-hex-master">
            <div class="aw-hex-in">
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
              <span class="aw-elo-num">${eloFmt}</span>
              <small>ELO</small>
            </div>
          </div>
          <div class="aw-hex-right">
            <div class="aw-coin-header-pill">
              <div class="aw-coin-user">
                <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
                <span class="aw-nick">${esc(data.nickname)}</span>
              </div>
              ${deltaHtml}
            </div>
            <div class="aw-hex-cells">
              <div class="aw-hex-outer aw-hex-mini"><div class="aw-hex-in"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div></div>
              <div class="aw-hex-outer aw-hex-mini"><div class="aw-hex-in"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div></div>
              <div class="aw-hex-outer aw-hex-mini"><div class="aw-hex-in"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div></div>
              <div class="aw-hex-outer aw-hex-mini"><div class="aw-hex-in"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div></div>
            </div>
            <div class="aw-coin-foot-row">
              ${rk.inlineHtml}
              ${wlRounds}
            </div>
          </div>
        </div>
      `;
    }

    // 11. MINIMALBAR (Inferno — Ultra-Slim 40px Top-Bezel Tape)
    if (model === "minimalbar") {
      return `
        <div class="aw-card aw-m-minimalbar ${flashCls}" data-accent="${accent}">
          <span class="aw-nick" style="font-size:14px;max-width:130px">${esc(data.nickname)}</span>
          <span class="aw-elo-num" style="font-size:16.5px;color:var(--aw-accent)">${eloFmt}</span>
          <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" style="width:22px;height:22px" />
          <span class="aw-mb-dot"></span>
          <span class="aw-mb-kv"><span>AVG</span><b>${esc(st.avg)}</b></span>
          <span class="aw-mb-kv"><span>HS</span><b>${esc(st.hs)}</b></span>
          <span class="aw-mb-kv"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></span>
          <span class="aw-mb-kv"><span>K/R</span><b>${esc(st.kr)}</b></span>
          <span class="aw-mb-dot"></span>
          ${rk.inlineHtml}
          ${wlClean ? `<span class="aw-mb-dot"></span>${wlClean}` : ""}
        </div>
      `;
    }

    // 12. LBRACKET (Dust2 — Transparent-BG Glowing Corner L-Frame)
    if (model === "lbracket") {
      return `
        <div class="aw-card aw-m-lbracket ${flashCls}" data-accent="${accent}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:20px">
            <div style="display:inline-flex;align-items:center;gap:10px">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" style="width:40px;height:40px" />
              <div>
                <span class="aw-nick" style="font-size:18px;display:block">${esc(data.nickname)}</span>
                ${rk.inlineHtml}
              </div>
            </div>
            <div class="aw-pb-elo-cluster">
              <span class="aw-elo-num" style="font-size:29px">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" style="width:33px;height:33px" />
            </div>
          </div>
          <div class="aw-lb-pills">
            <div class="aw-lb-pill"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-lb-pill"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-lb-pill"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-lb-pill"><span>K/R</span><b>${esc(st.kr)}</b></div>
            ${wlRounds}
          </div>
        </div>
      `;
    }

    // 13. VINYL (Anubis — Twin Side-by-Side Round Dashboard Dials)
    if (model === "vinyl") {
      return `
        <div class="aw-card aw-m-vinyl ${flashCls}" data-accent="${accent}">
          <div class="aw-vn-dials">
            <div class="aw-vn-dial aw-vn-left">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
              <span class="aw-nick">${esc(data.nickname)}</span>
              <div class="aw-vn-elo-line">
                <span class="aw-elo-num">${eloFmt}</span>
                <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
              </div>
              ${deltaHtml}
            </div>
            <div class="aw-vn-dial">
              <div class="aw-vn-quad">
                <div><span>AVG</span><b>${esc(st.avg)}</b></div>
                <div><span>HS</span><b>${esc(st.hs)}</b></div>
                <div><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
                <div><span>K/R</span><b>${esc(st.kr)}</b></div>
              </div>
            </div>
          </div>
          <div class="aw-vn-bridge">
            ${rk.inlineHtml}
            ${wlRounds}
          </div>
        </div>
      `;
    }

    // 14. PRISM (Train — Clear Iridescent Frosted Glass with Pop-Out Top Avatar)
    if (model === "prism") {
      return `
        <div class="aw-card aw-m-prism ${flashCls}" data-accent="${accent}">
          <div class="aw-pr-pop">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <span class="aw-nick" style="font-size:17.5px">${esc(data.nickname)}</span>
            <span class="aw-elo-num" style="font-size:21px">${eloFmt}</span>
            ${deltaHtml}
          </div>
          <div class="aw-pr-pebbles">
            <div class="aw-pr-peb"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-pr-peb"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-pr-peb"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-pr-peb"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:14px">
            ${rk.inlineHtml}
            ${wlRounds}
          </div>
        </div>
      `;
    }

    // 15. SCOREBOARD (Nuke — Symmetric CS2 In-Game Top Scoreboard)
    if (model === "scoreboard") {
      return `
        <div class="aw-card aw-m-scoreboard ${flashCls}" data-accent="${accent}">
          <div class="aw-sb-wing left">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" style="width:36px;height:36px" />
            <div>
              <span class="aw-nick" style="font-size:15px;max-width:130px;display:block">${esc(data.nickname)}</span>
              ${rk.inlineHtml}
            </div>
          </div>
          <div class="aw-sb-core">
            <div class="aw-sb-core-top">
              <span class="aw-elo-num">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" style="width:28px;height:28px" />
            </div>
            ${wlClean || `<span class="aw-sb-core-sub">${eloNum >= 3500 ? "CHALLENGER" : `FACEIT LVL ${lvl}`}</span>`}
          </div>
          <div class="aw-sb-wing right">
            <div style="text-align:center"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div style="text-align:center"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div style="text-align:center"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div style="text-align:center"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
        </div>
      `;
    }

    // 16. DOGTAG (Mirage — Brushed Titanium Rounded Dog-Tag with Keyring Hole)
    if (model === "dogtag") {
      return `
        <div class="aw-card aw-m-dogtag ${flashCls}" data-accent="${accent}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:18px">
            <div style="display:inline-flex;align-items:center;gap:9px">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" style="width:34px;height:34px" />
              <span class="aw-nick" style="font-size:17.5px">${esc(data.nickname)}</span>
            </div>
            <div class="aw-pb-elo-cluster">
              <span class="aw-elo-num" style="font-size:24px">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" style="width:29px;height:29px" />
            </div>
          </div>
          <div class="aw-pb-tray" style="border-radius:999px;padding:6px 10px">
            <div class="aw-pb-cell"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div class="aw-pb-cell"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div class="aw-pb-cell"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-pb-cell"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:14px">
            ${rk.inlineHtml}
            ${wlRounds}
          </div>
        </div>
      `;
    }

    // 17. FLOATINGSTACK (Ancient — 5 Detached Floating Mini-Pills on Transparent BG)
    if (model === "floatingstack") {
      return `
        <div class="aw-card aw-m-floatingstack ${flashCls}" data-accent="${accent}">
          <div class="aw-fs-pill">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <span class="aw-nick">${esc(data.nickname)}</span>
            <span class="aw-elo-num">${eloFmt}</span>
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div class="aw-fs-pill">
            <span class="aw-mb-kv"><span>AVG</span><b>${esc(st.avg)}</b></span>
            <span class="aw-mb-dot"></span>
            <span class="aw-mb-kv"><span>HS</span><b>${esc(st.hs)}</b></span>
          </div>
          <div class="aw-fs-pill">
            <span class="aw-mb-kv"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></span>
            <span class="aw-mb-dot"></span>
            <span class="aw-mb-kv"><span>K/R</span><b>${esc(st.kr)}</b></span>
          </div>
          <div class="aw-fs-pill">${rk.inlineHtml}</div>
          ${wlRounds}
        </div>
      `;
    }

    // 7. TRANSPARENT LASER SPINE (Train — Vertical Transparent-BG Webcam HUD!)
    return `
      <div class="aw-card aw-m-tower ${flashCls}" data-accent="${accent}">
        <span class="aw-spine-line"></span>
        <div class="aw-sp-head">
          <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
          <div>
            <span class="aw-nick" style="font-size:16.5px;max-width:140px;display:block">${esc(data.nickname)}</span>
            <div class="aw-sp-elo-row">
              <span class="aw-elo-num">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
        </div>
        <div>${rk.inlineHtml}</div>
        <div class="aw-sp-branches">
          <div class="aw-sp-branch"><span>AVG Kills</span><b>${esc(st.avg)}</b></div>
          <div class="aw-sp-branch"><span>Headshots</span><b>${esc(st.hs)}</b></div>
          <div class="aw-sp-branch"><span>K/D Ratio</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
          <div class="aw-sp-branch"><span>K/R Ratio</span><b>${esc(st.kr)}</b></div>
        </div>
        ${wlRounds}
      </div>
    `;
  }

  window.ALESSSIN_WIDGETS = {
    MODELS: WIDGET_MODELS,
    LEVEL_FILES,
    DEFAULT_CUSTOM,
    serializeCustomParams,
    parseCustomParams,
    fetchLiveElo,
    renderWidget,
    getLevelProgressPct,
    fmtRank,
    flagUrl,
    flagImgHtml,
  };
})();
