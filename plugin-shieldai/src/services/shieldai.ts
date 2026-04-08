import { Service, ServiceType, type IAgentRuntime, logger } from "@elizaos/core";
import ShieldAI from "@shieldai-xyz/sdk";
import type { ShieldAIConfig } from "../types";

export class ShieldAIService extends Service {
  static serviceType: ServiceType = "shieldai" as ServiceType;
  capabilityDescription =
    "Provides runtime spend enforcement and action logging for AI agents via ShieldAI.";

  private client: InstanceType<typeof ShieldAI> | null = null;
  private config: ShieldAIConfig | null = null;

  async initialize(runtime: IAgentRuntime): Promise<void> {
    const rpcUrl = runtime.getSetting("SHIELDAI_RPC_URL");
    const contractAddress = runtime.getSetting("SHIELDAI_CONTRACT_ADDRESS");
    const agentPrivateKey = runtime.getSetting("SHIELDAI_AGENT_PRIVATE_KEY");
    const apiUrl = runtime.getSetting("SHIELDAI_API_URL") ?? "https://api.getshieldai.xyz";
    const maxSpend = runtime.getSetting("SHIELDAI_MAX_SPEND_USD");

    if (!rpcUrl || !contractAddress || !agentPrivateKey) {
      logger.warn(
        "[ShieldAI] Missing required config. Set SHIELDAI_RPC_URL, SHIELDAI_CONTRACT_ADDRESS, SHIELDAI_AGENT_PRIVATE_KEY."
      );
      return;
    }

    this.config = {
      rpcUrl,
      contractAddress,
      agentPrivateKey,
      apiUrl,
      maxSpendPerActionUsd: maxSpend ? parseFloat(maxSpend) : undefined,
    };

    this.client = new ShieldAI({
      rpcUrl: this.config.rpcUrl,
      contractAddress: this.config.contractAddress,
      privateKey: this.config.agentPrivateKey,
    });

    logger.info("[ShieldAI] Service initialized. Contract: " + contractAddress);
  }

  getClient(): InstanceType<typeof ShieldAI> | null {
    return this.client;
  }

  getConfig(): ShieldAIConfig | null {
    return this.config;
  }

  static async stop(_runtime: IAgentRuntime): Promise<void> {
    logger.info("[ShieldAI] Service stopped.");
  }
}
