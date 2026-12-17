export type PolicyTopic = "adoption" | "intake";

export function validPolicy(
  topic: string,
  content: string,
): topic is PolicyTopic {
  return (
    (topic === "adoption" || topic === "intake") &&
    content.length > 0 &&
    content.length <= 5000 &&
    !content.includes("\u0000")
  );
}
