import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tile } from "@repo/ui/tile";
import { notificationHref } from "../../modules/identity/application/notifications";
import { identityService } from "../../modules/identity/infrastructure";
import { requireActor } from "../_auth/session";
import { AuthShell } from "../_components/auth-shell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Thông báo | PawLink" };

const when = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

/** UC27: the actor's own notifications. Viewing changes no business state. */
export default async function NotificationsPage() {
  const actor = await requireActor("/notifications");
  const items = await identityService().listNotifications(actor);

  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="notifications-title">
          <h1 id="notifications-title">Thông báo</h1>
          <p className="lead">
            Những cập nhật riêng tư về hồ sơ và lịch hẹn của bạn.
          </p>
        </section>
        {items.length === 0 ? (
          <StateTile
            role="status"
            title="Chưa có thông báo nào"
            actions={
              <Button
                href={
                  actor.role === "Staff" ? "/staff/applications" : "/discover"
                }
                variant="primary"
              >
                {actor.role === "Staff"
                  ? "Về không gian trạm"
                  : "Khám phá thú cưng"}
              </Button>
            }
          >
            Khi có cập nhật mới, bạn sẽ thấy chúng ở đây.
          </StateTile>
        ) : (
          <ul className="notification-list">
            {items.map((item) => (
              <li key={item.id}>
                <Tile>
                  <p className="notification-time">
                    {when.format(item.createdAt)}
                  </p>
                  <p className="notification-summary">{item.summary}</p>
                  <a className="pl-link" href={notificationHref(item)}>
                    Xem chi tiết
                  </a>
                </Tile>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </AuthShell>
  );
}
