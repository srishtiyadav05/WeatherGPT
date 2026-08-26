import * as Location from 'expo-location';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Line,
  Polyline,
  Text as SvgText,
} from 'react-native-svg';

export default function HomeScreen() {
  const [city, setCity] = useState('');
  const [location, setLocation] = useState<string | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [question , setQuestion]=useState('');
  const [aiAnswer , setAiAnswer]=useState('');
  const [askingAI , setAskingAI]=useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');


  const getWeather = async (
    latitude: number,
    longitude: number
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

  const getLocation = async () => {
    setLoadingLocation(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setLocation('Location permission denied');
        setLoadingLocation(false);
        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({});

      const { latitude, longitude } =
        currentLocation.coords;

      await getWeather(latitude, longitude);

      const places = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (places.length > 0) {
        const place = places[0];

        const cityName =
          place.city ||
          place.district ||
          place.subregion ||
          'Unknown location';

        const stateName = place.region || '';

        setLocation(
          `${cityName}${stateName ? ', ' + stateName : ''}`
        );
      }
    } catch (error) {
      console.log('Location error:', error);
      setLocation('Unable to get location');
    }

    setLoadingLocation(false);
  };

  const searchCity = async () => {
    if (!city.trim()) {
      return;
    }

    setLoadingLocation(true);

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        setLocation('City not found');
        setLoadingLocation(false);
        return;
      }

      const place = data.results[0];

      await getWeather(
        place.latitude,
        place.longitude
      );

      setLocation(
        `${place.name}${place.admin1 ? ', ' + place.admin1 : ''}`
      );
    } catch (error) {
      console.log('Search error:', error);
      setLocation('Unable to find weather');
    }

    setLoadingLocation(false);
  };
  const askWeatherGPT = async () => {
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
      const response = await fetch(
        'http://192.168.8.210:3000/ask',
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

  const getWeatherDescription = (
    code: number,
    isDay: boolean = true
  ) => {
    if (code === 0) {
      return isDay
        ? 'Clear Sky ☀️'
        : 'Clear Sky 🌙';
    }

    if (code === 1) {
      return isDay
        ? 'Mainly Clear 🌤️'
        : 'Mainly Clear 🌙';
    }

    if (code === 2) {
      return isDay
        ? 'Partly Cloudy ⛅'
        : 'Partly Cloudy ☁️';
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
  const getWeatherAlert = () => {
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
      }))
      .filter((hour: any) => hour.date >= now)
      .slice(0, 12);
  
    if (upcoming.length === 0) {
      return null;
    }
  
    const thunderstorm = upcoming.find(
      (hour: any) =>
        hour.code >= 95 && hour.code <= 99
    );
  
    if (thunderstorm) {
      return {
        icon: '⛈️',
        title: 'Thunderstorm Expected',
        message: `Thunderstorm conditions are expected around ${thunderstorm.date.toLocaleTimeString(
          [],
          {
            hour: 'numeric',
            minute: '2-digit',
          }
        )}. Avoid open and exposed areas during the storm.`,
      };
    }
  
    const snow = upcoming.find(
      (hour: any) =>
        (hour.code >= 71 && hour.code <= 77) ||
        hour.code === 85 ||
        hour.code === 86
    );
  
    if (snow) {
      return {
        icon: '❄️',
        title: 'Snow Expected',
        message:
          'Snowfall is possible during the forecast period. Roads and surfaces may become slippery.',
      };
    }
  
    const significantRain= upcoming.find(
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
    
      return {
        icon: '🌧️',
        title: `${rainIntensity} Expected`,
        message: `${rainIntensity} may occur around ${significantRain.date.toLocaleTimeString(
          [],
          {
            hour: 'numeric',
            minute: '2-digit',
          }
        )}. Rain probability is ${Math.round(
          significantRain.rainProbability
        )}%, with around ${significantRain.rain} mm of rainfall expected. Consider carrying an umbrella if you're heading outside.`,
      };
    }
  
    const extremeHeat = upcoming.find(
      (hour: any) =>
        hour.temperature >= 40
    );
  
    if (extremeHeat) {
      return {
        icon: '🌡️',
        title: 'Extreme Heat Alert',
        message: `Temperature may reach ${Math.round(
          extremeHeat.temperature
        )}°C. Stay hydrated and avoid prolonged exposure to the heat.`,
      };
    }
  
    return null;
  };
  const TemperatureGraph = () => {
    if (!weather?.hourly?.time) {
      return null;
    }
  
    const forecast = weather.hourly.time
      .map((time: string, index: number) => ({
        time,
        temperature:
          weather.hourly.temperature_2m[index],
        date: new Date(time),
      }))
      .filter(
        (item: any) =>
          item.date >= new Date()
      )
      .slice(0, 12);
  
    if (forecast.length === 0) {
      return null;
    }
  
    const temperatures = forecast.map(
      (item: any) => item.temperature
    );
  
    const minTemp = Math.floor(
      Math.min(...temperatures) - 1
    );
  
    const maxTemp = Math.ceil(
      Math.max(...temperatures) + 1
    );
  
    const graphWidth = 330;
    const graphHeight = 150;
    const padding = 25;
  
    const usableWidth =
      graphWidth - padding * 2;
  
    const usableHeight =
      graphHeight - padding * 2;
  
    const points = forecast.map(
      (item: any, index: number) => {
        const x =
          padding +
          (index /
            Math.max(forecast.length - 1, 1)) *
            usableWidth;
  
        const y =
          padding +
          ((maxTemp - item.temperature) /
            Math.max(maxTemp - minTemp, 1)) *
            usableHeight;
  
        return {
          x,
          y,
          temperature: item.temperature,
          time: item.date,
        };
      }
    );
  
    const polylinePoints = points
      .map(
        (point: any) =>
          `${point.x},${point.y}`
      )
      .join(' ');
  
    return (
      <View style={styles.graphCard}>
        <Text style={styles.graphTitle}>
          Temperature Trend
        </Text>
  
        <Text style={styles.graphSubtitle}>
          Next 12 hours
        </Text>
  
        <Svg
          width={graphWidth}
          height={graphHeight}
        >
          {/* Horizontal guide lines */}
          <Line
            x1={padding}
            y1={padding}
            x2={graphWidth - padding}
            y2={padding}
            stroke="#DDEAF3"
            strokeWidth="1"
          />
  
          <Line
            x1={padding}
            y1={graphHeight / 2}
            x2={graphWidth - padding}
            y2={graphHeight / 2}
            stroke="#DDEAF3"
            strokeWidth="1"
          />
  
          <Line
            x1={padding}
            y1={graphHeight - padding}
            x2={graphWidth - padding}
            y2={graphHeight - padding}
            stroke="#DDEAF3"
            strokeWidth="1"
          />
  
          {/* Temperature line */}
          <Polyline
            points={polylinePoints}
            fill="none"
            stroke="#1479C9"
            strokeWidth="3"
          />
  
          {/* Temperature points */}
          {points.map(
            (point: any, index: number) => (
              <Circle
                key={index}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#1479C9"
              />
            )
          )}
  
          {/* First temperature */}
          <SvgText
            x={points[0].x}
            y={points[0].y - 10}
            fontSize="11"
            fill="#173B57"
            textAnchor="middle"
          >
            {Math.round(
              points[0].temperature
            )}°
          </SvgText>
  
          {/* Last temperature */}
          <SvgText
            x={
              points[points.length - 1].x
            }
            y={
              points[points.length - 1].y - 10
            }
            fontSize="11"
            fill="#173B57"
            textAnchor="middle"
          >
            {Math.round(
              points[points.length - 1]
                .temperature
            )}°
          </SvgText>
  
          {/* First time */}
          <SvgText
            x={points[0].x}
            y={graphHeight - 5}
            fontSize="10"
            fill="#777777"
            textAnchor="middle"
          >
            {points[0].time.toLocaleTimeString(
              [],
              {
                hour: 'numeric',
              }
            )}
          </SvgText>
  
          {/* Last time */}
          <SvgText
            x={
              points[points.length - 1].x
            }
            y={graphHeight - 5}
            fontSize="10"
            fill="#777777"
            textAnchor="middle"
          >
            {points[
              points.length - 1
            ].time.toLocaleTimeString([], {
              hour: 'numeric',
            })}
          </SvgText>
        </Svg>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>WeatherGPT</Text>

        <Text style={styles.tagline}>
          Your AI-powered weather assistant
        </Text>
      </View>
      <View style={styles.languageBox}>
  <Text style={styles.languageLabel}>
    🌐 Language
  </Text>

  <View style={styles.languageButtons}>
    <Pressable
      style={[
        styles.languageButton,
        language === 'en' && styles.selectedLanguage,
      ]}
      onPress={() => setLanguage('en')}
    >
      <Text
        style={[
          styles.languageButtonText,
          language === 'en' && styles.selectedLanguageText,
        ]}
      >
        English
      </Text>
    </Pressable>

    <Pressable
      style={[
        styles.languageButton,
        language === 'hi' && styles.selectedLanguage,
      ]}
      onPress={() => setLanguage('hi')}
    >
      <Text
        style={[
          styles.languageButtonText,
          language === 'hi' && styles.selectedLanguageText,
        ]}
      >
        हिंदी
      </Text>
    </Pressable>
  </View>
</View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.input}
          placeholder="Enter your city..."
          placeholderTextColor="#8A8A8A"
          value={city}
          onChangeText={setCity}
        />

        <Pressable
          style={styles.searchButton}
          onPress={searchCity}
        >
          <Text style={styles.searchButtonText}>
            Search
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.locationButton}
        onPress={getLocation}
      >
        <Text style={styles.locationButtonText}>
          {loadingLocation
            ? 'Getting weather...'
            : '📍 Use My Location'}
        </Text>
      </Pressable>

      {location && (
        <Text style={styles.locationText}>
          📍 {location}
        </Text>
      )}

      {weather ? (
        <View style={styles.weatherCard}>
          <Text style={styles.locationTitle}>
            📍 {location || 'Your Location'}
          </Text>

          <Text style={styles.temperature}>
            {Math.round(weather.current.temperature_2m)}°
          </Text>

          <Text style={styles.condition}>
            {getWeatherDescription(
              weather.current.weather_code,
              weather.current.is_day === 1
            )}
          </Text>

          <View style={styles.detailsRow}>
            <View style={styles.detail}>
              <Text style={styles.detailValue}>
                {weather.current.relative_humidity_2m}%
              </Text>
              <Text style={styles.detailLabel}>
                Humidity
              </Text>
            </View>

            <View style={styles.detail}>
              <Text style={styles.detailValue}>
                {Math.round(weather.current.wind_speed_10m)} km/h
              </Text>
              <Text style={styles.detailLabel}>
                Wind
              </Text>
            </View>

            <View style={styles.detail}>
              <Text style={styles.detailValue}>
                {Math.round(weather.current.pressure_msl)} hPa
              </Text>
              <Text style={styles.detailLabel}>
                Pressure
              </Text>
            </View>
            <View style={styles.detail}>
  <Text style={styles.detailValue}>
    {Math.round(
      weather.hourly.precipitation_probability?.find(
        (_: number, index: number) =>
          new Date(
            weather.hourly.time[index]
          ) >= new Date()
      ) ?? 0
    )}%
  </Text>

  <Text style={styles.detailLabel}>
    Rain
  </Text>
</View>
          </View>

          <Text style={styles.feelsLike}>
  Feels like{' '}
  {Math.round(weather.current.apparent_temperature)}°
</Text>

<View style={styles.sunCard}>

  <View style={styles.sunItem}>
    <Text style={styles.sunIcon}>🌅</Text>

    <View>
      <Text style={styles.sunLabel}>
        Sunrise
      </Text>

      <Text style={styles.sunTime}>
        {weather?.daily?.sunrise?.[0]
          ? new Date(
              weather.daily.sunrise[0]
            ).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            })
          : '--'}
      </Text>
    </View>
  </View>

  <View style={styles.sunDivider} />

  <View style={styles.sunItem}>
    <Text style={styles.sunIcon}>🌇</Text>

    <View>
      <Text style={styles.sunLabel}>
        Sunset
      </Text>

      <Text style={styles.sunTime}>
        {weather?.daily?.sunset?.[0]
          ? new Date(
              weather.daily.sunset[0]
            ).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            })
          : '--'}
      </Text>
    </View>
  </View>

