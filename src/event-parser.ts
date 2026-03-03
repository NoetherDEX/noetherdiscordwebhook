/**
 * Noether Discord Bot - Event Parser
 *
 * Parses raw Soroban RPC events into typed MarketEvent objects.
 *
 * Event field order (from contracts/market/src/lib.rs):
 *   position_opened:     [id, trader, asset, size, direction, leverage, entry_price]
 *   position_closed:     [id, trader, asset, direction, size, entry_price, exit_price, pnl, funding]
 *   position_liquidated: [id, trader, asset, direction, size, entry_price, liq_price, pnl, keeper, reward]
 */

import { rpc, scValToNative } from '@stellar/stellar-sdk';
import {
  MarketEvent,
  PositionOpenedEvent,
  PositionClosedEvent,
  PositionLiquidatedEvent,
} from './types';

type EventType = 'position_opened' | 'position_closed' | 'position_liquidated';

/**
 * Parse direction from contract format.
 * Can be 0/1 (number) or {Long: null}/{Short: null} (object).
 */
function parseDirection(dirVal: unknown): 'Long' | 'Short' {
  if (typeof dirVal === 'number') {
    return dirVal === 0 ? 'Long' : 'Short';
  }
  if (typeof dirVal === 'object' && dirVal !== null) {
    return 'Long' in dirVal ? 'Long' : 'Short';
  }
  return 'Long';
}

/**
 * Safely convert a value to bigint.
 */
function toBigInt(val: unknown): bigint {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'number') return BigInt(val);
  if (typeof val === 'string') return BigInt(val);
  return 0n;
}

/**
 * Parse a raw Soroban event into a typed MarketEvent.
 */
export function parseEvent(
  event: rpc.Api.EventResponse,
  eventType: EventType,
): MarketEvent | null {
  try {
    if (!event.value) return null;

    const data = scValToNative(event.value);
    if (!Array.isArray(data)) return null;

    const txHash = event.txHash;
    const ledger = event.ledger;
    const timestamp = event.ledgerClosedAt || new Date().toISOString();

    if (eventType === 'position_opened') {
      // [id, trader, asset, size, direction, leverage, entry_price]
      const parsed: PositionOpenedEvent = {
        type: 'position_opened',
        id: Number(data[0]),
        trader: String(data[1]),
        asset: String(data[2] || 'BTC').toUpperCase(),
        size: toBigInt(data[3]),
        direction: parseDirection(data[4]),
        leverage: toBigInt(data[5]),
        entryPrice: toBigInt(data[6]),
        txHash,
        ledger,
        timestamp,
      };
      if (parsed.size <= 0n) return null;
      return parsed;
    }

    if (eventType === 'position_closed') {
      // [id, trader, asset, direction, size, entry_price, exit_price, pnl, funding]
      const parsed: PositionClosedEvent = {
        type: 'position_closed',
        id: Number(data[0]),
        trader: String(data[1]),
        asset: String(data[2] || 'BTC').toUpperCase(),
        direction: parseDirection(data[3]),
        size: toBigInt(data[4]),
        entryPrice: toBigInt(data[5]),
        exitPrice: toBigInt(data[6]),
        pnl: toBigInt(data[7]),
        fundingPaid: toBigInt(data[8]),
        txHash,
        ledger,
        timestamp,
      };
      if (parsed.size <= 0n) return null;
      return parsed;
    }

    if (eventType === 'position_liquidated') {
      // [id, trader, asset, direction, size, entry_price, liq_price, pnl, keeper, reward]
      const parsed: PositionLiquidatedEvent = {
        type: 'position_liquidated',
        id: Number(data[0]),
        trader: String(data[1]),
        asset: String(data[2] || 'BTC').toUpperCase(),
        direction: parseDirection(data[3]),
        size: toBigInt(data[4]),
        entryPrice: toBigInt(data[5]),
        liqPrice: toBigInt(data[6]),
        pnl: toBigInt(data[7]),
        keeper: String(data[8]),
        reward: toBigInt(data[9]),
        txHash,
        ledger,
        timestamp,
      };
      if (parsed.size <= 0n) return null;
      return parsed;
    }

    return null;
  } catch (error) {
    console.error(`[parser] Failed to parse ${eventType} event:`, error);
    return null;
  }
}
