import { describe, expect, it } from "vitest";
import { localModel } from "../../modules/matching/infrastructure/local-model";
import { selectModel } from "./matching-model";

// PAW-107: the provider comes from the server's configuration only.
describe("selectModel", () => {
  it("uses the local model when nothing is configured", () => {
    expect(selectModel({})).toBe(localModel);
    expect(selectModel({ MATCHING_MODEL_PROVIDER: "" })).toBe(localModel);
    expect(selectModel({ MATCHING_MODEL_PROVIDER: "local" })).toBe(localModel);
  });

  it("builds the hosted model only with a model id and a region", () => {
    const model = selectModel({
      MATCHING_MODEL_PROVIDER: "bedrock",
      BEDROCK_MODEL_ID: "some-model",
      AWS_REGION: "some-region",
    });
    expect(model).not.toBe(localModel);
    expect(typeof model.extract).toBe("function");
    expect(typeof model.explain).toBe("function");
  });

  it("names the missing settings and never prints a value", () => {
    expect(() =>
      selectModel({ MATCHING_MODEL_PROVIDER: "bedrock", AWS_REGION: "x" }),
    ).toThrow("BEDROCK_MODEL_ID");
    expect(() => selectModel({ MATCHING_MODEL_PROVIDER: "bedrock" })).toThrow(
      "BEDROCK_MODEL_ID and AWS_REGION",
    );
    try {
      selectModel({
        MATCHING_MODEL_PROVIDER: "bedrock",
        AWS_REGION: "secret-region",
      });
    } catch (error) {
      expect(String(error)).not.toContain("secret-region");
    }
  });

  it("rejects an unknown provider instead of falling back", () => {
    expect(() => selectModel({ MATCHING_MODEL_PROVIDER: "openai" })).toThrow(
      "must be local or bedrock",
    );
  });
});
