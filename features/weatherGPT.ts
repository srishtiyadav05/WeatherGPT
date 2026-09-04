const getWeatherDescription = (
    code: number,
    isDay: boolean = true
  ) => {
    if (code === 0) return isDay ? 'Clear Sky ☀️' : 'Clear Sky 🌙';
    if (code === 1) return isDay ? 'Mainly Clear 🌤️' : 'Mainly Clear 🌙';
    if (code === 2) return isDay ? 'Partly Cloudy ⛅' : 'Partly Cloudy ☁️';
    if (code === 3) return 'Overcast ☁️';
    if (code <= 48) return 'Cloudy ☁️';
    if (code <= 67) return 'Rainy 🌧️';
    if (code <= 77) return 'Snowy ❄️';
    if (code <= 82) return 'Rain Showers 🌦️';
    if (code <= 99) return 'Thunderstorm ⛈️';
    return 'Unknown';
  };
export const askWeatherGPT = async (
    question: string,
    language: 'en' | 'hi',
    weather: any,
    location: string | null,
    setAiAnswer: (answer: string) => void,
    setAskingAI: (asking: boolean) => void,
  ) => {
    if (!question.trim()) {
      return;
    }
  
    if (!weather || !location) {
      setAiAnswer('Please search for a city or use your location first.');
      return;
    }
  
    setAskingAI(true);
    setAiAnswer('');
  
    try {
        console.log('AI REQUEST STARTED');
      const response = await fetch(
        'http://10.114.26.210:3000/ask',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: question,
            language: language,
            city: location,
          
            temperature: weather.current.temperature_2m,
          
            condition: getWeatherDescription(
              weather.current.weather_code,
              weather.current.is_day === 1
            ),
          
            humidity: weather.current.relative_humidity_2m,
          
            wind: weather.current.wind_speed_10m,
          
            feelsLike: weather.current.apparent_temperature,
          
            hourly: weather.hourly.time
  .map((time, index) => ({
    time: time,
    temperature: weather.hourly.temperature_2m[index],
    weatherCode: weather.hourly.weather_code[index],
    isDay:weather.hourly.is_day?.[index] ?? 1,
    precipitationProbability:
      weather.hourly.precipitation_probability?.[index] ?? null,
    rain:
      weather.hourly.rain?.[index] ?? null,
    date: new Date(time),
  }))
  .filter((hour) => hour.date >= new Date())
  .slice(0, 12)
  .map(({ date, ...hour }) => hour)
          }),
        }
      );
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || 'AI request failed');
      }
  
      setAiAnswer(data.answer);
    } catch (error) {
      console.log('AI Error:', error);
      setAiAnswer(
        'Unable to connect to WeatherGPT. Make sure the AI server is running.'
      );
    }
  
    setAskingAI(false);
  };