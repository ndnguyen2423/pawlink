import { getActor } from "../../_auth/session";
import { listAccounts } from "../../../modules/identity/application/admin-accounts";
import { listShelters } from "../../../modules/shelter/application/admin-shelters";
import { accounts, shelters } from "../../_composition/admin";
import { createShelterAction, renameShelterAction } from "../actions";
import { notices } from "../notice";

export const dynamic = "force-dynamic";

export default async function AdminShelters({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const actor = await getActor();
  const [list, users] = await Promise.all([
    listShelters(shelters(), actor),
    listAccounts(accounts(), actor),
  ]);
  if (!list || !users) return null;
  const { notice: code } = await searchParams;
  const notice = code ? notices[code] : undefined;
  return (
    <>
      <h1>Trạm cứu hộ</h1>
      {notice && (
        <p role="status" className={notice.ok ? "admin-ok" : "admin-bad"}>
          {notice.text}
        </p>
      )}

      <section className="admin-card">
        <h2>Thêm trạm</h2>
        <form action={createShelterAction} className="admin-form">
          <label>
            Tên trạm
            <input name="name" required maxLength={120} />
          </label>
          <button type="submit" className="admin-btn primary">
            Thêm trạm
          </button>
        </form>
        <p className="admin-muted">
          Trạm mới chưa có chính sách nhận nuôi hay tiếp nhận. Nhân viên của
          trạm sẽ bổ sung trong không gian trạm.
        </p>
      </section>

      <section className="admin-card">
        <p className="admin-muted">{list.length} trạm</p>
        <div className="admin-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên trạm</th>
                <th>Liên hệ công khai</th>
                <th>Nhân viên</th>
                <th>Đổi tên</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const staff = users.filter(
                  (u) => u.role === "Staff" && u.shelterIds.includes(s.id),
                );
                return (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <br />
                      <span className="admin-muted">
                        {s.acceptsIntake
                          ? "Đang nhận tiếp nhận"
                          : "Tạm ngừng tiếp nhận"}
                      </span>
                    </td>
                    <td>
                      {[s.phone, s.email, s.address]
                        .filter(Boolean)
                        .join(" · ") || (
                        <span className="admin-muted">Chưa có</span>
                      )}
                    </td>
                    <td>
                      {staff.length ? (
                        staff.map((u) => (
                          <div key={u.id}>
                            {u.displayName}{" "}
                            <span className="admin-muted">{u.email}</span>
                            {u.status === "Disabled" && (
                              <span className="admin-tag off">Đã khóa</span>
                            )}
                          </div>
                        ))
                      ) : (
                        <span className="admin-muted">Chưa có nhân viên</span>
                      )}
                    </td>
                    <td>
                      <form
                        action={renameShelterAction}
                        className="admin-inline"
                      >
                        <input type="hidden" name="id" value={s.id} />
                        <input
                          name="name"
                          defaultValue={s.name}
                          required
                          maxLength={120}
                          aria-label={`Tên mới của ${s.name}`}
                        />
                        <button type="submit" className="admin-btn">
                          Lưu
                        </button>
                      </form>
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
