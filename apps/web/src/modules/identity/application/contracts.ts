import type { Tx } from "../../../shared/db/transaction";

// The acting person and the scope helpers are part of the stable identity contract.
export type { Actor, Role } from "../domain/actor";
export { hasWorkspace, isAdmin, isStaffOf } from "../domain/actor";

/**
 * Stable contract other contexts use to notify people (UC27, D6-A).
 * Notifications are written inside the caller's transaction, so a committed
 * business change always has its notifications and a rolled-back one has none.
 */
export type NotificationRecipient =
  { kind: "user"; userId: string } | { kind: "shelter"; shelterId: string };

export type NotificationTarget = "adoption_application" | "intake_request";

export interface NotificationEvent {
  /** A short event name such as `application_submitted`. */
  type: string;
  recipient: NotificationRecipient;
  /** Generic text for the recipient. Never names another applicant. */
  summary: string;
  targetType: NotificationTarget;
  targetId: string;
  /**
   * Identifies the business event for this recipient. The same key never
   * creates a second notification, so repeated or concurrent requests that
   * reach the same event notify once.
   */
  dedupeKey: string;
}

export interface NotificationPort {
  publish(tx: Tx, events: readonly NotificationEvent[]): Promise<void>;
}
