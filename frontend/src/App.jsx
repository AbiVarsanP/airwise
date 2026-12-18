import { useCallback, useEffect, useState } from "react";
import LocationComparison from "./components/LocationComparison";
import ActivityPlanner from "./components/ActivityPlanner";
import {
  Activity,
  AlertCircle,
  Clock3,
  Cloud,
  CloudSun,
  MapPin,
  RefreshCw,
  Wind,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  LOCATIONS,
  getAllLocationsAirQuality,
} from "./services/airQuality";

import "./App.css";

function getAqiLabel(value) {
  if (value == null) return "Unavailable";
  if (value <= 50) return "Good";
  if (value <= 100) return "Moderate";
  if (value <= 150) return "Unhealthy for sensitive groups";
  if (value <= 200) return "Unhealthy";
  if (value <= 300) return "Very unhealthy";
  return "Hazardous";
}

function formatTime(value) {
  if (!value) return "Unavailable";

  // Open-Meteo returns local time without a timezone suffix.
  const date = new Date(`${value}:00+05:30`);

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function MetricCard({ title, value, unit, icon: Icon, description }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <span className="metric-icon">
          <Icon size={19} />
        </span>
      </div>

      <div className="metric-value">
        {value == null ? "—" : Number(value).toFixed(1)}
        <small>{unit}</small>
      </div>

      <p>{description}</p>
    </article>
  );
}

