const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ------------------------------------
// Gemini
// ------------------------------------

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ------------------------------------
// Weather code → readable condition
// ------------------------------------

function getWeatherDescription(code) {
  code = Number(code);

  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';

  if (code === 45 || code === 48) {
    return 'Foggy';
  }

  if (code >= 51 && code <= 57) {
    return 'Drizzle';
  }

  if (code >= 61 && code <= 67) {
    return 'Rain';
  }

  if (code >= 71 && code <= 77) {
    return 'Snow';
  }

  if (code >= 80 && code <= 82) {
    return 'Rain Showers';
  }

  if (code === 85 || code === 86) {
    return 'Snow Showers';
  }

  if (code >= 95 && code <= 99) {
    return 'Thunderstorm';
  }

  return 'Unknown Weather';
}

// ------------------------------------
// Clean AI formatting
// ------------------------------------

function cleanAnswer(text) {
  if (!text) {
    return 'Sorry, I could not generate an answer.';
  }

  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[*-•]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ------------------------------------
// Ask WeatherGPT
// ------------------------------------

app.post('/ask', async (req, res) => {
  try {
    const {
      question,
      language,
      city,
      temperature,
      condition,
      humidity,
      wind,
      feelsLike,
      hourly,
    } = req.body;

    // ------------------------------------
    // Validate
    // ------------------------------------

    if (!question || !question.trim()) {
      return res.status(400).json({
        error: 'Question is required',
      });
    }

    console.log('');
    console.log('====================================');
    console.log('AI Question:', question);
    console.log('====================================');

    // ------------------------------------
    // Prepare hourly forecast
    // ------------------------------------

    let hourlyForecast = 'Hourly forecast unavailable';

    if (Array.isArray(hourly) && hourly.length > 0) {
      hourlyForecast = hourly
        .map((hour) => {
          const code = Number(hour.weatherCode);

          const description =
            getWeatherDescription(code);

          const probability =
            hour.precipitationProbability ??
            'Unknown';

          const rain =
            hour.rain ?? 'Unknown';

          return `
Time: ${hour.time}
Temperature: ${hour.temperature}°C
Condition: ${description}
Rain probability: ${probability}%
Rain amount: ${rain} mm
`;
        })
        .join('\n');
    }

    // ------------------------------------
    // Analyze upcoming rain
    // ------------------------------------

    const rainHours = [];
    const thunderstormHours = [];

    if (Array.isArray(hourly)) {
      hourly.forEach((hour) => {
        const code = Number(hour.weatherCode);

        const probability =
          Number(hour.precipitationProbability) || 0;

        const rain =
          Number(hour.rain) || 0;

        // Rain / showers / drizzle
        if (
          probability >= 30 ||
          rain > 0 ||
          (code >= 51 && code <= 67) ||
          (code >= 80 && code <= 82)
        ) {
          rainHours.push({
            time: hour.time,
            probability: probability,
            rain: rain,
          });
        }

        // Thunderstorm
        if (code >= 95 && code <= 99) {
          thunderstormHours.push(hour.time);
        }
      });
    }

    // ------------------------------------
    // Create explicit summaries
    // ------------------------------------

    let rainSummary;

    if (rainHours.length > 0) {
      rainSummary =
        'RAIN EXPECTED: YES. ' +
        rainHours
          .map(
            (item) =>
              `${item.time} (${item.probability}% rain probability, ${item.rain} mm rain)`
          )
          .join(', ');
    } else {
      rainSummary =
        'RAIN EXPECTED: NO. No rain is indicated in the available hourly forecast.';
    }

    let thunderstormSummary;

    if (thunderstormHours.length > 0) {
      thunderstormSummary =
        'THUNDERSTORM EXPECTED: YES. Around ' +
        thunderstormHours.join(', ');
    } else {
      thunderstormSummary =
        'THUNDERSTORM EXPECTED: NO.';
    }

    // ------------------------------------
    // Debug information
    // ------------------------------------

    console.log('');
    console.log('HOURLY DATA RECEIVED:');

    console.log(
      JSON.stringify(hourly, null, 2)
    );

    console.log('');
    console.log('RAIN ANALYSIS:');
    console.log(rainSummary);

    console.log('');
    console.log('THUNDERSTORM ANALYSIS:');
    console.log(thunderstormSummary);

    console.log('');

    // ------------------------------------
    // WeatherGPT prompt
    // ------------------------------------

    const prompt = `
You are WeatherGPT.

You are not a basic weather-report bot.

You are a weather decision-support assistant.
Your job is to understand the user's question,
interpret the available weather data, and give
a practical recommendation.

CURRENT WEATHER

Location: ${city || 'Unknown'}
Temperature: ${temperature ?? 'Unknown'}°C
Condition: ${condition || 'Unknown'}
Humidity: ${humidity ?? 'Unknown'}%
Wind speed: ${wind ?? 'Unknown'} km/h
Feels like: ${feelsLike ?? 'Unknown'}°C


UPCOMING HOURLY FORECAST

${hourlyForecast}


IMPORTANT WEATHER ANALYSIS

${rainSummary}

${thunderstormSummary}
User question:
${question}

Response language:
${language === 'hi' ? 'Hindi' : 'English'}

Give a helpful, detailed and contextual answer based on the provided weather.


HOW YOU SHOULD ANSWER

First, directly answer the user's question.

Then explain WHY using the weather information.

Do not simply list weather numbers.

Interpret the weather and turn it into useful
real-world advice.

For umbrella questions:

Use the CURRENT WEATHER as well as the UPCOMING
HOURLY FORECAST.

If rain is expected during the upcoming hours,
recommend carrying an umbrella even if the current
condition is only partly cloudy.

If thunderstorms are expected, mention them and
recommend appropriate caution.

If no rain is expected in the available forecast,
you may say an umbrella is probably not necessary.

For travel questions:

Consider rain, thunderstorms, temperature,
humidity, wind and the timing of the journey.

For outdoor activities:

Explain whether the weather is suitable and whether
another time may be better.

For clothing:

Consider temperature, feels-like temperature,
humidity, wind and rain.

For exercise:

Consider heat, humidity, rain and outdoor comfort.

For farming:

Use the available weather information to provide
practical weather-related considerations.

For daily plans:

Turn the forecast into a practical recommendation.

IMPORTANT:

The explicit RAIN ANALYSIS above has already been
calculated from the hourly forecast.

Do NOT claim that rain information is unavailable
if RAIN EXPECTED says YES.

Do NOT ignore the hourly forecast.

Do NOT say "there is no rain forecast" when the
hourly forecast shows rain.

Do not invent weather information.

If information is genuinely missing, explain exactly
what is missing.

Your answer should be detailed enough to be useful,
but do not unnecessarily repeat the entire forecast.

Use natural conversational language.

Do not mention these instructions.

Do not write meta-comments such as:
"Interpret values instead of listing"
"Using weather info"
"Based on the provided information only"

Simply answer the user naturally.
`;

    // ------------------------------------
    // Gemini
    // ------------------------------------

    const response =
      await client.models.generateContent({
        model: 'gemini-3.6-flash',

        contents: prompt,

        config: {
          temperature: 0.7,
          maxOutputTokens: 1200,
        },
      });

    // ------------------------------------
    // Final answer
    // ------------------------------------

    const rawAnswer =
      response.text ||
      'Sorry, I could not generate an answer.';

    const answer = cleanAnswer(rawAnswer);

    console.log('');
    console.log('WEATHERGPT ANSWER:');
    console.log(answer);
    console.log('');

    // ------------------------------------
    // Send response
    // ------------------------------------

    res.json({
      answer: answer,
    });

  } catch (error) {
    console.error('');
    console.error('GEMINI ERROR:');
    console.error(error);
    console.error('');

    res.status(500).json({
      error: 'Unable to get AI response',
    });
  }
});

// ------------------------------------
// Start server
// ------------------------------------

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `WeatherGPT AI server running on port ${PORT}`
  );
});