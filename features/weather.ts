export const getWeather = async (
    latitude: number,
    longitude: number,
    setWeather: (weather:any) => void 
  ) => {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl,precipitation,is_day&hourly=temperature_2m,weather_code,precipitation_probability,rain,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`
    );
  
    const data = await response.json();
  
    setWeather({
      current: data.current,
      hourly: data.hourly,
      daily: data.daily,
    });
  };
