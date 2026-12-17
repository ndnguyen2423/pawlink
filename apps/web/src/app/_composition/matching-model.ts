import type { Model } from "../../modules/matching/application/match";
import { bedrockModel } from "../../modules/matching/infrastructure/bedrock-model";
import { localModel } from "../../modules/matching/infrastructure/local-model";

type Env = Record<string, string | undefined>;

/**
 * The matching model, chosen once from the server's own configuration
 * (PAW-107). `local` is the default; a request can never select a provider,
 * and there is no fallback from one provider to the other. Only the names of
 * missing settings appear in an error, never a value.
 */
export function selectModel(env: Env = process.env): Model {
  const provider = env.MATCHING_MODEL_PROVIDER?.trim() || "local";
  if (provider === "local") return localModel;
  if (provider === "bedrock") {
    const modelId = env.BEDROCK_MODEL_ID?.trim();
    const region = env.AWS_REGION?.trim();
    const missing = [
      !modelId && "BEDROCK_MODEL_ID",
      !region && "AWS_REGION",
    ].filter(Boolean);
    if (!modelId || !region)
      throw Error(
        `MATCHING_MODEL_PROVIDER=bedrock needs ${missing.join(" and ")}.`,
      );
    return bedrockModel({ modelId, region });
  }
  throw Error("MATCHING_MODEL_PROVIDER must be local or bedrock.");
}
