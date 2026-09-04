import { ScrollView, Text, View } from 'react-native';

export const HourlyForecast = ({
  weather,
  styles,
}: any) => {
  return (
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
  );
};