import { notFound, redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tile } from "@repo/ui/tile";
import { TextAreaField } from "@repo/ui/form";
import {
  creationShelters,
  openRecord,
} from "../../../../modules/pet/application/records";
import { isPubliclyVisible } from "../../../../modules/pet/domain/public-pet";
import { requireActor } from "../../../_auth/session";
import { AuthShell } from "../../../_components/auth-shell";
import { buildRecordDeps } from "../../../_composition/pet";
import { Editor } from "../editor";
import { PetStatus } from "../status";
import { setAvailabilityAction, listingAction } from "../actions";
import "./editor.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hồ sơ nội bộ | PawLink" };

const messages = new Map([
  ["saved", "Đã lưu hồ sơ."],
  ["listing", "Đã cập nhật tin đăng."],
  ["invalid", "Kiểm tra tên, loài và trạng thái tin trước khi đăng."],
  ["availability", "Đã cập nhật tình trạng."],
  [
    "stale",
    "Không thể lưu thao tác này. Đã tải lại hồ sơ mới nhất, vui lòng kiểm tra trước khi thử lại.",
  ],
  ["reason", "Cần ghi lý do hợp lệ, tối đa 500 ký tự."],
]);

export default async function RecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const actor = await requireActor(`/staff/pets/${id}`);
  const { store } = buildRecordDeps();
  const pet = id === "new" ? null : await openRecord(store, actor, id);
  if (!pet && id !== "new") notFound();
  const shelters = pet ? [] : await creationShelters(store, actor);
  if (!pet && !shelters.length) redirect("/staff/no-access");
  const notice = messages.get((await searchParams).notice ?? "");
  const held = pet?.availability === "On Hold";
  const ready = pet?.availability === "Not Ready";
  return (
    <AuthShell>
      <Page>
        <a className="detail-back" href="/staff/pets">
          ← Hồ sơ thú cưng
        </a>
        <section className="public-head">
          <p className="eyebrow">Hồ sơ nội bộ</p>
          <h1 style={{ overflowWrap: "anywhere" }}>
            {pet ? pet.name || "Chưa đặt tên" : "Tạo hồ sơ thú cưng"}
          </h1>
          {pet ? (
            <PetStatus pet={pet} />
          ) : (
            <p>
              Hồ sơ mới được lưu ở trạng thái bản nháp và chưa sẵn sàng nhận
              nuôi.
            </p>
          )}
          {notice ? (
            <p role="status" className="pl-message">
              {notice}
            </p>
          ) : null}
        </section>
        <div className="pet-workspace">
          <Tile as="section">
            <h2>Thông tin thú cưng</h2>
            <p>
              Lưu thông tin và ảnh trước khi thay đổi tình trạng hoặc tin đăng.
            </p>
            {pet?.needsCopyReview ? (
              <p className="pl-message" role="status">
                Hồ sơ có nội dung trùng với đơn tiếp nhận. Hãy kiểm tra và lưu
                thông tin công khai trước khi đăng tin.
                {pet.listingStatus === "Published" &&
                pet.availability === "Available"
                  ? " Tin tạm thời không hiển thị và sẽ hiện lại khi lưu. Nếu muốn giữ riêng, hãy ẩn tin trước."
                  : null}
              </p>
            ) : pet && !pet.name ? (
              <p className="pl-message">
                Đặt tên công khai và lưu hồ sơ trước khi đăng tin. Không sao
                chép thông tin riêng từ đơn tiếp nhận.
              </p>
            ) : null}
            <Editor pet={pet} shelters={shelters} />
          </Tile>
          {pet ? (
            <aside className="pl-stack-lg">
              <Tile color="mint">
                <h2>Tin nhận nuôi</h2>
                <p>
                  {pet.listingStatus === "Published"
                    ? pet.availability === "Available"
                      ? "Ẩn tin sẽ giữ nguyên các đơn đã nộp."
                      : "Tin đã đăng nhưng bé chưa sẵn sàng nên khách không xem được."
                    : "Đăng tin không thay đổi tình trạng nhận nuôi."}
                </p>
                <form className="pl-form" action={listingAction}>
                  <input type="hidden" name="petId" value={pet.id} />
                  <input type="hidden" name="version" value={pet.version} />
                  {pet.listingStatus === "Published" ? (
                    <Button type="submit" name="target" value="Hidden">
                      Ẩn tin
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="primary"
                      name="target"
                      value="Published"
                      disabled={pet.needsCopyReview || !pet.name.trim()}
                    >
                      Đăng tin
                    </Button>
                  )}
                  {pet.listingStatus !== "Draft" ? (
                    <Button type="submit" name="target" value="Draft">
                      Chuyển về bản nháp
                    </Button>
                  ) : null}
                </form>
              </Tile>
              <Tile color="butter">
                <h2>Tình trạng nhận nuôi</h2>
                {pet.availability === "Adopted" ? (
                  <p>Bé đã được nhận nuôi. Không thể đổi tình trạng.</p>
                ) : (
                  <form className="pl-form" action={setAvailabilityAction}>
                    <input type="hidden" name="petId" value={pet.id} />
                    <input type="hidden" name="version" value={pet.version} />
                    <input
                      type="hidden"
                      name="target"
                      value={ready ? "Available" : "Not Ready"}
                    />
                    {held ? (
                      <>
                        <p>
                          Thao tác này đóng mọi đơn nhận nuôi đang hoạt động,
                          hủy lịch liên quan và thông báo cho người nộp đơn.
                        </p>
                        <TextAreaField
                          id="reason"
                          name="reason"
                          required
                          maxLength={500}
                          rows={3}
                          label="Lý do nội bộ"
                        />
                      </>
                    ) : (
                      <p>
                        {ready
                          ? "Bé chỉ hiện công khai khi tin đã đăng."
                          : "Chuyển sang chưa sẵn sàng sẽ gỡ bé khỏi kết quả công khai."}
                      </p>
                    )}
                    <Button type="submit">
                      {ready
                        ? "Đặt sẵn sàng"
                        : held
                          ? "Đóng đơn và đặt chưa sẵn sàng"
                          : "Đặt chưa sẵn sàng"}
                    </Button>
                  </form>
                )}
              </Tile>
              {isPubliclyVisible(pet) ? (
                <Button href={`/pets/${pet.id}`}>Xem trang công khai</Button>
              ) : null}
            </aside>
          ) : null}
        </div>
      </Page>
    </AuthShell>
  );
}
