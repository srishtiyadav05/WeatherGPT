import { View, Text } from 'react-native';
import Svg, {
  Circle,
  Line,
  Polyline,
  Text as SvgText,
} from 'react-native-svg';
export const TemperatureGraph = ({ weather, styles }: any) => {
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
  
