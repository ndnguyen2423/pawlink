import type { Actor } from "../domain/actor";
import type { NotificationTarget } from "./contracts";

export interface NotificationItem {
  id: string;
  type: string;
  summary: string;
  targetType: NotificationTarget;
  targetId: string;
  recipientKind: "user" | "shelter";
  createdAt: Date;
}

export interface NotificationReader {
  /** Newest first. Users read their own; shelter notifications are limited to the given shelters. */
  list(input: {
    userId: string;
    shelterIds: readonly string[];
    limit: number;
  }): Promise<NotificationItem[]>;
}

export const NOTIFICATION_PAGE_SIZE = 50;

/**
 * UC27. A User sees only notifications addressed to them. Staff see only
 * notifications of shelters in their active memberships, read from the
 * database on every request. Viewing never changes business state.
 */
export async function listNotifications(
  reader: NotificationReader,
  actor: Actor,
): Promise<NotificationItem[]> {
  return reader.list({
    userId: actor.userId,
    shelterIds: actor.role === "Staff" ? actor.shelterIds : [],
    limit: NOTIFICATION_PAGE_SIZE,
  });
}

/**
 * Where a notification leads for this recipient. The target page applies its
 * own authorization, so a revoked actor is blocked there without data.
 */
export function notificationHref(item: NotificationItem): string {
  if (item.targetType === "intake_request") {
    return item.recipientKind === "shelter"
      ? `/staff/intake/${item.targetId}`
      : `/me/intake/${item.targetId}`;
  }
  return item.recipientKind === "shelter"
    ? `/staff/applications/${item.targetId}`
    : `/me/requests/${item.targetId}`;
}
