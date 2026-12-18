const TIME_ZONE = "Asia/Kolkata";
const HOUR_IN_MS = 60 * 60 * 1000;

function getCurrentIndiaTimestamp(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function isValidMetric(value) {
  return (
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(Number(value))
  );
}

function formatIndiaTime(date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function calculateAverage(values) {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

export function getActivityWindows(
  hourly,
  selectedDate,
  durationHours = 2,
  now = new Date()
) {
  if (![1, 2, 3].includes(durationHours)) {
    throw new Error("Activity duration must be 1, 2, or 3 hours.");
  }

  if (
    !hourly?.time ||
    !hourly?.pm2_5 ||
    !hourly?.pm10 ||
    !hourly?.us_aqi
  ) {
    return [];
  }

  const currentTimestamp = getCurrentIndiaTimestamp(now);
  const windows = [];

  for (
    let startIndex = 0;
    startIndex <= hourly.time.length - durationHours;
    startIndex += 1
  ) {
    const startTime = hourly.time[startIndex];

    if (
      !startTime ||
      !startTime.startsWith(`${selectedDate}T`) ||
      startTime < currentTimestamp
    ) {
      continue;
    }

    const windowIndexes = Array.from(
      { length: durationHours },
      (_, offset) => startIndex + offset
    );

    const timestamps = windowIndexes.map(
      (index) => hourly.time[index]
    );

    const isContinuous = timestamps.every((timestamp, offset) => {
      if (offset === 0) return true;

      const previousTime = Date.parse(
        `${timestamps[offset - 1]}:00+05:30`
      );
      const currentTime = Date.parse(
        `${timestamp}:00+05:30`
      );

      return currentTime - previousTime === HOUR_IN_MS;
    });

    if (
      !isContinuous ||
      timestamps.some(
        (timestamp) => !timestamp.startsWith(`${selectedDate}T`)
      )
    ) {
      continue;
    }

    const values = {
      pm2_5: windowIndexes.map((index) => hourly.pm2_5[index]),
      pm10: windowIndexes.map((index) => hourly.pm10[index]),
      us_aqi: windowIndexes.map((index) => hourly.us_aqi[index]),
    };

    const hasCompleteData = Object.values(values).every(
      (metricValues) => metricValues.every(isValidMetric)
    );

    if (!hasCompleteData) {
      continue;
    }

    const startDate = new Date(
      `${startTime}:00+05:30`
    );

    const endDate = new Date(
      startDate.getTime() + durationHours * HOUR_IN_MS
    );

    if (
      new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(endDate) !== selectedDate
    ) {
      continue;
    }

    windows.push({
      startTime: formatIndiaTime(startDate),
      endTime: formatIndiaTime(endDate),
      averagePM25: calculateAverage(values.pm2_5),
      averagePM10: calculateAverage(values.pm10),
      averageUS_AQI: calculateAverage(values.us_aqi),
      durationHours,
    });
  }

  return windows.sort(
    (a, b) =>
      a.averageUS_AQI - b.averageUS_AQI ||
      a.averagePM25 - b.averagePM25 ||
      a.averagePM10 - b.averagePM10
  );
}
