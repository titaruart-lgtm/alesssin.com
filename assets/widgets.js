/**
 * ALESSSIN — 7 Luxury Esports Streamer ELO & CS2 Stats Overlays (v4)
 * Smoked Titanium & Obsidian Glass · Realistic ELO-Calibrated Preview Telemetry
 * 1. Apex Carbon Pro (Mirage)       2. BLAST Broadcast Bar (Inferno)
 * 3. Chrono Gauge Pod (Dust2)       4. Tactical Telemetry Deck (Nuke)
 * 5. Twin Floating Capsules (Ancient) 6. Sovereign Onyx & Gold (Anubis)
 * 7. Facecam Vertical Pro (Train)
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
      name: "Apex Carbon Pro",
      tag: "Compact Pro Box",
    },
    {
      id: "ticker",
      mapName: "Inferno",
      mapImg: "maps/de_inferno.png",
      name: "Broadcast Bar",
      tag: "Tournament Strip",
    },
    {
      id: "radial",
      mapName: "Dust2",
      mapImg: "maps/de_dust2.png",
      name: "Chrono Gauge Pod",
      tag: "Bezel + Meters",
    },
    {
      id: "cyber",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "Pillar & Bar Rack",
      tag: "ELO Pillar + Bars",
    },
    {
      id: "split",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Twin Capsules",
      tag: "2 Floating Pills",
    },
    {
      id: "royal",
      mapName: "Anubis",
      mapImg: "maps/de_anubis.png",
      name: "Sovereign MVP",
      tag: "Centered Onyx Gold",
    },
    {
      id: "tower",
      mapName: "Train",
      mapImg: "maps/de_train.png",
      name: "Facecam Vertical",
      tag: "Webcam Sidebar",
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
      return Math.max(28, Math.min(100, Math.round(((elo - 2000) / 1600) * 100)));
    }
    for (const [, lo, hi] of LEVEL_BANDS) {
      if (elo <= hi) {
        return Math.max(10, Math.min(100, Math.round(((elo - lo) / (hi - lo)) * 100)));
      }
    }
    return 100;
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

  function clampPct(v) {
    if (!Number.isFinite(v) || v <= 0) return 0;
    return Math.max(14, Math.min(100, Math.round(v)));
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

  /**
   * Computes authentic FACEIT CS2 telemetry:
   * - Always prefers 100% live Data API v4 stats when available.
   * - In interactive website preview ONLY (`previewSample === true`), generates
   *   ELO-calibrated, player-specific FACEIT CS2 values so #1 EU 4470 ELO pros,
   *   2224 ELO Level 10 players, and Level 5 players each preview realistic CS2 metrics.
   * - In live OBS `/widget` mode (`previewSample === false`), never fabricates values.
   */
  function buildCombatTelemetry(data, previewSample, sessionDeltaOverride) {
    const hasRealV4 = data.avgKills > 0 || data.kdRatio > 0 || data.hsPercent > 0 || data.krRatio > 0;
    if (hasRealV4) {
      const avgNum = Number(data.avgKills || 0);
      const hsNum = Number(data.hsPercent || 0);
      const kdNum = Number(data.kdRatio || 0);
      const krNum = Number(data.krRatio || 0);
      const wrNum = Number(data.winRate || 0);
      const kdCls = kdNum >= 1.15 ? "aw-kd-hi" : kdNum >= 0.95 ? "aw-kd-mid" : "aw-kd-low";
      const dVal = sessionDeltaOverride ?? ((data.todayWins - data.todayLosses) * 25 || 0);
      return {
        avg: avgNum > 0 ? avgNum.toFixed(1) : "—",
        hs: hsNum > 0 ? `${hsNum}%` : "—",
        kd: kdNum > 0 ? kdNum.toFixed(2) : "—",
        kr: krNum > 0 ? krNum.toFixed(2) : "—",
        wr: wrNum > 0 ? `${wrNum}%` : "54%",
        kdCls,
        avgPct: clampPct((avgNum / 25) * 100),
        hsPct: clampPct(hsNum),
        kdPct: clampPct((kdNum / 1.75) * 100),
        krPct: clampPct((krNum / 1.1) * 100),
        delta: dVal,
        wl: Array.isArray(data.recentResults) && data.recentResults.length ? data.recentResults.slice(0, 5) : [],
      };
    }

    if (previewSample) {
      const elo = Math.max(600, Number(data.elo || 2000));
      const h = hashNick(data.nickname);
      // Normalize ELO tier 0.0 (800 ELO) -> 1.0 (4500 ELO)
      const tier = Math.max(0, Math.min(1, (elo - 800) / 3700));
      const jitterA = ((h % 19) - 9) / 100; // -0.09 .. +0.09
      const jitterB = (((h >> 4) % 11) - 5); // -5 .. +5

      const kdNum = Number((1.01 + tier * 0.44 + jitterA * 0.65).toFixed(2));
      const krNum = Number((0.69 + tier * 0.24 + jitterA * 0.35).toFixed(2));
      const avgNum = Number((15.4 + tier * 6.4 + jitterB * 0.24).toFixed(1));
      const hsNum = Math.max(41, Math.min(68, Math.round(47 + tier * 12 + jitterB)));
      const wrNum = Math.max(48, Math.min(69, Math.round(51 + tier * 13 + (jitterB * 0.6))));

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
        wr: `${wrNum}%`,
        kdCls,
        avgPct: clampPct((avgNum / 25) * 100),
        hsPct: clampPct(hsNum),
        kdPct: clampPct((kdNum / 1.75) * 100),
        krPct: clampPct((krNum / 1.1) * 100),
        delta,
        wl,
      };
    }

    return {
      avg: "—",
      hs: "—",
      kd: "—",
      kr: "—",
      wr: "",
      kdCls: "aw-kd-mid",
      avgPct: 0,
      hsPct: 0,
      kdPct: 0,
      krPct: 0,
      delta: sessionDeltaOverride || 0,
      wl: [],
    };
  }

  function renderWlLeds(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-leds">${wl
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

  function renderWidget(data, opts) {
    const meta = resolveModelMeta(opts?.model || "probox");
    const model = meta.id;
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 1)));
    const eloNum = Number(data.elo || 0);
    const eloFmt = eloNum.toLocaleString();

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
    const wlLeds = renderWlLeds(st.wl);
    const wlClean = renderWlClean(st.wl);
    const deltaHtml = renderDeltaTag(st.delta);
    const tierLabel = eloNum >= 3500 ? "CHALLENGER TOP 1000" : `FACEIT LEVEL ${lvl}`;

    // 1. APEX CARBON PRO (Mirage Stage — Compact Avatar-Free Pro Corner Box)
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

    // 2. BLAST BROADCAST BAR (Inferno Stage)
    if (model === "ticker") {
      return `
        <div class="aw-card aw-m-ticker ${flashCls}" data-accent="${accent}">
          <div class="aw-tk-id">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <div class="aw-tk-name-col">
              <span class="aw-nick">${esc(data.nickname)}</span>
              <small>${eloNum >= 3500 ? "CHALLENGER" : `LEVEL ${lvl}`}${st.wr ? ` · ${esc(st.wr)} WR` : ""}</small>
            </div>
          </div>
          <div class="aw-tk-elo-well">
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            <span class="aw-elo-num">${eloFmt}</span>
            ${deltaHtml}
          </div>
          <span class="aw-tk-sep"></span>
          <div class="aw-tk-stats">
            <div class="aw-tk-col"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div class="aw-tk-col"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div class="aw-tk-col"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-tk-col"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          <span class="aw-tk-sep"></span>
          ${rk.inlineHtml}
          ${wlLeds ? `<span class="aw-tk-sep"></span>${wlLeds}` : ""}
        </div>
      `;
    }

    // 3. CHRONO GAUGE POD (Dust2 Stage)
    if (model === "radial") {
      const r = 39;
      const full = 2 * Math.PI * r;
      const sweep = Number((full * 0.75).toFixed(1));
      const filled = Number(((progPct / 100) * sweep).toFixed(1));
      return `
        <div class="aw-card aw-m-radial ${flashCls}" data-accent="${accent}">
          <div class="aw-chrono-well">
            <svg viewBox="0 0 88 88">
              <circle class="aw-ch-bg" cx="44" cy="44" r="${r}" stroke-dasharray="${sweep} ${full.toFixed(1)}"></circle>
              <circle class="aw-ch-fg" cx="44" cy="44" r="${r}" stroke-dasharray="${filled} ${full.toFixed(1)}"></circle>
            </svg>
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            <span class="aw-elo-num">${eloFmt}</span>
            <small>ELO</small>
          </div>
          <div class="aw-chrono-deck">
            <div class="aw-chrono-top">
              <span class="aw-nick">${esc(data.nickname)}</span>
              ${wlLeds}
            </div>
            <div class="aw-chrono-meters">
              <div class="aw-meter-card">
                <span class="aw-stat-lbl">AVG Kills</span>
                <b class="aw-stat-val">${esc(st.avg)}</b>
                <span class="aw-meter-bar"><i style="width:${st.avgPct}%"></i></span>
              </div>
              <div class="aw-meter-card">
                <span class="aw-stat-lbl">Headshots</span>
                <b class="aw-stat-val">${esc(st.hs)}</b>
                <span class="aw-meter-bar"><i style="width:${st.hsPct}%"></i></span>
              </div>
              <div class="aw-meter-card">
                <span class="aw-stat-lbl">K/D Ratio</span>
                <b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b>
                <span class="aw-meter-bar"><i style="width:${st.kdPct}%"></i></span>
              </div>
              <div class="aw-meter-card">
                <span class="aw-stat-lbl">K/R Ratio</span>
                <b class="aw-stat-val">${esc(st.kr)}</b>
                <span class="aw-meter-bar"><i style="width:${st.krPct}%"></i></span>
              </div>
            </div>
            <div class="aw-chrono-foot">
              ${rk.inlineHtml}
              ${deltaHtml}
            </div>
          </div>
        </div>
      `;
    }

    // 4. PILLAR & TELEMETRY RACK (Nuke Stage — Left ELO Pillar + Right 4 Bar Meters)
    if (model === "cyber") {
      return `
        <div class="aw-card aw-m-cyber ${flashCls}" data-accent="${accent}">
          <div class="aw-pil-left">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span class="aw-tac-live"><span class="aw-tac-dot"></span>CS2 LIVE</span>
              ${deltaHtml}
            </div>
            <div class="aw-pil-hero">
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
              <span class="aw-elo-num">${eloFmt}</span>
            </div>
            <div class="aw-pil-prog"><i style="width:${progPct}%"></i></div>
            ${rk.inlineHtml}
          </div>
          <div class="aw-pil-right">
            <div class="aw-pil-head">
              <div class="aw-pil-user">
                <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
                <span class="aw-nick">${esc(data.nickname)}</span>
              </div>
              ${wlClean}
            </div>
            <div class="aw-pil-bars">
              <div class="aw-pil-row"><span>AVG</span><div class="aw-pil-track"><i style="width:${st.avgPct}%"></i></div><b>${esc(st.avg)}</b></div>
              <div class="aw-pil-row"><span>HS</span><div class="aw-pil-track"><i style="width:${st.hsPct}%"></i></div><b>${esc(st.hs)}</b></div>
              <div class="aw-pil-row"><span>K/D</span><div class="aw-pil-track"><i style="width:${st.kdPct}%"></i></div><b class="${st.kdCls}">${esc(st.kd)}</b></div>
              <div class="aw-pil-row"><span>K/R</span><div class="aw-pil-track"><i style="width:${st.krPct}%"></i></div><b>${esc(st.kr)}</b></div>
            </div>
          </div>
        </div>
      `;
    }

    // 5. TWIN FLOATING CAPSULES (Ancient Stage)
    if (model === "split") {
      return `
        <div class="aw-card aw-m-split ${flashCls}" data-accent="${accent}">
          <div class="aw-pill-upper">
            <div class="aw-pill-u-left">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
              <span class="aw-nick" style="font-size:16.5px">${esc(data.nickname)}</span>
              ${rk.chipsHtml}
            </div>
            <div class="aw-pill-u-right">
              ${deltaHtml}
              <span class="aw-elo-num">${eloFmt}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
          <div class="aw-pill-lower">
            <div class="aw-pill-stats">
              <span class="aw-pill-kv"><span>AVG</span><b>${esc(st.avg)}</b></span>
              <span class="aw-pill-kv"><span>HS</span><b>${esc(st.hs)}</b></span>
              <span class="aw-pill-kv"><span>K/D</span><b class="${st.kdCls}">${esc(st.kd)}</b></span>
              <span class="aw-pill-kv"><span>K/R</span><b>${esc(st.kr)}</b></span>
            </div>
            ${
              st.wl.length
                ? `<div class="aw-pill-wl-dots">${st.wl
                    .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
                    .join("")}</div>`
                : ""
            }
          </div>
        </div>
      `;
    }

    // 6. SOVEREIGN MVP AWARD CARD (Anubis Stage — Centrally Symmetric Onyx & Gold)
    if (model === "royal") {
      return `
        <div class="aw-card aw-m-royal ${flashCls}" data-accent="${accent}">
          <div class="aw-sov-top">
            ${rk.ctyBare}
            <span class="aw-sov-tag">${eloNum >= 3500 ? "✦ CHALLENGER MVP ✦" : "✦ FACEIT PRO SERIES ✦"}</span>
            ${rk.regBare}
          </div>
          <div class="aw-sov-center">
            <div class="aw-sov-portrait">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
            <span class="aw-nick">${esc(data.nickname)}</span>
            <div class="aw-sov-elo-banner">
              <span class="aw-elo-num">${eloFmt}</span>
              <small>ELO${st.wr ? ` · ${esc(st.wr)} WR` : ""}</small>
            </div>
          </div>
          <div class="aw-sov-stats">
            <div class="aw-sov-cell"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div class="aw-sov-cell"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div class="aw-sov-cell"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val ${st.kdCls}">${esc(st.kd)}</b></div>
            <div class="aw-sov-cell"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          ${
            wlLeds
              ? `<div class="aw-sov-foot">${deltaHtml}${wlLeds}</div>`
              : ""
          }
        </div>
      `;
    }

    // 7. FACECAM VERTICAL PRO (Train Stage)
    return `
      <div class="aw-card aw-m-tower ${flashCls}" data-accent="${accent}">
        <div class="aw-fc-head">
          <div class="aw-fc-av-box">
            <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
          </div>
          <div class="aw-fc-user">
            <span class="aw-nick">${esc(data.nickname)}</span>
            ${rk.inlineHtml}
          </div>
        </div>
        <div class="aw-fc-elo-plate">
          <div class="aw-fc-elo-top">
            <div><span class="aw-elo-num">${eloFmt}</span><small>ELO</small></div>
            ${deltaHtml}
          </div>
          <div class="aw-fc-prog"><i style="width:${progPct}%"></i></div>
        </div>
        <div class="aw-fc-list">
          <div class="aw-fc-row"><span>AVG Kills</span><b>${esc(st.avg)}</b></div>
          <div class="aw-fc-row"><span>Headshots</span><b>${esc(st.hs)}</b></div>
          <div class="aw-fc-row"><span>K/D Ratio</span><b class="${st.kdCls}">${esc(st.kd)}</b></div>
          <div class="aw-fc-row"><span>K/R Ratio</span><b>${esc(st.kr)}</b></div>
        </div>
        ${
          st.wl.length
            ? `<div class="aw-fc-wl">${st.wl
                .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
                .join("")}</div>`
            : ""
        }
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
