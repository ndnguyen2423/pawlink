import { beforeEach, describe, expect, it, vi } from "vitest";

const proposeNewTime = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
vi.mock("../_auth/session", () => ({ getActor: async () => null }));
vi.mock("../_composition/appointment", () => ({ appointmentDeps: () => ({}) }));
vi.mock("../../modules/appointment/application/scheduling", () => ({
  cancelAppointment: vi.fn(),
  confirmAppointment: vi.fn(),
  declineAppointment: vi.fn(),
  proposeAppointment: vi.fn(),
  proposeNewTime,
}));
vi.mock("../../modules/appointment/application/outcomes", () => ({
  confirmAdoptionHandover: vi.fn(),
  recordNoShow: vi.fn(),
  recordVisitOutcome: vi.fn(),
}));

import { newTimeAction } from "./actions";

const form = () => {
  const f = new FormData();
  f.set("appointmentId", "a1000000-0000-4000-8000-000000000001");
  f.set("returnTo", "/staff/applications/b1000000-0000-4000-8000-000000000001");
  f.set("intent", "counter");
  f.set("expectedStatus", "Pending Confirmation");
  f.set("date", "2030-02-03");
  f.set("time", "15:00");
  f.set("location", "Cổng trạm");
  return f;
};
const PAGE = "/staff/applications/b1000000-0000-4000-8000-000000000001";

beforeEach(() => proposeNewTime.mockReset());

describe("newTimeAction after the appointment changed (PAW-102)", () => {
  it("reloads the page with the conflict notice instead of returning the old form state", async () => {
    proposeNewTime.mockResolvedValue({
      kind: "conflict",
      reason: "schedule_changed",
      data: { status: "Confirmed" },
    });
    await expect(newTimeAction({}, form())).rejects.toThrow(
      `REDIRECT:${PAGE}?notice=schedule_changed`,
    );
    // It was asked once with the intent and state the screen showed; nothing is sent again.
    expect(proposeNewTime).toHaveBeenCalledTimes(1);
    expect(proposeNewTime.mock.calls[0]!.slice(3)).toEqual([
      { date: "2030-02-03", time: "15:00", location: "Cổng trạm" },
      "counter",
      "Pending Confirmation",
    ]);
  });

  it("keeps the form and its values for a validation error", async () => {
    proposeNewTime.mockResolvedValue({
      kind: "validation",
      fields: { time: "Giờ không hợp lệ" },
    });
    await expect(newTimeAction({}, form())).resolves.toEqual({
      fields: { time: "Giờ không hợp lệ" },
      values: { date: "2030-02-03", time: "15:00", location: "Cổng trạm" },
    });
  });

  it("keeps the form message for a conflict that does not mean the screen is out of date", async () => {
    proposeNewTime.mockResolvedValue({
      kind: "conflict",
      reason: "not_allowed",
    });
    const state = await newTimeAction({}, form());
    expect(state.message).toContain("không thể thực hiện");
  });

  it("goes back to the page on success with the replaced notice", async () => {
    proposeNewTime.mockResolvedValue({ kind: "ok" });
    await expect(newTimeAction({}, form())).rejects.toThrow(
      `REDIRECT:${PAGE}?notice=appt_replaced`,
    );
  });
});
