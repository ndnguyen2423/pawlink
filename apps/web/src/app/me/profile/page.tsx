import { redirect } from "next/navigation";
import { Page } from "@repo/ui/shell";
import { AuthShell } from "../../_components/auth-shell";
import { requireActor } from "../../_auth/session";
import { getPool } from "../../../shared/db/pool";
import { profileStore } from "../../../modules/identity/infrastructure/pg-profile";
import { ownProfile } from "../../../modules/identity/application/profile";
import { ProfileForm } from "./form";
import { PasswordForm } from "./password-form";
import { signOutAction } from "../../_auth/actions";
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
            Quản lý thông tin tài khoản PawLink của bạn. Thông tin trên các đơn
            đã gửi vẫn được giữ nguyên khi bạn đổi tên.
          </p>
          <h2 className="member-subheading">Thông tin tài khoản</h2>
          <ProfileForm profile={profile} />
        </section>
        <section className="member-panel" aria-labelledby="password-heading">
          <h2 id="password-heading" className="member-subheading">
            Đổi mật khẩu
          </h2>
          <p>
            Sau khi đổi, các thiết bị khác đang đăng nhập sẽ bị đăng xuất. Thiết
            bị này vẫn giữ phiên đăng nhập.
          </p>
          <PasswordForm />
        </section>
        <section className="member-panel" aria-labelledby="signout-heading">
          <h2 id="signout-heading" className="member-subheading">
            Đăng xuất
          </h2>
          <p>Kết thúc phiên đăng nhập trên thiết bị này.</p>
          <form action={signOutAction}>
            <button type="submit" className="btn secondary">
              Đăng xuất
            </button>
          </form>
        </section>
      </Page>
    </AuthShell>
  );
}
