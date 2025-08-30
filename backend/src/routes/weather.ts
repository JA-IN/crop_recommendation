import { Router } from 'express';
import axios from 'axios';
import { config } from '../config';
import { validate, validateQuery } from '../middleware/validation';
import { weatherSchemas, commonSchemas } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { getCache, setCache } from '../config/redis';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @swagger
 * /api/v1/weather/current:
 *   get:
 *     summary: Get current weather data for a location
 *     tags: [Weather]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -90
 *           maximum: 90
 *         description: Latitude coordinate
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -180
 *           maximum: 180
 *         description: Longitude coordinate
 *     responses:
 *       200:
 *         description: Weather data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     temperature:
 *                       type: number
 *                       description: Temperature in Celsius
 *                     humidity:
 *                       type: number
 *                       description: Humidity percentage
 *                     rainfall:
 *                       type: string
 *                       enum: [Low, Medium, High]
 *                     sunlight:
 *                       type: string
 *                       enum: [Low, Medium, High]
 *                     windSpeed:
 *                       type: number
 *                       description: Wind speed in km/h
 *                     pressure:
 *                       type: number
 *                       description: Atmospheric pressure in hPa
 *                     description:
 *                       type: string
 *                       description: Weather description
 *                     icon:
 *                       type: string
 *                       description: Weather icon code
 *       400:
 *         description: Invalid coordinates
 *       500:
 *         description: Weather service error
 */
router.get('/current',
  validateQuery(weatherSchemas.getCurrent),
  asyncHandler(async (req, res) => {
    const { latitude, longitude } = req.query;
    
    // Check cache first
    const cacheKey = `weather:${latitude}:${longitude}`;
    const cachedWeather = await getCache(cacheKey);
    
    if (cachedWeather) {
      return res.json({
        success: true,
        data: cachedWeather,
        source: 'cache'
      });
    }

    try {
      // Call OpenWeatherMap API
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather`,
        {
          params: {
            lat: latitude,
            lon: longitude,
            appid: config.externalApis.weatherApiKey,
            units: 'metric'
          }
        }
      );

      const weatherData = response.data;
      
      // Transform data for frontend
      const transformedWeather = {
        temperature: Math.round(weatherData.main.temp),
        humidity: weatherData.main.humidity,
        rainfall: getRainfallLevel(weatherData.rain?.['1h'] || 0),
        sunlight: getSunlightLevel(weatherData.clouds.all),
        windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convert m/s to km/h
        pressure: weatherData.main.pressure,
        description: weatherData.weather[0].description,
        icon: weatherData.weather[0].icon
      };

      // Cache for 30 minutes
      await setCache(cacheKey, transformedWeather, 1800);

      logger.info(`Weather data fetched for coordinates: ${latitude}, ${longitude}`);

      res.json({
        success: true,
        data: transformedWeather,
        source: 'api'
      });
    } catch (error) {
      logger.error('Error fetching weather data:', error);
      
      // Return mock data if API fails
      const mockWeather = {
        temperature: 28,
        humidity: 65,
        rainfall: 'Low',
        sunlight: 'High',
        windSpeed: 12,
        pressure: 1013,
        description: 'Partly cloudy',
        icon: '02d'
      };

      res.json({
        success: true,
        data: mockWeather,
        source: 'mock',
        message: 'Using mock data due to weather service unavailability'
      });
    }
  })
);

/**
 * @swagger
 * /api/v1/weather/forecast:
 *   get:
 *     summary: Get weather forecast for a location
 *     tags: [Weather]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -90
 *           maximum: 90
 *         description: Latitude coordinate
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -180
 *           maximum: 180
 *         description: Longitude coordinate
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 7
 *           default: 5
 *         description: Number of days for forecast
 *     responses:
 *       200:
 *         description: Weather forecast retrieved successfully
 */
router.get('/forecast',
  validateQuery(weatherSchemas.getCurrent),
  asyncHandler(async (req, res) => {
    const { latitude, longitude, days = 5 } = req.query;
    
    // Check cache first
    const cacheKey = `forecast:${latitude}:${longitude}:${days}`;
    const cachedForecast = await getCache(cacheKey);
    
    if (cachedForecast) {
      return res.json({
        success: true,
        data: cachedForecast,
        source: 'cache'
      });
    }

    try {
      // Call OpenWeatherMap API for forecast
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast`,
        {
          params: {
            lat: latitude,
            lon: longitude,
            appid: config.externalApis.weatherApiKey,
            units: 'metric',
            cnt: parseInt(days as string) * 8 // 8 readings per day (3-hour intervals)
          }
        }
      );

      const forecastData = response.data;
      
      // Transform forecast data
      const transformedForecast = transformForecastData(forecastData.list, parseInt(days as string));

      // Cache for 1 hour
      await setCache(cacheKey, transformedForecast, 3600);

      logger.info(`Weather forecast fetched for coordinates: ${latitude}, ${longitude}`);

      res.json({
        success: true,
        data: transformedForecast,
        source: 'api'
      });
    } catch (error) {
      logger.error('Error fetching weather forecast:', error);
      
      // Return mock forecast if API fails
      const mockForecast = generateMockForecast(parseInt(days as string));

      res.json({
        success: true,
        data: mockForecast,
        source: 'mock',
        message: 'Using mock data due to weather service unavailability'
      });
    }
  })
);

/**
 * @swagger
 * /api/v1/weather/agricultural:
 *   get:
 *     summary: Get agricultural weather insights for a location
 *     tags: [Weather]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -90
 *           maximum: 90
 *         description: Latitude coordinate
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -180
 *           maximum: 180
 *         description: Longitude coordinate
 *     responses:
 *       200:
 *         description: Agricultural weather insights retrieved successfully
 */
