import {
  conflict,
  notFound,
  unauthenticated,
  validation,
  type Failure,
} from "../../../shared/result";
import type { Actor } from "../../identity/application/contracts";
import { validateAnswer } from "../domain/application-form";
import { StaleStateError } from "./ending";
import { SUMMARIES } from "./messages";
import type { AdoptionDeps } from "./ports";
import { UUID } from "./queries";

export type SupplyResult = { kind: "ok" } | Failure;

/**
 * UC10. The owner answers on the same application while it is in Needs
 * Information. The answer must name the application's current question (the
 * newest one asked, if it is still unanswered), which is compared under the application lock. The
 * answer is saved, the application returns to Under Review, and the shelter is
 * notified. Any other status, or a question that is not the current one,
 * refuses the write.
 */
export async function supplyInformation(
  deps: AdoptionDeps,
  actor: Actor | null,
  applicationId: string,
  rawAnswer: string,
  questionId: unknown,
): Promise<SupplyResult> {
  if (!actor) return unauthenticated();
  if (actor.role !== "User" || !UUID.test(applicationId)) return notFound();
  const answer = validateAnswer(rawAnswer);
  if (!answer.ok) return validation({ answer: answer.message });

  try {
    return await deps.run(async (tx): Promise<SupplyResult> => {
      const info = await deps.repo.petOf(tx, applicationId);
      if (!info) return notFound();
      const app = await deps.repo.lockById(tx, applicationId);
      if (!app || app.userId !== actor.userId) return notFound();
      if (app.status !== "Needs Information") {
        return conflict("not_awaiting_information", { status: app.status });
      }
      const open = await deps.repo.openInformationRequest(tx, app.id);
      if (!open)
        return conflict("not_awaiting_information", { status: app.status });

      if (
        typeof questionId !== "string" ||
        !UUID.test(questionId) ||
        questionId.toLowerCase() !== open.id
      )
        return conflict("question_changed");

      // Nothing is written before this point. A zero count means the question
      // closed meanwhile, so the whole transaction is rolled back.
      if (
        !(await deps.repo.answerInformationRequest(
          tx,
          app.id,
          open.id,
          answer.value,
        ))
      )
        throw new StaleStateError(app.id);
      const moved = await deps.repo.updateStatus(
        tx,
        app.id,
        "Needs Information",
        "Under Review",
        null,
      );
      if (!moved) throw new StaleStateError(app.id);
      await deps.repo.addEvent(tx, {
        applicationId: app.id,
        actorUserId: actor.userId,
        eventType: "information_provided",
        fromStatus: "Needs Information",
        toStatus: "Under Review",
        reason: null,
      });
      const [pet] = await deps.petSummaries.summaries([app.petId]);
      await deps.notifications.publish(tx, [
        {
          type: "information_provided",
          recipient: { kind: "shelter", shelterId: app.shelterId },
          summary: SUMMARIES.informationProvidedShelter(
            pet?.name ?? "thú cưng",
          ),
          targetType: "adoption_application",
          targetId: app.id,
          dedupeKey: `app:${app.id}:info-answered:${open.id}`,
        },
      ]);
      return { kind: "ok" };
    });
  } catch (error) {
    if (error instanceof StaleStateError) return conflict("stale");
    throw error;
  }
}
