import { redirect } from "next/navigation";
import { Page } from "@repo/ui/shell";
import { AuthShell } from "../../_components/auth-shell";
import { requireActor } from "../../_auth/session";
import { getPool } from "../../../shared/db/pool";
import { profileStore } from "../../../modules/identity/infrastructure/pg-profile";
import { ownProfile } from "../../../modules/identity/application/profile";
import { ProfileForm } from "./form";
import "../../_components/member.css";
export const metadata = { title: "Hồ sơ cá nhân | PawLink" };
export default async function ProfilePage() {
  const actor = await requireActor("/me/profile");
  const profile = await ownProfile(profileStore(getPool()), actor);
  if (!profile) redirect("/discover");
  return (
    <AuthShell>
      <Page>
        <section className="member-panel" aria-labelledby="profile-heading">
          <a className="pl-link" href="/me/requests">
            ← Đơn của tôi
          </a>
          <h1 id="profile-heading">Hồ sơ cá nhân</h1>
          <p>
            Tên hiển thị dùng cho tài khoản PawLink. Thông tin trên các đơn đã
            gửi vẫn được giữ nguyên.
          </p>
          <ProfileForm profile={profile} />
        </section>
      </Page>
    </AuthShell>
  );
}
