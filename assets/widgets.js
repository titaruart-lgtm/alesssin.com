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
    const wlRounds = renderWlRounds(st.wl);
    const wlClean = renderWlClean(st.wl);
    const deltaHtml = renderDeltaTag(st.delta);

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
    fetchLiveElo,
    renderWidget,
    getLevelProgressPct,
    fmtRank,
    flagUrl,
    flagImgHtml,
  };
})();