</View>

</View>
) : (
        <View style={styles.weatherCard}>
          <Text style={styles.locationTitle}>
            📍 No weather data yet
          </Text>

          <Text style={styles.condition}>
            Search for a city or use your location.
          </Text>
        </View>
      )}
{weather && getWeatherAlert() && (
  <View style={styles.alertCard}>
    <Text style={styles.alertTitle}>
      {getWeatherAlert()?.icon} WEATHER ALERT
    </Text>

    <Text style={styles.alertHeading}>
      {getWeatherAlert()?.title}
    </Text>

    <Text style={styles.alertMessage}>
      {getWeatherAlert()?.message}
    </Text>
  </View>
)}
<View style={styles.aiCard}>
  <Text style={styles.aiTitle}>
    🤖 Ask WeatherGPT
  </Text>

  <Text style={styles.aiText}>
    Ask anything about the current weather.
  </Text>

  <TextInput
    style={styles.aiInput}
    placeholder="e.g. Should I carry an umbrella?"
    placeholderTextColor="#8A8A8A"
    value={question}
    onChangeText={setQuestion}
    multiline
  />

  <Pressable
    style={styles.askButton}
    onPress={askWeatherGPT}
  >
    <Text style={styles.askButtonText}>
      {askingAI
        ? 'Thinking...'
        : 'Ask WeatherGPT →'}
    </Text>
  </Pressable>

  {aiAnswer !== '' && (
    <View style={styles.answerBox}>
      <Text style={styles.answerTitle}>
        WeatherGPT says:
      </Text>

      <Text style={styles.answerText}>
        {aiAnswer}
      </Text>
    </View>
  )}
