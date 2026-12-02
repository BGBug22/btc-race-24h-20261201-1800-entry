// SekaliBeli — one-shot trailing-stop bot for btc-race-24h-20261201-1800.
//
// Idea, in one line: buy once with (nearly) all cash, then sit on the trend
// and leave the moment the market gives back 2% from its peak; never re-enter,
// so the worst case in a falling window is roughly one 2% stop plus one
// round trip of fees, and a rising window keeps almost the whole move.
//
// Why this shape: on the 4h race final (29 Nov) nearly every bot lost money
// (rank 50 sat at -0.84 USDC, the winner at only +6.45), so the bot that
// loses the least in a bad window and keeps the move in a good one is the
// one that places. Re-entries whipsaw: in local replay a rebuying
// trailing-stop design lost ~10% on a mirrored (falling) copy of the dev
// window, while this one-shot design lost under 1% there and kept +26.5
// USDC on the real (rising) dev window. One buy also means one round trip
// of fees (~26 bps) at most, plus the final flatten the replay does itself.
//
// Rules it respects: long only, at most one open position, at most one
// order per reply, deterministic (no clock, no randomness, no environment),
// fills are decided one bar ahead by the replay, so every decision uses
// only closes already seen.

import { runBars, type BarsState, type OrderInput } from './vendor/makefun-bars.ts';

/** Exit when the latest close has fallen this far below the trailing peak close. */
const TRAIL_BPS = 200n;
/** Slippage headroom for the fill at the next bar's open (1-minute moves are small). */
const MAX_SLIPPAGE_BPS = 500;

const SYMBOL = 'CBBTC';

let bought = false;
let stoppedOut = false;
let peakClose: bigint | null = null;
/** Batch the buy was decided on; a fill lands on the next batch, so if no
 *  position shows up by then the order was rejected and we may try again. */
let buyBatch = -1;

await runBars({
  onBatch(state: BarsState): OrderInput[] {
    if (state.warmingUp) return [];
    const close = state.close(SYMBOL);
    if (close === null) return [];
    const held = state.positions.get(SYMBOL);

    // Not holding yet: spend the whole cash balance once, on the first
    // tradeable bar. The weight cap keeps the order inside the rules.
    // A buy decided on batch k fills on batch k + 1; if no position shows
    // up by then, the order was rejected, so allow one fresh attempt.
    if (held === undefined) {
      if (stoppedOut) return [];
      if (bought && state.seq <= buyBatch + 1) return [];
      if (bought) bought = false;
      const room = state.weightRoom(SYMBOL);
      const spend = state.cash < room ? state.cash : room;
      if (spend < BigInt(state.hello.fees.min_notional_quote_units)) return [];
      bought = true;
      buyBatch = state.seq;
      peakClose = close;
      return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: spend, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }

    // Holding: track the highest close seen since the buy, and sell
    // everything the first time the close drops 2% under that peak.
    if (peakClose === null || close > peakClose) peakClose = close;
    if (close * 10_000n <= peakClose * (10_000n - TRAIL_BPS)) {
      stoppedOut = true;
      return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    return [];
  },
});
