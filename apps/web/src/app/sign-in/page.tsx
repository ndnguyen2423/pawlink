import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { petCopy } from "../../modules/pet/ui/labels";
import { safeNextPath } from "../../shared/safe-redirect";
import { PublicShell } from "../_components/public-chrome";

export const metadata = { title: "Đăng nhập | PawLink" };

// Placeholder owned by the identity feature (UC02). It only proves that a guest
// who selects Apply is sent here and can return to where they came from.
export default async function SignInPlaceholder({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const target = safeNextPath(Array.isArray(next) ? next[0] : next);
  const t = petCopy.signIn;
  return (
    <PublicShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            tone="butter"
            title={t.title}
            actions={
              <Button href={target} variant="primary">
                {t.continue}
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
