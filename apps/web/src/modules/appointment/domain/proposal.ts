import type { FieldErrors } from "../../../shared/result";
import { isAppointmentType, type AppointmentType } from "./appointment";
import { zonedToInstant } from "./time";

export const LOCATION_MAX = 200;

export interface ProposalInput {
  type: string;
  date: string;
  time: string;
  location: string;
}

export type ProposalCheck =
  | { ok: true; type: AppointmentType; startsAt: Date; location: string }
  | { ok: false; fields: FieldErrors };

/**
 * Validates a proposal at write time (design D5). The time is a wall-clock date
 * and time in the shelter's zone and must be strictly after `now`. An Intake
 * Handover always takes the shelter as its location, whatever the form sent.
 */
export function checkProposal(
  input: ProposalInput,
  ctx: { zone: string; now: Date; shelterLocation: string },
): ProposalCheck {
  const fields: FieldErrors = {};
  if (!isAppointmentType(input.type))
    fields.type = "Loại lịch hẹn không hợp lệ.";
  const startsAt = zonedToInstant(
    input.date.trim(),
    input.time.trim(),
    ctx.zone,
  );
  if (!startsAt) fields.time = "Vui lòng chọn ngày và giờ hợp lệ.";
  else if (startsAt.getTime() <= ctx.now.getTime())
    fields.time = "Thời gian phải ở tương lai.";
  const forced = input.type === "Intake Handover";
  const location = forced ? ctx.shelterLocation : input.location.trim();
  if (location.length === 0) fields.location = "Vui lòng nhập địa điểm.";
  else if (location.length > LOCATION_MAX)
    fields.location = `Tối đa ${LOCATION_MAX} ký tự.`;
  if (Object.keys(fields).length > 0 || !startsAt) return { ok: false, fields };
  return {
    ok: true,
    type: input.type as AppointmentType,
    startsAt,
    location,
  };
}
