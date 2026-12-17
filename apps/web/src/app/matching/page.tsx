import { redirect } from "next/navigation";
import { Page } from "@repo/ui/shell";
import { AuthShell } from "../_components/auth-shell";
import { requireActor } from "../_auth/session";
import { MatchingForm } from "./form";
import "../_components/member.css";
export const metadata = { title: "Gợi ý thú cưng | PawLink" };
export default async function MatchingPage() {
  const actor = await requireActor("/matching");
  if (actor.role !== "User") redirect("/discover");
  return (
    <AuthShell>
      <Page>
        <section className="member-panel" aria-labelledby="match-heading">
          <a className="pl-link" href="/me/profile">
            Hồ sơ cá nhân
          </a>
          <h1 id="match-heading">Bé nào hợp với bạn?</h1>
          <p>
            Mô tả điều bạn cần và điều bạn thích. AI sẽ đối chiếu với hồ sơ các
            bé đang chờ nhận nuôi.
          </p>
          <MatchingForm />
        </section>
      </Page>
    </AuthShell>
  );
}
