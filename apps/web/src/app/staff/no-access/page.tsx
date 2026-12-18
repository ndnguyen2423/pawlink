import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { staffCopy } from "../../../modules/adoption/ui/staff-copy";
import { AuthShell } from "../../_components/auth-shell";

export const dynamic = "force-dynamic";
export const metadata = { title: `${staffCopy.noAccess.title} | PawLink` };

// UC02 A3: no authorised shelter, so no shelter data is returned.
export default function NoAccessPage() {
  return (
    <AuthShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            tone="butter"
            title={staffCopy.noAccess.title}
            actions={
              <Button href="/" variant="primary">
                Về trang chủ
              </Button>
            }
          >
            {staffCopy.noAccess.body}
          </StateTile>
        </div>
      </Page>
    </AuthShell>
  );
}
