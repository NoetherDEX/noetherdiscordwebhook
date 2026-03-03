/**
 * Noether Discord Bot - Webhook Client
 *
 * Posts embeds to Discord via webhook URL. No bot token or discord.js needed.
 */

import { MarketEvent } from './types';
import { buildEmbed } from './embeds';

export class DiscordWebhook {
  private webhookUrl: string;

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl;
  }

  /**
   * Validate the webhook URL by fetching its info.
   */
  async validate(): Promise<void> {
    const res = await fetch(this.webhookUrl);
    if (!res.ok) {
      throw new Error(`Invalid webhook URL (HTTP ${res.status})`);
    }
    const data = await res.json() as any;
    console.log(`[webhook] Connected to #${data.name || 'unknown'} in "${data.guild_id || 'unknown'}"`);
  }

  /**
   * Post a MarketEvent as a rich embed via the webhook.
   */
  async postEvent(event: MarketEvent): Promise<void> {
    const embed = buildEmbed(event);

    const res = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed] }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error(`[webhook] Failed to post (HTTP ${res.status}): ${body}`);
    }
  }
}
