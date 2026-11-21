import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { petCopy } from "../../../modules/pet/ui/labels";
import { PublicShell } from "../../_components/public-chrome";

// One neutral page for every missing, malformed or ineligible pet. It must not
// reveal whether the pet exists or why it cannot be shown.
export default function PetUnavailable() {
  const t = petCopy.unavailable;
  return (
    <PublicShell>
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
    </PublicShell>
  );
}
