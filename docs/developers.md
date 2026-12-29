# 🎆 Inside FIREWORKS

**$FIREWORKS CA on Solana**

`GhQrPSpZ6pZ4QqSUa6VGG1zWEq7nyMvw7ouL57Wzpump`

{% hint style="success" %}
**The 25 most-liked wishes will share the creator fee pot.** Voting closes on January 1, 2027 at 00:00 UTC.
{% endhint %}

![Signature → Record → Render](.gitbook/assets/developers.gif)

The server checks the signature and holdings before saving the wish. The browser uses its design ID to rebuild the burst from particle coordinates.

[Browse the source](https://github.com/hhd8ybdbkd-svg/FIREWORKS) · [Report an issue](https://github.com/hhd8ybdbkd-svg/FIREWORKS/issues)

The standalone edition uses React and Vite for the interface, a Cloudflare Worker for the API, and D1 for wishes and wallet sessions.

## Run locally

Use Node.js 24 and npm.

```bash
git clone https://github.com/hhd8ybdbkd-svg/FIREWORKS.git
cd FIREWORKS
npm install
npm run db:local
npm run dev
```

Open the local address printed by Wrangler. A fresh database has no wishes. If you clear the configured mint, the wallet endpoint reports `mintConfigured: false` and posting stays locked.

## Follow a launch

1. [Wallet authentication](https://github.com/hhd8ybdbkd-svg/FIREWORKS/tree/main/app/api/wallet) verifies an Ed25519 signature over a single-use challenge and issues an HTTP-only session cookie.
2. [Holder verification](https://github.com/hhd8ybdbkd-svg/FIREWORKS/blob/main/lib/wallet-auth.ts) queries Solana for the configured mint. The server sums raw token units without rounding.
3. [The launch route](https://github.com/hhd8ybdbkd-svg/FIREWORKS/tree/main/app/api/launches) validates the message, preset, session, cooldown and current holdings before saving the wish.
4. [The renderer](https://github.com/hhd8ybdbkd-svg/FIREWORKS/blob/main/app/portrait-fireworks.ts) turns the saved preset into a particle display.

## Read the public feed

```bash
curl https://fireworkscoin.fun/api/launches
```

The response includes the latest 40 verified wishes at most and the total count. Use `GET /api/launches?id=<wish-id>` for one wish. Treat `balanceAtomic` as an integer string and use `tokenDecimals` to position the decimal point.

## Configure an independent deployment

Set the mint and origins in `lib/fireworks-config.ts`. Replace the placeholder D1 ID in `wrangler.toml` with your own database ID and run migrations against that database. Keep any custom `SOLANA_RPC_URL` in Worker secrets. Never commit credentials or session data.

The [MIT license](https://github.com/hhd8ybdbkd-svg/FIREWORKS/blob/main/LICENSE) covers original code. See [credits](https://github.com/hhd8ybdbkd-svg/FIREWORKS/blob/main/CREDITS.md) for third-party references.

## Ranking

The feed returns the current Top 25 in `top`. Each wish includes a public `likes` count and a viewer-specific `liked` flag. A same-origin POST to `/api/launches` with `action: "like"`, a wish ID in `id` and a boolean `liked` sets the desired state. The signed session supplies the voter address.

[The voting logic](https://github.com/hhd8ybdbkd-svg/FIREWORKS/blob/main/lib/wish-likes.ts) checks posting eligibility, rejects self-likes and locks both likes and removals at 00:00 UTC on January 1, 2027. The database enforces a unique wallet and wish pair.
