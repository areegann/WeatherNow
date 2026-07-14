import { City, WeatherData, AirQualityData, HourlyForecast, DailyForecast } from '../types';

// Fetch matching cities from geocoding API
export async function searchCities(query: string): Promise<City[]> {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to search cities');
    const data = await response.json();
    if (!data.results) return [];
    
    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country || '',
      admin1: item.admin1 || '',
      country_code: item.country_code || ''
    }));
  } catch (error) {
    console.error('Error searching cities:', error);
    throw error;
  }
}

// Fetch complete weather data + air quality for a city
export async function fetchWeatherData(city: City): Promise<WeatherData> {
  const { latitude, longitude } = city;
  
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,pressure_msl,wind_speed_10m,uv_index,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max&timezone=auto`;
  
  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi`;

  const cacheKey = `weather_cache_${city.latitude.toFixed(4)}_${city.longitude.toFixed(4)}`;

  try {
    const [weatherRes, aqRes] = await Promise.all([
      fetch(weatherUrl),
      fetch(aqUrl).catch(() => null) // Allow AQ to fail gracefully
    ]);

    if (!weatherRes.ok) {
      throw new Error('Failed to fetch weather data');
    }

    const wData = await weatherRes.json();
    
    let aqData: AirQualityData | undefined;
    if (aqRes && aqRes.ok) {
      try {
        const aqJson = await aqRes.json();
        if (aqJson.current) {
          aqData = {
            aqi: aqJson.current.us_aqi || 0,
            pm2_5: aqJson.current.pm2_5 || 0,
            pm10: aqJson.current.pm10 || 0,
            no2: aqJson.current.nitrogen_dioxide || 0,
            o3: aqJson.current.ozone || 0,
            so2: aqJson.current.sulphur_dioxide || 0,
            co: 0 // Not returned by simple free AQ current standard endpoints
          };
        }
      } catch (e) {
        console.warn('Air quality parse failed', e);
      }
    }

    // Process hourly (next 24 hours)
    const hourlyList: HourlyForecast[] = [];
    const nowHour = new Date().getHours();
    const currentHourIndex = wData.hourly.time.findIndex((t: string) => {
      const date = new Date(t);
      return date.getHours() === nowHour && date.getDate() === new Date().getDate();
    }) || 0;

    const startIdx = Math.max(0, currentHourIndex);
    // Take next 24 hourly periods
    for (let i = startIdx; i < Math.min(wData.hourly.time.length, startIdx + 24); i++) {
      hourlyList.push({
        time: wData.hourly.time[i],
        temp: wData.hourly.temperature_2m[i],
        weatherCode: wData.hourly.weather_code[i],
        rainChance: wData.hourly.precipitation_probability[i] || 0,
        isDay: wData.hourly.time[i].includes('T') ? parseInt(wData.hourly.time[i].split('T')[1].split(':')[0]) >= 6 && parseInt(wData.hourly.time[i].split('T')[1].split(':')[0]) < 18 : true
      });
    }

    // Process daily (7 days)
    const dailyList: DailyForecast[] = [];
    for (let i = 0; i < Math.min(wData.daily.time.length, 7); i++) {
      dailyList.push({
        date: wData.daily.time[i],
        weatherCode: wData.daily.weather_code[i],
        tempMax: wData.daily.temperature_2m_max[i],
        tempMin: wData.daily.temperature_2m_min[i],
        rainChance: wData.daily.precipitation_probability_max[i] || 0,
        sunrise: wData.daily.sunrise[i],
        sunset: wData.daily.sunset[i],
        uvIndex: wData.daily.uv_index_max[i] || 0
      });
    }

    const result: WeatherData = {
      city,
      current: {
        temp: wData.current.temperature_2m,
        feelsLike: wData.current.apparent_temperature,
        humidity: wData.current.relative_humidity_2m,
        windSpeed: wData.current.wind_speed_10m,
        pressure: wData.current.pressure_msl,
        visibility: wData.hourly.visibility[startIdx] || 10000, // standard meter
        uvIndex: wData.hourly.uv_index[startIdx] || 0,
        weatherCode: wData.current.weather_code,
        isDay: wData.current.is_day === 1,
        rainChance: wData.hourly.precipitation_probability[startIdx] || 0,
        sunrise: wData.daily.sunrise[0],
        sunset: wData.daily.sunset[0]
      },
      hourly: hourlyList,
      daily: dailyList,
      airQuality: aqData,
      fetchedAt: Date.now()
    };

    // Cache to localStorage
    try {
      localStorage.setItem(cacheKey, JSON.stringify(result));
      localStorage.setItem('weather_last_cached_city', JSON.stringify(city));
    } catch (e) {
      console.warn('LocalStorage caching failed', e);
    }

    return result;
  } catch (error) {
    console.error('Fetch error, looking for cache...', error);
    // Try to load from Cache
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        console.log('Serving from cache:', parsed);
        return parsed;
      }
    } catch (e) {
      console.warn('Load cache failed', e);
    }
    throw error;
  }
}

// Fetch basic temp for quick city overview (used in Favorites card)
export async function fetchQuickWeather(latitude: number, longitude: number): Promise<{ temp: number, weatherCode: number }> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const data = await res.json();
    return {
      temp: data.current.temperature_2m,
      weatherCode: data.current.weather_code
    };
  } catch {
    return { temp: 0, weatherCode: 0 };
  }
}

// Check current user location coordinates
export function getGPSCoordinates(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
    } else {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000
      });
    }
  });
}

// Reverse geocode to find city name from coordinates
export async function getCityFromCoordinates(lat: number, lon: number): Promise<City> {
  // Free nominatim or bigdatacloud open api or open-meteo reverse API
  // Let's use nominatim or direct open-meteo which has geocoding, wait, open-meteo geocoding is only query by name.
  // Let's use standard free open reverse geocoding API or a robust fallback
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'WeatherNow-Applet'
      }
    });
    if (res.ok) {
      const data = await res.json();
      const name = data.address.city || data.address.town || data.address.suburb || data.address.village || 'My Location';
      return {
        id: Math.round(lat * 10000), // pseudo-id
        name,
        latitude: lat,
        longitude: lon,
        country: data.address.country || '',
        country_code: data.address.country_code ? data.address.country_code.toUpperCase() : ''
      };
    }
  } catch (e) {
    console.warn('Reverse geocode fail, using fallback city object', e);
  }
  return {
    id: 9999,
    name: 'Detected Location',
    latitude: lat,
    longitude: lon,
    country: 'GPS'
  };
}
