export const site = {
  name: "Jigme Namgyal",
  description: "I learn something every day, then make something with it.",
  /** Day 1. Every drum holds 52 weeks from here. */
  start: "2027-01-01",
  /** Your clock, so a day changes when it changes for you. */
  timeZone: "Asia/Thimphu",
  /** A new day starts at 4 in the morning, so writing past midnight still counts for the evening. */
  dayTurnsAt: 4,
  /** Leave a link empty to hide it. */
  email: "",
  github: "https://github.com/jigmetnamgyal",
  /** Put your picture in public/ and its path here, for example "/me.jpg". */
  photo: "",
};

export const url = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const redis = Boolean(
  (process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL) &&
    (process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN),
);

/** True when the site shows made-up days, articles and visitors. Never by accident on the real site. */
export const sample =
  process.env.SAMPLE === "1" ||
  (process.env.SAMPLE !== "0" &&
    (process.env.VERCEL_ENV === "preview" || (process.env.NODE_ENV === "development" && !redis)));
