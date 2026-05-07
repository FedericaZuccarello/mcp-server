import axios from "axios";

export type WeatherResult = {
  city: string;
  temperature: number;
  windspeed: number;
  timestamp: string;
};

export type WeatherLookupError = { error: string; city: string };

export async function getWeatherForCity(
  city: string
): Promise<WeatherResult | WeatherLookupError> {
  const geoResp = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
    params: { name: city, count: 1 }
  });
  const place = geoResp.data.results?.[0] as { latitude: number; longitude: number } | undefined;
  if (!place) return { error: "city not found", city };

  const { latitude, longitude } = place;
  const weatherResp = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: { latitude, longitude, current_weather: true }
  });

  const weather = weatherResp.data.current_weather as {
    temperature: number;
    windspeed: number;
    time: string;
  };
  return {
    city,
    temperature: weather.temperature,
    windspeed: weather.windspeed,
    timestamp: weather.time
  };
}
