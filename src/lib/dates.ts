const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** The day at the school, wherever the server runs. */
export const articleDate = (date: string) => day.format(new Date(date));
