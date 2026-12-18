import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AppointmentItem } from "../../modules/appointment/application/queries";
import { allowedActions } from "../../modules/appointment/domain/appointment";
import { AppointmentPanel } from "./appointment-panel";

const item = (o: Partial<AppointmentItem>): AppointmentItem => ({
  id: "a1000000-0000-4000-8000-000000000001",
  adoptionApplicationId: "b1",
  intakeRequestId: null,
  requestId: "b1",
  ownerUserId: "u",
  shelterId: "s",
  type: "Adoption Visit",
  status: "Pending Confirmation",
  proposedByUserId: "x",
  proposedByRole: "Staff",
  startsAt: new Date("2030-02-01T03:00:00Z"),
  location: "Cổng trạm",
  replacesAppointmentId: null,
  reason: null,
  absentParty: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  history: [],
  startsAtText: "01 thg 2, 2030 10:00 (GMT+7)",
  startsAtFields: { date: "2030-02-01", time: "10:00" },
  actions: [],
  viewer: "User",
  ...o,
});

const render = (items: AppointmentItem[], extra: object = {}) =>
  renderToStaticMarkup(
    <AppointmentPanel
      items={items}
      offered={["Adoption Visit"]}
      kind="adoption"
      requestId="b1"
      returnTo="/me/requests/b1"
      zone="Asia/Ho_Chi_Minh"
      {...extra}
    />,
  );

describe("AppointmentPanel", () => {
  it("shows the time with the shelter zone and the empty state", () => {
    expect(render([item({ actions: [] })])).toContain("GMT+7");
    expect(render([])).toContain("Chưa có lịch hẹn nào.");
  });

  it("offers confirm, decline, counter and cancel to the recipient of a pending proposal", () => {
    const html = render([
      item({
        actions: allowedActions("Pending Confirmation", "User", "Staff"),
      }),
    ]);
    for (const text of [
      "Xác nhận",
      "Từ chối",
      "Đề xuất giờ khác",
      "Huỷ lịch hẹn",
    ])
      expect(html).toContain(text);
    expect(html).not.toContain("Ghi nhận vắng mặt");
  });

  it("offers the proposer of a pending proposal only cancel", () => {
    const html = render([
      item({
        viewer: "Staff",
        actions: allowedActions("Pending Confirmation", "Staff", "Staff"),
      }),
    ]);
    expect(html).toContain("Huỷ lịch hẹn");
    expect(html).not.toContain(">Xác nhận<");
    expect(html).not.toContain("Từ chối");
  });

  it("offers Staff the outcome and no-show on a Confirmed visit, and the User only reschedule and cancel", () => {
    const staff = render([
      item({
        status: "Confirmed",
        viewer: "Staff",
        actions: allowedActions("Confirmed", "Staff", "Staff"),
      }),
    ]);
    expect(staff).toContain("Kết quả buổi thăm");
    expect(staff).toContain("Ghi nhận vắng mặt");
    const user = render([
      item({
        status: "Confirmed",
        actions: allowedActions("Confirmed", "User", "Staff"),
      }),
    ]);
    expect(user).toContain("Đổi thời gian");
    expect(user).not.toContain("Kết quả buổi thăm");
    expect(user).not.toContain("Ghi nhận vắng mặt");
  });

  it("offers nothing on a final appointment", () => {
    for (const status of [
      "Completed",
      "Cancelled",
      "Declined",
      "No-show",
    ] as const) {
      const html = render([
        item({ status, actions: allowedActions(status, "Staff", "Staff") }),
      ]);
      expect(html).not.toContain("<details");
      expect(html).not.toContain("<form action");
    }
  });

  it("shows a confirm step for the handover and a pointer for an intake handover", () => {
    const handover = render([
      item({
        type: "Adoption Handover",
        status: "Confirmed",
        viewer: "Staff",
        actions: allowedActions("Confirmed", "Staff", "Staff"),
      }),
    ]);
    expect(handover).toContain("Xác nhận đã bàn giao");
    const intake = render(
      [
        item({
          type: "Intake Handover",
          status: "Confirmed",
          viewer: "Staff",
          actions: allowedActions("Confirmed", "Staff", "Staff"),
        }),
      ],
      { kind: "intake", receiptHref: "#receive-title" },
    );
    expect(intake).toContain('href="#receive-title"');
    expect(intake).not.toContain("Xác nhận đã bàn giao");
  });

  it("labels every field of the proposal form and states when nothing can be proposed", () => {
    const form = render([]);
    for (const label of ["Ngày", "Giờ", "Địa điểm", "Gửi đề xuất"])
      expect(form).toContain(label);
    expect(form).toMatch(/<label[^>]*for="appt-date"/);
    expect(form).toContain("múi giờ của trạm");
    expect(render([], { offered: [] })).toContain("Hiện chưa thể đề xuất");
  });

  it("hides the place field for an intake handover and says the shelter is the place", () => {
    const html = render([], { kind: "intake", offered: ["Intake Handover"] });
    expect(html).toContain("Địa điểm bàn giao là trạm.");
    expect(html).not.toContain('name="location"');
  });

  it("shows a notice from the redirect", () => {
    expect(render([], { notice: "appt_confirmed" })).toContain(
      "Đã xác nhận lịch hẹn.",
    );
    expect(render([], { notice: "confirmed_exists" })).toContain(
      "Đã có lịch hẹn được xác nhận",
    );
    expect(render([], { notice: "unknown_code" })).toContain(
      "Không thể thực hiện thao tác",
    );
  });
  it("after a counter conflict shows the notice and the current Confirmed appointment with a reschedule form, not the old counter form (PAW-102)", () => {
    const html = render(
      [
        item({
          status: "Confirmed",
          viewer: "User",
          actions: allowedActions("Confirmed", "User", "Staff"),
        }),
      ],
      { notice: "schedule_changed" },
    );
    expect(html).toContain(
      "Lịch hẹn đã thay đổi nên thời gian mới chưa được gửi",
    );
    expect(html).toContain('name="intent" value="reschedule"');
    expect(html).toContain('name="expectedStatus" value="Confirmed"');
    expect(html).not.toContain('value="counter"');
    expect(html).toContain("Giờ hẹn đã xác nhận sẽ bị hủy ngay khi bạn gửi");
    expect(html).not.toContain("thay cho lời đề xuất đang chờ");
  });
});
