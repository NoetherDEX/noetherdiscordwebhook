/**
 * Noether Discord Bot - Event Poller
 *
 * Polls Soroban RPC getEvents for position_opened, position_closed,
 * and position_liquidated events from the Market contract.
 */

import { rpc, xdr } from '@stellar/stellar-sdk';
import { MarketEvent } from './types';
import { parseEvent } from './event-parser';

const EVENT_TYPES = ['position_opened', 'position_closed', 'position_liquidated'] as const;

export class EventPoller {
  private server: rpc.Server;
  private marketContractId: string;
  private lastLedger: number = 0;
  private seenEventIds: Set<string> = new Set();

  constructor(rpcUrl: string, marketContractId: string) {
    this.server = new rpc.Server(rpcUrl);
    this.marketContractId = marketContractId;
  }

  /**
   * Initialize the poller by setting the start ledger.
   * Starts from ~8 minutes ago (100 ledgers back).
   */
  async init(): Promise<void> {
    const { sequence } = await this.server.getLatestLedger();
    this.lastLedger = Math.max(1, sequence - 100);
    console.log(`[poller] Initialized at ledger ${this.lastLedger} (latest: ${sequence})`);
  }

  /**
   * Poll for new events since the last known ledger.
   * Returns newly discovered MarketEvents.
   */
  async poll(): Promise<MarketEvent[]> {
    const events: MarketEvent[] = [];

    for (const eventType of EVENT_TYPES) {
      try {
        const response = await this.server.getEvents({
          startLedger: this.lastLedger,
          filters: [
            {
              type: 'contract',
              contractIds: [this.marketContractId],
              topics: [
                [xdr.ScVal.scvSymbol(eventType).toXDR('base64')],
              ],
            },
          ],
          limit: 50,
        });

        if (response.events && response.events.length > 0) {
          for (const rawEvent of response.events) {
            // Skip already-seen events
            if (this.seenEventIds.has(rawEvent.id)) continue;
            this.seenEventIds.add(rawEvent.id);

            const parsed = parseEvent(rawEvent, eventType);
            if (parsed) {
              events.push(parsed);
            }
            // Track highest ledger seen
            if (rawEvent.ledger > this.lastLedger) {
              this.lastLedger = rawEvent.ledger;
            }
          }
        }

        // Advance past processed ledgers even if no events
        if (response.latestLedger && response.latestLedger > this.lastLedger) {
          this.lastLedger = response.latestLedger;
        }
      } catch (error: any) {
        const msg = error?.message || String(error);
        // Handle "start is before ledger retention window" by resetting
        if (msg.includes('start is before')) {
          console.warn(`[poller] Ledger ${this.lastLedger} is before retention window, resetting...`);
          await this.init();
          return [];
        }
        console.error(`[poller] Error fetching ${eventType} events:`, msg);
      }
    }

    // Sort events by ledger (ascending) so we post them in order
    events.sort((a, b) => a.ledger - b.ledger);

    return events;
  }
}
