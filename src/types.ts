export interface WeatherSettings {
  tempUnit: 'C' | 'F';
  windSpeedUnit: 'kmh' | 'ms' | 'mph';
  language: 'en' | 'id';
  autoDetect: boolean;
  darkMode: boolean;
}

export interface City {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  country_code?: string;
}

export interface AirQualityData {
  aqi: number;
  pm2_5: number;
  pm10: number;
  no2: number;
  o3: number;
  so2: number;
  co: number;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  weatherCode: number;
  rainChance: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  rainChance: number;
  sunrise: string;
  sunset: string;
  uvIndex: number;
}

export interface WeatherData {
  city: City;
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    pressure: number;
    visibility: number;
    uvIndex: number;
    weatherCode: number;
    isDay: boolean;
    rainChance: number;
    sunrise: string;
    sunset: string;
  };
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  airQuality?: AirQualityData;
  fetchedAt: number;
}

export interface FavoriteCity {
  city: City;
  temp?: number;
  weatherCode?: number;
}
