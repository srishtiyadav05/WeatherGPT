import * as Notifications from 'expo-notifications';
import { useEffect, useRef,useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getWeatherAlert } from '../../features/alerts';
import { sendWeatherNotification } from '../../features/notifications';
import {
  getForecastCondition,
  getWeatherDescription,
} from '../../features/forecast';
import { HourlyForecast } from '../../features/HourlyForecast';
import {
  getLocation as getCurrentLocation,
  searchCity as searchCityFromFeature,
} from '../../features/location';
import { TemperatureGraph } from '../../features/TemperatureGraph';
import { getWeather } from '../../features/weather';
import { askWeatherGPT } from '../../features/weatherGPT';
import { styles } from '../../styles/style';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
export default function HomeScreen() {
  const lastNotifiedAlert = useRef<string | null>(null);
  useEffect(() => {
    Notifications.requestPermissionsAsync();
  }, []);
  useEffect(() => {
    if (!weather) {
      return;
    }
  
    const alert = getWeatherAlert(weather);
  
    if (!alert) {
      return;
    }
  
    const alertSignature = `${alert.severity}-${alert.title}`;
  
    if (lastNotifiedAlert.current === alertSignature) {
      return;
    }
  
    lastNotifiedAlert.current = alertSignature;
  
    sendWeatherNotification(alert);
  }, [weather]);
  const [city, setCity] = useState('');
  const [location, setLocation] = useState<string | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [question , setQuestion]=useState('');
  const [aiAnswer , setAiAnswer]=useState('');
  const [askingAI , setAskingAI]=useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');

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
          onPress={() =>
            searchCityFromFeature(
              city,
              setLoadingLocation,
              setLocation,
              getWeather,
              setWeather
            )
          }
        >
          <Text style={styles.searchButtonText}>
            Search
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.locationButton}
        onPress={() =>
          getCurrentLocation(
            setLoadingLocation,
            setLocation,
            getWeather,
            setWeather
          )
        }
        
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
{weather && getWeatherAlert(weather) && (
  
  <View
  style={[
    styles.alertCard,
    getWeatherAlert(weather)?.severity === 'severe'
      ? styles.alertSevere
      : getWeatherAlert(weather)?.severity === 'warning'
      ? styles.alertWarning
      : styles.alertAdvisory,
  ]}
>
    <Text style={styles.alertSeverity}>
  {getWeatherAlert(weather)?.severity === 'severe'
    ? '🔴 Severe'
    : getWeatherAlert(weather)?.severity === 'warning'
    ? '🟠 Warning'
    : '🟡 Advisory'}
</Text>
    <Text style={styles.alertTitle}>
      {getWeatherAlert(weather)?.icon} WEATHER ALERT
    </Text>

    <Text style={styles.alertHeading}>
      {getWeatherAlert(weather)?.title}
    </Text>

    <Text style={styles.alertMessage}>
      {getWeatherAlert(weather)?.message}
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
    onPress={() =>
      askWeatherGPT(
        question,
        language,
        weather,
        location,
        setAiAnswer,
        setAskingAI
      )
    }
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

<TemperatureGraph weather={weather} styles={styles} />
      <Text style={styles.sectionTitle}>
        Today's Forecast
      </Text>

      <HourlyForecast
  weather={weather}
  styles={styles}
/>
<Text style={styles.sectionTitle}>
  7-Day Forecast
</Text>

<View style={styles.dailyContainer}>
  {weather?.daily?.time?.map(
    (date: string, index: number) => {
      const code =
        weather.daily.weather_code[index];

        const { icon, condition } = getForecastCondition(code);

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

