import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { AuthShell } from "../../../_components/auth-shell";

// One neutral page for a missing record, another shelter's record, and a malformed link.
export default function StaffApplicationNotFound() {
  return (
    <AuthShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            title="Không tìm thấy hồ sơ"
            actions={
              <Button href="/staff/applications" variant="primary">
                Về danh sách hồ sơ
              </Button>
            }
          >
            Đường dẫn này không còn khả dụng hoặc bạn không có quyền xem.
          </StateTile>
        </div>
      </Page>
    </AuthShell>
  );
}
