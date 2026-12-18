import test from "node:test";
import assert from "node:assert/strict";
import { getActivityWindows } from "./activityPlanner.js";

const hourly = {
  time: [
    "2026-12-18T08:00",
    "2026-12-18T09:00",
    "2026-12-18T10:00",
    "2026-12-18T11:00",
    "2026-12-18T12:00",
  ],
  pm2_5: [20, 18, 15, 25, 30],
  pm10: [30, 28, 24, 35, 40],
  us_aqi: [80, 70, 55, 90, 110],
};

const fixedNow = new Date("2026-12-18T07:00:00+05:30");

test("generates consecutive two-hour windows", () => {
  const windows = getActivityWindows(
    hourly,
    "2026-12-18",
    2,
    fixedNow
  );

  assert.equal(windows.length, 4);
  assert.equal(windows[0].durationHours, 2);
});

test("ranks windows by average US AQI", () => {
  const windows = getActivityWindows(
    hourly,
    "2026-12-18",
    2,
    fixedNow
  );

  assert.equal(windows[0].startTime, "09:00");
  assert.equal(windows[0].averageUS_AQI, 62.5);
});

test("excludes forecast windows that have already started", () => {
  const windows = getActivityWindows(
    hourly,
    "2026-12-18",
    1,
    new Date("2026-12-18T09:30:00+05:30")
  );

  assert.ok(windows.every((window) => window.startTime >= "10:00"));
});

test("excludes windows with missing metric values", () => {
  const incomplete = {
    ...hourly,
    pm2_5: [20, null, 15, 25, 30],
  };

  const windows = getActivityWindows(
    incomplete,
    "2026-12-18",
    1,
    fixedNow
  );

  assert.ok(windows.every((window) => window.startTime !== "09:00"));
});

test("rejects unsupported activity durations", () => {
  assert.throws(
    () => getActivityWindows(hourly, "2026-12-18", 4, fixedNow),
    /duration must be 1, 2, or 3 hours/
  );
});

test("returns no windows for a date without forecast records", () => {
  const windows = getActivityWindows(
    hourly,
    "2026-12-19",
    2,
    fixedNow
  );

  assert.equal(windows.length, 0);
});

test("does not generate windows crossing into the next date", () => {
  const midnightForecast = {
    time: [
      "2026-12-18T22:00",
      "2026-12-18T23:00",
      "2026-12-19T00:00",
      "2026-12-19T01:00",
    ],
    pm2_5: [20, 18, 15, 16],
    pm10: [30, 28, 24, 25],
    us_aqi: [80, 70, 55, 60],
  };

  const windows = getActivityWindows(
    midnightForecast,
    "2026-12-18",
    2,
    new Date("2026-12-18T20:00:00+05:30")
  );

  assert.equal(windows.length, 0);
});