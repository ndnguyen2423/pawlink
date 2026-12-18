import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import {
  ACTOR_LABEL,
  describeNotification,
} from "../../modules/identity/application/notification-description";
import {
  notificationHref,
  type NotificationItem,
} from "../../modules/identity/application/notifications";

const when = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

/**
 * UC27: what happened, the new status, who has to act and the next step. A
 * type without a description still shows its summary and link.
 */
export function NotificationList({ items }: { items: NotificationItem[] }) {
  return (
    <ul className="notification-list">
      {items.map((item) => {
        const desc = describeNotification(item.type, item.recipientKind);
        return (
          <li key={item.id}>
            <Tile>
              <p className="notification-time">{when.format(item.createdAt)}</p>
              {desc ? (
                <>
                  <h2 className="notification-status" style={{ fontSize: 20 }}>
                    {desc.status}
                  </h2>
                  <p style={{ margin: "8px 0" }}>
                    <Tag>{ACTOR_LABEL[desc.actor]}</Tag>
                  </p>
                </>
              ) : null}
              <p className="notification-summary">{item.summary}</p>
              {desc ? (
                <p className="notification-next">
                  <strong>Bước tiếp theo:</strong> {desc.next}
                </p>
              ) : null}
              <a className="pl-link" href={notificationHref(item)}>
                Xem chi tiết
              </a>
            </Tile>
          </li>
        );
      })}
    </ul>
  );
}
