import type { TemperatureUnit } from '../types/weather';

export type WeatherIconKind =
  | 'sun'
  | 'moon'
  | 'partly-cloudy'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherConditionMeta {
  label: string;
  summary: string;
  icon: WeatherIconKind;
  isRainy: boolean;
  isStormy: boolean;
  isSnowy: boolean;
}

const WMO_CODE_MAP: Record<number, Omit<WeatherConditionMeta, 'icon'> & { icon: WeatherIconKind }> = {
  0: {
    label: 'Clear Sky',
    summary: 'Unobstructed sky with direct visibility',
    icon: 'sun',
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  },
  1: {
    label: 'Mainly Clear',
    summary: 'Light high clouds with broad sun exposure',
    icon: 'partly-cloudy',
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  },
  2: {
    label: 'Partly Cloudy',
    summary: 'Scattered cloud cover across the sky',
    icon: 'partly-cloudy',
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  },
  3: {
    label: 'Overcast',
    summary: 'Dense continuous cloud deck',
    icon: 'cloud',
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  },
  45: {
    label: 'Fog',
    summary: 'Reduced ground-level visibility',
    icon: 'fog',
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  },
  48: {
    label: 'Rime Fog',
    summary: 'Freezing fog depositing frost',
    icon: 'fog',
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  },
  51: {
    label: 'Light Drizzle',
    summary: 'Fine light precipitation',
    icon: 'drizzle',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  53: {
    label: 'Moderate Drizzle',
    summary: 'Steady fine drizzle',
    icon: 'drizzle',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  55: {
    label: 'Dense Drizzle',
    summary: 'Persistent dense drizzle',
    icon: 'drizzle',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  56: {
    label: 'Light Freezing Drizzle',
    summary: 'Cold drizzle with surface icing risk',
    icon: 'drizzle',
    isRainy: true,
    isStormy: false,
    isSnowy: true,
  },
  57: {
    label: 'Dense Freezing Drizzle',
    summary: 'Heavy freezing drizzle',
    icon: 'drizzle',
    isRainy: true,
    isStormy: false,
    isSnowy: true,
  },
  61: {
    label: 'Slight Rain',
    summary: 'Light intermittent rainfall',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  63: {
    label: 'Moderate Rain',
    summary: 'Steady moderate rainfall',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  65: {
    label: 'Heavy Rain',
    summary: 'Sustained heavy rainfall',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  66: {
    label: 'Light Freezing Rain',
    summary: 'Rain freezing on contact with surfaces',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: true,
  },
  67: {
    label: 'Heavy Freezing Rain',
    summary: 'Hazardous freezing rainfall',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: true,
  },
  71: {
    label: 'Slight Snowfall',
    summary: 'Light snow flurries',
    icon: 'snow',
    isRainy: false,
    isStormy: false,
    isSnowy: true,
  },
  73: {
    label: 'Moderate Snowfall',
    summary: 'Steady accumulating snow',
    icon: 'snow',
    isRainy: false,
    isStormy: false,
    isSnowy: true,
  },
  75: {
    label: 'Heavy Snowfall',
    summary: 'Heavy snow with reduced visibility',
    icon: 'snow',
    isRainy: false,
    isStormy: false,
    isSnowy: true,
  },
  77: {
    label: 'Snow Grains',
    summary: 'Fine frozen precipitation',
    icon: 'snow',
    isRainy: false,
    isStormy: false,
    isSnowy: true,
  },
  80: {
    label: 'Slight Rain Showers',
    summary: 'Brief passing rain showers',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  81: {
    label: 'Moderate Rain Showers',
    summary: 'Periodic moderate showers',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  82: {
    label: 'Violent Rain Showers',
    summary: 'Intense convective downpours',
    icon: 'rain',
    isRainy: true,
    isStormy: false,
    isSnowy: false,
  },
  85: {
    label: 'Slight Snow Showers',
    summary: 'Scattered light snow showers',
    icon: 'snow',
    isRainy: false,
    isStormy: false,
    isSnowy: true,
  },
  86: {
    label: 'Heavy Snow Showers',
    summary: 'Intense passing snow squalls',
    icon: 'snow',
    isRainy: false,
    isStormy: false,
    isSnowy: true,
  },
  95: {
    label: 'Thunderstorm',
    summary: 'Active convective storm with lightning',
    icon: 'thunderstorm',
    isRainy: true,
    isStormy: true,
    isSnowy: false,
  },
  96: {
    label: 'Thunderstorm with Hail',
    summary: 'Severe storm with light hail',
    icon: 'thunderstorm',
    isRainy: true,
    isStormy: true,
    isSnowy: false,
  },
  99: {
    label: 'Severe Thunderstorm with Hail',
    summary: 'Severe convective storm with heavy hail',
    icon: 'thunderstorm',
    isRainy: true,
    isStormy: true,
    isSnowy: false,
  },
};

export function getWeatherCondition(code: number, isDay = true): WeatherConditionMeta {
  const base = WMO_CODE_MAP[code] ?? {
    label: 'Variable Conditions',
    summary: 'Standard atmospheric conditions',
    icon: 'cloud' as WeatherIconKind,
    isRainy: false,
    isStormy: false,
    isSnowy: false,
  };

  if (code === 0 && !isDay) {
    return { ...base, icon: 'moon' };
  }

  return base;
}

export function formatTemperature(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function convertTemperatureExact(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Number(((celsius * 9) / 5 + 32).toFixed(1));
  }
  return Number(celsius.toFixed(1));
}

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const mph = Math.round(kmh * 0.621371);
    return `${mph} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function convertWindSpeedExact(kmh: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Number((kmh * 0.621371).toFixed(1));
  }
  return Number(kmh.toFixed(1));
}

export function formatVisibility(meters: number | null, unit: TemperatureUnit): string {
  if (meters === null || Number.isNaN(meters)) return 'N/A';
  if (unit === 'F') {
    const miles = meters / 1609.344;
    return `${miles >= 10 ? Math.round(miles) : miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`;
}

export function formatPressure(hpa: number | null): string {
  if (hpa === null || Number.isNaN(hpa)) return 'N/A';
  return `${Math.round(hpa)} hPa`;
}

export function formatCompassDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((degrees % 360) / 45)) % 8;
  return dirs[idx];
}

export function formatObservationTime(isoLocalTime: string, tzAbbr: string): string {
  // Open-Meteo returns YYYY-MM-DDTHH:MM in the target location's local time when timezone=auto
  const [datePart, timePart] = isoLocalTime.split('T');
  if (!datePart || !timePart) return isoLocalTime;
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day, hour, minute));

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);

  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(dateObj);

  return `${formattedDate}, ${formattedTime}${tzAbbr ? ` ${tzAbbr}` : ''}`;
}

export function formatForecastDate(isoDate: string, index: number): { dayLabel: string; dateLabel: string } {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day));

  const weekday =
    index === 0
      ? 'Today'
      : index === 1
        ? 'Tomorrow'
        : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dateObj);

  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);

  return { dayLabel: weekday, dateLabel };
}
