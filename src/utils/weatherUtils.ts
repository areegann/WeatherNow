import { 
  Sun, Moon, Cloud, CloudRain, CloudLightning, Snowflake, CloudFog, 
  Droplets, Wind, Gauge, Eye, SunMedium, Leaf, Sunrise, Sunset, 
  MapPin, Search, Heart, RefreshCw, Settings, CalendarDays, Thermometer, 
  CloudDrizzle, Bell, LucideIcon 
} from 'lucide-react';

export const weatherIcons: Record<string, LucideIcon> = {
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  'cloud-rain': CloudRain,
  'cloud-lightning': CloudLightning,
  snowflake: Snowflake,
  'cloud-fog': CloudFog,
  droplets: Droplets,
  wind: Wind,
  gauge: Gauge,
  eye: Eye,
  'sun-medium': SunMedium,
  leaf: Leaf,
  sunrise: Sunrise,
  sunset: Sunset,
  'map-pin': MapPin,
  search: Search,
  heart: Heart,
  'refresh-cw': RefreshCw,
  settings: Settings,
  'calendar-days': CalendarDays,
  thermometer: Thermometer,
  'cloud-drizzle': CloudDrizzle,
  bell: Bell,
  humidity: Droplets,
  pressure: Gauge,
  visibility: Eye,
  uv: Thermometer
};

// Map WMO codes to icon names and descriptions
export interface WeatherCondition {
  icon: string;
  labelEn: string;
  labelId: string;
  bgGradientLight: string;
  bgGradientDark: string;
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  // WMO Code table
  switch (code) {
    case 0: // Clear sky
      return {
        icon: isDay ? 'sun' : 'moon',
        labelEn: 'Clear Sky',
        labelId: 'Cerah',
        bgGradientLight: 'from-blue-400 to-amber-100',
        bgGradientDark: 'from-slate-900 via-indigo-950 to-slate-900',
      };
    case 1: // Mainly clear
    case 2: // Partly cloudy
      return {
        icon: isDay ? 'sun-medium' : 'moon',
        labelEn: 'Partly Cloudy',
        labelId: 'Berawan Sebagian',
        bgGradientLight: 'from-blue-400 via-sky-300 to-slate-100',
        bgGradientDark: 'from-slate-900 to-slate-800',
      };
    case 3: // Overcast
      return {
        icon: 'cloud',
        labelEn: 'Overcast',
        labelId: 'Mendung',
        bgGradientLight: 'from-slate-300 to-slate-100',
        bgGradientDark: 'from-zinc-900 to-zinc-800',
      };
    case 45: // Fog
    case 48: // Depositing rime fog
      return {
        icon: 'cloud-fog',
        labelEn: 'Foggy',
        labelId: 'Berkabut',
        bgGradientLight: 'from-zinc-300 via-slate-200 to-zinc-100',
        bgGradientDark: 'from-zinc-900 via-slate-950 to-zinc-900',
      };
    case 51: // Drizzle light
    case 53: // Drizzle mod
    case 55: // Drizzle dense
    case 56: // Freezing drizzle light
    case 57: // Freezing drizzle dense
      return {
        icon: 'cloud-drizzle',
        labelEn: 'Drizzle',
        labelId: 'Gerimis',
        bgGradientLight: 'from-sky-300 via-sky-200 to-slate-100',
        bgGradientDark: 'from-slate-950 to-indigo-950',
      };
    case 61: // Rain slight
    case 63: // Rain mod
      return {
        icon: 'cloud-rain',
        labelEn: 'Rain',
        labelId: 'Hujan',
        bgGradientLight: 'from-blue-300 via-sky-300 to-slate-200',
        bgGradientDark: 'from-blue-950 to-slate-900',
      };
    case 65: // Rain heavy
    case 66: // Freezing rain light
    case 67: // Freezing rain heavy
    case 80: // Rain showers slight
    case 81: // Rain showers mod
    case 82: // Rain showers violent
      return {
        icon: 'cloud-rain',
        labelEn: 'Heavy Rain',
        labelId: 'Hujan Lebat',
        bgGradientLight: 'from-sky-400 via-blue-400 to-slate-300',
        bgGradientDark: 'from-slate-900 via-sky-950 to-slate-950',
      };
    case 71: // Snow fall slight
    case 73: // Snow fall mod
    case 75: // Snow fall heavy
    case 77: // Snow grains
    case 85: // Snow showers slight
    case 86: // Snow showers heavy
      return {
        icon: 'snowflake',
        labelEn: 'Snowing',
        labelId: 'Bersalju',
        bgGradientLight: 'from-blue-100 to-slate-50',
        bgGradientDark: 'from-sky-950 to-slate-900',
      };
    case 95: // Thunderstorm
    case 96: // Thunderstorm with slight hail
    case 99: // Thunderstorm with heavy hail
      return {
        icon: 'cloud-lightning',
        labelEn: 'Thunderstorm',
        labelId: 'Hujan Badai',
        bgGradientLight: 'from-slate-400 via-indigo-300 to-slate-300',
        bgGradientDark: 'from-slate-950 via-purple-950 to-slate-900',
      };
    default:
      return {
        icon: 'cloud',
        labelEn: 'Cloudy',
        labelId: 'Berawan',
        bgGradientLight: 'from-sky-300 to-slate-100',
        bgGradientDark: 'from-slate-900 to-slate-800',
      };
  }
}

