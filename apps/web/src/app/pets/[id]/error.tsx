"use client";

import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { petCopy } from "../../../modules/pet/ui/labels";
import { PublicShell } from "../../_components/public-chrome";

// A read failure is not "unavailable": offer a retry and a way back.
export default function PetError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const t = petCopy.error;
  return (
    <PublicShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            role="alert"
            tone="pink"
            title={t.title}
            actions={
              <>
                <Button variant="primary" onClick={() => reset()}>
                  {t.retry}
                </Button>
                <Button href="/discover">{t.back}</Button>
              </>
            }
          >
            {t.body}
          </StateTile>
        </div>
      </Page>
    </PublicShell>
  );
}
