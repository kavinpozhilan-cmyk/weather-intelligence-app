export type TemperatureUnit = 'C' | 'F';
export type ThemeMode = 'light' | 'dark';

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  elevation?: number;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number | null;
  pressureMsl: number | null;
  visibilityMeters: number | null;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  precipitation: number;
  cloudCover: number;
  isDay: boolean;
}

export interface DailyForecastDay {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  precipitationProbabilityMax: number | null;
  windSpeedMax: number;
  uvIndexMax: number | null;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  precipitationProbability: number | null;
  weatherCode: number;
}

export interface WeatherBundle {
  location: GeocodingResult;
  timezone: string;
  timezoneAbbreviation: string;
  current: CurrentWeather;
  daily: DailyForecastDay[];
  hourly: HourlyPoint[];
}

export type WeatherErrorKind = 'not_found' | 'network' | 'api' | 'validation' | 'no_data';

export interface WeatherError {
  kind: WeatherErrorKind;
  title: string;
  message: string;
  query?: string;
}

export type RecommendationSeverity = 'advisory' | 'caution' | 'normal';

export type RecommendationIconKey =
  | 'umbrella'
  | 'droplets'
  | 'shirt'
  | 'wind'
  | 'sun'
  | 'eye'
  | 'storm'
  | 'check';

export interface WeatherRecommendation {
  id: string;
  title: string;
  description: string;
  basis: string;
  severity: RecommendationSeverity;
  icon: RecommendationIconKey;
}
