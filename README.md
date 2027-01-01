# alesssin.com

Official web hub & OBS/Twitch/Kick Live ELO & CS2 Stats Overlay Studio for **ALESSSIN — FACEIT Stats & Party Detector**.

## Features
- **17 Distinct OBS / Twitch / Kick ELO & CS2 Stats HUD Models** (including 360° Round Discs, Transparent-BG Floating HUDs, Round Coin Clusters, Radar Scope, Neon Wireframe & Royal Gold Dome)
- **DIY Custom Make Studio** (`/widget?model=custom&...`) — build personalized stream overlays
- **Real-Time FACEIT CS2 Top 10 Challenger Podium & Ladder** (`/api/leaderboard`)
- **Live FACEIT Telemetry & Official FACEIT Connect OAuth2 PKCE** (`/api/elo`, `/api/auth/faceit`, `/api/auth/callback`)

## Environment Variables (Vercel — Optional, 0 EUR Free)
- `FACEIT_API_KEY`: Free Server-Side API Key from [developers.faceit.com](https://developers.faceit.com) (unlocks live `AVG`, `HS%`, `K/D`, `K/R`, and `W/L` in OBS for all players)
- `FACEIT_CLIENT_ID`: Official FACEIT Connect OAuth2 Client ID
- `FACEIT_CLIENT_SECRET`: Official FACEIT Connect OAuth2 Client Secret
