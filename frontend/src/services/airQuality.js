export const LOCATIONS = [
  {
    id: "tiruchirappalli",
    name: "Tiruchirappalli",
    latitude: 10.7905,
    longitude: 78.7047,
  },
  {
    id: "chennai",
    name: "Chennai",
    latitude: 13.0827,
    longitude: 80.2707,
  },
  {
    id: "coimbatore",
    name: "Coimbatore",
    latitude: 11.0168,
    longitude: 76.9558,
  },
];

const API_URL =
  "https://air-quality-api.open-meteo.com/v1/air-quality";

export async function getAirQuality(location) {
  const params = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: "pm2_5,pm10,us_aqi",
    hourly: "pm2_5,pm10,us_aqi",
    forecast_days: "5",
    timezone: "Asia/Kolkata",
  });

  const response = await fetch(`${API_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Air quality API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.current || !data.hourly) {
    throw new Error("Incomplete air quality data received");
  }

  return {
    location,
    current: data.current,
    hourly: data.hourly,
    retrievedAt: new Date().toISOString(),
    timezone: data.timezone,
  };
}

export async function getAllLocationsAirQuality() {
  return Promise.all(
    LOCATIONS.map(async (location) => {
      try {
        return await getAirQuality(location);
      } catch (error) {
        return {
          location,
          error: error.message,
        };
      }
    })
  );
}
