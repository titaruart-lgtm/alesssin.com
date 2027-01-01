/**
 * ALESSSIN — 7 Radically Distinct Streamer ELO & CS2 Stats HUD Models
 * Every model has a completely unique shape, silhouette, and visual layout:
 * 1. Pro Minimal Box (Mirage)       — Frameless matte smoke-black pro box
 * 2. Velocity Pill Ribbon (Inferno) — 48px stadium capsule single-line ribbon
 * 3. Tachometer Dial Wing (Dust2)   — Protruding 114px circular dial + gauge wing
 * 4. Floating Skew HUD (Nuke)       — Detached -11deg floating parallelogram tiles
 * 5. Bento Glass Card (Ancient)     — 2-col frosted portrait + horizontal bar rows
 * 6. Royal Trophy Shield (Anubis)   — Symmetric beveled gold crest + flanking wings
 * 7. Scoreboard Ladder (Train)      — Slim vertical 1-column scoreboard ladder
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
      name: "Pro Minimal Box",
      tag: "Frameless Matte",
    },
    {
      id: "ticker",
      mapName: "Inferno",
      mapImg: "maps/de_inferno.png",
      name: "Velocity Ribbon",
      tag: "Capsule Strip",
    },
    {
      id: "radial",
      mapName: "Dust2",
      mapImg: "maps/de_dust2.png",
      name: "Tachometer Dial",
      tag: "Round Gauge Wing",
    },
    {
      id: "cyber",
      mapName: "Nuke",
      mapImg: "maps/de_nuke.png",
      name: "Floating Skew HUD",
      tag: "Detached Tiles",
    },
    {
      id: "split",
      mapName: "Ancient",
      mapImg: "maps/de_ancient.png",
      name: "Bento Glass Card",
      tag: "Portrait + Bars",
    },
    {
      id: "royal",
      mapName: "Anubis",
      mapImg: "maps/de_anubis.png",
      name: "Trophy Shield",
      tag: "Symmetric Gold Crest",
    },
    {
      id: "tower",
      mapName: "Train",
      mapImg: "maps/de_train.png",
      name: "Scoreboard Ladder",
      tag: "1-Col Sidebar",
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
      return Math.max(26, Math.min(100, Math.round(((elo - 2000) / 1500) * 100)));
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

    const countryToken =
      data.countryRank && data.countryRank > 0
        ? `<span class="aw-rk-item">${Number(data.countryRank).toLocaleString()}${flagImgHtml(cty)}</span>`
        : `<span class="aw-rk-item">${esc(cty.toUpperCase())}${flagImgHtml(cty)}</span>`;

    const regionToken =
      data.regionRank && data.regionRank > 0
        ? `<span class="aw-rk-item">${Number(data.regionRank).toLocaleString()}${flagImgHtml(regFlagCode)}</span>`
        : `<span class="aw-rk-item">${esc(reg)}${flagImgHtml(regFlagCode)}</span>`;

    return {
      countryToken,
      regionToken,
      pairHtml: `<div class="aw-ranks-pair">${countryToken}${regionToken}</div>`,
    };
  }

  function clampPct(v) {
    if (!Number.isFinite(v) || v <= 0) return 0;
    return Math.max(12, Math.min(100, Math.round(v)));
  }

  function buildCombatFour(data, previewSample) {
    const hasRealV4 = data.avgKills > 0 || data.kdRatio > 0 || data.hsPercent > 0 || data.krRatio > 0;
    if (hasRealV4) {
      const avgNum = Number(data.avgKills || 0);
      const hsNum = Number(data.hsPercent || 0);
      const kdNum = Number(data.kdRatio || 0);
      const krNum = Number(data.krRatio || 0);
      return {
        avg: avgNum > 0 ? avgNum.toFixed(2) : "—",
        hs: hsNum > 0 ? `${hsNum}%` : "—",
        kd: kdNum > 0 ? kdNum.toFixed(2) : "—",
        kr: krNum > 0 ? krNum.toFixed(2) : "—",
        avgPct: clampPct((avgNum / 26) * 100),
        hsPct: clampPct(hsNum),
        kdPct: clampPct((kdNum / 1.8) * 100),
        krPct: clampPct((krNum / 1.15) * 100),
        wl: Array.isArray(data.recentResults) && data.recentResults.length ? data.recentResults.slice(0, 5) : [],
      };
    }
    if (previewSample) {
      return {
        avg: "19.37",
        hs: "52%",
        kd: "1.27",
        kr: "0.86",
        avgPct: 75,
        hsPct: 52,
        kdPct: 71,
        krPct: 75,
        wl: ["W", "W", "L", "W", "L"],
      };
    }
    return {
      avg: "—",
      hs: "—",
      kd: "—",
      kr: "—",
      avgPct: 0,
      hsPct: 0,
      kdPct: 0,
      krPct: 0,
      wl: [],
    };
  }

  function renderWlLetters(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-letters">${wl
      .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
      .join("")}</div>`;
  }

  function renderWlPills(wl) {
    if (!wl || !wl.length) return "";
    return `<div class="aw-wl-pills">${wl
      .map((r) => `<span class="${r === "W" ? "w" : "l"}">${r}</span>`)
      .join("")}</div>`;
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

    const rk = buildRankTokens(data, effectiveCountry);
    const st = buildCombatFour(data, Boolean(opts?.previewSample));
    const wlLetters = renderWlLetters(st.wl);
    const wlPills = renderWlPills(st.wl);

    // 1. PROBOX (Mirage) — Pure Frameless Matte Pro Box (-HHH- 4083 Classic)
    if (model === "probox") {
      return `
        <div class="aw-card aw-m-probox ${flashCls}" data-accent="${accent}">
          <div class="aw-pb-head">
            <span class="aw-nick">${esc(data.nickname)}</span>
            <div class="aw-pb-elo-box">
              <span class="aw-elo-num">${eloNum}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
          </div>
          <div class="aw-pb-naked-cols">
            <div><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
            <div><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
            <div><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val">${esc(st.kd)}</b></div>
            <div><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
          </div>
          <div class="aw-pb-foot">
            ${rk.pairHtml}
            ${wlLetters}
          </div>
        </div>
      `;
    }

    // 2. TICKER (Inferno) — 48px Stadium Capsule Single-Line Broadcast Ribbon
    if (model === "ticker") {
      return `
        <div class="aw-card aw-m-ticker ${flashCls}" data-accent="${accent}">
          <div class="aw-tk-cap">
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            <span class="aw-elo-num">${eloFmt}</span>
          </div>
          <span class="aw-tk-nick">${esc(data.nickname)}</span>
          <span class="aw-tk-dot-sep"></span>
          <div class="aw-tk-inline-stats">
            <span class="aw-tk-pair"><span>AVG</span><b>${esc(st.avg)}</b></span>
            <span class="aw-tk-pair"><span>HS</span><b>${esc(st.hs)}</b></span>
            <span class="aw-tk-pair"><span>K/D</span><b>${esc(st.kd)}</b></span>
            <span class="aw-tk-pair"><span>K/R</span><b>${esc(st.kr)}</b></span>
          </div>
          <span class="aw-tk-dot-sep"></span>
          ${rk.pairHtml}
          ${wlPills ? `<span class="aw-tk-dot-sep"></span>${wlPills}` : ""}
        </div>
      `;
    }

    // 3. RADIAL (Dust2) — Oversized Protruding Tachometer Dial + Gauge Wing
    if (model === "radial") {
      const r = 44;
      const fullCirc = 2 * Math.PI * r;
      const sweep = Number((fullCirc * 0.75).toFixed(1)); // 270-degree speedometer arc!
      const filled = Number(((progPct / 100) * sweep).toFixed(1));
      return `
        <div class="aw-card aw-m-radial ${flashCls}" data-accent="${accent}">
          <div class="aw-dial-pod">
            <svg viewBox="0 0 100 100">
              <circle class="aw-dial-track" cx="50" cy="50" r="${r}" stroke-dasharray="${sweep} ${fullCirc.toFixed(1)}"></circle>
              <circle class="aw-dial-arc" cx="50" cy="50" r="${r}" stroke-dasharray="${filled} ${fullCirc.toFixed(1)}"></circle>
            </svg>
            <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            <span class="aw-elo-num">${eloNum}</span>
            <small>ELO</small>
          </div>
          <div class="aw-dial-wing">
            <div class="aw-wing-top">
              <span class="aw-nick">${esc(data.nickname)}</span>
              ${wlLetters}
            </div>
            <div class="aw-wing-gauges">
              <div class="aw-wg-item">
                <div class="aw-wg-row"><span>AVG</span><b>${esc(st.avg)}</b></div>
                <div class="aw-wg-bar"><i style="width:${st.avgPct}%"></i></div>
              </div>
              <div class="aw-wg-item">
                <div class="aw-wg-row"><span>HS</span><b>${esc(st.hs)}</b></div>
                <div class="aw-wg-bar"><i style="width:${st.hsPct}%"></i></div>
              </div>
              <div class="aw-wg-item">
                <div class="aw-wg-row"><span>K/D</span><b>${esc(st.kd)}</b></div>
                <div class="aw-wg-bar"><i style="width:${st.kdPct}%"></i></div>
              </div>
              <div class="aw-wg-item">
                <div class="aw-wg-row"><span>K/R</span><b>${esc(st.kr)}</b></div>
                <div class="aw-wg-bar"><i style="width:${st.krPct}%"></i></div>
              </div>
            </div>
            <div>${rk.pairHtml}</div>
          </div>
        </div>
      `;
    }

    // 4. CYBER (Nuke) — Detached Multi-Module Floating Slanted CS2 HUD
    if (model === "cyber") {
      return `
        <div class="aw-card aw-m-cyber ${flashCls}" data-accent="${accent}">
          <div class="aw-skew-top-row">
            <div class="aw-skew-plate">
              <div class="aw-skew-unskew">
                <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" style="width:26px;height:26px" />
                <span class="aw-nick">${esc(data.nickname)}</span>
                <span class="aw-elo-num">${eloFmt}</span>
              </div>
            </div>
            ${
              wlLetters
                ? `<div class="aw-skew-plate" style="border-left-width:1px;border-right:3px solid var(--aw-accent)"><div class="aw-skew-unskew">${wlLetters}</div></div>`
                : ""
            }
          </div>
          <div class="aw-skew-tiles">
            <div class="aw-skew-tile"><div class="aw-skew-tile-in"><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div></div>
            <div class="aw-skew-tile"><div class="aw-skew-tile-in"><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div></div>
            <div class="aw-skew-tile"><div class="aw-skew-tile-in"><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val">${esc(st.kd)}</b></div></div>
            <div class="aw-skew-tile"><div class="aw-skew-tile-in"><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div></div>
          </div>
          <div class="aw-skew-bot-row">
            <div class="aw-skew-tag">
              <div class="aw-skew-unskew">${rk.pairHtml}</div>
            </div>
          </div>
        </div>
      `;
    }

    // 5. SPLIT (Ancient) — Asymmetric 2-Col Frosted Bento + Horizontal Bar Chart
    if (model === "split") {
      return `
        <div class="aw-card aw-m-split ${flashCls}" data-accent="${accent}">
          <div class="aw-bento-left">
            <div class="aw-bento-av">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
            <span class="aw-nick">${esc(data.nickname)}</span>
            <span class="aw-elo-num">${eloFmt}</span>
            <div class="aw-bento-ranks-stack">
              <div class="aw-bento-rk-pill">${rk.countryToken}</div>
              <div class="aw-bento-rk-pill">${rk.regionToken}</div>
            </div>
          </div>
          <div class="aw-bento-right">
            <div class="aw-bento-row">
              <span>AVG</span>
              <div class="aw-bento-bar"><i style="width:${st.avgPct}%"></i></div>
              <b>${esc(st.avg)}</b>
            </div>
            <div class="aw-bento-row">
              <span>HS</span>
              <div class="aw-bento-bar"><i style="width:${st.hsPct}%"></i></div>
              <b>${esc(st.hs)}</b>
            </div>
            <div class="aw-bento-row">
              <span>K/D</span>
              <div class="aw-bento-bar"><i style="width:${st.kdPct}%"></i></div>
              <b>${esc(st.kd)}</b>
            </div>
            <div class="aw-bento-row">
              <span>K/R</span>
              <div class="aw-bento-bar"><i style="width:${st.krPct}%"></i></div>
              <b>${esc(st.kr)}</b>
            </div>
            ${
              wlPills
                ? `<div class="aw-bento-wl"><small>RECENT FORM</small>${wlPills}</div>`
                : ""
            }
          </div>
        </div>
      `;
    }

    // 6. ROYAL (Anubis) — Symmetric Beveled Gold Championship Shield / Emblem
    if (model === "royal") {
      return `
        <div class="aw-card aw-m-royal ${flashCls}" data-accent="${accent}">
          <div class="aw-sh-inner">
            <div class="aw-sh-crown">
              <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
              <span class="aw-nick">${esc(data.nickname)}</span>
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
            </div>
            <div class="aw-sh-trio">
              <div class="aw-sh-wing-l">${rk.countryToken}</div>
              <div class="aw-sh-elo-center">
                <span class="aw-elo-num">${eloFmt}</span>
                <small>${eloNum >= 3500 ? "CHALLENGER" : `LEVEL ${lvl} ELO`}</small>
              </div>
              <div class="aw-sh-wing-r">${rk.regionToken}</div>
            </div>
            <div class="aw-sh-stats">
              <div><span class="aw-stat-lbl">AVG</span><b class="aw-stat-val">${esc(st.avg)}</b></div>
              <div><span class="aw-stat-lbl">HS</span><b class="aw-stat-val">${esc(st.hs)}</b></div>
              <div><span class="aw-stat-lbl">K/D</span><b class="aw-stat-val">${esc(st.kd)}</b></div>
              <div><span class="aw-stat-lbl">K/R</span><b class="aw-stat-val">${esc(st.kr)}</b></div>
            </div>
            ${wlPills}
          </div>
        </div>
      `;
    }

    // 7. TOWER (Train) — Slim 1-Column Vertical Esports Scoreboard Ladder
    return `
      <div class="aw-card aw-m-tower ${flashCls}" data-accent="${accent}">
        <div class="aw-ld-banner">
          <img class="aw-avatar" src="${esc(avatarSrc)}" alt="${esc(data.nickname)}" />
          <div class="aw-ld-id">
            <span class="aw-nick">${esc(data.nickname)}</span>
            <div class="aw-ld-elo-row">
              <img class="aw-crest" src="${iconSrc}" alt="Level ${lvl}" />
              <span class="aw-elo-num">${eloFmt}</span>
            </div>
          </div>
        </div>
        <div class="aw-ld-ladder">
          <div class="aw-ld-rung"><span class="aw-ld-lbl">AVG Kills</span><b>${esc(st.avg)}</b></div>
          <div class="aw-ld-rung"><span class="aw-ld-lbl">Headshots</span><b>${esc(st.hs)}</b></div>
          <div class="aw-ld-rung"><span class="aw-ld-lbl">K/D Ratio</span><b>${esc(st.kd)}</b></div>
          <div class="aw-ld-rung"><span class="aw-ld-lbl">K/R Ratio</span><b>${esc(st.kr)}</b></div>
        </div>
        <div class="aw-ld-ranks">
          ${rk.countryToken}
          ${rk.regionToken}
        </div>
        ${
          st.wl.length
            ? `<div class="aw-ld-wl">${st.wl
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