</View>

      <TemperatureGraph />
      <Text style={styles.sectionTitle}>
        Today's Forecast
      </Text>

      <ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={styles.forecastScroll}
>
  {weather?.hourly?.time
    ?.map((time: string, index: number) => ({
      time,
      index,
      date: new Date(time),
    }))
    .filter(
      (item: any) => item.date >= new Date()
    )
    .slice(0, 24)
    .map((item: any) => {
      const index = item.index;

      const code =
        weather.hourly.weather_code[index];

      const rainProbability =
        weather.hourly.precipitation_probability?.[index] ?? 0;

        let icon = '🌤️';

        const hour = parseInt(
          item.time.substring(11, 13),
          10
        );
        
        const isDay = hour >= 6 && hour < 18;
        console.log(
          'TIME:',
          item.time,
          'HOUR:',
          hour,
          'IS DAY:',
          isDay,
          'CODE:',
          code
        );

      if (code === 0) {
        icon = isDay ? '☀️' : '🌙';
      } else if (code === 1) {
        icon = isDay ? '🌤️' : '🌙';
      } else if (code === 2) {
        icon = isDay ? '⛅' : '☁️';
      } else if (code === 3) {
        icon = '☁️';
      } else if (code <= 48) {
        icon = '☁️';
      } else if (code <= 67) {
        icon = '🌧️';
      } else if (code <= 77) {
        icon = '❄️';
      } else if (code <= 82) {
        icon = '🌦️';
      } else if (code <= 99) {
        icon = '⛈️';
      }

      return (
        <View
          style={styles.forecastCard}
          key={item.time}
        >
          <Text style={styles.forecastTime}>
            {item.date.toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </Text>

          <Text style={styles.forecastIcon}>
            {icon}
          </Text>

          <Text style={styles.forecastTemp}>
            {Math.round(
              weather.hourly.temperature_2m[index]
            )}
            °
          </Text>

          <Text style={styles.rainChance}>
            ☔ {Math.round(rainProbability)}%
          </Text>
        </View>
      );
    })}
</ScrollView> 
<Text style={styles.sectionTitle}>
  7-Day Forecast
</Text>

<View style={styles.dailyContainer}>
  {weather?.daily?.time?.map(
    (date: string, index: number) => {
      const code =
        weather.daily.weather_code[index];

      let icon = '🌤️';
      let condition = 'Partly Cloudy';

      if (code === 0) {
        icon = '☀️';
        condition = 'Clear';
      } else if (code <= 3) {
        icon = '🌤️';
        condition = 'Partly Cloudy';
      } else if (code <= 48) {
        icon = '☁️';
        condition = 'Cloudy';
      } else if (code <= 67) {
        icon = '🌧️';
        condition = 'Rainy';
      } else if (code <= 77) {
        icon = '❄️';
        condition = 'Snowy';
      } else if (code <= 82) {
        icon = '🌦️';
        condition = 'Rain Showers';
      } else if (code <= 99) {
        icon = '⛈️';
        condition = 'Thunderstorm';
      }

      const day = new Date(date).toLocaleDateString(
        [],
        {
          weekday: 'short',
        }
      );

      return (
        <View
          style={styles.dailyCard}
          key={date}
        >
          <Text style={styles.dayText}>
            {day}
          </Text>

          <Text style={styles.dailyIcon}>
            {icon}
          </Text>

          <View style={styles.conditionBox}>
            <Text style={styles.dailyCondition}>
              {condition}
            </Text>
            <Text style={styles.dailyRain}>
    ☔ {weather.daily.precipitation_probability_max?.[index] ?? 0}%
  </Text>

    
          </View>

          <View style={styles.temperatureBox}>
            <Text style={styles.dailyHigh}>
              {Math.round(
                weather.daily.temperature_2m_max[index]
              )}°
            </Text>

            <Text style={styles.highLabel}>
              High
            </Text>
          </View>

          <View style={styles.temperatureBox}>
            <Text style={styles.dailyLow}>
              {Math.round(
                weather.daily.temperature_2m_min[index]
              )}°
            </Text>

            <Text style={styles.lowLabel}>
              Low
            </Text>
          </View>
        </View>
      );
    }
  )}
</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF6FF',
  },

  header: {
    backgroundColor: '#1479C9',
    paddingTop: 65,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },

  tagline: {
    color: '#D9F0FF',
    fontSize: 16,
    marginTop: 6,
  },
  languageBox: {
    marginHorizontal: 20,
    marginTop: 18,
    marginBottom: 14,
  },
  
  languageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#173B57',
    marginBottom: 8,
  },
  
  languageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  
  languageButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D5E5EF',
    minWidth: 100,
    alignItems: 'center',
  },
  
  selectedLanguage: {
    backgroundColor: '#1479C9',
    borderColor: '#1479C9',
  },
  
  languageButtonText: {
    fontSize: 14,
    color: '#555555',
    fontWeight: '600',
  },
  
  selectedLanguageText: {
    color: '#FFFFFF',
  },

  searchBox: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 0,
    backgroundColor: '#FFFFFF',
    marginBottom:15,
    borderRadius: 16,
    padding: 8,
    elevation: 5,
  },

  input: {
    flex: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#222222',
  },

  searchButton: {
    backgroundColor: '#1479C9',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
    justifyContent: 'center',
  },

  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  locationButton: {
    marginHorizontal: 20,
    marginTop: 15,
    backgroundColor: '#173B57',
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
  },

  locationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  locationText: {
    textAlign: 'center',
    marginTop: 10,
    color: '#555555',
    fontSize: 14,
  },

  weatherCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 24,
    borderRadius: 24,
    elevation: 4,
  },

  locationTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },

  temperature: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#1479C9',
    marginTop: 10,
  },

  condition: {
    fontSize: 18,
    color: '#555555',
  },

  feelsLike: {
    fontSize: 15,
    color: '#777777',
    marginTop: 20,
  },

  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 25,
  },

  detail: {
    alignItems: 'center',
  },

  detailValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
  },

  detailLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  alertCard: {
  backgroundColor: '#FFF4E5',
  marginHorizontal: 20,
  marginBottom: 15,
  padding: 18,
  borderRadius: 20,
  borderWidth: 1,
  borderColor: '#FFD08A',
},

