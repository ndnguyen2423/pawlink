import { isUniqueViolation } from "../../../shared/db/transaction";
import {
  conflict,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import { validateApplicationForm } from "../domain/application-form";
import { SUMMARIES } from "./messages";
import type { AdoptionDeps } from "./ports";

export interface SubmitInput {
  petId: string;
  /** The policy version the applicant read and acknowledged. */
  policyVersionId: string;
  /** Untrusted form content. */
  raw: Record<string, unknown>;
}

export type SubmitResult = { kind: "ok"; applicationId: string } | Failure;

const text = (v: unknown) => (typeof v === "string" ? v : "");

const ACTIVE_INDEX = "adoption_one_active_per_user_pet";

/**
 * UC08. Rechecks, at write time, the session, the required fields, the pet's
 * eligibility, the acknowledged policy version, and the one-active-application
 * rule, then saves Submitted. Submitting never changes the pet or any other
 * application (BR02, BR03, AC03, AC04).
 */
export async function submitApplication(
  deps: AdoptionDeps,
  actor: Actor | null,
  input: SubmitInput,
): Promise<SubmitResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User") return conflict("not_a_user");

  const checked = validateApplicationForm({
    contactName: text(input.raw.contactName),
    contactPhone: text(input.raw.contactPhone),
    contactAddress: text(input.raw.contactAddress),
    housingType: text(input.raw.housingType),
    housingNotes: text(input.raw.housingNotes),
    experience: text(input.raw.experience),
    carePlan: text(input.raw.carePlan),
    acknowledged: input.raw.acknowledged === "yes",
  });
  if (!checked.ok) return validation(checked.fields);

  try {
    return await deps.run(async (tx): Promise<SubmitResult> => {
      const pet = await deps.pets.lockForApplication(tx, input.petId);
      if (!pet || !pet.openToApplications) return conflict("pet_unavailable");

      const policy = await deps.policies.current(tx, pet.shelterId);
      if (!policy) return conflict("no_policy");
      if (policy.versionId !== input.policyVersionId)
        return conflict("policy_changed");

      const existing = await deps.repo.existingActiveId(
        tx,
        actor.userId,
        input.petId,
      );
      if (existing) return conflict("duplicate", { existingId: existing });

      const now = deps.clock.now();
      const applicationId = await deps.repo.insert(tx, {
        userId: actor.userId,
        petId: input.petId,
        shelterId: pet.shelterId,
        ...checked.value,
        policyVersionId: policy.versionId,
        policySnapshot: policy.content,
        acknowledgedAt: now,
      });
      await deps.repo.addEvent(tx, {
        applicationId,
        actorUserId: actor.userId,
        eventType: "submitted",
        fromStatus: null,
        toStatus: "Submitted",
        reason: null,
      });
      await deps.notifications.publish(tx, [
        {
          type: "application_submitted",
          recipient: { kind: "shelter", shelterId: pet.shelterId },
          summary: SUMMARIES.submittedShelter(pet.name),
          targetType: "adoption_application",
          targetId: applicationId,
          dedupeKey: `app:${applicationId}:submitted`,
        },
      ]);
      return { kind: "ok", applicationId };
    });
  } catch (error) {
    // A concurrent identical submission (for example a double click) lost the race.
    if (isUniqueViolation(error, ACTIVE_INDEX)) {
      const existingId = await deps.run((tx) =>
        deps.repo.existingActiveId(tx, actor.userId, input.petId),
      );
      return conflict("duplicate", existingId ? { existingId } : undefined);
    }
    throw error;
  }
}
