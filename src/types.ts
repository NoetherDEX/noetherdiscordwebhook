/**
 * Noether Discord Bot - Type Definitions
 */

export interface PositionOpenedEvent {
  type: 'position_opened';
  id: number;
  trader: string;
  asset: string;
  size: bigint;
  direction: 'Long' | 'Short';
  leverage: bigint;
  entryPrice: bigint;
  txHash: string;
  ledger: number;
  timestamp: string;
}

export interface PositionClosedEvent {
  type: 'position_closed';
  id: number;
  trader: string;
  asset: string;
  direction: 'Long' | 'Short';
  size: bigint;
  entryPrice: bigint;
  exitPrice: bigint;
  pnl: bigint;
  fundingPaid: bigint;
  txHash: string;
  ledger: number;
  timestamp: string;
}

export interface PositionLiquidatedEvent {
  type: 'position_liquidated';
  id: number;
  trader: string;
  asset: string;
  direction: 'Long' | 'Short';
  size: bigint;
  entryPrice: bigint;
  liqPrice: bigint;
  pnl: bigint;
  keeper: string;
  reward: bigint;
  txHash: string;
  ledger: number;
  timestamp: string;
}

export type MarketEvent = PositionOpenedEvent | PositionClosedEvent | PositionLiquidatedEvent;

export interface DiscordEmbed {
  title: string;
  color: number;
  fields: { name: string; value: string; inline?: boolean }[];
  url?: string;
  footer?: { text: string };
  timestamp?: string;
}

export interface BotConfig {
  webhookUrl: string;
  rpcUrl: string;
  marketContractId: string;
  pollIntervalMs: number;
}
