import type {
  GeocodingResult,
  WeatherBundle,
  WeatherError,
} from '../types/weather';

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 12000;

const COUNTRY_ALIASES: Record<string, string[]> = {
  usa: ['united states', 'us'],
  us: ['united states', 'usa'],
  uk: ['united kingdom', 'gb', 'great britain'],
  gb: ['united kingdom', 'uk'],
  uae: ['united arab emirates', 'ae'],
};

export class WeatherServiceError extends Error {
  public readonly details: WeatherError;

  constructor(details: WeatherError) {
    super(details.message);
    this.name = 'WeatherServiceError';
    this.details = details;
  }
}

async function fetchWithTimeout(url: string, signal?: AbortSignal): Promise<Response> {
  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), REQUEST_TIMEOUT_MS);

  const abortFromCaller = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      timeoutController.abort();
    } else {
      signal.addEventListener('abort', abortFromCaller, { once: true });
    }
  }

  try {
    const response = await fetch(url, { signal: timeoutController.signal });
    return response;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (signal?.aborted) {
        throw err;
      }
      throw new WeatherServiceError({
        kind: 'network',
        title: 'Request timed out',
        message:
          'The weather service took too long to respond. Check your internet connection and try again.',
      });
    }
    throw new WeatherServiceError({
      kind: 'network',
      title: 'Network connection error',
      message:
        'Unable to reach the Open-Meteo weather service. Please verify your network connection and retry.',
    });
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', abortFromCaller);
    }
  }
}

interface RawGeocodingResponse {
  results?: GeocodingResult[];
  error?: boolean;
  reason?: string;
}

async function queryGeocodingApi(
  name: string,
  originalQuery: string,
  signal?: AbortSignal
): Promise<GeocodingResult[]> {
  const url = `${GEOCODING_ENDPOINT}?name=${encodeURIComponent(name)}&count=10&language=en&format=json`;
  const response = await fetchWithTimeout(url, signal);

  if (!response.ok) {
    throw new WeatherServiceError({
      kind: 'api',
      title: 'Geocoding service unavailable',
      message: `The location lookup service returned HTTP ${response.status}. Please try again shortly.`,
      query: originalQuery,
    });
  }

  let data: RawGeocodingResponse;
  try {
    data = (await response.json()) as RawGeocodingResponse;
  } catch {
    throw new WeatherServiceError({
      kind: 'api',
      title: 'Invalid geocoding response',
      message: 'Received an unexpected response format while resolving location coordinates.',
      query: originalQuery,
    });
  }

  if (data.error) {
    throw new WeatherServiceError({
      kind: 'api',
      title: 'Location lookup failed',
      message: data.reason || 'Unable to process the location search query.',
      query: originalQuery,
    });
  }

  return data.results ?? [];
}

function matchesQualifier(candidate: GeocodingResult, qualifiers: string[]): boolean {
  const haystack = [candidate.country, candidate.country_code, candidate.admin1, candidate.name]
    .filter(Boolean)
    .map((v) => v!.toLowerCase());

  return qualifiers.every((q) => {
    const expanded = [q, ...(COUNTRY_ALIASES[q] ?? [])];
    return expanded.some((term) =>
      haystack.some((field) => field === term || field.includes(term))
    );
  });
}

export async function searchCities(
  cityName: string,
  signal?: AbortSignal
): Promise<GeocodingResult[]> {
  const trimmed = cityName.trim();
  if (!trimmed) {
    throw new WeatherServiceError({
      kind: 'validation',
      title: 'Enter a location name',
      message:
        'Type any city, town, village, district, or state (such as Chennai, India or New York, USA) to fetch live weather intelligence.',
    });
  }

  const directResults = await queryGeocodingApi(trimmed, trimmed, signal);
  if (directResults.length > 0) {
    return directResults;
  }

  // Fallback for comma-separated queries such as "New York, USA" where Open-Meteo expects "New York"
  if (trimmed.includes(',')) {
    const parts = trimmed
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 2) {
      const placePart = parts[0];
      const qualifiers = parts.slice(1).map((q) => q.toLowerCase());
      const fallbackResults = await queryGeocodingApi(placePart, trimmed, signal);

      if (fallbackResults.length > 0) {
        const filtered = fallbackResults.filter((item) => matchesQualifier(item, qualifiers));
        if (filtered.length > 0) {
          return filtered;
        }
      }
    }
  }

  throw new WeatherServiceError({
    kind: 'not_found',
    title: `No matching location found for "${trimmed}"`,
    message:
      'We could not match that place to any global coordinates. Check the spelling or try searching by city or nearby district.',
    query: trimmed,
  });
}

