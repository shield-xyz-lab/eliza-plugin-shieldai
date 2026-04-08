import type { Plugin } from "@elizaos/core";
import { checkSpendLimitAction } from "./actions/checkSpendLimit";
import { logAgentActionAction } from "./actions/logAgentAction";
import { shieldStatusProvider } from "./providers/shieldStatus";
import { ShieldAIService } from "./services/shieldai";

export const shieldAIPlugin: Plugin = {
  name: "plugin-shieldai",
  description:
    "Runtime security and spend enforcement for ElizaOS agents. Powered by ShieldAI — getshieldai.xyz",
  actions: [checkSpendLimitAction, logAgentActionAction],
  providers: [shieldStatusProvider],
  services: [new ShieldAIService()],
};

export default shieldAIPlugin;
