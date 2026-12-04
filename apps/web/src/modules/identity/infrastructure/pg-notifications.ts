import type pg from "pg";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type {
  NotificationEvent,
  NotificationPort,
} from "../application/contracts";
import type {
  NotificationItem,
  NotificationReader,
} from "../application/notifications";

export class PgNotificationPublisher implements NotificationPort {
  async publish(tx: Tx, events: readonly NotificationEvent[]): Promise<void> {
    const client = clientOf(tx);
    for (const event of events) {
      const userId =
        event.recipient.kind === "user" ? event.recipient.userId : null;
      const shelterId =
        event.recipient.kind === "shelter" ? event.recipient.shelterId : null;
      // The unique index on (dedupe_key, recipient) makes a repeated event a no-op.
      await client.query(
        `INSERT INTO notifications
           (recipient_user_id, recipient_shelter_id, type, summary, target_type, target_id, dedupe_key)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT DO NOTHING`,
        [
          userId,
          shelterId,
          event.type,
          event.summary,
          event.targetType,
          event.targetId,
          event.dedupeKey,
        ],
      );
    }
  }
}

interface Row {
  id: string;
  type: string;
  summary: string;
  target_type: NotificationItem["targetType"];
  target_id: string;
  recipient_user_id: string | null;
  created_at: Date;
}

export class PgNotificationReader implements NotificationReader {
  constructor(private readonly pool: pg.Pool) {}

  async list(input: {
    userId: string;
    shelterIds: readonly string[];
    limit: number;
  }): Promise<NotificationItem[]> {
    const r = await this.pool.query<Row>(
      `SELECT id, type, summary, target_type, target_id, recipient_user_id, created_at
         FROM notifications
        WHERE recipient_user_id = $1
           OR (recipient_shelter_id IS NOT NULL AND recipient_shelter_id = ANY($2::uuid[]))
        ORDER BY created_at DESC, id DESC
        LIMIT $3`,
      [input.userId, input.shelterIds, input.limit],
    );
    return r.rows.map((row) => ({
      id: row.id,
      type: row.type,
      summary: row.summary,
      targetType: row.target_type,
      targetId: row.target_id,
      recipientKind: row.recipient_user_id ? "user" : "shelter",
      createdAt: row.created_at,
    }));
  }
}
