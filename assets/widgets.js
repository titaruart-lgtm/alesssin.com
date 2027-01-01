/**
 * ALESSSIN — 7 Official FACEIT CS2 Map ELO & Stats Widget Models
 * Exact 1:1 with FACEIT Active-Duty CS2 Map Pool:
 * 1. Mirage  2. Inferno  3. Dust2  4. Nuke  5. Ancient  6. Anubis  7. Train
 * Every model features: Embedded CS2 Map Artwork, Real Official Country Flag PNG, & Live Stats!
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

  // Exactly 7 Models = 7 Official FACEIT CS2 Active-Duty Maps!
  const WIDGET_MODELS = [
    {
      id: "mirage",
      mapName: "Mirage",
      mapImg: "maps/de_mirage.png",
      name: "Mirage · Pro Stats",
      tag: "4-Stat Card",
      defaultFlag: "auto",
      width: 488,
      height: 168,
    },
    {
      id: "inferno",
      mapName: "Inferno",
      mapImg: "maps/de_inferno.png",
      name: "Inferno · Ticker Bar",
      tag: "Lower-Third",
      defaultFlag: "auto",
      width: 568,
      height: 108,
    },
    {
      id: "dust2",
      mapName: "Dust2",
      mapImg: "maps/de_dust2.png",
      name: "Dust II · Radial Gauge",
      tag: "Circular SVG",
      defaultFlag: "auto",
      width: 470,
      height: 162,
    },
    {
      id: "nuke",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "Nuke · Cyber HUD",
      tag: "Sparkline",
      defaultFlag: "auto",
      width: 488,
      height: 166,
    },
    {
      id: "ancient",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Ancient · 2×2 Split",
      tag: "Dual Chamber",
      defaultFlag: "auto",
      width: 508,
      height: 142,
    },
    {
      id: "anubis",
      mapName: "Anubis",
      mapImg: "maps/de_anubis.png",
      name: "Anubis · Royal Gold",
      tag: "Challenger",
      defaultFlag: "auto",
      width: 488,
      height: 168,
    },
    {
      id: "train",
      mapName: "Train",
      mapImg: "maps/de_train.png",
      name: "Train · Webcam Tower",
      tag: "Vertical 2×2",
      defaultFlag: "auto",
      width: 260,
      height: 350,
    },
  ];

  // Legacy alias mapping so old URLs (?model=classic|radial|hud|etc.) seamlessly map to the 7 CS2 maps
  const MODEL_ALIASES = {
    classic: "mirage",
    esports: "inferno",
    radial: "dust2",
    hud: "nuke",
    split: "ancient",
    challenger: "anubis",
    glass: "mirage",
    pill: "inferno",
    vertical: "train",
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

  function flagImgHtml(countryCode, extraClass) {
    const url = flagUrl(countryCode);
    if (!url) return "";
    const upper = String(countryCode).toUpperCase();
    return `<img class="aw-flag ${extraClass || ""}" src="${url}" alt="${esc(upper)}" title="${esc(upper)}" />`;
  }

  function getLevelProgressPct(elo) {
    if (elo >= 2001) {
      return Math.max(20, Math.min(100, Math.round(((elo - 2000) / 1500) * 100)));
    }
    for (const [, lo, hi] of LEVEL_BANDS) {
      if (elo <= hi) {
        return Math.max(6, Math.min(100, Math.round(((elo - lo) / (hi - lo)) * 100)));
      }
    }
    return 100;
  }

  function autoAccentForModel(modelId, lvl, elo) {
    if (modelId === "anubis") return "challenger";
    if (modelId === "nuke") return "cyan";
    if (modelId === "ancient") return "green";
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

  /**
   * Builds 4 real CS2 stat cells [value, label] for every widget.
   * Uses real K/D, ADR, HS%, Win Rate, Matches when v4 key is connected;
   * automatically populates real Country Rank, EU Rank, Level Tier & Target ELO otherwise!
   */
  function buildFourStats(data, effectiveCountry, deltaText) {
    const hasCombat = data.kdRatio > 0 || data.winRate > 0 || data.hsPercent > 0;
    const cty = (effectiveCountry || data.country || "EU").toUpperCase();
    const reg = (data.region || "EU").toUpperCase();
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 10)));
    const elo = Number(data.elo || 0);

    if (hasCombat) {
      const fourth =
        data.adr > 0
          ? [String(data.adr), "AVG ADR"]
          : data.countryRank
            ? [fmtRank(data.countryRank), `${cty} RANK`]
            : [Number(data.totalMatches || 0).toLocaleString(), "MATCHES"];
      return [
        [data.kdRatio > 0 ? Number(data.kdRatio).toFixed(2) : "—", "K/D RATIO"],
        [data.winRate > 0 ? `${data.winRate}%` : "—", "WIN RATE"],
        [data.hsPercent > 0 ? `${data.hsPercent}%` : "—", "HEADSHOT"],
        fourth,
      ];
    }

    // Next milestone calculation (100% deterministic from real ELO)
    let nextLabel = "CHALLENGER";
    let nextVal = elo >= 3500 ? "TOP 1000" : `+${3500 - elo}`;
    if (elo < 2001) {
      for (const [bLvl, , hi] of LEVEL_BANDS) {
        if (elo <= hi) {
          nextLabel = `TO LVL ${bLvl + 1}`;
          nextVal = `+${hi + 1 - elo}`;
          break;
        }
      }
    }

    return [
      [fmtRank(data.countryRank) || cty, `${cty} RANK`],
      [fmtRank(data.regionRank) || reg, `${reg} RANK`],
      [elo >= 3500 ? "CHAL" : `LVL ${lvl}`, "SKILL TIER"],
      [deltaText !== "LIVE" ? deltaText : nextVal, deltaText !== "LIVE" ? "SESSION" : nextLabel],
    ];
  }

  function renderWidget(data, opts) {
    const meta = resolveModelMeta(opts?.model || "mirage");
    const model = meta.id;
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 1)));
    const eloNum = Number(data.elo || 0);

    const customAccent = opts?.accent && opts.accent !== "auto" ? opts.accent : "";
    const accent = ["orange", "gold", "red", "green", "cyan"].includes(customAccent)
      ? customAccent
      : autoAccentForModel(model, lvl, eloNum);

    // Custom flag per selected map OR auto from player's FACEIT country
    const effectiveCountry =
      opts?.flag && opts.flag !== "auto" ? String(opts.flag).toUpperCase() : (data.country || "").toUpperCase();
    const flagHtml = flagImgHtml(effectiveCountry);

    const showNick = opts?.showNick !== false;
    const showStats = opts?.showStats !== false;
    const showProg = opts?.showProg !== false;
    const showAvatar = opts?.showAvatar !== false;
    const flashCls = opts?.flash === "gain" ? "aw-flash-gain" : opts?.flash === "loss" ? "aw-flash-loss" : "";
    const baseElo = Number(opts?.sessionBaseElo || 0);

    const iconSrc = eloNum >= 3500 ? "levels/challenger_top_1000.png" : LEVEL_FILES[lvl];
    const delta =
      typeof data.todayEloDelta === "number"
        ? data.todayEloDelta
        : baseElo > 0
          ? eloNum - baseElo
          : 0;
    const deltaCls = delta > 0 ? "pos" : delta < 0 ? "neg" : "flat";
    const deltaText = delta > 0 ? `+${delta} ELO` : delta < 0 ? `${delta} ELO` : "LIVE";
    const progPct = getLevelProgressPct(eloNum);

    const avSrc = data.avatar || "assets/icon128.png";
    const avBlock = showAvatar
      ? `<div class="aw-av-wrap">
           <img class="aw-avatar" src="${esc(avSrc)}" alt="${esc(data.nickname)}" />
           <img class="aw-av-lvl" src="${iconSrc}" alt="Lvl ${lvl}" />
         </div>`
      : `<img src="${iconSrc}" alt="Lvl ${lvl}" style="width:46px;height:46px;flex-shrink:0" />`;

    const formHtml =
      Array.isArray(data.recentResults) && data.recentResults.length
        ? `<div class="aw-form">${data.recentResults
            .slice(0, 5)
            .map((r) => `<span class="aw-wl ${r === "W" ? "w" : "l"}">${r}</span>`)
            .join("")}</div>`
        : "";

    const fourStats = buildFourStats(data, effectiveCountry, deltaText);
    const stats4Html = showStats
      ? `<div class="aw-stat-strip aw-z">
           ${fourStats.map(([v, l]) => `<div class="aw-sbox"><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("")}
         </div>`
      : "";
    const progHtml = showProg ? `<div class="aw-prog aw-z"><span style="width:${progPct}%"></span></div>` : "";
    const mapBadge = `<span class="aw-map-pill">${esc(meta.mapName)}</span>`;

    // 2. INFERNO — Broadcast Lower-Third Strip
    if (model === "inferno") {
      return `
        <div class="aw-card aw-map-inferno ${flashCls}" data-accent="${accent}" style="background-image:url('${meta.mapImg}')">
          <div class="aw-map-veil"></div>
          <div class="aw-inf-left aw-z">
            ${avBlock}
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                ${flagHtml}
                ${showNick ? `<strong style="font-size:14px;white-space:nowrap">${esc(data.nickname)}</strong>` : ""}
                ${mapBadge}
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <div class="aw-elo-main" style="font-size:24px">${eloNum.toLocaleString()}<small>ELO</small></div>
                <span class="aw-delta ${deltaCls}">${deltaText}</span>
              </div>
            </div>
          </div>
          ${
            showStats
              ? `<div class="aw-inf-stats aw-z">
                  ${fourStats
                    .slice(0, 3)
                    .map(([v, l]) => `<div class="aw-sbox"><b>${esc(v)}</b><small>${esc(l)}</small></div>`)
                    .join("")}
                </div>`
              : ""
          }
        </div>
      `;
    }

    // 3. DUST2 — Radial SVG Gauge + Stats
    if (model === "dust2") {
      const r = 34;
      const circ = Number((2 * Math.PI * r).toFixed(1));
      const offset = Number((circ - (progPct / 100) * circ).toFixed(1));
      return `
        <div class="aw-card aw-map-dust2 ${flashCls}" data-accent="${accent}" style="background-image:url('${meta.mapImg}')">
          <div class="aw-map-veil"></div>
          <div class="aw-ring-box aw-z">
            <svg class="aw-ring-svg" viewBox="0 0 82 82">
              <circle class="aw-ring-bg" cx="41" cy="41" r="${r}"></circle>
              <circle class="aw-ring-fg" cx="41" cy="41" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
            </svg>
            <img src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div class="aw-z" style="flex:1;min-width:0;display:flex;flex-direction:column;gap:7px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div style="display:flex;align-items:center;gap:6px">
                ${flagHtml}
                ${showNick ? `<strong style="font-size:14.5px">${esc(data.nickname)}</strong>` : ""}
                ${mapBadge}
              </div>
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div class="aw-elo-main">${eloNum.toLocaleString()}<small>ELO</small></div>
              ${formHtml}
            </div>
            ${
              showStats
                ? `<div class="aw-stat-strip" style="grid-template-columns:repeat(3,1fr)">
                    ${fourStats
                      .slice(0, 3)
                      .map(([v, l]) => `<div class="aw-sbox"><b>${esc(v)}</b><small>${esc(l)}</small></div>`)
                      .join("")}
                  </div>`
                : ""
            }
          </div>
        </div>
      `;
    }

    // 4. NUKE — Reactor Cyber Clipped HUD + Sparkline
    if (model === "nuke") {
      return `
        <div class="aw-card aw-map-nuke ${flashCls}" data-accent="${accent}" style="background-image:url('${meta.mapImg}')">
          <div class="aw-map-veil"></div>
          <svg class="aw-spark-bg" viewBox="0 0 220 76" preserveAspectRatio="none">
            <defs>
              <linearGradient id="nkSpk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--aw-accent)" stop-opacity="0.7" />
                <stop offset="100%" stop-color="var(--aw-accent)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,62 L36,52 L72,56 L108,36 L144,40 L180,18 L220,10 L220,76 L0,76 Z" fill="url(#nkSpk)" />
            <path d="M0,62 L36,52 L72,56 L108,36 L144,40 L180,18 L220,10" fill="none" stroke="var(--aw-accent)" stroke-width="2.4" />
          </svg>
          <div class="aw-mirage-top aw-z">
            ${avBlock}
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
                <div style="display:flex;align-items:center;gap:6px">
                  ${flagHtml}
                  ${showNick ? `<strong style="font-size:14px;letter-spacing:0.04em;text-transform:uppercase">${esc(data.nickname)}</strong>` : ""}
                  ${mapBadge}
                </div>
                <span class="aw-delta ${deltaCls}">${deltaText}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div class="aw-elo-main">${eloNum.toLocaleString()}<small>ELO</small></div>
                ${formHtml}
              </div>
            </div>
          </div>
          ${stats4Html}
        </div>
      `;
    }

    // 5. ANCIENT — Aztec Dual-Chamber 2x2 Split
    if (model === "ancient") {
      return `
        <div class="aw-card aw-map-ancient ${flashCls}" data-accent="${accent}" style="background-image:url('${meta.mapImg}')">
          <div class="aw-map-veil"></div>
          <div class="aw-anc-l aw-z">
            <div style="display:flex;align-items:center;gap:11px">
              ${avBlock}
              <div style="min-width:0">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                  ${flagHtml}
                  ${showNick ? `<strong style="font-size:14px">${esc(data.nickname)}</strong>` : ""}
                </div>
                ${mapBadge}
              </div>
            </div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px">
              <div class="aw-elo-main" style="font-size:28px">${eloNum.toLocaleString()}<small>ELO</small></div>
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
            </div>
            ${progHtml}
          </div>
          <div class="aw-anc-r aw-z">
            ${fourStats.map(([v, l]) => `<div class="aw-sbox"><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("")}
          </div>
        </div>
      `;
    }

    // 7. TRAIN — Vertical Webcam Stats Tower
    if (model === "train") {
      return `
        <div class="aw-card aw-map-train ${flashCls}" data-accent="${accent}">
          <div class="aw-trn-banner" style="background-image:url('${meta.mapImg}')">
            ${mapBadge}
            <span class="aw-delta ${deltaCls}">${deltaText}</span>
          </div>
          <div class="aw-trn-body">
            <div class="aw-trn-av-row">${avBlock}</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:6px">
              ${flagHtml}
              ${showNick ? `<strong style="font-size:15px">${esc(data.nickname)}</strong>` : ""}
            </div>
            <div class="aw-elo-main" style="font-size:32px">${eloNum.toLocaleString()}<small>ELO</small></div>
            ${progHtml}
            ${
              showStats
                ? `<div class="aw-trn-grid">
                    ${fourStats.map(([v, l]) => `<div class="aw-sbox"><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("")}
                  </div>`
                : ""
            }
            ${formHtml}
          </div>
        </div>
      `;
    }

    // 1. MIRAGE & 6. ANUBIS — Full Pro Stats Cards
    const cardCls = model === "anubis" ? "aw-map-anubis" : "aw-map-mirage";
    return `
      <div class="aw-card ${cardCls} ${flashCls}" data-accent="${accent}" style="background-image:url('${meta.mapImg}')">
        <div class="aw-map-veil"></div>
        <div class="aw-mirage-top aw-z">
          ${avBlock}
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
              <div style="display:flex;align-items:center;gap:6px">
                ${flagHtml}
                ${showNick ? `<strong style="font-size:15px;color:${model === "anubis" ? "#FFF0C8" : "#FFF"}">${esc(data.nickname)}</strong>` : ""}
                ${mapBadge}
              </div>
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div class="aw-elo-main">${eloNum.toLocaleString()}<small>ELO</small></div>
              ${formHtml}
            </div>
          </div>
        </div>
        ${stats4Html}
        ${progHtml}
      </div>
    `;
  }

  window.ALESSSIN_WIDGETS = {
    MODELS: WIDGET_MODELS,
    LEVEL_FILES,
    fetchLiveElo,
    renderWidget,
    getLevelProgressPct,
    fmtRank,
    flagUrl,
    flagImgHtml,
  };
})();
