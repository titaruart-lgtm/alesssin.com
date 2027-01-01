/**
 * ALESSSIN — Shared Dynamic ELO Widget Engine (8 Animated Models)
 * Auto Level-Color Glow + Player Avatar + Live ELO-Delta Animation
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
    { id: "classic", name: "Level Aura Bar", tag: "Dynamic Glow", desc: "Vibrant esports bar with auto FACEIT level aura, avatar & sheen.", width: 440, height: 125 },
    { id: "pill", name: "Luminous Pill", tag: "Stream Corner", desc: "Glowing floating pill designed to sit cleanly next to webcam.", width: 320, height: 76 },
    { id: "esports", name: "Broadcast Ticker", tag: "Tournament", desc: "Single-line pro tournament bar with animated level glow.", width: 560, height: 68 },
    { id: "vertical", name: "Webcam Card", tag: "Vertical", desc: "Stacked vertical telemetry card made to align under facecam.", width: 230, height: 295 },
    { id: "glass", name: "Luminous Glass", tag: "Frosted", desc: "Translucent luminous glass surface with glowing level rim.", width: 440, height: 125 },
    { id: "challenger", name: "Challenger Gold", tag: "Prestige", desc: "Radiant gold prestige edition for Level 10 & Challenger grinders.", width: 440, height: 128 },
    { id: "hud", name: "Tactical HUD", tag: "CS2 Style", desc: "Clipped-corner tactical HUD card matching CS2's visual energy.", width: 372, height: 104 },
    { id: "split", name: "Broadcast Split", tag: "Pro Stream", desc: "Two-tone tournament capsule separating ELO crest & live delta.", width: 480, height: 82 },
  ];

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLevelProgressPct(elo) {
    if (elo >= 2001) return 100;
    for (const [, lo, hi] of LEVEL_BANDS) {
      if (elo <= hi) {
        return Math.max(4, Math.min(100, Math.round(((elo - lo) / (hi - lo)) * 100)));
      }
    }
    return 100;
  }

  function autoAccentForLevel(lvl, elo) {
    if (elo >= 3500) return "challenger";
    return `lvl${Math.max(1, Math.min(10, lvl))}`;
  }

  async function fetchLiveElo(nick) {
    const res = await fetch(`/api/elo?nick=${encodeURIComponent(nick)}`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json.error || `Player "${nick}" not found on FACEIT.`);
    }
    return json;
  }

  function renderWidget(data, opts) {
    const model = WIDGET_MODELS.some((m) => m.id === opts.model) ? opts.model : "classic";
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 1)));
    const eloNum = Number(data.elo || 0);
    const customAccent = opts.accent && opts.accent !== "auto" ? opts.accent : "";
    const accent = ["orange", "gold", "red", "green", "cyan", "white"].includes(customAccent)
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
    const deltaText = delta > 0 ? `+${delta} ELO` : delta < 0 ? `${delta} ELO` : "LIVE";
    const progPct = getLevelProgressPct(eloNum);

    const avatarHtml =
      showAvatar && data.avatar
        ? `<img class="aw-avatar" src="${esc(data.avatar)}" alt="${esc(data.nickname)}" />`
        : "";

    const formHtml =
      showForm && Array.isArray(data.recentResults) && data.recentResults.length
        ? `<div class="aw-form">${data.recentResults
            .slice(0, 5)
            .map((r) => `<span class="aw-wl ${r === "W" ? "w" : "l"}">${r}</span>`)
            .join("")}</div>`
        : "";

    const statItems = [];
    if (showStats) {
      if (data.todayWins || data.todayLosses) {
        statItems.push(`<span><strong>${data.todayWins}W-${data.todayLosses}L</strong> Today</span>`);
      }
      if (data.kdRatio > 0) statItems.push(`<span><strong>${Number(data.kdRatio).toFixed(2)}</strong> K/D</span>`);
      if (data.hsPercent > 0) statItems.push(`<span><strong>${data.hsPercent}%</strong> HS</span>`);
      if (data.winRate > 0) statItems.push(`<span><strong>${data.winRate}%</strong> WR</span>`);
    }
    const statsHtml = statItems.length ? `<div class="aw-stats-row">${statItems.join("")}</div>` : "";
    const progHtml = showProg ? `<div class="aw-prog"><span style="width:${progPct}%"></span></div>` : "";

    if (model === "pill") {
      return `
        <div class="aw-card aw-model-pill ${flashCls}" data-accent="${accent}">
          <img class="aw-lvl" src="${iconSrc}" alt="Level ${lvl}" />
          <div class="aw-pill-info">
            ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : ""}
            <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
          </div>
          <span class="aw-delta ${deltaCls}">${deltaText}</span>
        </div>
      `;
    }

    if (model === "esports") {
      const compactStats = [];
      if (showStats) {
        if (data.kdRatio > 0) compactStats.push(`<span><strong>${Number(data.kdRatio).toFixed(2)}</strong> KD</span>`);
        if (data.hsPercent > 0) compactStats.push(`<span><strong>${data.hsPercent}%</strong> HS</span>`);
        if (data.todayWins || data.todayLosses) compactStats.push(`<span><strong>${data.todayWins}W-${data.todayLosses}L</strong></span>`);
      }
      return `
        <div class="aw-card aw-model-esports ${flashCls}" data-accent="${accent}">
          <img class="aw-lvl" src="${iconSrc}" alt="Level ${lvl}" />
          ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span><span class="aw-sep"></span>` : ""}
          <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
          <span class="aw-delta ${deltaCls}">${deltaText}</span>
          <div class="aw-right">
            ${compactStats.length ? `<div class="aw-stats-row">${compactStats.join("")}</div>` : ""}
            ${formHtml}
          </div>
        </div>
      `;
    }

    if (model === "vertical") {
      const hasV4 = data.kdRatio > 0 || data.hsPercent > 0 || data.winRate > 0 || data.todayWins || data.todayLosses;
      return `
        <div class="aw-card aw-model-vertical ${flashCls}" data-accent="${accent}">
          <div style="display:flex;align-items:center;gap:10px">
            ${avatarHtml}
            <img class="aw-lvl" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          ${showNick ? `<div class="aw-nick">${esc(data.nickname)}</div>` : ""}
          <div class="aw-elo">${eloNum.toLocaleString()}<small>FACEIT ELO</small></div>
          <span class="aw-delta ${deltaCls}">${deltaText}</span>
          ${progHtml}
          ${
            showStats && hasV4
              ? `<div class="aw-vgrid">
                  <div class="aw-vcell"><b>${data.kdRatio > 0 ? Number(data.kdRatio).toFixed(2) : "—"}</b><span>K/D Ratio</span></div>
                  <div class="aw-vcell"><b>${data.hsPercent > 0 ? `${data.hsPercent}%` : "—"}</b><span>Headshot</span></div>
                  <div class="aw-vcell"><b>${data.winRate > 0 ? `${data.winRate}%` : "—"}</b><span>Win Rate</span></div>
                  <div class="aw-vcell"><b>${data.todayWins}W-${data.todayLosses}L</b><span>Today</span></div>
                </div>`
              : ""
          }
          ${formHtml}
        </div>
      `;
    }

    if (model === "hud") {
      return `
        <div class="aw-card aw-model-hud ${flashCls}" data-accent="${accent}">
          <img class="aw-lvl" src="${iconSrc}" alt="Level ${lvl}" />
          <div class="aw-body">
            <div class="aw-top">
              ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : `<span></span>`}
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
            </div>
            <div class="aw-elo-row">
              <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
              ${formHtml}
            </div>
            ${progHtml}
          </div>
        </div>
      `;
    }

    if (model === "split") {
      return `
        <div class="aw-card aw-model-split ${flashCls}" data-accent="${accent}">
          <div class="aw-split-l">
            <img class="aw-lvl" src="${iconSrc}" alt="Level ${lvl}" />
            <div>
              ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : ""}
              <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
            </div>
          </div>
          <div class="aw-split-r">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span class="aw-delta ${deltaCls}">${deltaText}</span>
              ${formHtml}
            </div>
            ${statsHtml || progHtml}
          </div>
        </div>
      `;
    }

    return `
      <div class="aw-card aw-model-${esc(model)} ${flashCls}" data-accent="${accent}">
        ${avatarHtml}
        <img class="aw-lvl" src="${iconSrc}" alt="Level ${lvl}" />
        <div class="aw-body">
          <div class="aw-top">
            ${showNick ? `<span class="aw-nick">${esc(data.nickname)}</span>` : `<span></span>`}
            <span class="aw-delta ${deltaCls}">${deltaText}</span>
          </div>
          <div class="aw-elo-row">
            <div class="aw-elo">${eloNum.toLocaleString()}<small>ELO</small></div>
            ${formHtml}
          </div>
          ${statsHtml}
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
  };
})();
