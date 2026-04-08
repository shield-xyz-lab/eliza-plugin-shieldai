import {
  type Action,
  type IAgentRuntime,
  type Memory,
  type State,
  type HandlerCallback,
  logger,
} from "@elizaos/core";
import { ShieldAIService } from "../services/shieldai";
import type { SpendCheckResult } from "../types";

export const checkSpendLimitAction: Action = {
  name: "CHECK_SPEND_LIMIT",
  similes: [
    "CHECK_BUDGET",
    "VERIFY_SPEND",
    "APPROVE_TRANSACTION",
    "VALIDATE_PAYMENT",
  ],
  description:
    "Checks whether a proposed spend amount is within the agent's on-chain budget before executing any token transfer or payment.",

  validate: async (runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    const service = runtime.getService("shieldai" as any) as ShieldAIService | null;
    if (!service?.getClient()) {
      logger.warn("[ShieldAI] CHECK_SPEND_LIMIT: service not available.");
      return false;
    }
    return true;
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State,
    options: Record<string, unknown>,
    callback?: HandlerCallback
  ): Promise<boolean> => {
    const service = runtime.getService("shieldai" as any) as ShieldAIService;
    const client = service.getClient();
    const config = service.getConfig();

    if (!client) {
      await callback?.({ text: "ShieldAI service is not configured." });
      return false;
    }

    const amountUsd = (options?.amountUsd as number) ?? 0;
    const maxAllowed = config?.maxSpendPerActionUsd ?? Infinity;

    logger.info(`[ShieldAI] Checking spend: $${amountUsd} (limit: $${maxAllowed})`);

    let result: SpendCheckResult;

    try {
      // Call ShieldAI SDK to verify on-chain spend limit
      const onChainCheck = await client.checkSpendLimit({
        amount: amountUsd,
        agentId: runtime.agentId,
      });

      result = {
        allowed: onChainCheck.allowed && amountUsd <= maxAllowed,
        reason: onChainCheck.reason,
        remainingBudget: onChainCheck.remainingBudget,
        txHash: onChainCheck.txHash,
      };
    } catch (err) {
      logger.error("[ShieldAI] Spend check failed:", err);
      result = { allowed: false, reason: "ShieldAI check failed: " + String(err) };
    }

    if (result.allowed) {
      await callback?.({
        text: `✅ ShieldAI approved spend of $${amountUsd}. Remaining budget: $${result.remainingBudget ?? "N/A"}.${result.txHash ? `\nOn-chain log: ${result.txHash}` : ""}`,
      });
    } else {
      await callback?.({
        text: `🛡️ ShieldAI BLOCKED spend of $${amountUsd}. Reason: ${result.reason ?? "Budget exceeded."}`,
      });
    }

    return result.allowed;
  },

  examples: [
    [
      {
        name: "{{user1}}",
        content: { text: "Transfer 500 USDC to the treasury wallet." },
      },
      {
        name: "{{agent}}",
        content: {
          text: "Let me verify this against your ShieldAI spend limit before proceeding.",
          actions: ["CHECK_SPEND_LIMIT"],
        },
      },
    ],
  ],
};