function App() {
  const [locationsData, setLocationsData] = useState([]);
  const [selectedId, setSelectedId] = useState(LOCATIONS[0].id);
  const [loading, setLoading] = useState(true);
  const [lastRetrieved, setLastRetrieved] = useState(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await getAllLocationsAirQuality();

      if (results.every((item) => item.error)) {
        setError("Unable to refresh air-quality data. Showing previously retrieved data where available.");
        return;
      }

      setLocationsData(results);
      setLastRetrieved(new Date());

      if (results.some((item) => item.error)) {
        setError("Some locations are temporarily unavailable. Other locations are still showing forecast estimates.");
      }
    } catch {
      setError("Unable to retrieve air-quality data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

  const selectedData = locationsData.find(
    (item) => item.location.id === selectedId && !item.error
  );

  const current = selectedData?.current;

  const chartData =
    selectedData?.hourly?.time
      ?.map((time, index) => ({
        timestamp: time,
        time: time.slice(11, 16),
        pm25: selectedData.hourly.pm2_5[index],
        pm10: selectedData.hourly.pm10[index],
      }))
      .filter(
        (item) =>
          new Date(`${item.timestamp}:00+05:30`).getTime() >=
          Date.parse(`${selectedData.current.time}:00+05:30`)
      )
      .slice(0, 24)
      .map(({ time, pm25, pm10 }) => ({
        time,
        pm25,
        pm10,
      })) ?? [];

  const availableCount = locationsData.filter(
    (item) => !item.error
  ).length;

  const selectedLocation = LOCATIONS.find(
    (item) => item.id === selectedId
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">
            <Wind size={23} />
          </span>
          <span>
            AirWise<span className="brand-dot">.</span>
          </span>
        </a>

        <div className="topbar-right">
          <span className="data-indicator">
            <span />
            Forecast estimates
          </span>

          <button
            className="refresh-button"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "spin" : ""} />
            {loading ? "Refreshing" : "Refresh"}
          </button>
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">
            AIR QUALITY INTELLIGENCE · TAMIL NADU
          </p>

          <h1>
            Know the air.
            <br />
            <span>Plan your day better.</span>
          </h1>

          <p className="hero-description">
            Explore air-quality conditions and hourly trends
            across selected locations.
          </p>
        </div>

        <div className="hero-art">
          <CloudSun size={94} strokeWidth={1.1} />
          <span>Clearer decisions start here.</span>
        </div>
      </section>

      <section className="section-heading">
        <div>
          <p className="eyebrow">YOUR OVERVIEW</p>
          <h2>Air quality overview</h2>
        </div>

        <span className="location-count">
          <MapPin size={15} />
          {availableCount} of {LOCATIONS.length} locations available
        </span>
      </section>

      {error && (
        <div className="error-banner">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="location-grid">
        {LOCATIONS.map((location) => {
          const item = locationsData.find(
            (entry) => entry.location.id === location.id
          );

          const active = selectedId === location.id;

          return (
            <button
              key={location.id}
              className={`location-card ${active ? "selected" : ""}`}
              onClick={() => setSelectedId(location.id)}
            >
              <span className="location-name">
                <MapPin size={15} />
                {location.name}
              </span>

              {item?.error ? (
                <span className="location-unavailable">
                  Data unavailable
                </span>
              ) : (
                <>
                  <strong>
                    {item?.current?.us_aqi ?? "—"}
                  </strong>

                  <span className="location-aqi">
                    US AQI · {getAqiLabel(item?.current?.us_aqi)}
                  </span>

                  <span className="location-pollutants">
                    PM2.5 {item?.current?.pm2_5 ?? "—"} ·
                    {" "}PM10 {item?.current?.pm10 ?? "—"}
                  </span>
                </>
              )}

              <span className="select-hint">
                {active ? "Selected" : "View details →"}
              </span>
            </button>
          );
        })}
      </section>

      <LocationComparison
        locationsData={locationsData}
        locations={LOCATIONS}
      />

      <section className="section-heading detail-heading">
        <div>
          <p className="eyebrow">LOCATION DETAILS</p>
          <h2>{selectedData?.location.name ?? selectedLocation?.name}</h2>
        </div>

        <span className="updated-label">
          <Clock3 size={15} />
          {current?.time
            ? `Model time: ${formatTime(current.time)}`
            : "Waiting for data"}
        </span>
      </section>

      {loading && locationsData.length === 0 ? (
        <div className="loading-panel">
          Loading air-quality information...
        </div>
      ) : !selectedData ? (
        <div className="loading-panel">
          Air-quality data is unavailable for this location.
          Try refreshing or selecting another location.
        </div>
      ) : (
        <>
          <section className="metrics-grid">
            <MetricCard
              title="PM2.5"
              value={current?.pm2_5}
              unit="µg/m³"
              icon={Activity}
              description="Fine particulate matter"
            />

            <MetricCard
              title="PM10"
              value={current?.pm10}
              unit="µg/m³"
              icon={Wind}
              description="Coarse particulate matter"
            />

            <MetricCard
              title="US AQI"
              value={current?.us_aqi}
              unit=""
              icon={Cloud}
              description={getAqiLabel(current?.us_aqi)}
            />
          </section>

          <section className="chart-panel">
            <div className="chart-heading">
              <div>
                <p className="eyebrow">NEXT 24 HOURS</p>
                <h2>Hourly pollution forecast</h2>
                <p>
                  Forecast estimates for {selectedData.location.name}.
                </p>
              </div>

              <div className="chart-legend">
                <span>
                  <i className="legend-pm25" />
                  PM2.5
                </span>
                <span>
                  <i className="legend-pm10" />
                  PM10
                </span>
              </div>
            </div>

            {chartData.length > 0 ? (
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="pm25Gradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#49b99b"
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="100%"
                          stopColor="#49b99b"
                          stopOpacity={0}
                        />
                      </linearGradient>

                      <linearGradient
                        id="pm10Gradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#e5a85b"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#e5a85b"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e9eee9"
                    />

                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 11 }}
                      interval={3}
                    />

                    <YAxis tick={{ fontSize: 11 }} />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="pm25"
                      name="PM2.5"
                      stroke="#36a88b"
                      fill="url(#pm25Gradient)"
                      strokeWidth={2}
                    />

                    <Area
                      type="monotone"
                      dataKey="pm10"
                      name="PM10"
                      stroke="#d99b4d"
                      fill="url(#pm10Gradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="loading-panel">
                Forecast is unavailable.
              </div>
            )}
          </section>
          <ActivityPlanner selectedData={selectedData} />
        </>
      )}

      <footer className="data-footer">
        <div>
          <strong>Data source</strong>
          <span>
            Open-Meteo Air Quality API · CAMS model-based estimates
          </span>
        </div>

        <div>
          <strong>Retrieved at</strong>
          <span>
            {lastRetrieved
              ? lastRetrieved.toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })
              : "—"}
            {" "}IST
          </span>
        </div>

        <p>
          Forecasts are model estimates, not local ground-sensor
          measurements. US AQI is not the official Indian CPCB AQI.
          This information is for awareness and planning, not a
          medical safety guarantee.
        </p>
      </footer>
    </main>
  );
}

export default App;
