import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import { hasWorkspace, type Actor } from "../../identity/application/contracts";
import { isPubliclyVisible } from "../domain/public-pet";
import { SPECIES } from "../domain/values";
import { validId, type RecordDeps, type Version } from "./records";

export async function changeListing(
  deps: RecordDeps,
  actor: Actor | null,
  pet: Version,
  target: string,
): Promise<Failure | { kind: "ok"; visible: boolean }> {
  if (!actor) return unauthenticated();
  if (!hasWorkspace(actor) || !validId(pet.id)) return notFound();
  return deps.run(async (tx) => {
    const current = await deps.store.lock(tx, pet.id, actor.shelterIds);
    if (!current) return notFound();
    if (current.version !== pet.version) return conflict("stale");
    if (target !== "Draft" && target !== "Hidden" && target !== "Published")
      return validation({ target: "Chọn trạng thái tin hợp lệ." });
    if (
      target === "Published" &&
      (current.needsCopyReview ||
        !current.name.trim() ||
        !SPECIES.includes(current.species))
    )
      return validation({ record: "Bổ sung tên và loài trước khi đăng tin." });
    if (current.listingStatus !== target)
      await deps.store.publish(tx, pet.id, target);
    return {
      kind: "ok" as const,
      visible: isPubliclyVisible({
        availability: current.availability,
        listingStatus: target,
      }),
    };
  });
}
