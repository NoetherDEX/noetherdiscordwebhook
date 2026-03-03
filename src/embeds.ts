/**
 * Noether Discord Bot - Embed Builders (plain JSON for webhook)
 */

import {
  MarketEvent,
  DiscordEmbed,
  PositionOpenedEvent,
  PositionClosedEvent,
  PositionLiquidatedEvent,
} from './types';
import { formatAmount, formatPnl, formatPrice, truncateAddress } from './utils';

const FOOTER_TEXT = 'Noether DEX | Stellar Testnet';
const EXPLORER_BASE = 'https://stellar.expert/explorer/testnet/tx';

const Colors = {
  GREEN: 0x22c55e,
  RED: 0xef4444,
  ORANGE: 0xf59e0b,
} as const;

function buildOpenedEmbed(event: PositionOpenedEvent): DiscordEmbed {
  const color = event.direction === 'Long' ? Colors.GREEN : Colors.RED;
  const directionEmoji = event.direction === 'Long' ? '\u{1F7E2}' : '\u{1F534}';
  const leverageNum = Number(event.leverage) / 1e7;

  return {
    title: `${directionEmoji} Position Opened — ${event.asset}`,
    color,
    url: `${EXPLORER_BASE}/${event.txHash}`,
    fields: [
      { name: 'Trader', value: `\`${truncateAddress(event.trader)}\``, inline: true },
      { name: 'Direction', value: event.direction, inline: true },
      { name: 'Leverage', value: `${leverageNum}x`, inline: true },
      { name: 'Size', value: `$${formatAmount(event.size)}`, inline: true },
      { name: 'Entry Price', value: `$${formatPrice(event.entryPrice)}`, inline: true },
    ],
    footer: { text: FOOTER_TEXT },
    timestamp: new Date(event.timestamp).toISOString(),
  };
}

function buildClosedEmbed(event: PositionClosedEvent): DiscordEmbed {
  const isProfitable = event.pnl >= 0n;
  const color = isProfitable ? Colors.GREEN : Colors.RED;
  const pnlEmoji = isProfitable ? '\u{2705}' : '\u{274C}';

  return {
    title: `${pnlEmoji} Position Closed — ${event.asset}`,
    color,
    url: `${EXPLORER_BASE}/${event.txHash}`,
    fields: [
      { name: 'Trader', value: `\`${truncateAddress(event.trader)}\``, inline: true },
      { name: 'Direction', value: event.direction, inline: true },
      { name: 'Size', value: `$${formatAmount(event.size)}`, inline: true },
      { name: 'Entry Price', value: `$${formatPrice(event.entryPrice)}`, inline: true },
      { name: 'Exit Price', value: `$${formatPrice(event.exitPrice)}`, inline: true },
      { name: 'PnL', value: formatPnl(event.pnl), inline: true },
    ],
    footer: { text: FOOTER_TEXT },
    timestamp: new Date(event.timestamp).toISOString(),
  };
}

function buildLiquidatedEmbed(event: PositionLiquidatedEvent): DiscordEmbed {
  return {
    title: `\u{1F4A5} Position Liquidated — ${event.asset}`,
    color: Colors.ORANGE,
    url: `${EXPLORER_BASE}/${event.txHash}`,
    fields: [
      { name: 'Trader', value: `\`${truncateAddress(event.trader)}\``, inline: true },
      { name: 'Direction', value: event.direction, inline: true },
      { name: 'Size', value: `$${formatAmount(event.size)}`, inline: true },
      { name: 'Entry Price', value: `$${formatPrice(event.entryPrice)}`, inline: true },
      { name: 'Liq Price', value: `$${formatPrice(event.liqPrice)}`, inline: true },
      { name: 'PnL', value: formatPnl(event.pnl), inline: true },
      { name: 'Keeper', value: `\`${truncateAddress(event.keeper)}\``, inline: true },
      { name: 'Keeper Reward', value: `$${formatAmount(event.reward)}`, inline: true },
    ],
    footer: { text: FOOTER_TEXT },
    timestamp: new Date(event.timestamp).toISOString(),
  };
}

/**
 * Build a Discord embed object for any MarketEvent.
 */
export function buildEmbed(event: MarketEvent): DiscordEmbed {
  switch (event.type) {
    case 'position_opened':
      return buildOpenedEmbed(event);
    case 'position_closed':
      return buildClosedEmbed(event);
    case 'position_liquidated':
      return buildLiquidatedEmbed(event);
  }
}
