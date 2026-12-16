const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const sortable = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Kolkata" });

/** The day at the school, wherever the server runs. */
export const schoolDate = (date: string) => day.format(new Date(date));

/** Today's events still count as coming up. */
export const isComing = (date: string, now = new Date()) => sortable.format(new Date(date)) >= sortable.format(now);
