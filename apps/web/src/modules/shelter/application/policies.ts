import type { TransactionRunner, Tx } from "../../../shared/db/transaction";
import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import { isStaffOf, type Actor } from "../../identity/application/contracts";
import { validShelterId } from "../domain/profile";
import { validPolicy, type PolicyTopic } from "../domain/policy";
import type { ShelterPolicyReader, ShelterPolicy } from "./contracts";

interface PolicyStore extends ShelterPolicyReader {
  lock(tx: Tx, shelterId: string): Promise<boolean>;
  append(
    tx: Tx,
    shelterId: string,
    topic: PolicyTopic,
    version: number,
    content: string,
    actorId: string,
  ): Promise<ShelterPolicy>;
}
export interface PolicyDeps {
  run: TransactionRunner;
  store: PolicyStore;
}
export async function publishedPolicies(
  store: ShelterPolicyReader,
  id: string,
) {
  const [adoption, intake] = await Promise.all([
    store.currentOf(id, "adoption"),
    store.currentOf(id, "intake"),
  ]);
  return { adoption, intake };
}

export async function publishPolicy(
  { run, store }: PolicyDeps,
  actor: Actor | null,
  id: string,
  topic: string,
  expectedId: string,
  raw: string,
): Promise<{ kind: "ok"; policy: ShelterPolicy } | Failure> {
  if (!actor) return unauthenticated();
  if (!validShelterId(id) || !isStaffOf(actor, id)) return notFound();
  const content = raw.trim();
  if (!validPolicy(topic, content))
    return validation({
      content: "Nhập nội dung chính sách từ 1 đến 5.000 ký tự hợp lệ.",
    });
  return run(async (tx) => {
    if (!(await store.lock(tx, id))) return notFound();
    const previous = await store.current(tx, id, topic);
    if ((previous?.versionId ?? "") !== expectedId) return conflict("stale");
    if (previous?.content === content)
      return validation({
        content: "Hãy sửa nội dung trước khi công bố phiên bản mới.",
      });
    const policy = await store.append(
      tx,
      id,
      topic,
      (previous?.version ?? 0) + 1,
      content,
      actor.userId,
    );
    return { kind: "ok" as const, policy };
  });
}
