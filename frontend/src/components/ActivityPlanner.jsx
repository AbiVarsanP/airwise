import { useState } from "react";
import { CalendarDays, Clock3, TrendingDown } from "lucide-react";
import { getActivityWindows } from "../utils/activityPlanner";
import "./ActivityPlanner.css";

const TIME_ZONE = "Asia/Kolkata";

function getIndiaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function formatValue(value) {
  return Number(value).toFixed(1);
}

function ActivityPlanner({ selectedData }) {
  const hourly = selectedData?.hourly;

  const forecastDates = [
    ...new Set(
      (hourly?.time ?? [])
        .filter((timestamp) => timestamp >= getIndiaDate() + "T")
        .map((timestamp) => timestamp.slice(0, 10))
    ),
  ];

  const [chosenDate, setChosenDate] = useState("");
  const [duration, setDuration] = useState("2");

  const selectedDate = forecastDates.includes(chosenDate)
    ? chosenDate
    : forecastDates[0] ?? "";

  const windows = selectedDate
    ? getActivityWindows(
        hourly,
        selectedDate,
        Number(duration)
      )
    : [];

  const topWindows = windows.slice(0, 3);

  return (
    <section className="planner-section">
      <div className="planner-heading">
        <div>
          <p className="eyebrow">ACTIVITY PLANNER</p>
          <h2>Find a comparatively clearer window</h2>
          <p>
            Explore forecast periods with relatively lower
            estimated pollution for your selected location.
          </p>
        </div>
        <span className="planner-icon">
          <TrendingDown size={21} />
        </span>
      </div>

      <div className="planner-controls">
        <label>
          <span>
            <CalendarDays size={15} />
            Forecast date
          </span>
          <select
            value={selectedDate}
            onChange={(event) => setChosenDate(event.target.value)}
            disabled={forecastDates.length === 0}
          >
            {forecastDates.length === 0 ? (
              <option value="">No forecast dates</option>
            ) : (
              forecastDates.map((date) => (
                <option key={date} value={date}>
                  {formatDate(date)}
                </option>
              ))
            )}
          </select>
        </label>

        <label>
          <span>
            <Clock3 size={15} />
            Activity duration
          </span>
          <select
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          >
            <option value="1">1 hour</option>
            <option value="2">2 hours</option>
            <option value="3">3 hours</option>
          </select>
        </label>
      </div>

      <div className="planner-results">
        <div className="planner-results-heading">
          <h3>Comparatively lower forecast windows</h3>
          <span>{windows.length} available windows</span>
        </div>

        {topWindows.length > 0 ? (
          <div className="planner-window-list">
            {topWindows.map((window, index) => (
              <article
                className={`planner-window ${
                  index === 0 ? "planner-window-best" : ""
                }`}
                key={`${window.startTime}-${window.durationHours}`}
              >
                <div className="planner-window-top">
                  <div>
                    <span className="planner-window-label">
                      {index === 0
                        ? "Lowest relative estimate"
                        : `Option ${index + 1}`}
                    </span>
                    <h4>
                      {window.startTime} – {window.endTime}
                    </h4>
                  </div>
                  <span className="planner-window-rank">
                    #{index + 1}
                  </span>
                </div>

                <div className="planner-metrics">
                  <div>
                    <span>Avg. US AQI</span>
                    <strong>{formatValue(window.averageUS_AQI)}</strong>
                  </div>
                  <div>
                    <span>Avg. PM2.5</span>
                    <strong>{formatValue(window.averagePM25)}</strong>
                    <small>µg/m³</small>
                  </div>
                  <div>
                    <span>Avg. PM10</span>
                    <strong>{formatValue(window.averagePM10)}</strong>
                    <small>µg/m³</small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="planner-empty">
            No complete future forecast windows are available
            for this date and duration. Try another date or
            a shorter duration.
          </div>
        )}
      </div>

      <p className="planner-disclaimer">
        Windows are ranked by average US AQI, with PM2.5 and
        PM10 as tie-breakers. These are relative model-based
        comparisons, not health or safety recommendations.
        Check local conditions before outdoor activities.
      </p>
    </section>
  );
}

export default ActivityPlanner;
