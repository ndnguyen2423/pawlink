import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { identityService } from "../../modules/identity/infrastructure";
import { requireActor } from "../_auth/session";
import { AuthShell } from "../_components/auth-shell";
import { NotificationList } from "../_components/notification-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Thông báo | PawLink" };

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
            Những cập nhật riêng tư về hồ sơ, yêu cầu tiếp nhận và lịch hẹn của
            bạn, kèm bước tiếp theo.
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
          <NotificationList items={items} />
        )}
      </Page>
    </AuthShell>
  );
}