interface RawForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  error?: boolean;
  reason?: string;
  current?: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m?: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    pressure_msl?: number;
    surface_pressure?: number;
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability?: Array<number | null>;
    weather_code: number[];
    visibility?: Array<number | null>;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max?: Array<number | null>;
    wind_speed_10m_max: number[];
    uv_index_max?: Array<number | null>;
  };
}

export async function fetchWeatherForLocation(
  location: GeocodingResult,
  signal?: AbortSignal
): Promise<WeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,pressure_msl',
    hourly: 'temperature_2m,precipitation_probability,weather_code,visibility',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max',
    timezone: 'auto',
    forecast_days: '7',
  });

  const url = `${FORECAST_ENDPOINT}?${params.toString()}`;
  const response = await fetchWithTimeout(url, signal);

  if (!response.ok) {
    throw new WeatherServiceError({
      kind: 'api',
      title: 'Forecast service unavailable',
      message: `The Open-Meteo Forecast API returned HTTP ${response.status}. Please retry in a moment.`,
      query: location.name,
    });
  }

  let data: RawForecastResponse;
  try {
    data = (await response.json()) as RawForecastResponse;
  } catch {
    throw new WeatherServiceError({
      kind: 'api',
      title: 'Invalid forecast data',
      message: 'Received malformed forecast data from Open-Meteo.',
      query: location.name,
    });
  }

  if (data.error) {
    throw new WeatherServiceError({
      kind: 'api',
      title: 'Forecast request failed',
      message: data.reason || 'Weather telemetry could not be retrieved for the selected coordinates.',
      query: location.name,
    });
  }

  if (!data.current || !data.daily || data.daily.time.length === 0) {
    throw new WeatherServiceError({
      kind: 'no_data',
      title: 'No weather data available',
      message: `Open-Meteo did not return forecast records for ${location.name}. Try another nearby location.`,
      query: location.name,
    });
  }

  const daily = data.daily.time.map((date, idx) => ({
    date,
    weatherCode: data.daily!.weather_code[idx] ?? 0,
    tempMax: data.daily!.temperature_2m_max[idx] ?? 0,
    tempMin: data.daily!.temperature_2m_min[idx] ?? 0,
    precipitationSum: data.daily!.precipitation_sum[idx] ?? 0,
    precipitationProbabilityMax: data.daily!.precipitation_probability_max?.[idx] ?? null,
    windSpeedMax: data.daily!.wind_speed_10m_max[idx] ?? 0,
    uvIndexMax: data.daily!.uv_index_max?.[idx] ?? null,
  }));

  // Extract next 24 hours starting from current observation hour and capture current visibility
  const hourlyRaw = data.hourly;
  const hourly = [];
  let currentVisibilityMeters: number | null = null;

  if (hourlyRaw && hourlyRaw.time.length > 0) {
    const currentHourPrefix = data.current.time.slice(0, 13);
    let startIdx = hourlyRaw.time.findIndex((t) => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;

    currentVisibilityMeters = hourlyRaw.visibility?.[startIdx] ?? null;

    const endIdx = Math.min(startIdx + 24, hourlyRaw.time.length);
    for (let i = startIdx; i < endIdx; i++) {
      hourly.push({
        time: hourlyRaw.time[i],
        temperature: hourlyRaw.temperature_2m[i] ?? 0,
        precipitationProbability: hourlyRaw.precipitation_probability?.[i] ?? null,
        weatherCode: hourlyRaw.weather_code[i] ?? 0,
      });
    }
  }

  return {
    location,
    timezone: data.timezone || location.timezone || 'UTC',
    timezoneAbbreviation: data.timezone_abbreviation || '',
    current: {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m ?? null,
      pressureMsl: data.current.pressure_msl ?? data.current.surface_pressure ?? null,
      visibilityMeters: currentVisibilityMeters,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      weatherCode: data.current.weather_code,
      precipitation: data.current.precipitation,
      cloudCover: data.current.cloud_cover,
      isDay: data.current.is_day === 1,
    },
    daily,
    hourly,
  };
}
