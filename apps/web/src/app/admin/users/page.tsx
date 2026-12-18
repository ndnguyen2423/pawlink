import { getActor } from "../../_auth/session";
import { listAccounts } from "../../../modules/identity/application/admin-accounts";
import { listShelters } from "../../../modules/shelter/application/admin-shelters";
import { accounts, shelters } from "../../_composition/admin";
import {
  assignStaffAction,
  createStaffAction,
  revokeStaffAction,
  setStatusAction,
} from "../actions";
import { notices } from "../notice";

export const dynamic = "force-dynamic";

const roleLabel = { User: "Người dùng", Staff: "Nhân viên", Admin: "Quản trị" };

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; q?: string }>;
}) {
  const actor = await getActor();
  const [users, shelterList] = await Promise.all([
    listAccounts(accounts(), actor),
    listShelters(shelters(), actor),
  ]);
  if (!users || !shelterList) return null;
  const { notice: code, q = "" } = await searchParams;
  const notice = code ? notices[code] : undefined;
  const needle = q.trim().toLowerCase();
  const rows = needle
    ? users.filter(
        (u) =>
          u.email.toLowerCase().includes(needle) ||
          u.displayName.toLowerCase().includes(needle),
      )
    : users;
  const shelterName = new Map(shelterList.map((s) => [s.id, s.name]));
  return (
    <>
      <h1>Người dùng</h1>
      {notice && (
        <p role="status" className={notice.ok ? "admin-ok" : "admin-bad"}>
          {notice.text}
        </p>
      )}

      <section className="admin-card">
        <h2>Tạo tài khoản nhân viên</h2>
        <form action={createStaffAction} className="admin-form">
          <label>
            Email
            <input name="email" type="email" required maxLength={254} />
          </label>
          <label>
            Tên hiển thị
            <input name="displayName" required maxLength={100} />
          </label>
          <label>
            Mật khẩu (8–128 ký tự)
            <input
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
            />
          </label>
          <label>
            Trạm
            <select name="shelterId" required defaultValue="">
              <option value="" disabled>
                Chọn trạm
              </option>
              {shelterList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="admin-btn primary">
            Tạo tài khoản
          </button>
        </form>
      </section>

      <section className="admin-card">
        <form className="admin-search" method="get">
          <input
            name="q"
            defaultValue={q}
            placeholder="Tìm theo tên hoặc email"
            aria-label="Tìm người dùng"
          />
          <button type="submit" className="admin-btn">
            Tìm
          </button>
        </form>
        <p className="admin-muted">
          {rows.length} / {users.length} tài khoản
        </p>
        <div className="admin-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tài khoản</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Trạm</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => {
                const mine = u.shelterIds.filter((id) => shelterName.has(id));
                const free = shelterList.filter(
                  (s) => !u.shelterIds.includes(s.id),
                );
                const editable = u.role !== "Admin" && u.id !== actor?.userId;
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.displayName}</strong>
                      <br />
                      <span className="admin-muted">{u.email}</span>
                    </td>
                    <td>{roleLabel[u.role]}</td>
                    <td>
                      <span
                        className={`admin-tag ${u.status === "Active" ? "on" : "off"}`}
                      >
                        {u.status === "Active" ? "Hoạt động" : "Đã khóa"}
                      </span>
                    </td>
                    <td>
                      {u.role !== "Staff" ? (
                        <span className="admin-muted">—</span>
                      ) : (
                        <>
                          {!mine.length && (
                            <span className="admin-muted">Chưa có trạm</span>
                          )}
                          {mine.map((id) => (
                            <form
                              key={id}
                              action={revokeStaffAction}
                              className="admin-inline"
                            >
                              <input type="hidden" name="userId" value={u.id} />
                              <input
                                type="hidden"
                                name="shelterId"
                                value={id}
                              />
                              {shelterName.get(id)}
                              <button
                                type="submit"
                                className="admin-link"
                                aria-label={`Thu hồi ${u.displayName} khỏi ${shelterName.get(id)}`}
                              >
                                Thu hồi
                              </button>
                            </form>
                          ))}
                          {free.length > 0 && (
                            <form
                              action={assignStaffAction}
                              className="admin-inline"
                            >
                              <input type="hidden" name="userId" value={u.id} />
                              <select
                                name="shelterId"
                                aria-label={`Thêm ${u.displayName} vào trạm`}
                                defaultValue={free[0]!.id}
                              >
                                {free.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                              </select>
                              <button type="submit" className="admin-btn">
                                Thêm
                              </button>
                            </form>
                          )}
                        </>
                      )}
                    </td>
                    <td>
                      {editable ? (
                        <form action={setStatusAction}>
                          <input type="hidden" name="userId" value={u.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={
                              u.status === "Active" ? "Disabled" : "Active"
                            }
                          />
                          <button type="submit" className="admin-btn">
                            {u.status === "Active" ? "Khóa" : "Mở khóa"}
                          </button>
                        </form>
                      ) : (
                        <span className="admin-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
