/**
 * ALESSSIN — 7 Distinct Streamer ELO & CS2 Stats HUD Models
 * Clean dark-glass widgets (NO map images inside widgets!).
 * Paired 1-to-1 with the 7 FACEIT CS2 background stage maps:
 * 1. Pro Stats Box (Mirage)   2. Broadcast Ticker (Inferno)  3. Radial Gauge (Dust2)
 * 4. Clipped CS2 HUD (Nuke)   5. Dual Split (Ancient)        6. Royal Gold (Anubis)
 * 7. Webcam Tower (Train)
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

  // 7 Distinct Widget Designs — each paired with one of the 7 CS2 background maps!
  const WIDGET_MODELS = [
    {
      id: "probox",
      mapName: "Mirage",
      mapImg: "maps/de_mirage.png",
      name: "Pro Stats Box",
      tag: "Compact Streamer",
      width: 346,
      height: 150,
    },
    {
      id: "ticker",
      mapName: "Inferno",
      mapImg: "maps/de_inferno.png",
      name: "Broadcast Strip",
      tag: "Single-Line Bar",
      width: 584,
      height: 88,
    },
    {
      id: "radial",
      mapName: "Dust2",
      mapImg: "maps/de_dust2.png",
      name: "Radial Ring Pod",
      tag: "Circular Gauge",
      width: 406,
      height: 158,
    },
    {
      id: "cyber",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "Tactical CS2 HUD",
      tag: "Clipped Corners",
      width: 392,
      height: 164,
    },
    {
      id: "split",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Dual Split Card",
      tag: "2×2 Chamber",
      width: 452,
      height: 148,
    },
    {
      id: "royal",
      mapName: "Anubis",
      mapImg: "maps/de_anubis.png",
      name: "Challenger Gold",
      tag: "Prestige Crest",
      width: 368,
      height: 160,
    },
    {
      id: "tower",
      mapName: "Train",
      mapImg: "maps/de_train.png",
      name: "Facecam Tower",
      tag: "Vertical 2×2",
      width: 252,
      height: 280,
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
      return Math.max(22, Math.min(100, Math.round(((elo - 2000) / 1500) * 100)));
    }
    for (const [, lo, hi] of LEVEL_BANDS) {
      if (elo <= hi) {
        return Math.max(6, Math.min(100, Math.round(((elo - lo) / (hi - lo)) * 100)));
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

  function buildRanksPairHtml(data, effectiveCountry) {
    const cty = (effectiveCountry || data.country || "DE").toLowerCase();
    const reg = (data.region || "EU").toUpperCase();
    const regFlagCode = reg === "NA" ? "us" : reg === "SA" ? "br" : "eu";

    const parts = [];
    if (data.countryRank && data.countryRank > 0) {
      parts.push(`<span class="aw-rk-item">${Number(data.countryRank).toLocaleString()}${flagImgHtml(cty)}</span>`);
    } else if (cty) {
      parts.push(`<span class="aw-rk-item">${flagImgHtml(cty)}</span>`);
    }

    if (data.regionRank && data.regionRank > 0) {
      parts.push(`<span class="aw-rk-item">${Number(data.regionRank).toLocaleString()}${flagImgHtml(regFlagCode)}</span>`);
    } else {
      parts.push(`<span class="aw-rk-item">${esc(reg)}${flagImgHtml(regFlagCode)}</span>`);
    }
    return `<div class="aw-ranks-pair">${parts.join("")}</div>`;
  }

  function buildCombatFour(data, previewSample) {
    const hasRealV4 = data.avgKills > 0 || data.kdRatio > 0 || data.hsPercent > 0 || data.krRatio > 0;
    if (hasRealV4) {
      return {
        avg: data.avgKills > 0 ? Number(data.avgKills).toFixed(2) : "—",
        hs: data.hsPercent > 0 ? `${data.hsPercent}%` : "—",
        kd: data.kdRatio > 0 ? Number(data.kdRatio).toFixed(2) : "—",
        kr: data.krRatio > 0 ? Number(data.krRatio).toFixed(2) : "—",
        wl: Array.isArray(data.recentResults) && data.recentResults.length ? data.recentResults.slice(0, 5) : [],
      };
    }
    if (previewSample) {
      // Used ONLY inside the website preview stage when user hasn't pasted an API key yet
      return {
        avg: "19.37",
        hs: "52%",
        kd: "1.27",
        kr: "0.86",
        wl: ["W", "W", "L", "W", "L"],
      };
    }
    return {
      avg: "—",
      hs: "—",
      kd: "—",
      kr: "—",
      wl: [],
    };
  }

  function renderWlLetters(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-letters">${wl
      .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
      .join("")}</div>`;
  }

  function renderWidget(data, opts) {
    const meta = resolveModelMeta(opts?.model || "probox");
    const model = meta.id;
    const lvl = Math.max(1, Math.min(10, Number(data.skillLevel || 1)));
    const eloNum = Number(data.elo || 0);

    const customAccent = opts?.accent && opts.accent !== "auto" ? opts.accent : "";
    const accent = ["orange", "gold", "red", "green", "cyan"].includes(customAccent)
      ? customAccent
      : autoAccentForModel(model, lvl, eloNum);

    const effectiveCountry =
      opts?.flag && opts.flag !== "auto" ? String(opts.flag).toUpperCase() : (data.country || "").toUpperCase();

    const flashCls = opts?.flash === "gain" ? "aw-flash-gain" : opts?.flash === "loss" ? "aw-flash-loss" : "";
    const iconSrc = eloNum >= 3500 ? "levels/challenger_top_1000.png" : LEVEL_FILES[lvl];
    const progPct = getLevelProgressPct(eloNum);

    const ranksHtml = buildRanksPairHtml(data, effectiveCountry);
    const st = buildCombatFour(data, Boolean(opts?.previewSample));
    const wlHtml = renderWlLetters(st.wl);

    // 1. PROBOX — Classic Compact Streamer Stats Box (exact spirit of user's reference!)
    if (model === "probox") {
      return `
        <div class="aw-card aw-m-probox ${flashCls}" data-accent="${accent}">
          <div class="aw-pb-top">
            <span class="aw-pb-nick">${esc(data.nickname)}</span>
            <div class="aw-pb-elo-wrap">
              <span class="aw-pb-elo">${eloNum}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
          <div class="aw-4cols">
            <div class="aw-scol"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-scol"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-scol"><span>K/D</span><b>${esc(st.kd)}</b></div>
            <div class="aw-scol"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <div class="aw-pb-bot">
            ${ranksHtml}
            ${wlHtml}
          </div>
        </div>
      `;
    }

    // 2. TICKER — Wide Horizontal Broadcast Strip
    if (model === "ticker") {
      return `
        <div class="aw-card aw-m-ticker ${flashCls}" data-accent="${accent}">
          <div class="aw-tk-id">
            <img class="aw-crest" src="${iconSrc}" alt="Lvl ${lvl}" style="width:28px;height:28px" />
            <span class="aw-tk-nick">${esc(data.nickname)}</span>
            <span class="aw-tk-elo">${eloNum}</span>
          </div>
          <span class="aw-tk-sep"></span>
          <div class="aw-tk-stats">
            <div class="aw-scol"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-scol"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-scol"><span>K/D</span><b>${esc(st.kd)}</b></div>
            <div class="aw-scol"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <span class="aw-tk-sep"></span>
          ${ranksHtml}
          ${wlHtml}
        </div>
      `;
    }

    // 3. RADIAL — Circular SVG Gauge + Stats Pod
    if (model === "radial") {
      const r = 35;
      const circ = Number((2 * Math.PI * r).toFixed(1));
      const offset = Number((circ - (progPct / 100) * circ).toFixed(1));
      return `
        <div class="aw-card aw-m-radial ${flashCls}" data-accent="${accent}">
          <div class="aw-rad-ring">
            <svg viewBox="0 0 82 82">
              <circle class="aw-rad-bg" cx="41" cy="41" r="${r}"></circle>
              <circle class="aw-rad-fg" cx="41" cy="41" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
            </svg>
            <img src="${iconSrc}" alt="Level ${lvl}" />
            <b>${eloNum}</b>
          </div>
          <div class="aw-rad-body">
            <div class="aw-pb-top">
              <span class="aw-pb-nick" style="font-size:17px">${esc(data.nickname)}</span>
              ${wlHtml}
            </div>
            <div class="aw-4cols">
              <div class="aw-scol"><span>AVG</span><b>${esc(st.avg)}</b></div>
              <div class="aw-scol"><span>HS</span><b>${esc(st.hs)}</b></div>
              <div class="aw-scol"><span>K/D</span><b>${esc(st.kd)}</b></div>
              <div class="aw-scol"><span>K/R</span><b>${esc(st.kr)}</b></div>
            </div>
            <div>${ranksHtml}</div>
          </div>
        </div>
      `;
    }

    // 4. CYBER — Clipped CS2 Tactical HUD
    if (model === "cyber") {
      return `
        <div class="aw-card aw-m-cyber ${flashCls}" data-accent="${accent}">
          <div class="aw-pb-top">
            <span class="aw-pb-nick" style="font-size:18px;text-transform:uppercase;letter-spacing:0.04em">${esc(data.nickname)}</span>
            <div class="aw-pb-elo-wrap">
              <span class="aw-pb-elo">${eloNum}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Lvl ${lvl}" />
            </div>
          </div>
          <div class="aw-cy-cells">
            <div class="aw-cy-cell"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-cy-cell"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-cy-cell"><span>K/D</span><b>${esc(st.kd)}</b></div>
            <div class="aw-cy-cell"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <div class="aw-pb-bot">
            ${ranksHtml}
            ${wlHtml}
          </div>
        </div>
      `;
    }

    // 5. SPLIT — Dual-Chamber Stream Capsule
    if (model === "split") {
      return `
        <div class="aw-card aw-m-split ${flashCls}" data-accent="${accent}">
          <div class="aw-sp-l">
            <div class="aw-pb-top">
              <span class="aw-pb-nick" style="font-size:17px">${esc(data.nickname)}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Lvl ${lvl}" style="width:28px;height:28px" />
            </div>
            <div class="aw-pb-elo" style="font-size:28px">${eloNum}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              ${ranksHtml}
            </div>
          </div>
          <div class="aw-sp-r">
            <div class="aw-sp-box"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-sp-box"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-sp-box"><span>K/D</span><b>${esc(st.kd)}</b></div>
            <div class="aw-sp-box"><span>K/R</span><b>${esc(st.kr)}</b></div>
            ${wlHtml ? `<div style="grid-column:1/-1;text-align:right;padding-top:1px">${wlHtml}</div>` : ""}
          </div>
        </div>
      `;
    }

    // 6. ROYAL — Challenger Gold Prestige Box
    if (model === "royal") {
      return `
        <div class="aw-card aw-m-royal ${flashCls}" data-accent="${accent}">
          <div class="aw-pb-top">
            <span class="aw-pb-nick" style="color:#FFF2CC">${esc(data.nickname)}</span>
            <div class="aw-pb-elo-wrap">
              <span class="aw-pb-elo">${eloNum}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Lvl ${lvl}" />
            </div>
          </div>
          <div class="aw-royal-div"></div>
          <div class="aw-4cols">
            <div class="aw-scol"><span>AVG</span><b>${esc(st.avg)}</b></div>
            <div class="aw-scol"><span>HS</span><b>${esc(st.hs)}</b></div>
            <div class="aw-scol"><span>K/D</span><b>${esc(st.kd)}</b></div>
            <div class="aw-scol"><span>K/R</span><b>${esc(st.kr)}</b></div>
          </div>
          <div class="aw-pb-bot">
            ${ranksHtml}
            ${wlHtml}
          </div>
        </div>
      `;
    }

    // 7. TOWER — Vertical Facecam Stats Tower
    return `
      <div class="aw-card aw-m-tower ${flashCls}" data-accent="${accent}">
        <div style="display:flex;align-items:center;gap:8px">
          <img class="aw-crest" src="${iconSrc}" alt="Lvl ${lvl}" style="width:36px;height:36px" />
          <span class="aw-pb-elo" style="font-size:28px">${eloNum}</span>
        </div>
        <div class="aw-pb-nick" style="font-size:17px">${esc(data.nickname)}</div>
        ${ranksHtml}
        <div class="aw-tw-grid">
          <div class="aw-tw-cell"><span>AVG</span><b>${esc(st.avg)}</b></div>
          <div class="aw-tw-cell"><span>HS</span><b>${esc(st.hs)}</b></div>
          <div class="aw-tw-cell"><span>K/D</span><b>${esc(st.kd)}</b></div>
          <div class="aw-tw-cell"><span>K/R</span><b>${esc(st.kr)}</b></div>
        </div>
        ${wlHtml}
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