router.get('/agricultural',
  validateQuery(weatherSchemas.getCurrent),
  asyncHandler(async (req, res) => {
    const { latitude, longitude } = req.query;
    
    // Check cache first
    const cacheKey = `agri_weather:${latitude}:${longitude}`;
    const cachedInsights = await getCache(cacheKey);
    
    if (cachedInsights) {
      return res.json({
        success: true,
        data: cachedInsights,
        source: 'cache'
      });
    }

    try {
      // Get current weather and forecast
      const [currentResponse, forecastResponse] = await Promise.all([
        axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
          params: {
            lat: latitude,
            lon: longitude,
            appid: config.externalApis.weatherApiKey,
            units: 'metric'
          }
        }),
        axios.get(`https://api.openweathermap.org/data/2.5/forecast`, {
          params: {
            lat: latitude,
            lon: longitude,
            appid: config.externalApis.weatherApiKey,
            units: 'metric',
            cnt: 40 // 5 days forecast
          }
        })
      ]);

      const currentWeather = currentResponse.data;
      const forecast = forecastResponse.data;
      
      // Generate agricultural insights
      const insights = generateAgriculturalInsights(currentWeather, forecast);

      // Cache for 2 hours
      await setCache(cacheKey, insights, 7200);

      logger.info(`Agricultural weather insights generated for coordinates: ${latitude}, ${longitude}`);

      res.json({
        success: true,
        data: insights,
        source: 'api'
      });
    } catch (error) {
      logger.error('Error generating agricultural weather insights:', error);
      
      // Return mock insights if API fails
      const mockInsights = {
        irrigationNeeded: false,
        pestRisk: 'Low',
        diseaseRisk: 'Low',
        optimalPlantingTime: 'Now',
        recommendations: [
          'Weather conditions are favorable for most crops',
          'Consider light irrigation if no rain in next 3 days',
          'Monitor for early signs of fungal diseases'
        ]
      };

      res.json({
        success: true,
        data: mockInsights,
        source: 'mock',
        message: 'Using mock data due to weather service unavailability'
      });
    }
  })
);

// Helper functions
function getRainfallLevel(rainfall: number): string {
  if (rainfall < 2.5) return 'Low';
  if (rainfall < 7.5) return 'Medium';
  return 'High';
}

function getSunlightLevel(cloudCover: number): string {
  if (cloudCover < 30) return 'High';
  if (cloudCover < 70) return 'Medium';
  return 'Low';
}

function transformForecastData(forecastList: any[], days: number): any[] {
  const dailyForecasts = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + i);
    
    // Get readings for this day
    const dayReadings = forecastList.filter(reading => {
      const readingDate = new Date(reading.dt * 1000);
      return readingDate.toDateString() === targetDate.toDateString();
    });
    
    if (dayReadings.length > 0) {
      const avgTemp = dayReadings.reduce((sum, reading) => sum + reading.main.temp, 0) / dayReadings.length;
      const avgHumidity = dayReadings.reduce((sum, reading) => sum + reading.main.humidity, 0) / dayReadings.length;
      const totalRainfall = dayReadings.reduce((sum, reading) => sum + (reading.rain?.['3h'] || 0), 0);
      
      dailyForecasts.push({
        date: targetDate.toISOString().split('T')[0],
        temperature: Math.round(avgTemp),
        humidity: Math.round(avgHumidity),
        rainfall: getRainfallLevel(totalRainfall),
        description: dayReadings[0].weather[0].description,
        icon: dayReadings[0].weather[0].icon
      });
    }
  }
  
  return dailyForecasts;
}

function generateAgriculturalInsights(currentWeather: any, forecast: any): any {
  const temp = currentWeather.main.temp;
  const humidity = currentWeather.main.humidity;
  const rainfall = currentWeather.rain?.['1h'] || 0;
  
  let irrigationNeeded = false;
  let pestRisk = 'Low';
  let diseaseRisk = 'Low';
  let optimalPlantingTime = 'Now';
  const recommendations = [];
  
  // Irrigation assessment
  if (rainfall < 2.5 && humidity < 60) {
    irrigationNeeded = true;
    recommendations.push('Irrigation recommended due to low rainfall and humidity');
  }
  
  // Pest risk assessment
  if (temp > 25 && humidity > 70) {
    pestRisk = 'High';
    recommendations.push('High pest risk due to warm and humid conditions');
  } else if (temp > 20 && humidity > 60) {
    pestRisk = 'Medium';
    recommendations.push('Monitor for pest activity');
  }
  
  // Disease risk assessment
  if (humidity > 80 && temp > 20) {
    diseaseRisk = 'High';
    recommendations.push('High disease risk - ensure proper ventilation and fungicide application');
  } else if (humidity > 70 && temp > 18) {
    diseaseRisk = 'Medium';
    recommendations.push('Monitor for early signs of fungal diseases');
  }
  
  // Planting time assessment
  if (temp < 15 || temp > 35) {
    optimalPlantingTime = 'Wait for better conditions';
    recommendations.push('Temperature conditions are not optimal for most crops');
  }
  
  // Add general recommendations
  if (recommendations.length === 0) {
    recommendations.push('Weather conditions are favorable for most crops');
    recommendations.push('Continue with normal agricultural practices');
  }
  
  return {
    irrigationNeeded,
    pestRisk,
    diseaseRisk,
    optimalPlantingTime,
    recommendations
  };
}

function generateMockForecast(days: number): any[] {
  const forecast = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      temperature: 25 + Math.floor(Math.random() * 10),
      humidity: 60 + Math.floor(Math.random() * 20),
      rainfall: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      description: 'Partly cloudy',
      icon: '02d'
    });
  }
  
  return forecast;
}

export default router;
