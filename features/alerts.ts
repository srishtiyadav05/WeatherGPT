const getSeverityPriority = (severity: string) => {
  if (severity === 'severe') return 3;
  if (severity === 'warning') return 2;
  return 1;
};

export const getWeatherAlert = (weather: any) => {
  if (!weather?.hourly?.time) {
    return null;
  }

  const now = new Date();

  const upcoming = weather.hourly.time
    .map((time: string, index: number) => ({
      date: new Date(time),
      code: weather.hourly.weather_code[index],
      rainProbability:
        weather.hourly.precipitation_probability?.[index] ?? 0,
      temperature:
        weather.hourly.temperature_2m[index],
      rain:
        weather.hourly.rain?.[index] ?? 0,
      windSpeed:
        weather.hourly.wind_speed_10m?.[index] ?? 0,
    }))
    .filter((hour: any) => hour.date >= now)
    .slice(0, 12);

  if (upcoming.length === 0) {
    return null;
  }

  const alerts: any[] = [];

  // Thunderstorm
  const thunderstorm = upcoming.find(
    (hour: any) =>
      hour.code >= 95 && hour.code <= 99
  );

  if (thunderstorm) {
    alerts.push({
      icon: '⛈️',
      severity: 'warning',
      title: 'Thunderstorm Expected',
      message: `Thunderstorm conditions are expected around ${thunderstorm.date.toLocaleTimeString(
        [],
        {
          hour: 'numeric',
          minute: '2-digit',
        }
      )}. Stay indoors if possible, avoid open areas, trees, and exposed locations, and postpone unnecessary travel until the storm passes.`,
    });
  }

  // Snow
  const snow = upcoming.find(
    (hour: any) =>
      (hour.code >= 71 && hour.code <= 77) ||
      hour.code === 85 ||
      hour.code === 86
  );

  if (snow) {
    alerts.push({
      icon: '❄️',
      severity: 'advisory',
      title: 'Snow Expected',
      message:
  'Snowfall is possible during the forecast period. Roads and surfaces may become slippery. Avoid unnecessary travel, drive carefully, and wear suitable footwear when outdoors.',
    });
  }

  // Strong wind
  const strongWindIndex = upcoming.findIndex(
    (hour: any) => hour.windSpeed >= 40
  );
  
  let strongWind = null;
  
  if (
    strongWindIndex !== -1 &&
    upcoming[strongWindIndex + 1]?.windSpeed >= 40
  ) {
    strongWind = upcoming[strongWindIndex];
  }

  if (strongWind) {
    const severity =
      strongWind.windSpeed >= 80
        ? 'severe'
        : strongWind.windSpeed >= 60
        ? 'warning'
        : 'advisory';

    alerts.push({
      icon: '💨',
      severity,
      title: 'Strong Winds Expected',
      message: `Wind speeds may reach ${Math.round(
        strongWind.windSpeed
      )} km/h around ${strongWind.date.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })}. Secure loose objects, avoid unnecessary outdoor activities, and take extra care while travelling.`,
    });
  }

  // Rain
  const significantRain = upcoming.find(
    (hour: any) =>
      hour.rainProbability >= 70 &&
      hour.rain > 0.5
  );

  if (significantRain) {
    let rainIntensity = 'Light rain';

    if (significantRain.rain >= 10) {
      rainIntensity = 'Heavy rain';
    } else if (significantRain.rain >= 2) {
      rainIntensity = 'Moderate rain';
    }

    const severity =
      rainIntensity === 'Heavy rain'
        ? 'severe'
        : rainIntensity === 'Moderate rain'
        ? 'warning'
        : 'advisory';

    alerts.push({
      icon: '🌧️',
      severity,
      title: `${rainIntensity} Expected`,
      message: `${rainIntensity} may occur around ${significantRain.date.toLocaleTimeString(
        [],
        {
          hour: 'numeric',
          minute: '2-digit',
        }
      )}. Rain probability is ${Math.round(
        significantRain.rainProbability
      )}%, with around ${significantRain.rain} mm of rainfall expected. ${
        rainIntensity === 'Heavy rain'
  ? 'Avoid unnecessary travel, stay alert for waterlogging in low-lying areas, and keep important belongings protected from rain.'
          : rainIntensity === 'Moderate rain'
          ? 'Carry rain protection and plan travel accordingly.'
          : 'Consider carrying an umbrella if you are heading outside.'
      }`,
    });
  }

  // Extreme heat
  const extremeHeatIndex = upcoming.findIndex(
    (hour: any) => hour.temperature >= 40
  );
  
  let extremeHeat = null;
  
  if (
    extremeHeatIndex !== -1 &&
    upcoming[extremeHeatIndex + 1]?.temperature >= 40
  ) {
    extremeHeat = upcoming[extremeHeatIndex];
  }

  if (extremeHeat) {
    alerts.push({
      icon: '🌡️',
      severity:
        extremeHeat.temperature >= 45
          ? 'severe'
          : 'warning',
      title: 'Extreme Heat Alert',
      message: `Temperature may reach ${Math.round(
        extremeHeat.temperature
      )}°C. Stay hydrated, avoid prolonged exposure to the heat, and limit strenuous outdoor activity during the hottest hours.`,
    });
  }

  if (alerts.length === 0) {
    return null;
  }

  alerts.sort(
    (a, b) =>
      getSeverityPriority(b.severity) -
      getSeverityPriority(a.severity)
  );

  return alerts[0];
};