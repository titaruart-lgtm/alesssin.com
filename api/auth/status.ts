export default function handler(
  _req: unknown,
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (body: unknown) => void };
  }
): void {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    hasApiKey: Boolean((process.env.FACEIT_API_KEY || "").trim()),
    hasOAuth: Boolean(
      (process.env.FACEIT_CLIENT_ID || "").trim() && (process.env.FACEIT_CLIENT_SECRET || "").trim()
    ),
    isLocal: false,
  });
}
