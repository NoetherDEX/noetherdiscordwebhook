/**
 * Noether Discord Bot - Configuration
 */

import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import { BotConfig } from './types';

// Load .env from project root
const projectRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(projectRoot, '.env') });

/**
 * Load and validate configuration.
 */
export function loadConfig(): BotConfig {
  // Try to load contracts.json for fallback addresses
  const contractsPath = path.join(projectRoot, 'contracts.json');
  let contracts: any = {};

  if (fs.existsSync(contractsPath)) {
    contracts = JSON.parse(fs.readFileSync(contractsPath, 'utf-8'));
    console.log('[config] Loaded contract addresses from contracts.json');
  }

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error('DISCORD_WEBHOOK_URL must be set in .env');
  }

  const marketContractId =
    process.env.MARKET_CONTRACT_ID ||
    process.env.NEXT_PUBLIC_MARKET_ID ||
    contracts.contracts?.market ||
    '';

  if (!marketContractId) {
    throw new Error('MARKET_CONTRACT_ID must be set in .env or contracts.json');
  }

  return {
    webhookUrl,
    rpcUrl: process.env.RPC_URL || 'https://soroban-testnet.stellar.org',
    marketContractId,
    pollIntervalMs: parseInt(process.env.POLL_INTERVAL_MS || '10000', 10),
  };
}
