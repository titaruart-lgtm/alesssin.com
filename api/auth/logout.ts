export default function handler(
  req: { headers?: Record<string, string | string[] | undefined> },
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (body: unknown) => void };
  }
): void {
  const hostRaw = req.headers?.["x-forwarded-host"] || req.headers?.host || "localhost:4174";
  const host = Array.isArray(hostRaw) ? hostRaw[0] : hostRaw;
  const protoRaw = req.headers?.["x-forwarded-proto"] || (host.startsWith("localhost") ? "http" : "https");
  const proto = Array.isArray(protoRaw) ? protoRaw[0] : protoRaw;
  const secureFlag = proto === "https" ? "; Secure" : "";

  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Set-Cookie", `alesssin_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secureFlag}`);
  res.status(200).json({ ok: true, authenticated: false });
}
