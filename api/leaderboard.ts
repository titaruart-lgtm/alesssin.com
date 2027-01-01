/**
 * ALESSSIN Live FACEIT CS2 Top Challenger Leaderboard API — Vercel Serverless Function (0 EUR)
 *
 * Fetches real-time #1..#10 rankings from FACEIT's official globalranking endpoint
 * (supports region=EU|NA|SA|OCE|SEA and optional country=ro|de|pl|ru|fr|etc.)
 * and enriches each entry with the player's real FACEIT avatar.
 */

interface LeaderboardEntry {
  position: number;
  globalPosition: number | null;
  nickname: string;
  country: string;
  elo: number;
  skillLevel: number;
  avatar: string;
}

const ALLOWED_REGIONS = new Set(["EU", "NA", "SA", "OCE", "SEA"]);

export default async function handler(
  req: { query?: Record<string, string | string[]> },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader: (name: string, value: string) => void;
  }
): Promise<void> {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");

  const rawReg = Array.isArray(req.query?.region) ? req.query?.region[0] : req.query?.region;
  const region = ALLOWED_REGIONS.has((rawReg || "EU").toUpperCase())
    ? (rawReg || "EU").toUpperCase()
    : "EU";

  const rawCountry = Array.isArray(req.query?.country) ? req.query?.country[0] : req.query?.country;
  const country = /^[a-zA-Z]{2}$/.test((rawCountry || "").trim())
    ? (rawCountry || "").trim().toLowerCase()
    : "";

  const rawLimit = Array.isArray(req.query?.limit) ? req.query?.limit[0] : req.query?.limit;
  const limit = Math.max(3, Math.min(12, Number(rawLimit) || 10));

  try {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (country) qs.set("country", country);

    const rankRes = await fetch(
      `https://api.faceit.com/ranking/v1/globalranking/cs2/${encodeURIComponent(region)}?${qs.toString()}`,
      { headers: { Accept: "application/json" } }
    );

    if (!rankRes.ok) {
      res.status(502).json({ error: `FACEIT ranking API returned ${rankRes.status}` });
      return;
    }

    const rankJson = (await rankRes.json()) as {
      payload?: Array<{
        position?: number;
        globalPosition?: number;
        elo?: number;
        skillLevel?: number;
        user?: { id?: string; nickname?: string; country?: string };
      }>;
    };

    const rows = Array.isArray(rankJson.payload) ? rankJson.payload.slice(0, limit) : [];

    const items: LeaderboardEntry[] = await Promise.all(
      rows.map(async (row, idx) => {
        const nick = row.user?.nickname || `Player_${idx + 1}`;
        let avatar = "";
        try {
          const uRes = await fetch(
            `https://api.faceit.com/users/v1/nicknames/${encodeURIComponent(nick)}`,
            { headers: { Accept: "application/json" } }
          );
          if (uRes.ok) {
            const uJson = (await uRes.json()) as { payload?: { avatar?: string } };
            avatar = uJson.payload?.avatar || "";
          }
        } catch {
          // avatar stays empty fallback
        }

        return {
          position: Number(row.position || idx + 1),
          globalPosition: typeof row.globalPosition === "number" ? row.globalPosition : null,
          nickname: nick,
          country: (row.user?.country || country || "").toUpperCase(),
          elo: Number(row.elo || 0),
          skillLevel: Number(row.skillLevel || 10),
          avatar,
        };
      })
    );

    res.status(200).json({
      region,
      country: country.toUpperCase() || null,
      items,
      updatedAt: Date.now(),
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : "Failed to fetch FACEIT leaderboard.",
    });
  }
}
