import { notFound } from "next/navigation";
import { Button } from "@repo/ui/button";
import { TextAreaField } from "@repo/ui/form";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tile } from "@repo/ui/tile";
import { getMyApplication } from "../../../../../modules/adoption/application/queries";
import { isTerminal } from "../../../../../modules/adoption/domain/status";
import {
  adoptionCopy,
  statusLabel,
} from "../../../../../modules/adoption/ui/labels";
import { requireActor } from "../../../../_auth/session";
import { AuthShell } from "../../../../_components/auth-shell";
import { adoptionDeps } from "../../../../_composition/adoption";
import { withdrawAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rút hồ sơ | PawLink" };

/** UC11 confirmation: the impact is explained, the reason is optional, and keeping the application writes nothing. */
export default async function WithdrawPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const actor = await requireActor(`/me/requests/${id}/withdraw`);
  const result = await getMyApplication(adoptionDeps(), actor, id);
  if (result.kind !== "ok") notFound();
  const app = result.application;
  const t = adoptionCopy.withdraw;

  return (
    <AuthShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          {isTerminal(app.status) ? (
            <StateTile
              role="status"
              title={statusLabel[app.status]}
              actions={
                <Button href={`/me/requests/${app.id}`} variant="primary">
                  {t.keep}
                </Button>
              }
            >
              {adoptionCopy.detail.stale(statusLabel[app.status])}
            </StateTile>
          ) : (
            <Tile color="pink" as="section" aria-labelledby="withdraw-title">
              <h1 id="withdraw-title" style={{ fontSize: 32 }}>
                {t.title}: {app.petName}
              </h1>
              <p style={{ margin: "12px 0 20px" }}>{t.impact}</p>
              <form className="pl-form" action={withdrawAction}>
                <input type="hidden" name="applicationId" value={app.id} />
                <TextAreaField
                  id="reason"
                  name="reason"
                  label={t.reason}
                  maxLength={500}
                  rows={3}
                />
                <div className="pl-row">
                  <Button type="submit" variant="primary">
                    {t.confirm}
                  </Button>
                  <Button href={`/me/requests/${app.id}`}>{t.keep}</Button>
                </div>
              </form>
            </Tile>
          )}
        </div>
      </Page>
    </AuthShell>
  );
}
