import type {
  CurrentWeather,
  DailyForecastDay,
  TemperatureUnit,
  WeatherRecommendation,
} from '../types/weather';
import { formatTemperature, formatWindSpeed, getWeatherCondition } from './weatherCodes';

export function generateRecommendations(
  current: CurrentWeather,
  daily: DailyForecastDay[],
  unit: TemperatureUnit
): WeatherRecommendation[] {
  const recommendations: WeatherRecommendation[] = [];
  const today = daily[0];
  const next48h = daily.slice(0, 2);

  const currentCondition = getWeatherCondition(current.weatherCode, current.isDay);
  const rainExpectedToday =
    currentCondition.isRainy ||
    current.precipitation > 0 ||
    (today &&
      (getWeatherCondition(today.weatherCode).isRainy ||
        today.precipitationSum >= 0.5 ||
        (today.precipitationProbabilityMax ?? 0) >= 40));

  const rainInNextTwoDays = next48h.some(
    (d) =>
      getWeatherCondition(d.weatherCode).isRainy ||
      d.precipitationSum >= 1 ||
      (d.precipitationProbabilityMax ?? 0) >= 50
  );

  // 1. Storm / Umbrella / Rain recommendation
  if (currentCondition.isStormy || next48h.some((d) => getWeatherCondition(d.weatherCode).isStormy)) {
    recommendations.push({
      id: 'storm-avoid-outdoor',
      title: 'Avoid outdoor activities during storms',
      description:
        'Thunderstorm activity is present or forecast within the next 48 hours. Postpone exposed outdoor plans, seek sturdy indoor shelter during lightning, and carry waterproof gear if travel is essential.',
      basis: `${currentCondition.label} · ${today?.precipitationProbabilityMax ?? 0}% peak rain probability`,
      severity: 'caution',
      icon: 'storm',
    });
  } else if (rainExpectedToday || rainInNextTwoDays) {
    const peakProb = Math.max(
      ...next48h.map((d) => d.precipitationProbabilityMax ?? 0)
    );
    recommendations.push({
      id: 'carry-umbrella',
      title: 'Carry an umbrella',
      description:
        'Rain or passing showers are expected in the current outlook. Pack a compact umbrella or water-resistant outer layer before heading out.',
      basis: peakProb > 0 ? `Up to ${peakProb}% precipitation probability` : `${currentCondition.label} observed`,
      severity: 'advisory',
      icon: 'umbrella',
    });
  }

  // 2. High temperature / Hydration recommendation
  const peakHighC = Math.max(current.temperature, today?.tempMax ?? current.temperature);
  if (peakHighC >= 30 || current.apparentTemperature >= 32) {
    recommendations.push({
      id: 'stay-hydrated',
      title: 'Stay hydrated & limit peak midday sun',
      description:
        'Elevated temperatures increase fluid loss even during light activity. Drink water consistently, wear breathable light fabrics, and schedule strenuous outdoor tasks for early morning or evening.',
      basis: `High of ${formatTemperature(peakHighC, unit)}°${unit} · Feels like ${formatTemperature(current.apparentTemperature, unit)}°${unit}`,
      severity: peakHighC >= 35 ? 'caution' : 'advisory',
      icon: 'droplets',
    });
  } else if ((current.humidity ?? 0) >= 78 && current.temperature >= 24) {
    recommendations.push({
      id: 'humid-hydration',
      title: 'Stay hydrated in high humidity',
      description:
        'Warm air combined with elevated relative humidity slows evaporative cooling. Keep water accessible and pace outdoor exertion.',
      basis: `${current.humidity}% humidity at ${formatTemperature(current.temperature, unit)}°${unit}`,
      severity: 'advisory',
      icon: 'droplets',
    });
  }

  // 3. Cold weather / Warm clothing recommendation
  const lowTempC = Math.min(current.temperature, today?.tempMin ?? current.temperature);
  if (lowTempC <= 12 || current.apparentTemperature <= 10) {
    const isFreezing = lowTempC <= 2;
    recommendations.push({
      id: 'warm-clothing',
      title: isFreezing ? 'Wear insulated thermal layers' : 'Wear warm clothing',
      description: isFreezing
        ? 'Near-freezing or sub-freezing temperatures are expected. Wear an insulated coat, gloves, and layered knitwear, and watch for slick morning surfaces.'
        : 'Cool temperatures call for a warm jacket or layered sweater, especially during early morning and late evening hours.',
      basis: `Low of ${formatTemperature(lowTempC, unit)}°${unit} · Feels like ${formatTemperature(current.apparentTemperature, unit)}°${unit}`,
      severity: isFreezing ? 'caution' : 'advisory',
      icon: 'shirt',
    });
  }

  // 4. Wind advisory
  const peakWindKmh = Math.max(current.windSpeed, today?.windSpeedMax ?? current.windSpeed);
  if (peakWindKmh >= 32) {
    recommendations.push({
      id: 'wind-advisory',
      title: 'Prepare for brisk winds',
      description:
        'Sustained gusts may affect cycling, high-profile vehicles, and light outdoor items. A windproof outer layer is recommended.',
      basis: `Winds up to ${formatWindSpeed(peakWindKmh, unit)}`,
      severity: peakWindKmh >= 50 ? 'caution' : 'advisory',
      icon: 'wind',
    });
  }

  // 5. UV / Sun protection
  const uvMax = today?.uvIndexMax ?? 0;
  if (uvMax >= 6 && !currentCondition.isRainy) {
    recommendations.push({
      id: 'uv-protection',
      title: 'Apply UV protection outdoors',
      description:
        'High ultraviolet intensity is projected around solar noon. Use broad-spectrum SPF 30+ sunscreen, sunglasses, and shade breaks.',
      basis: `Peak UV Index ${uvMax.toFixed(1)}`,
      severity: 'advisory',
      icon: 'sun',
    });
  }

  // 6. Visibility / Fog advisory
  if (current.weatherCode === 45 || current.weatherCode === 48) {
    recommendations.push({
      id: 'fog-visibility',
      title: 'Allow extra travel time in fog',
      description:
        'Surface fog reduces roadway and transit visibility. Use low-beam headlights and leave additional braking distance.',
      basis: `${currentCondition.label} reported at observation`,
      severity: 'advisory',
      icon: 'eye',
    });
  }

  // 7. Fallback balanced conditions card if weather is mild and calm
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'favorable-conditions',
      title: 'Favorable outdoor conditions',
      description:
        'Temperatures, wind speeds, and precipitation risk remain well balanced today. Ideal conditions for commuting, outdoor exercise, and daytime errands.',
      basis: `${formatTemperature(current.temperature, unit)}°${unit} · ${currentCondition.label}`,
      severity: 'normal',
      icon: 'check',
    });
  }

  // Add a helpful 7-day planning note if we only have 1 card so the grid feels balanced and insightful
  if (recommendations.length === 1 && daily.length >= 7) {
    const maxWeekC = Math.max(...daily.map((d) => d.tempMax));
    const minWeekC = Math.min(...daily.map((d) => d.tempMin));
    const rainyDays = daily.filter(
      (d) => getWeatherCondition(d.weatherCode).isRainy || d.precipitationSum >= 1
    ).length;

    recommendations.push({
      id: 'weekly-outlook',
      title:
        rainyDays > 0
          ? `Pack rain protection on ${rainyDays} upcoming ${rainyDays === 1 ? 'day' : 'days'}`
          : 'Dry pattern across the 7-day window',
      description:
        rainyDays > 0
          ? `Temperatures will range between ${formatTemperature(minWeekC, unit)}°${unit} and ${formatTemperature(maxWeekC, unit)}°${unit} this week, with wet conditions expected on ${rainyDays} ${rainyDays === 1 ? 'day' : 'days'}.`
          : `Stable dry weather persists across the 7-day forecast, with temperatures spanning ${formatTemperature(minWeekC, unit)}°${unit} to ${formatTemperature(maxWeekC, unit)}°${unit}.`,
      basis: '7-day forecast summary',
      severity: 'normal',
      icon: rainyDays > 0 ? 'umbrella' : 'sun',
    });
  }

  return recommendations.slice(0, 4);
}
