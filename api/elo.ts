/**
 * ALESSSIN Live OBS FACEIT ELO & CS2 Stats Widget API — Vercel Serverless Function (0 EUR)
 *
 * Returns real CS2 ELO, Level, Avatar, Country, Live EU/Region Rank & Country Rank,
 * plus K/D, ADR, HS%, Win Rate, Win Streak, Total Matches & Recent 5 W/L when FACEIT_API_KEY
 * (env var, x-faceit-key header, or ?key= query param) is provided.
 */

interface EloWidgetResponse {
  nickname: string;
  avatar: string;
  country: string;
  region: string;
  regionRank: number | null;
  countryRank: number | null;
  verified: boolean;
  elo: number;
  skillLevel: number;
  avgKills: number;
  kdRatio: number;
  krRatio: number;
  adr: number;
  hsPercent: number;
  winRate: number;
  winStreak: number;
  totalMatches: number;
  recentResults: Array<"W" | "L">;
  todayWins: number;
  todayLosses: number;
  todayEloDelta: number | null;
  source: "v4" | "public";
  updatedAt: number;
}

function parseNum(val: unknown, fallback = 0): number {
  const n = typeof val === "number" ? val : Number(String(val ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}

function levelFromElo(elo: number): number {
  if (elo >= 2001) return 10;
  if (elo >= 1751) return 9;
  if (elo >= 1531) return 8;
  if (elo >= 1351) return 7;
  if (elo >= 1201) return 6;
  if (elo >= 1051) return 5;
  if (elo >= 901) return 4;
  if (elo >= 751) return 3;
  if (elo >= 501) return 2;
  return 1;
}

async function fetchPublicRanks(
  playerId: string,
  region: string,
  country: string
): Promise<{ regionRank: number | null; countryRank: number | null }> {
  const reg = (region || "EU").toUpperCase();
  const cty = (country || "").toLowerCase();
  try {
    const [regRes, ctyRes] = await Promise.all([
      fetch(`https://api.faceit.com/ranking/v1/globalranking/cs2/${encodeURIComponent(reg)}/${encodeURIComponent(playerId)}`),
      cty
        ? fetch(
            `https://api.faceit.com/ranking/v1/globalranking/cs2/${encodeURIComponent(reg)}/${encodeURIComponent(playerId)}?country=${encodeURIComponent(cty)}`
          )
        : Promise.resolve(null),
    ]);
    const regJson = regRes.ok ? ((await regRes.json()) as { payload?: number | null }) : null;
    const ctyJson = ctyRes && ctyRes.ok ? ((await ctyRes.json()) as { payload?: number | null }) : null;
    return {
      regionRank: typeof regJson?.payload === "number" && regJson.payload > 0 ? regJson.payload : null,
      countryRank: typeof ctyJson?.payload === "number" && ctyJson.payload > 0 ? ctyJson.payload : null,
    };
  } catch {
    return { regionRank: null, countryRank: null };
  }
}

export default async function handler(
  req: { query?: Record<string, string | string[]>; headers?: Record<string, string | string[] | undefined> },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader: (name: string, value: string) => void;
  }
): Promise<void> {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=25, stale-while-revalidate=60");

  const rawNick = Array.isArray(req.query?.nick) ? req.query?.nick[0] : req.query?.nick;
  const cleanNick = (rawNick || "").trim();
  if (!cleanNick || cleanNick.length > 32) {
    res.status(400).json({ error: "Missing or invalid ?nick= parameter." });
    return;
  }

  const queryKey = Array.isArray(req.query?.key) ? req.query?.key[0] : req.query?.key;
  const headerKey = Array.isArray(req.headers?.["x-faceit-key"])
    ? req.headers?.["x-faceit-key"][0]
    : req.headers?.["x-faceit-key"];
  const apiKey = (process.env.FACEIT_API_KEY || headerKey || queryKey || "").trim();

  if (apiKey) {
    try {
      const headers = { Authorization: `Bearer ${apiKey}`, Accept: "application/json" };
      let pRes = await fetch(
        `https://open.faceit.com/data/v4/players?nickname=${encodeURIComponent(cleanNick)}`,
        { headers }
      );

      if (pRes.status === 404) {
        const sRes = await fetch(
          `https://open.faceit.com/data/v4/search/players?nickname=${encodeURIComponent(cleanNick)}&game=cs2&limit=5`,
          { headers }
        );
        if (sRes.ok) {
          const sJson = (await sRes.json()) as { items?: Array<{ nickname?: string }> };
          const exact =
            sJson.items?.find((x) => (x.nickname || "").toLowerCase() === cleanNick.toLowerCase()) ??
            sJson.items?.[0];
          if (exact?.nickname) {
            pRes = await fetch(
              `https://open.faceit.com/data/v4/players?nickname=${encodeURIComponent(exact.nickname)}`,
              { headers }
            );
          }
        }
      }

      if (pRes.ok) {
        const profile = (await pRes.json()) as {
          player_id: string;
          nickname: string;
          avatar?: string;
          country?: string;
          verified?: boolean;
          games?: { cs2?: { faceit_elo?: number; skill_level?: number; region?: string } };
        };
        const playerId = profile.player_id;
        const elo = parseNum(profile.games?.cs2?.faceit_elo, 0);
        const skillLevel = parseNum(profile.games?.cs2?.skill_level, levelFromElo(elo));
        const region = (profile.games?.cs2?.region || "EU").toUpperCase();
        const country = (profile.country || "").toUpperCase();

        const [statsRes, histRes, ranks] = await Promise.all([
          fetch(`https://open.faceit.com/data/v4/players/${encodeURIComponent(playerId)}/stats/cs2`, { headers }),
          fetch(`https://open.faceit.com/data/v4/players/${encodeURIComponent(playerId)}/games/cs2/stats?limit=20`, { headers }),
          fetchPublicRanks(playerId, region, country),
        ]);

        const statsJson = statsRes.ok
          ? ((await statsRes.json()) as { lifetime?: Record<string, unknown> })
          : { lifetime: {} };
        const lt = statsJson.lifetime ?? {};
        const rawRecent = (lt["Recent Results"] ?? []) as unknown[];
        const recentResults: Array<"W" | "L"> = Array.isArray(rawRecent)
          ? rawRecent.slice(0, 5).map((r) => (String(r) === "1" || String(r).toUpperCase() === "W" ? "W" : "L"))
          : [];

        let todayWins = 0;
        let todayLosses = 0;
        let adrSum = 0;
        let adrCount = 0;
        let killsSum = 0;
        let krSum = 0;
        let kdSum = 0;
        let hsSum = 0;
        let matchSample = 0;
        const recentFromMatches: Array<"W" | "L"> = [];
        const cutoffMs = Date.now() - 18 * 60 * 60 * 1000;

        if (histRes.ok) {
          const histJson = (await histRes.json()) as { items?: Array<{ stats?: Record<string, unknown> }> };
          const items = histJson.items ?? [];
          items.forEach((item, idx) => {
            const st = item.stats ?? {};
            const kills = parseNum(st["Kills"], -1);
            const kr = parseNum(st["K/R Ratio"], -1);
            const kd = parseNum(st["K/D Ratio"], -1);
            const hs = parseNum(st["Headshots %"], -1);
            if (kills >= 0) {
              killsSum += kills;
              matchSample++;
            }
            if (kr >= 0) krSum += kr;
            if (kd >= 0) kdSum += kd;
            if (hs >= 0) hsSum += hs;
            if (idx < 5) {
              recentFromMatches.push(String(st["Result"] ?? "") === "1" ? "W" : "L");
            }
            const adrVal = parseNum(st["ADR"], 0);
            if (adrVal > 0) {
              adrSum += adrVal;
              adrCount++;
            }
            const matchFinished = parseNum(st["Match Finished At"], 0);
            if (matchFinished > 0 && matchFinished >= cutoffMs) {
              if (String(st["Result"] ?? "") === "1") todayWins++;
              else todayLosses++;
            }
          });
        }

        const adrLifetime = parseNum(lt["ADR"], 0);
        const finalAdr = adrCount > 0 ? Number((adrSum / adrCount).toFixed(1)) : Number(adrLifetime.toFixed(1));
        const avgKills = matchSample > 0 ? Number((killsSum / matchSample).toFixed(2)) : 0;
        const krRatio = matchSample > 0 && krSum > 0 ? Number((krSum / matchSample).toFixed(2)) : 0;
        const avgKd = matchSample > 0 && kdSum > 0
          ? Number((kdSum / matchSample).toFixed(2))
          : Number(parseNum(lt["Average K/D Ratio"], 0).toFixed(2));
        const avgHs = matchSample > 0 && hsSum > 0
          ? Math.round(hsSum / matchSample)
          : Math.round(parseNum(lt["Average Headshots %"], 0));

        const payload: EloWidgetResponse = {
          nickname: profile.nickname || cleanNick,
          avatar: profile.avatar || "",
          country,
          region,
          regionRank: ranks.regionRank,
          countryRank: ranks.countryRank,
          verified: Boolean(profile.verified),
          elo,
          skillLevel,
          avgKills,
          kdRatio: avgKd,
          krRatio,
          adr: finalAdr,
          hsPercent: avgHs,
          winRate: Math.round(parseNum(lt["Win Rate %"], 0)),
          winStreak: Math.round(parseNum(lt["Current Win Streak"], 0)),
          totalMatches: Math.round(parseNum(lt["Matches"], 0)),
          recentResults: recentFromMatches.length ? recentFromMatches : recentResults,
          todayWins,
          todayLosses,
          todayEloDelta: null,
          source: "v4",
          updatedAt: Date.now(),
        };

        res.status(200).json(payload);
        return;
      }
    } catch {
      // Fall through to public endpoint
    }
  }

  try {
    let uRes = await fetch(
      `https://api.faceit.com/users/v1/nicknames/${encodeURIComponent(cleanNick)}`,
      { headers: { Accept: "application/json" } }
    );

    if (uRes.status === 404) {
      const sRes = await fetch(
        `https://api.faceit.com/searcher/v1/all?limit=5&query=${encodeURIComponent(cleanNick)}`,
        { headers: { Accept: "application/json" } }
      );
      if (sRes.ok) {
        const sJson = (await sRes.json()) as { players?: { results?: Array<{ nickname?: string }> } };
        const list = sJson.players?.results ?? [];
        const exact =
          list.find((x) => (x.nickname || "").toLowerCase() === cleanNick.toLowerCase()) ?? list[0];
        if (exact?.nickname) {
          uRes = await fetch(
            `https://api.faceit.com/users/v1/nicknames/${encodeURIComponent(exact.nickname)}`,
            { headers: { Accept: "application/json" } }
          );
        }
      }
    }

    if (!uRes.ok) {
      res.status(404).json({ error: `Player "${cleanNick}" not found on FACEIT.` });
      return;
    }

    const uJson = (await uRes.json()) as {
      payload?: {
        id: string;
        nickname: string;
        avatar?: string;
        country?: string;
        verified?: boolean;
        verification_level?: number;
        games?: { cs2?: { faceit_elo?: number; skill_level?: number; region?: string } };
      };
    };

    const p = uJson.payload;
    if (!p?.id) {
      res.status(404).json({ error: `Player "${cleanNick}" not found.` });
      return;
    }

    const elo = parseNum(p.games?.cs2?.faceit_elo, 0);
    const skillLevel = parseNum(p.games?.cs2?.skill_level, levelFromElo(elo));
    const region = (p.games?.cs2?.region || "EU").toUpperCase();
    const country = (p.country || "").toUpperCase();
    const ranks = await fetchPublicRanks(p.id, region, country);

    const payload: EloWidgetResponse = {
      nickname: p.nickname || cleanNick,
      avatar: p.avatar || "",
      country,
      region,
      regionRank: ranks.regionRank,
      countryRank: ranks.countryRank,
      verified: Boolean(p.verified || (p.verification_level && p.verification_level > 0)),
      elo,
      skillLevel,
      avgKills: 0,
      kdRatio: 0,
      krRatio: 0,
      adr: 0,
      hsPercent: 0,
      winRate: 0,
      winStreak: 0,
      totalMatches: 0,
      recentResults: [],
      todayWins: 0,
      todayLosses: 0,
      todayEloDelta: null,
      source: "public",
      updatedAt: Date.now(),
    };

    res.status(200).json(payload);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : "Failed to reach FACEIT API.",
    });
  }
}
