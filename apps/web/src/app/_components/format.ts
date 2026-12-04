const dateTime = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

/** Date and time in the shelter time zone used for display (design D5 of PAW-52 proposes per-shelter zones). */
export function formatDateTime(date: Date): string {
  return dateTime.format(date);
}
