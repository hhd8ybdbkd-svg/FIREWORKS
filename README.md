# FIREWORKS

**Access CA**

`6vzVRhxbXWH7zVn4CZNqdRam4ow32ThUqhLHLFs6pump`

This Solana mint unlocks wishes before the $FIREWORKS launch. It is separate from the official token. Wishes, likes and rankings reset at launch.

**Light up the sky with your $FIREWORKS and make a New Year’s wish!**

When the countdown ends, the 25 most-liked wishes will share the creator fees.

[Open the sky](https://fireworkscoin.fun) · [Documentation](docs/README.md) · [Follow on X](https://x.com/fireworksmeme)

FIREWORKS is a shared New Year 2027 celebration on Solana. Watch the countdown to midnight UTC, choose a particle formation and send a wish. Anyone can watch and replay fireworks.

## How holder access works

1. Connect a wallet and sign a one-time message. No token transfer or spending approval is requested.
2. The server verifies the signature and creates an HTTP-only session. It checks the wallet's token accounts for the configured Solana mint.
3. Each launch requires a fresh positive balance. A missing mint or failed balance check blocks new launches.

Wishes are public. The feed associates each wish with the sender's wallet address and balance at launch. Avoid including private details.

## Run locally

Use Node.js 24 and npm. This standalone edition uses React, Vite, Cloudflare Workers and a local D1 database.

```sh
npm install
npm test
npm run db:local
npm run dev
```

Open the local URL printed by Wrangler. Restart the dev command after editing the frontend to rebuild static assets.

## Configuration

- The current mint and round are configured in `lib/fireworks-config.ts`.
- For hosting, create a D1 database, replace the placeholder ID in `wrangler.toml`, and apply migrations to your own database. Use HTTPS for mobile wallet handoffs.
- Optionally set `SOLANA_RPC_URL` as a Worker secret. The default is the public Solana mainnet endpoint. Keep provider credentials out of the frontend and Git.
- The repository contains schema migrations only. It has no production wishes, sessions or deployment credentials.

## Source

The particle renderer lives in [app/portrait-fireworks.ts](app/portrait-fireworks.ts). The [wallet API](app/api/wallet/route.ts) handles authentication and the [launch API](app/api/launches/route.ts) checks eligibility before writing a wish.

Original code is available under the [MIT license](LICENSE). Third-party marks and artwork remain subject to their respective owners' rights. See [visual references](CREDITS.md).

## Likes and the Top 25

Post a verified wish to unlock voting. Tap the heart on another wallet’s wish to like it, or tap again to remove your like. Each wallet has one like per wish. You cannot like your own wishes.

When the countdown ends, the 25 most-liked wishes will share the creator fees. Voting closes on **January 1, 2027 at 00:00 UTC**. The Top 25 includes wishes with at least one like, ranked by likes across the entire public feed. Earlier wishes win ties.
