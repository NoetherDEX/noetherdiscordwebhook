/**
 * Noether Discord Bot - Entry Point
 *
 * Monitors on-chain Market contract events and posts rich embeds to Discord via webhook.
 */

import { loadConfig } from './config';
import { EventPoller } from './event-poller';
import { DiscordWebhook } from './discord';

async function main() {
  console.log('=== Noether DEX Discord Bot ===\n');

  // Load configuration
  const config = loadConfig();
  console.log(`[main] Market contract: ${config.marketContractId}`);
  console.log(`[main] RPC: ${config.rpcUrl}`);
  console.log(`[main] Poll interval: ${config.pollIntervalMs}ms\n`);

  // Initialize webhook
  const webhook = new DiscordWebhook(config.webhookUrl);
  await webhook.validate();

  // Initialize event poller
  const poller = new EventPoller(config.rpcUrl, config.marketContractId);
  await poller.init();

  console.log('\n[main] Starting poll loop...\n');

  // Poll loop
  let totalPosted = 0;

  async function pollOnce() {
    try {
      const events = await poller.poll();
      if (events.length > 0) {
        console.log(`[main] Found ${events.length} new event(s)`);
        for (const event of events) {
          await webhook.postEvent(event);
          totalPosted++;
          console.log(`[main] Posted ${event.type} #${event.id} (total: ${totalPosted})`);
        }
      }
    } catch (error) {
      console.error('[main] Poll error:', error);
    }
  }

  // Initial poll
  await pollOnce();

  // Interval-based polling
  const interval = setInterval(pollOnce, config.pollIntervalMs);

  // Graceful shutdown
  function shutdown() {
    console.log('\n[main] Shutting down...');
    clearInterval(interval);
    console.log(`[main] Total events posted: ${totalPosted}`);
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('[main] Fatal error:', error);
  process.exit(1);
});
