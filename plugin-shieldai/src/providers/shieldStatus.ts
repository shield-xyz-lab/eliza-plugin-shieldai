import { type Provider, type IAgentRuntime, type Memory, type State } from "@elizaos/core";
import { ShieldAIService } from "../services/shieldai";

export const shieldStatusProvider: Provider = {
  name: "SHIELDAI_STATUS",
  description:
    "Injects ShieldAI runtime security context into the agent — current spend budget, enforcement status, and contract address.",

  get: async (runtime: IAgentRuntime, _message: Memory, _state: State): Promise<string> => {
    const service = runtime.getService("shieldai" as any) as ShieldAIService | null;

    if (!service?.getClient()) {
      return "ShieldAI: NOT ACTIVE — configure SHIELDAI_RPC_URL, SHIELDAI_CONTRACT_ADDRESS, and SHIELDAI_AGENT_PRIVATE_KEY.";
    }

    const config = service.getConfig();

    try {
      const status = await service.getClient()!.getStatus({ agentId: runtime.agentId });
      return [
        "ShieldAI Runtime Security: ACTIVE ✅",
        `Contract: ${config?.contractAddress}`,
        `Max spend per action: $${config?.maxSpendPerActionUsd ?? "unlimited"}`,
        `Remaining budget: $${status?.remainingBudget ?? "N/A"}`,
        `Total actions logged: ${status?.totalActionsLogged ?? 0}`,
        "Before executing any spend, use CHECK_SPEND_LIMIT. Log all significant actions with LOG_AGENT_ACTION.",
      ].join("\n");
    } catch {
      return `ShieldAI: ACTIVE (contract: ${config?.contractAddress}) — status fetch failed, enforcement still on.`;
    }
  },
};
