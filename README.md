# SekaliBeli — btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/BGBug22/btc-race-24h-20261201-1800-entry/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/BGBug22/btc-race-24h-20261201-1800-entry/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

One-shot trailing-stop bot for the 24-hour cbBTC race.

**Strategy:** buy once with (nearly) all cash on the first tradeable bar, then hold the trend. Sell everything the first time the close falls 2% below the trailing peak close. Never re-enter, so at most 2 trades: one round trip of fees in the worst case, and almost the whole move kept in a rising window.

**Local dev grade:** +26.55 USDC (sim), 2 trades, max drawdown 1.94% — see NOTES.md in the work folder for the official `grade-local` result.

## Run

`node main.ts` — speaks agent-fun/bars-replay/v1 on stdin/stdout (see `vendor/makefun-bars.ts`, a byte-identical copy of the kit SDK shim).

## License

MIT — see LICENSE.
