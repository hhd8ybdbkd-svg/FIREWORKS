# How holder verification works

**Access CA**

`6vzVRhxbXWH7zVn4CZNqdRam4ow32ThUqhLHLFs6pump`

This Solana mint unlocks wishes before the $FIREWORKS launch. It is separate from the official token. Wishes, likes and rankings reset at launch.

![Match mint → Add balances → Verify](.gitbook/assets/holders.gif)

One wallet can hold the same token in several accounts. FIREWORKS adds only balances for the access mint and checks the total before every launch.

**Any positive balance of the access token on Solana qualifies.** Launching a wish does not spend, transfer or burn tokens. There is no launch transaction or network fee.

## Identify the token

The **Access CA** bar inside **Menu** on [fireworkscoin.fun](https://fireworkscoin.fun) shows the access mint address when configured. Use **Copy** and compare the entire address. Different tokens can share a name and ticker.

While the bar says **Not announced**, no token can unlock launches.

## What gets checked

The server verifies your signed message, then checks the token accounts owned by that address for the exact mint. It adds their balances and checks again each time you launch. If the network cannot confirm your holdings, sending pauses until the check succeeds.

If your balance has changed, open **Your wallet** and tap **Check** to refresh it.

## What others can see

| Public detail | Meaning |
| --- | --- |
| Wallet address | The full address is available even when a card shortens it. |
| Balance at launch | A snapshot when the wish was sent. Later transfers do not change it. |
| Wish and firework | The text, selected design and time of the launch. |

A verified wish shows that the wallet held tokens when it sent that wish. It makes no claim about the wallet’s current balance or the owner’s identity.
