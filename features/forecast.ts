export const getForecastCondition = (code: number) => {
    if (code === 0) {
      return { icon: '☀️', condition: 'Clear' };
    } else if (code <= 3) {
      return { icon: '🌤️', condition: 'Partly Cloudy' };
    } else if (code <= 48) {
      return { icon: '☁️', condition: 'Cloudy' };
    } else if (code <= 67) {
      return { icon: '🌧️', condition: 'Rainy' };
    } else if (code <= 77) {
      return { icon: '❄️', condition: 'Snowy' };
    } else if (code <= 82) {
      return { icon: '🌦️', condition: 'Rain Showers' };
    } else if (code <= 99) {
      return { icon: '⛈️', condition: 'Thunderstorm' };
    }
  
    return { icon: '🌤️', condition: 'Partly Cloudy' };
  };
export const getWeatherDescription = (
    code: number,
    isDay: boolean = true
  ) => {
    if (code === 0) {
      return isDay ? 'Clear Sky ☀️' : 'Clear Sky 🌙';
    }
  
    if (code === 1) {
      return isDay ? 'Mainly Clear 🌤️' : 'Mainly Clear 🌙';
    }
  
    if (code === 2) {
      return isDay ? 'Partly Cloudy ⛅' : 'Partly Cloudy ☁️';
    }
  
    if (code === 3) {
      return 'Overcast ☁️';
    }
  
    if (code <= 48) return 'Cloudy ☁️';
    if (code <= 67) return 'Rainy 🌧️';
    if (code <= 77) return 'Snowy ❄️';
    if (code <= 82) return 'Rain Showers 🌦️';
    if (code <= 99) return 'Thunderstorm ⛈️';
  
    return 'Unknown';
  };