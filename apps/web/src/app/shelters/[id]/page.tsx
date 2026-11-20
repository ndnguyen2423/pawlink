import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { petCopy } from "../../../modules/pet/ui/labels";
import { PublicShell } from "../../_components/public-chrome";

export const metadata = { title: "Trạm cứu hộ | PawLink" };

// Placeholder owned by the shelter feature (UC06).
export default function ShelterPlaceholder() {
  const t = petCopy.shelterPlaceholder;
  return (
    <PublicShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            tone="butter"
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
