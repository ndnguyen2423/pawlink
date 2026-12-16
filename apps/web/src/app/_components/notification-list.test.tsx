import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { NotificationItem } from "../../modules/identity/application/notifications";
import { NotificationList } from "./notification-list";

const item = (o: Partial<NotificationItem>): NotificationItem => ({
  id: "n1",
  type: "intake_information_requested",
  summary: "Trạm cần bạn bổ sung thông tin cho yêu cầu tiếp nhận Mướp.",
  targetType: "intake_request",
  targetId: "e1000000-0000-4000-8000-000000000001",
  recipientKind: "user",
  createdAt: new Date("2030-01-01T03:00:00Z"),
  ...o,
});
const render = (items: NotificationItem[]) =>
  renderToStaticMarkup(<NotificationList items={items} />);

describe("NotificationList", () => {
  it("shows status, who acts, the next step and a link for a User", () => {
    const html = render([item({})]);
    expect(html).toContain("Yêu cầu cần bổ sung thông tin");
    expect(html).toContain("Bạn cần thực hiện");
    expect(html).toContain("trả lời câu hỏi của trạm");
    expect(html).toContain(
      'href="/me/intake/e1000000-0000-4000-8000-000000000001"',
    );
  });

  it("reads differently for the shelter and links to the staff page", () => {
    const html = render([
      item({
        type: "intake_information_provided",
        recipientKind: "shelter",
        summary: "Chủ yêu cầu đã bổ sung thông tin.",
      }),
    ]);
    expect(html).toContain("quay lại bước xem xét");
    expect(html).toContain("Bạn cần thực hiện");
    expect(html).toContain(
      'href="/staff/intake/e1000000-0000-4000-8000-000000000001"',
    );
    expect(html).not.toContain("/me/intake/");
  });

  it("shows 'no action' and 'waiting for the other side' for the other actors", () => {
    expect(render([item({ type: "intake_received" })])).toContain(
      "Không cần thao tác",
    );
    expect(
      render([
        item({
          type: "application_review_started",
          targetType: "adoption_application",
        }),
      ]),
    ).toContain("Đang chờ bên kia");
  });

  it("links adoption notices by recipient kind", () => {
    const user = render([
      item({
        type: "appointment_proposed",
        targetType: "adoption_application",
      }),
    ]);
    expect(user).toContain("/me/requests/");
    const shelter = render([
      item({
        type: "appointment_proposed",
        targetType: "adoption_application",
        recipientKind: "shelter",
      }),
    ]);
    expect(shelter).toContain("/staff/applications/");
  });

  it("still shows the summary and link for an unknown type", () => {
    const html = render([
      item({ type: "something_new", summary: "Có cập nhật." }),
    ]);
    expect(html).toContain("Có cập nhật.");
    expect(html).toContain("Xem chi tiết");
    expect(html).not.toContain("Bước tiếp theo");
  });
});