// Temperature Conversion
export function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  const value = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°${unit}`;
}

// Wind Speed Conversion
export function formatWindSpeed(kmh: number, unit: 'kmh' | 'ms' | 'mph'): string {
  let value = kmh;
  let label = 'km/h';
  if (unit === 'ms') {
    value = kmh / 3.6;
    label = 'm/s';
  } else if (unit === 'mph') {
    value = kmh * 0.621371;
    label = 'mph';
  }
  return `${value.toFixed(1)} ${label}`;
}

// Format UTC time into local-friendly string or dynamic format
export function formatTime(isoString: string, locale: 'en' | 'id'): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: locale !== 'id'
    });
  } catch {
    return isoString;
  }
}

export function formatDate(isoString: string | Date, locale: 'en' | 'id'): string {
  try {
    const date = typeof isoString === 'string' ? new Date(isoString) : isoString;
    return date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'short'
    });
  } catch {
    return String(isoString);
  }
}

export const POPULAR_CITIES = [
  { id: 1642911, name: 'Jakarta', latitude: -6.2146, longitude: 106.8451, country: 'Indonesia', country_code: 'ID' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', country_code: 'JP' },
  { id: 2643743, name: 'London', latitude: 51.5085, longitude: -0.1257, country: 'United Kingdom', country_code: 'GB' },
  { id: 5128581, name: 'New York', latitude: 40.7143, longitude: -74.006, country: 'United States', country_code: 'US' },
  { id: 2988507, name: 'Paris', latitude: 48.8534, longitude: 2.3488, country: 'France', country_code: 'FR' },
  { id: 2147714, name: 'Sydney', latitude: -33.8679, longitude: 151.2073, country: 'Australia', country_code: 'AU' },
  { id: 1819729, name: 'Hong Kong', latitude: 22.2783, longitude: 114.1747, country: 'Hong Kong', country_code: 'HK' },
  { id: 1880252, name: 'Singapore', latitude: 1.3521, longitude: 103.8198, country: 'Singapore', country_code: 'SG' }
];

export const TRANSLATIONS = {
  en: {
    searchPlaceholder: 'Search any city around the world...',
    popularCities: 'Popular Cities',
    recentSearches: 'Recent Searches',
    favorites: 'Favorites',
    emptyFavorites: 'No favorite cities saved yet.',
    humidity: 'Humidity',
    windSpeed: 'Wind Speed',
    pressure: 'Pressure',
    visibility: 'Visibility',
    uvIndex: 'UV Index',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    rainChance: 'Rain Chance',
    feelsLike: 'Feels like',
    hourlyForecast: 'Hourly Forecast',
    dailyForecast: '7-Day Forecast',
    airQuality: 'Air Quality',
    settings: 'Settings',
    darkMode: 'Dark Mode',
    tempUnit: 'Temperature Unit',
    windUnit: 'Wind Speed Unit',
    language: 'Language',
    autoLocation: 'Auto Detect Location',
    privacy: 'Privacy Policy',
    about: 'About',
    version: 'Version',
    pullToRefresh: 'Pull to Refresh',
    noInternet: 'No Internet Connection',
    retry: 'Retry',
    searchEmptyState: 'Search any city around the world to see the latest weather.',
    privacyText: 'WeatherNow is committed to protecting your privacy. We only use your location data to fetch real-time weather reports. No personal data is stored on external servers.',
    aboutText: 'WeatherNow is a modern, material design 3 inspired weather application. Built with high-performance React, Tailwind CSS, and the open-source Open-Meteo API.',
    aqiExcellent: 'Excellent',
    aqiGood: 'Good',
    aqiFair: 'Fair',
    aqiPoor: 'Poor',
    aqiHazardous: 'Hazardous'
  },
  id: {
    searchPlaceholder: 'Cari kota di seluruh dunia...',
    popularCities: 'Kota Populer',
    recentSearches: 'Pencarian Terakhir',
    favorites: 'Favorit',
    emptyFavorites: 'Belum ada kota favorit yang disimpan.',
    humidity: 'Kelembaban',
    windSpeed: 'Kecepatan Angin',
    pressure: 'Tekanan Udara',
    visibility: 'Visibilitas',
    uvIndex: 'Indeks UV',
    sunrise: 'Matahari Terbit',
    sunset: 'Matahari Terbenam',
    rainChance: 'Peluang Hujan',
    feelsLike: 'Terasa seperti',
    hourlyForecast: 'Prakiraan Per Jam',
    dailyForecast: 'Prakiraan 7 Hari',
    airQuality: 'Kualitas Udara',
    settings: 'Pengaturan',
    darkMode: 'Mode Gelap',
    tempUnit: 'Satuan Suhu',
    windUnit: 'Satuan Kecepatan Angin',
    language: 'Bahasa',
    autoLocation: 'Deteksi Lokasi Otomatis',
    privacy: 'Kebijakan Privasi',
    about: 'Tentang Aplikasi',
    version: 'Versi',
    pullToRefresh: 'Tarik untuk Memuat Ulang',
    noInternet: 'Koneksi Internet Terputus',
    retry: 'Coba Lagi',
    searchEmptyState: 'Cari kota apa saja di seluruh dunia untuk melihat cuaca terbaru.',
    privacyText: 'WeatherNow berkomitmen untuk melindungi privasi Anda. Kami hanya menggunakan data lokasi Anda untuk mengambil laporan cuaca real-time. Tidak ada data pribadi yang disimpan di server eksternal.',
    aboutText: 'WeatherNow adalah aplikasi cuaca modern yang terinspirasi oleh Material Design 3. Dibuat menggunakan React, Tailwind CSS, dan Open-Meteo API yang gratis.',
    aqiExcellent: 'Sangat Baik',
    aqiGood: 'Baik',
    aqiFair: 'Sedang',
    aqiPoor: 'Buruk',
    aqiHazardous: 'Berbahaya'
  }
};

export function getAqiLabel(aqi: number, lang: 'en' | 'id'): { label: string, color: string } {
  const trans = TRANSLATIONS[lang];
  if (aqi <= 50) return { label: trans.aqiExcellent, color: 'text-emerald-500' };
  if (aqi <= 100) return { label: trans.aqiGood, color: 'text-green-500' };
  if (aqi <= 150) return { label: trans.aqiFair, color: 'text-amber-500' };
  if (aqi <= 200) return { label: trans.aqiPoor, color: 'text-orange-500' };
  return { label: trans.aqiHazardous, color: 'text-rose-500' };
}
