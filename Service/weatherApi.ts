// Service/weatherApi.ts
const BASE_URL = "https://api.open-meteo.com/v1/forecast";

// Toronto coordinates as default; you can change them
const DEFAULT_LAT = 43.65107;
const DEFAULT_LON = -79.347015;

export type HourlyPoint = {
  time: Date;
  temperature: number;
  precipProb: number | null;
};

export type DailyPoint = {
  date: Date;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  precipProbMax: number | null;
};

export type WeatherData = {
  current: {
    temperature: number;
    weatherCode: number;
    windSpeed: number;
  };
  hourly: HourlyPoint[];
  daily: DailyPoint[];
};

export async function fetchWeather(
  lat = DEFAULT_LAT,
  lon = DEFAULT_LON
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current_weather: "true",
    hourly: "temperature_2m,precipitation_probability",
    daily: "weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
  });

  const res = await fetch(`${BASE_URL}?${params.toString()}`);

  if (!res.ok) {
    throw new Error(`Weather request failed with status ${res.status}`);
  }

  const json = await res.json();

  // current
  const current = {
    temperature: json.current_weather?.temperature ?? 0,
    weatherCode: json.current_weather?.weathercode ?? 0,
    windSpeed: json.current_weather?.windspeed ?? 0,
  };

  // hourly
  const hourlyTimes: string[] = json.hourly?.time ?? [];
  const tempArr: number[] = json.hourly?.temperature_2m ?? [];
  const precipArr: (number | null)[] =
    json.hourly?.precipitation_probability ?? [];

  const hourly: HourlyPoint[] = hourlyTimes.map((t, idx) => ({
    time: new Date(t),
    temperature: tempArr[idx],
    precipProb:
      typeof precipArr[idx] === "number" ? (precipArr[idx] as number) : null,
  }));

  // daily
  const dailyTimes: string[] = json.daily?.time ?? [];
  const maxArr: number[] = json.daily?.temperature_2m_max ?? [];
  const minArr: number[] = json.daily?.temperature_2m_min ?? [];
  const codeArr: number[] = json.daily?.weathercode ?? [];
  const precipMaxArr: (number | null)[] =
    json.daily?.precipitation_probability_max ?? [];

  const daily: DailyPoint[] = dailyTimes.map((t, idx) => ({
    date: new Date(t),
    maxTemp: maxArr[idx],
    minTemp: minArr[idx],
    weatherCode: codeArr[idx],
    precipProbMax:
      typeof precipMaxArr[idx] === "number"
        ? (precipMaxArr[idx] as number)
        : null,
  }));

  return { current, hourly, daily };
}
