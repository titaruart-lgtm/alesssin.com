/**
 * ALESSSIN — 8 Distinct Commercial OBS ELO Widget Models
 * Zero empty gaps: uses real Region Rank (#EU), Country Rank (#DE/#RO), ELO, Level & v4 Stats.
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
    { id: "classic", name: "Pro Telemetry Card", tag: "Level Glow", desc: "Avatar + Level crest + live EU/Country rank capsules & progress bar.", width: 464, height: 140 },
    { id: "radial", name: "Radial Ring Gauge", tag: "Circular SVG", desc: "Glowing circular SVG progress ring wrapping your FACEIT skill crest.", width: 404, height: 136 },
    { id: "esports", name: "Broadcast Lower-Third", tag: "ESL / BLAST", desc: "Tournament broadcast bar with separated crest chamber & live ranks.", width: 546, height: 74 },
    { id: "hud", name: "Cyber Sparkline HUD", tag: "CS2 Clipped", desc: "Clipped-corner tactical HUD with live SVG ELO wave & rank telemetry.", width: 464, height: 142 },
    { id: "pill", name: "Facecam Pill", tag: "Compact", desc: "Rounded capsule with overlapping level badge made for webcam corners.", width: 348, height: 88 },
    { id: "vertical", name: "Webcam Tower", tag: "2×2 Grid", desc: "Vertical tower card with 4 populated live rank/stat cells under facecam.", width: 244, height: 312 },
    { id: "split", name: "Broadcast Split", tag: "Two-Tone", desc: "Dual-chamber streamer capsule separating ELO crest and rank/session grid.", width: 484, height: 100 },
    { id: "challenger", name: "Challenger Gold", tag: "Prestige", desc: "Molten gold & obsidian prestige edition for Level 10 / Top 1000 streams.", width: 464, height: 140 },
  ];

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLevelProgressPct(elo) {
    if (elo >= 2001) {
      // Smooth prestige progression between 2001 -> 3500 Challenger
      return Math.max(18, Math.min(100, Math.round(((elo - 2000) / 1500) * 100)));
    }
    for (const [, lo, hi] of LEVEL_BANDS) {
      if (elo <= hi) {
        return Math.max(6, Math.min(100, Math.round(((elo - lo) / (hi - lo)) * 100)));
      }
    }
    return 100;
  }

  function autoAccentForLevel(lvl, elo) {
    if (elo >= 3500) return "challenger";
    return `lvl${Math.max(1, Math.min(10, lvl))}`;
  }

  async function fetchLiveElo(nick, optionalApiKey) {
    const headers = {};
    const savedKey = optionalApiKey || (typeof localStorage !== "undefined" ? localStorage.getItem("alesssin_v4_key") || "" : "");
    if (savedKey) headers["x-faceit-key"] = savedKey;
    const res = await fetch(`/api/elo?nick=${encodeURIComponent(nick)}`, { headers });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json.error || `Player "${nick}" not found on FACEIT.`);
    }
    return json;
  }

  function fmtRank(n) {
    if (!n || n <= 0) return null;
    return `#${Number(n).toLocaleString()}`;
  }

  function buildTelemetryChips(data, showStats) {
    if (!showStats) return "";
    const chips = [];
    if (data.kdRatio > 0) chips.push(`<span class="aw-chip"><b>${Number(data.kdRatio).toFixed(2)}</b> K/D</span>`);
    if (data.hsPercent > 0) chips.push(`<span class="aw-chip"><b>${data.hsPercent}%</b> HS</span>`);
    if (data.winRate > 0) chips.push(`<span class="aw-chip"><b>${data.winRate}%</b> WR</span>`);
    if (data.todayWins || data.todayLosses) {
      chips.push(`<span class="aw-chip"><em>${data.todayWins}W-${data.todayLosses}L</em> Today</span>`);
    }

    // Always include live Country / Region ranks when space allows or when v4 stats aren't active
    if (chips.length < 3 && data.country && data.countryRank) {
      chips.push(`<span class="aw-chip"><em>${esc(data.country)}</em> <b>${fmtRank(data.countryRank)}</b></span>`);
    }
    if (chips.length < 3 && data.regionRank) {
      chips.push(`<span class="aw-chip">${esc(data.region || "EU")} <b>${fmtRank(data.regionRank)}</b></span>`);
    }
    if (!chips.length) {
      chips.push(`<span class="aw-chip">LEVEL <b>${data.skillLevel || 10}</b></span>`);
    }
    return chips.slice(0, 3).join("");
  }

  function renderWidget(data, opts) {
    const model = WIDGET_MODELS.some((m) => m.id === opts.model) ? opts.model : "classic";
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 1)));
    const eloNum = Number(data.elo || 0);
    const customAccent = opts.accent && opts.accent !== "auto" ? opts.accent : "";
    const accent = ["orange", "gold", "red", "green", "cyan"].includes(customAccent)
      ? customAccent
      : model === "challenger"
        ? "challenger"
        : autoAccentForLevel(lvl, eloNum);

    const showNick = opts.showNick !== false;
    const showForm = opts.showForm !== false;
    const showStats = opts.showStats !== false;
    const showProg = opts.showProg !== false;
    const showAvatar = opts.showAvatar !== false;
    const flashCls = opts.flash === "gain" ? "aw-flash-gain" : opts.flash === "loss" ? "aw-flash-loss" : "";
    const baseElo = Number(opts.sessionBaseElo || 0);

    const iconSrc = eloNum >= 3500 ? "levels/challenger_top_1000.png" : LEVEL_FILES[lvl];
    const delta =
      typeof data.todayEloDelta === "number"
        ? data.todayEloDelta
        : baseElo > 0
          ? eloNum - baseElo
          : 0;
    const deltaCls = delta > 0 ? "pos" : delta < 0 ? "neg" : "flat";
    const deltaText = delta > 0 ? `+${delta} ELO` : delta < 0 ? `${delta} ELO` : "LIVE SYNC";
    const progPct = getLevelProgressPct(eloNum);

    const avSrc = data.avatar || "assets/icon128.png";
    const avWithBadge = showAvatar
      ? `<div class="aw-av-wrap">
           <img class="aw-avatar" src="${esc(avSrc)}" alt="${esc(data.nickname)}" />
           <img class="aw-av-lvl" src="${iconSrc}" alt="Lvl ${lvl}" />
         </div>`
      : `<img class="aw-lvl-big" src="${iconSrc}" alt="Lvl ${lvl}" style="width:48px;height:48px" />`;

    const formHtml =
      showForm && Array.isArray(data.recentResults) && data.recentResults.length
        ? `<div class="aw-form">${data.recentResults
            .slice(0, 5)
            .map((r) => `<span class="aw-wl ${r === "W" ? "w" : "l"}">${r}</span>`)
            .join("")}</div>`
        : "";

    const chipsHtml = buildTelemetryChips(data, showStats);
    const progHtml = showProg ? `<div class="aw-prog"><span style="width:${progPct}%"></span></div>` : "";
    const ctyTag = data.country ? `<span class="aw-chip" style="padding:1px 6px;font-size:9.5px">${esc(data.country)}</span>` : "";

    // 2. RADIAL RING GAUGE
    if (model === "radial") {
      const r = 31;
      const circ = Number((2 * Math.PI * r).toFixed(1));
      const offset = Number((circ - (progPct / 100) * circ).toFixed(1));
      return `
        <div class="aw-card aw-model-radial ${flashCls}" data-accent="${accent}">
          <div class="aw-ring-box">
            <svg class="aw-ring-svg" viewBox="0 0 74 74">
              <circle class="aw-ring-bg" cx="37" cy="37" r="${r}"></circle>
              <circle class="aw-ring-fg" cx="37" cy="37" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
            </svg>
            <img src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div class="aw-r-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              ${showNick ? `<span style="font-size:13px;font-weight:800">${esc(data.nickname)}</span>` : "<span></span>"}
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
            </div>
            <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">${chipsHtml}${formHtml}</div>
          </div>
        </div>
      `;
    }

    // 3. ESPORTS BROADCAST LOWER-THIRD
    if (model === "esports") {
      return `
        <div class="aw-card aw-model-esports ${flashCls}" data-accent="${accent}">
          <div class="aw-esp-crest">
            <img src="${iconSrc}" alt="Level ${lvl}" />
            ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : ""}
          </div>
          <div class="aw-esp-main">
            <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
            <div style="display:flex;align-items:center;gap:6px">${chipsHtml}${formHtml}</div>
            <span class="aw-delta ${deltaCls}">${deltaText}</span>
          </div>
        </div>
      `;
    }

    // 4. CYBER SPARKLINE HUD
    if (model === "hud") {
      return `
        <div class="aw-card aw-model-hud ${flashCls}" data-accent="${accent}">
          <svg class="aw-spark-bg" viewBox="0 0 210 70" preserveAspectRatio="none">
            <defs>
              <linearGradient id="awSpk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--aw-accent)" stop-opacity="0.7" />
                <stop offset="100%" stop-color="var(--aw-accent)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,56 L32,48 L64,52 L96,34 L128,38 L164,18 L210,10 L210,70 L0,70 Z" fill="url(#awSpk)" />
            <path d="M0,56 L32,48 L64,52 L96,34 L128,38 L164,18 L210,10" fill="none" stroke="var(--aw-accent)" stroke-width="2.4" />
          </svg>
          ${avWithBadge}
          <div class="aw-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div style="display:flex;align-items:center;gap:6px">
                ${showNick ? `<span style="font-size:13px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase">${esc(data.nickname)}</span>` : ""}
                ${ctyTag}
              </div>
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
              <div style="display:flex;gap:5px">${chipsHtml}</div>
            </div>
            ${progHtml}
          </div>
        </div>
      `;
    }

    // 5. FACECAM PILL
    if (model === "pill") {
      const rankChip = data.countryRank
        ? `<span class="aw-chip" style="padding:1px 6px;font-size:9.5px"><em>${esc(data.country)}</em> ${fmtRank(data.countryRank)}</span>`
        : data.regionRank
          ? `<span class="aw-chip" style="padding:1px 6px;font-size:9.5px">${esc(data.region || "EU")} ${fmtRank(data.regionRank)}</span>`
          : "";
      return `
        <div class="aw-card aw-model-pill ${flashCls}" data-accent="${accent}">
          ${avWithBadge}
          <div class="aw-pill-info">
            <div class="aw-nick">${showNick ? esc(data.nickname) : "FACEIT CS2"} ${rankChip}</div>
            <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
          </div>
          <span class="aw-delta ${deltaCls}">${deltaText}</span>
        </div>
      `;
    }

    // 6. WEBCAM TOWER (Always 100% populated 2x2 Grid!)
    if (model === "vertical") {
      const hasV4 = data.kdRatio > 0 || data.hsPercent > 0 || data.winRate > 0;
      const cells = hasV4
        ? [
            [data.kdRatio > 0 ? Number(data.kdRatio).toFixed(2) : "—", "K/D Ratio"],
            [data.hsPercent > 0 ? `${data.hsPercent}%` : "—", "Headshot"],
            [data.winRate > 0 ? `${data.winRate}%` : "—", "Win Rate"],
            [`${data.todayWins}W-${data.todayLosses}L`, "Today"],
          ]
        : [
            [fmtRank(data.regionRank) || "Active", `${esc(data.region || "EU")} Rank`],
            [fmtRank(data.countryRank) || esc(data.country || "CS2"), `${esc(data.country || "Local")} Rank`],
            [`Level ${lvl}`, eloNum >= 3500 ? "Challenger" : "Skill Tier"],
            [delta === 0 ? "0 ELO" : deltaText, "Session Δ"],
          ];
      return `
        <div class="aw-card aw-model-vertical ${flashCls}" data-accent="${accent}">
          ${avWithBadge}
          ${showNick ? `<div class="aw-nick">${esc(data.nickname)}</div>` : ""}
          <div class="aw-elo">${eloNum.toLocaleString()}<small>FACEIT ELO</small></div>
          <span class="aw-delta ${deltaCls}">${deltaText}</span>
          ${progHtml}
          ${
            showStats
              ? `<div class="aw-vgrid">
                  ${cells.map(([val, lb]) => `<div class="aw-vcell"><b>${val}</b><span>${lb}</span></div>`).join("")}
                </div>`
              : ""
          }
          ${formHtml}
        </div>
      `;
    }

    // 7. BROADCAST SPLIT (Zero empty right chamber!)
    if (model === "split") {
      return `
        <div class="aw-card aw-model-split ${flashCls}" data-accent="${accent}">
          <div class="aw-split-l">
            ${avWithBadge}
            <div>
              ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : ""}
              <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
            </div>
          </div>
          <div class="aw-split-r">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
              ${formHtml || ctyTag}
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap">${chipsHtml}</div>
          </div>
        </div>
      `;
    }

    // 1. CLASSIC & 8. GLASS / CHALLENGER
    return `
      <div class="aw-card aw-model-${esc(model)} ${flashCls}" data-accent="${accent}">
        ${avWithBadge}
        <img class="aw-lvl-big" src="${iconSrc}" alt="Level ${lvl}" style="width:46px;height:46px;flex-shrink:0" />
        <div class="aw-body">
          <div class="aw-top">
            <div class="aw-nick-row">
              ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : ""}
              ${ctyTag}
            </div>
            <span class="aw-delta ${deltaCls}">${deltaText}</span>
          </div>
          <div class="aw-mid">
            <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
            <div class="aw-chips">${chipsHtml}${formHtml}</div>
          </div>
          ${progHtml}
        </div>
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
  };
})();
