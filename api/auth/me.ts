import crypto from "node:crypto";

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0) {
      const k = part.slice(0, eq).trim();
      const v = part.slice(eq + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function verifySessionToken(
  token: string,
  secret: string
): { guid?: string; nickname: string; avatar?: string; iat: number; exp: number } | null {
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const dataB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", secret).update(dataB64).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(dataB64, "base64url").toString("utf8")) as {
      guid?: string;
      nickname?: string;
      avatar?: string;
      iat?: number;
      exp?: number;
    };
    if (!parsed.nickname || typeof parsed.exp !== "number") return null;
    return {
      guid: parsed.guid,
      nickname: parsed.nickname,
      avatar: parsed.avatar,
      iat: Number(parsed.iat || 0),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export default function handler(
  req: { headers?: Record<string, string | string[] | undefined> },
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (body: unknown) => void };
  }
): void {
  res.setHeader("Cache-Control", "private, no-store");
  const cookieRaw = Array.isArray(req.headers?.cookie) ? req.headers?.cookie[0] : req.headers?.cookie;
  const cookies = parseCookies(cookieRaw);
  const rawToken = cookies.alesssin_session;

  const signingSecret = (process.env.SESSION_SECRET || process.env.FACEIT_CLIENT_SECRET || "").trim();
  if (!rawToken || !signingSecret) {
    res.status(200).json({ authenticated: false });
    return;
  }

  const session = verifySessionToken(rawToken, signingSecret);
  if (!session || Date.now() >= session.exp) {
    // Auto-disconnect after 7 days (clear expired session cookie)
    res.setHeader("Set-Cookie", "alesssin_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
    res.status(200).json({ authenticated: false, expired: Boolean(session) });
    return;
  }

  res.status(200).json({
    authenticated: true,
    user: {
      nickname: session.nickname,
      avatar: session.avatar || "",
      guid: session.guid || "",
      expiresAt: session.exp,
    },
  });
}
