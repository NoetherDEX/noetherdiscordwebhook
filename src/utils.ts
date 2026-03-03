/**
 * Noether Discord Bot - Utility Functions
 */

const PRECISION = 10_000_000n; // 7 decimals

/**
 * Convert a 7-decimal bigint to human-readable string.
 * e.g. 1000000000n -> "100.00"
 */
export function formatAmount(value: bigint): string {
  const isNegative = value < 0n;
  const abs = isNegative ? -value : value;
  const whole = abs / PRECISION;
  const frac = abs % PRECISION;
  const fracStr = frac.toString().padStart(7, '0').slice(0, 2);
  const formatted = `${whole.toLocaleString()}.${fracStr}`;
  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Format PnL with +/- prefix and dollar sign.
 * e.g. 50000000n -> "+$5.00", -30000000n -> "-$3.00"
 */
export function formatPnl(value: bigint): string {
  const prefix = value >= 0n ? '+' : '';
  return `${prefix}$${formatAmount(value)}`;
}

/**
 * Format a price value for display.
 * Uses more decimal places for smaller values (like XLM).
 */
export function formatPrice(value: bigint): string {
  const abs = value < 0n ? -value : value;
  const whole = abs / PRECISION;
  const frac = abs % PRECISION;

  // Use more decimals for prices under $1
  const decimals = whole < 1n ? 4 : 2;
  const fracStr = frac.toString().padStart(7, '0').slice(0, decimals);
  const formatted = `${whole.toLocaleString()}.${fracStr}`;
  return value < 0n ? `-${formatted}` : formatted;
}

/**
 * Truncate a Stellar address to GXYZ...ABCD format.
 */
export function truncateAddress(address: string): string {
  if (address.length <= 10) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
