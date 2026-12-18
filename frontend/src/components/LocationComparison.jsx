import "./LocationComparison.css";

const METRICS = [
  {
    key: "pm2_5",
    label: "PM2.5",
    unit: "µg/m³",
    format: (value) => Number(value).toFixed(1),
  },
  {
    key: "pm10",
    label: "PM10",
    unit: "µg/m³",
    format: (value) => Number(value).toFixed(1),
  },
  {
    key: "us_aqi",
    label: "US AQI",
    unit: "index",
    format: (value) => Math.round(Number(value)).toString(),
  },
];

function isValidValue(value) {
  return (
    value !== null &&
    value !== undefined &&
    Number.isFinite(Number(value))
  );
}

function getLowestValueIds(locations, metricKey) {
  const available = locations
    .filter(
      (item) =>
        !item.error &&
        isValidValue(item.current?.[metricKey])
    );

  if (available.length < 2) {
    return [];
  }

  const lowest = Math.min(
    ...available.map((item) => Number(item.current[metricKey]))
  );

  return available
    .filter(
      (item) => Number(item.current[metricKey]) === lowest
    )
    .map((item) => item.location.id);
}

function ComparisonValue({ item, metric, lowestIds }) {
  if (item.error || !isValidValue(item.current?.[metric.key])) {
    return <span className="comparison-unavailable">—</span>;
  }

  const isLowest = lowestIds.includes(item.location.id);

  return (
    <span className="comparison-value">
      <strong>{metric.format(item.current[metric.key])}</strong>
      {isLowest && (
        <span className="comparison-lowest">Lowest</span>
      )}
    </span>
  );
}

function LocationComparison({ locationsData, locations }) {
  const availableCount = locationsData.filter(
    (item) => !item.error
  ).length;

  return (
    <section className="comparison-section">
      <div className="comparison-heading">
        <div>
          <p className="eyebrow">LOCATION ANALYSIS</p>
          <h2>Compare locations</h2>
          <p>
            Compare available air-quality estimates across the
            selected locations.
          </p>
        </div>

        <span className="comparison-count">
          {availableCount} of {locations.length} available
        </span>
      </div>

      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col">Location</th>
              {METRICS.map((metric) => (
                <th scope="col" key={metric.key}>
                  {metric.label}
                  <small>{metric.unit}</small>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {locations.map((location) => {
              const item = locationsData.find(
                (entry) => entry.location.id === location.id
              );

              const safeItem = item ?? {
                location,
                error: true,
              };

              return (
                <tr key={location.id}>
                  <th scope="row">{location.name}</th>

                  {METRICS.map((metric) => {
                    const lowestIds = getLowestValueIds(
                      locationsData,
                      metric.key
                    );

                    return (
                      <td key={metric.key}>
                        <ComparisonValue
                          item={safeItem}
                          metric={metric}
                          lowestIds={lowestIds}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="comparison-note">
        Lowest values indicate comparatively lower estimated
        concentrations or index values among available locations.
        They do not establish that a location is medically safe.
        US AQI is not the official Indian CPCB AQI.
      </p>
    </section>
  );
}

export default LocationComparison;
