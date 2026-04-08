export interface ShieldAIConfig {
  /** RPC URL for the chain where SpendGuard.sol is deployed */
  rpcUrl: string;
  /** SpendGuard contract address */
  contractAddress: string;
  /** Private key of the agent wallet (used to sign on-chain logs) */
  agentPrivateKey: string;
  /** ShieldAI API endpoint (default: https://api.getshieldai.xyz) */
  apiUrl?: string;
  /** Max spend per action in USD — enforced before any token transfer */
  maxSpendPerActionUsd?: number;
}

export interface SpendCheckResult {
  allowed: boolean;
  reason?: string;
  remainingBudget?: number;
  txHash?: string;
}

export interface ActionLog {
  agentId: string;
  action: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
  txHash?: string;
}
