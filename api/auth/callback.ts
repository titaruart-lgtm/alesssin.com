import crypto from "node:crypto";

const SEVEN_DAYS_SEC = 7 * 24 * 60 * 60; // 604,800 seconds
const SEVEN_DAYS_MS = SEVEN_DAYS_SEC * 1000;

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

function signSessionToken(payloadObj: Record<string, unknown>, secret: string): string {
  const dataB64 = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(dataB64).digest("base64url");
  return `${dataB64}.${sig}`;
}

export default async function handler(
  req: {
    query?: Record<string, string | string[]>;
    headers?: Record<string, string | string[] | undefined>;
  },
  res: {
    setHeader: (name: string, value: string | string[]) => void;
    status: (code: number) => { end: () => void };
  }
): Promise<void> {
  const hostRaw = req.headers?.["x-forwarded-host"] || req.headers?.host || "localhost:4174";
  const host = Array.isArray(hostRaw) ? hostRaw[0] : hostRaw;
  const protoRaw = req.headers?.["x-forwarded-proto"] || (host.startsWith("localhost") ? "http" : "https");
  const proto = Array.isArray(protoRaw) ? protoRaw[0] : protoRaw;
  const origin = `${proto}://${host}`;
  const secureFlag = proto === "https" ? "; Secure" : "";

  const code = Array.isArray(req.query?.code) ? req.query?.code[0] : req.query?.code;
  const state = Array.isArray(req.query?.state) ? req.query?.state[0] : req.query?.state;
  const cookieRaw = Array.isArray(req.headers?.cookie) ? req.headers?.cookie[0] : req.headers?.cookie;
  const cookies = parseCookies(cookieRaw);

  const clearPkce = `alesssin_pkce=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secureFlag}`;

  const clientId = (process.env.FACEIT_CLIENT_ID || "").trim();
  const clientSecret = (process.env.FACEIT_CLIENT_SECRET || "").trim();
  if (!code || !clientId || !clientSecret || !cookies.alesssin_pkce) {
    res.setHeader("Set-Cookie", clearPkce);
    res.setHeader("Location", `${origin}/?faceit_error=missing_oauth_params`);
    res.status(302).end();
    return;
  }

  let saved: { v?: string; s?: string; r?: string } = {};
  try {
    saved = JSON.parse(Buffer.from(cookies.alesssin_pkce, "base64").toString("utf8")) as {
      v?: string;
      s?: string;
      r?: string;
    };
  } catch {
    res.setHeader("Set-Cookie", clearPkce);
    res.setHeader("Location", `${origin}/?faceit_error=invalid_pkce_cookie`);
    res.status(302).end();
    return;
  }

  if (!saved.v || !saved.s || saved.s !== state) {
    res.setHeader("Set-Cookie", clearPkce);
    res.setHeader("Location", `${origin}/?faceit_error=state_mismatch`);
    res.status(302).end();
    return;
  }

  try {
    const basic = Buffer.from(`${clientId}:${clientSecret}`, "utf8").toString("base64");
    const tokenParams: Record<string, string> = {
      grant_type: "authorization_code",
      code,
      code_verifier: saved.v,
    };
    if (saved.r) tokenParams.redirect_uri = saved.r;

    const tokenRes = await fetch("https://api.faceit.com/auth/v1/oauth/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams(tokenParams).toString(),
    });

    if (!tokenRes.ok) {
      res.setHeader("Set-Cookie", clearPkce);
      res.setHeader("Location", `${origin}/?faceit_error=token_exchange_failed`);
      res.status(302).end();
      return;
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      res.setHeader("Set-Cookie", clearPkce);
      res.setHeader("Location", `${origin}/?faceit_error=no_access_token`);
      res.status(302).end();
      return;
    }

    const infoRes = await fetch("https://api.faceit.com/auth/v1/resources/userinfo", {
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        Accept: "application/json",
      },
    });

    if (!infoRes.ok) {
      res.setHeader("Set-Cookie", clearPkce);
      res.setHeader("Location", `${origin}/?faceit_error=userinfo_failed`);
      res.status(302).end();
      return;
    }

    const user = (await infoRes.json()) as { nickname?: string; picture?: string; guid?: string };
    let nick = (user.nickname || "").trim();
    let avatar = (user.picture || "").trim();

    if (!nick && user.guid) {
      const uRes = await fetch(`https://api.faceit.com/users/v1/users/${encodeURIComponent(user.guid)}`, {
        headers: { Accept: "application/json" },
      }).catch(() => null);
      if (uRes && uRes.ok) {
        const uJson = (await uRes.json()) as { payload?: { nickname?: string; avatar?: string } };
        nick = (uJson.payload?.nickname || "").trim();
        avatar = avatar || (uJson.payload?.avatar || "").trim();
      }
    }

    if (!nick) {
      res.setHeader("Set-Cookie", clearPkce);
      res.setHeader("Location", `${origin}/?faceit_error=missing_nickname`);
      res.status(302).end();
      return;
    }

    const now = Date.now();
    const expiresAt = now + SEVEN_DAYS_MS;
    const signingSecret = (process.env.SESSION_SECRET || clientSecret).trim();
    const sessionToken = signSessionToken(
      {
        guid: user.guid || "",
        nickname: nick,
        avatar,
        iat: now,
        exp: expiresAt,
      },
      signingSecret
    );

    const sessionCookie = `alesssin_session=${encodeURIComponent(sessionToken)}; Path=/; Max-Age=${SEVEN_DAYS_SEC}; HttpOnly; SameSite=Lax${secureFlag}`;
    res.setHeader("Set-Cookie", [clearPkce, sessionCookie]);
    res.setHeader("Location", `${origin}/`);
    res.status(302).end();
  } catch {
    res.setHeader("Set-Cookie", clearPkce);
    res.setHeader("Location", `${origin}/?faceit_error=oauth_exception`);
    res.status(302).end();
  }
}
