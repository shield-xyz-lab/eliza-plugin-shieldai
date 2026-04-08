# @shieldai-xyz/eliza-plugin

> Runtime security and spend enforcement for ElizaOS agents.
> **Before your AI agent spends your money, someone should be watching.**

[![npm](https://img.shields.io/npm/v/@shieldai-xyz/eliza-plugin)](https://www.npmjs.com/package/@shieldai-xyz/eliza-plugin)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![ElizaOS Plugin](https://img.shields.io/badge/elizaos-plugin-purple)](https://github.com/elizaos-plugins/registry)

---

## What it does

This plugin integrates [ShieldAI](https://getshieldai.xyz) into any ElizaOS agent, adding:

- **Spend enforcement** — checks on-chain spend limits before any token transfer
- **Action logging** — records every significant agent action on-chain (immutable audit trail)
- **Status context** — injects current budget and enforcement status into the agent's LLM context
- **EU AI Act compliance** — on-chain logs satisfy Articles 9, 13, 14, 15 requirements

## Architecture

```
ElizaOS Agent
     │
     ├── SHIELDAI_STATUS provider  →  injects budget/status into LLM context
     │
     ├── CHECK_SPEND_LIMIT action  →  calls SpendGuard.sol before any transfer
     │
     └── LOG_AGENT_ACTION action   →  writes action log on-chain
              │
              ▼
     SpendGuard.sol (Mantle / Arbitrum)
     0x7f875B92c772C48281a901C4BF32b53d6329fadC  ← Mantle Sepolia Testnet
     0xE03C389DF391549E44c2aa807576c9eE2956C2d8  ← Arbitrum One
```

## Installation

```bash
npm install @shieldai-xyz/eliza-plugin
# or
bun add @shieldai-xyz/eliza-plugin
```

## Setup

### 1. Add to your agent

```typescript
import { shieldAIPlugin } from "@shieldai-xyz/eliza-plugin";

const agent = {
  // ...your agent config
  plugins: [shieldAIPlugin],
};
```

### 2. Set environment variables

```env
# Required
SHIELDAI_RPC_URL=https://rpc.sepolia.mantle.xyz
SHIELDAI_CONTRACT_ADDRESS=0x7f875B92c772C48281a901C4BF32b53d6329fadC
SHIELDAI_AGENT_PRIVATE_KEY=0xyour_agent_wallet_private_key

# Optional
SHIELDAI_MAX_SPEND_USD=100          # Max spend per action in USD
SHIELDAI_API_URL=https://api.getshieldai.xyz
```

### 3. That's it

Your agent will now automatically check spend limits before transfers and log all actions on-chain.

## Actions

### `CHECK_SPEND_LIMIT`

Triggered before any spend. Returns `true` if spend is allowed, `false` if blocked.

```typescript
// In your agent action handler:
const allowed = await runtime.useAction("CHECK_SPEND_LIMIT", {
  amountUsd: 250,
});

if (!allowed) {
  // ShieldAI blocked the transaction
  return;
}
// proceed with transfer
```

### `LOG_AGENT_ACTION`

Log any significant action on-chain.

```typescript
await runtime.useAction("LOG_AGENT_ACTION", {
  action: "DAO_VOTE_CAST",
  metadata: { proposalId: "123", vote: "yes" },
});
```

## Provider

`SHIELDAI_STATUS` is automatically injected into every LLM context window, informing the agent of its current budget and enforcement rules:

```
ShieldAI Runtime Security: ACTIVE ✅
Contract: 0x7f875B92...
Max spend per action: $100
Remaining budget: $850
Total actions logged: 42
Before executing any spend, use CHECK_SPEND_LIMIT.
```

## Supported Networks

| Network | Contract Address |
|---------|-----------------|
| Mantle Sepolia Testnet | `0x7f875B92c772C48281a901C4BF32b53d6329fadC` |
| Arbitrum One | `0xE03C389DF391549E44c2aa807576c9eE2956C2d8` |

## Links

- 🌐 Website: [getshieldai.xyz](https://getshieldai.xyz)
- 📦 Core SDK: [@shieldai-xyz/sdk](https://www.npmjs.com/package/@shieldai-xyz/sdk)
- 🐙 GitHub: [shield-xyz-lab/ShieldAi](https://github.com/shield-xyz-lab/ShieldAi)
- 🐦 Twitter: [@ShieldAI2026](https://twitter.com/ShieldAI2026)
- 💬 Contact: contact@getshieldai.xyz

## License

MIT — free to use, fork, and build on.
