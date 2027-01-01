import crypto from "node:crypto";

function base64Url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export default function handler(
  req: { headers?: Record<string, string | string[] | undefined> },
  res: {
    setHeader: (name: string, value: string | string[]) => void;
    status: (code: number) => { end: () => void };
  }
): void {
  const hostRaw = req.headers?.["x-forwarded-host"] || req.headers?.host || "localhost:4174";
  const host = Array.isArray(hostRaw) ? hostRaw[0] : hostRaw;
  const protoRaw = req.headers?.["x-forwarded-proto"] || (host.startsWith("localhost") ? "http" : "https");
  const proto = Array.isArray(protoRaw) ? protoRaw[0] : protoRaw;
  const origin = `${proto}://${host}`;

  const clientId = (process.env.FACEIT_CLIENT_ID || "").trim();
  if (!clientId) {
    res.setHeader("Location", `${origin}/?faceit_oauth_config=1`);
    res.status(302).end();
    return;
  }

  const verifier = base64Url(crypto.randomBytes(32));
  const challenge = base64Url(crypto.createHash("sha256").update(verifier).digest());
  const state = base64Url(crypto.randomBytes(16));
  const redirectUri = `${origin}/api/auth/callback`;

  const cookiePayload = Buffer.from(JSON.stringify({ v: verifier, s: state, r: redirectUri }), "utf8").toString("base64");
  const secureFlag = proto === "https" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `alesssin_pkce=${encodeURIComponent(cookiePayload)}; Path=/; Max-Age=600; HttpOnly; SameSite=Lax${secureFlag}`
  );

  const authUrl = new URL("https://accounts.faceit.com");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", "openid profile");
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("redirect_popup", "true");

  res.setHeader("Location", authUrl.toString());
  res.status(302).end();
}
