import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getActor } from "../_auth/session";
import { signOutAction } from "../_auth/actions";
import { NavLink } from "../_components/nav-link";
import "./admin.css";

export const metadata = { title: "Quản trị | PawLink" };

/**
 * A separate layout for administrators: no public header or footer. The guard
 * runs here and again in every action, never only in the UI.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=%2Fadmin%2Fusers");
  // A signed-in person who is not an administrator learns nothing about this area.
  if (actor.role !== "Admin") notFound();
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <a className="admin-brand" href="/admin/users">
          pawlink <span>quản trị</span>
        </a>
        <nav aria-label="Quản trị">
          <NavLink href="/admin/users">Người dùng</NavLink>
          <NavLink href="/admin/shelters">Trạm cứu hộ</NavLink>
        </nav>
        <div className="admin-side-foot">
          <p>{actor.displayName}</p>
          <form action={signOutAction}>
            <button type="submit" className="admin-btn">
              Đăng xuất
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="admin-main">
        {children}
      </main>
    </div>
  );
}
