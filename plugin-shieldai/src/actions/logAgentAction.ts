import {
  type Action,
  type IAgentRuntime,
  type Memory,
  type State,
  type HandlerCallback,
  logger,
} from "@elizaos/core";
import { ShieldAIService } from "../services/shieldai";

export const logAgentActionAction: Action = {
  name: "LOG_AGENT_ACTION",
  similes: ["RECORD_ACTION", "AUDIT_LOG", "ONCHAIN_LOG", "SHIELD_LOG"],
  description:
    "Logs an agent action on-chain via ShieldAI for immutable audit trail and EU AI Act compliance.",

  validate: async (runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    const service = runtime.getService("shieldai" as any) as ShieldAIService | null;
    return !!service?.getClient();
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

    if (!client) {
      await callback?.({ text: "ShieldAI service is not configured." });
      return false;
    }

    const actionName = (options?.action as string) ?? message.content?.text ?? "unknown";
    const metadata = (options?.metadata as Record<string, unknown>) ?? {};

    logger.info(`[ShieldAI] Logging action on-chain: ${actionName}`);

    try {
      const log = await client.logAction({
        agentId: runtime.agentId,
        action: actionName,
        timestamp: Date.now(),
        metadata,
      });

      await callback?.({
        text: `📋 Action logged on-chain.\nAction: ${actionName}\nTx: ${log.txHash ?? "pending"}`,
      });

      return true;
    } catch (err) {
      logger.error("[ShieldAI] Failed to log action:", err);
      await callback?.({ text: "Failed to log action via ShieldAI: " + String(err) });
      return false;
    }
  },

  examples: [
    [
      {
        name: "{{user1}}",
        content: { text: "Log that I just approved a DAO proposal." },
      },
      {
        name: "{{agent}}",
        content: {
          text: "Recording this action on-chain via ShieldAI for audit trail.",
          actions: ["LOG_AGENT_ACTION"],
        },
      },
    ],
  ],
};
