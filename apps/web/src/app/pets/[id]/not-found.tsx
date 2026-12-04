import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { petCopy } from "../../../modules/pet/ui/labels";
import { AuthShell } from "../../_components/auth-shell";

// One neutral page for every missing, malformed or ineligible pet. It must not
// reveal whether the pet exists or why it cannot be shown.
export default function PetUnavailable() {
  const t = petCopy.unavailable;
  return (
    <AuthShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            title={t.title}
            actions={
              <Button href="/discover" variant="primary">
                {t.back}
              </Button>
            }
          >
            {t.body}
          </StateTile>
        </div>
      </Page>
    </AuthShell>
  );
}