alertTitle: {
  fontSize: 13,
  fontWeight: 'bold',
  color: '#C26A00',
  marginBottom: 8,
},

alertHeading: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#173B57',
  marginBottom: 6,
},

alertMessage: {
  fontSize: 14,
  lineHeight: 21,
  color: '#444444',
},

  aiCard: {
    backgroundColor: '#173B57',
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 22,
  },

  aiTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
  },

  aiText: {
    color: '#D9EAF5',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },

  askButton: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginTop: 18,
    alignItems: 'center',
  },
  aiInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    fontSize: 15,
    color: '#222222',
    minHeight: 55,
    textAlignVertical: 'top',
  },
  
  answerBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
  },
  
  answerTitle: {
    color: '#173B57',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  
  answerText: {
    color: '#333333',
    fontSize: 15,
    lineHeight: 22,
  },

  askButtonText: {
    color: '#173B57',
    fontWeight: 'bold',
    fontSize: 15,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#173B57',
    marginHorizontal: 20,
    marginTop: 28,
    marginBottom: 12,
  },

  forecastScroll: {
    marginBottom: 30,
    paddingLeft:20,
  },

  forecastCard: {
    backgroundColor: '#FFFFFF',
    width: 92,
    paddingVertical: 14,
    marginRight: 10,
    alignItems: 'center',
    borderRadius: 16,
    elevation: 2,
  },

  forecastTime: {
    fontSize: 12,
    color: '#777777',
  },

  forecastIcon: {
    fontSize: 24,
    marginVertical: 8,
  },

  forecastTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  rainChance: {
    fontSize: 11,
    color: '#1479C9',
    fontWeight: '600',
    marginTop: 5,
  },
  graphCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
    padding: 18,
    borderRadius: 20,
    elevation: 3,
  },
  
  graphTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#173B57',
  },
  
  graphSubtitle: {
    fontSize: 12,
    color: '#888888',
    marginTop: 3,
    marginBottom: 8,
  },

  sunCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 5,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    elevation: 3,
  },
  
  sunItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  sunIcon: {
    fontSize: 28,
    marginRight: 10,
  },
  
  sunLabel: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 2,
  },
  
  sunTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#173B57',
  },
  
  sunDivider: {
    width: 1,
    height: 42,
    backgroundColor: '#DDDDDD',
  },
  dailyContainer: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  
  dailyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  
  dayText: {
    width: 40,
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
  },
  
  dailyIcon: {
    fontSize: 27,
    width: 42,
  },
  
  conditionBox: {
    flex: 1,
    marginLeft: 5,
  },
  
  dailyCondition: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
  },
  
  dailySubtext: {
    fontSize: 10,
    color: '#999999',
    marginTop: 3,
  },
  dailyRain: {
    fontSize: 11,
    color: '#1479C9',
    fontWeight: '600',
    marginTop: 4,
  },
  
  temperatureBox: {
    alignItems: 'center',
    width: 42,
  },
  
  dailyHigh: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1479C9',
  },
  
  dailyLow: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#777777',
  },
  
  highLabel: {
    fontSize: 9,
    color: '#999999',
  },
  
  lowLabel: {
    fontSize: 9,
    color: '#999999',
  },
});