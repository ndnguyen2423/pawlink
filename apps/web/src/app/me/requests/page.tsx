import { redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { listMyApplications } from "../../../modules/adoption/application/queries";
import { adoptionCopy, statusLabel } from "../../../modules/adoption/ui/labels";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { formatDateTime } from "../../_components/format";
import { adoptionDeps } from "../../_composition/adoption";

export const dynamic = "force-dynamic";
export const metadata = { title: `${adoptionCopy.list.title} | PawLink` };

/** UC09: the signed-in User's own adoption requests. */
export default async function MyRequestsPage() {
  const actor = await requireActor("/me/requests");
  if (actor.role === "Staff") redirect("/staff/applications");
  const result = await listMyApplications(adoptionDeps(), actor);
  const items = result.kind === "ok" ? result.items : [];
  const t = adoptionCopy.list;

  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="requests-title">
          <h1 id="requests-title">{t.title}</h1>
          <p className="lead">{t.lead}</p>
          <div className="member-actions">
            <a className="btn primary small" href="/matching">
              Tìm thú bằng AI
            </a>
            <a className="pl-link" href="/me/profile">
              Hồ sơ cá nhân
            </a>
          </div>
        </section>
        {items.length === 0 ? (
          <StateTile
            role="status"
            title={t.emptyTitle}
            actions={
              <Button href="/discover" variant="primary">
                {t.discover}
              </Button>
            }
          >
            {t.emptyBody}
          </StateTile>
        ) : (
          <ul className="notification-list">
            {items.map((item) => (
              <li key={item.id}>
                <Tile>
                  <h2 style={{ fontSize: 24 }}>{item.petName}</h2>
                  <p style={{ margin: "8px 0" }}>
                    <Tag>{statusLabel[item.status]}</Tag>
                  </p>
                  <p className="notification-time">
                    {t.updated}: {formatDateTime(item.updatedAt)}
                  </p>
                  <a className="pl-link" href={`/me/requests/${item.id}`}>
                    {t.open}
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
