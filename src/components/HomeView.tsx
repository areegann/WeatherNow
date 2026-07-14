import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  getWeatherCondition, 
  formatTemp, 
  formatWindSpeed, 
  formatTime, 
  formatDate, 
  weatherIcons, 
  TRANSLATIONS, 
  getAqiLabel 
} from '../utils/weatherUtils';
import { WeatherData, WeatherSettings } from '../types';
import { RefreshCw, MapPin, Bell, Heart } from 'lucide-react';

interface HomeViewProps {
  weather: WeatherData | null;
  settings: WeatherSettings;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onRefresh: () => Promise<void>;
  onNavigateToSearch: () => void;
  isLoading: boolean;
}

export default function HomeView({
  weather,
  settings,
  isFavorited,
  onToggleFavorite,
  onRefresh,
  onNavigateToSearch,
  isLoading
}: HomeViewProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const lang = settings.language;
  const trans = TRANSLATIONS[lang];

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!weather) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6" id="home-view-empty">
        <MapPin className="w-16 h-16 text-blue-500/40 mb-4 animate-bounce" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
          {lang === 'en' ? 'No Location Selected' : 'Tidak Ada Lokasi Terpilih'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xs">
          {lang === 'en' 
            ? 'Search for a city or enable GPS auto-location to fetch real-time weather reports.' 
            : 'Cari kota atau aktifkan GPS deteksi lokasi otomatis untuk memuat laporan cuaca real-time.'}
        </p>
        <button
          onClick={onNavigateToSearch}
          className="mt-6 px-5 py-2.5 bg-blue-500 text-white font-semibold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition"
        >
          {lang === 'en' ? 'Search City' : 'Cari Kota'}
        </button>
      </div>
    );
  }

  const { current, hourly, daily, airQuality, city } = weather;
  const condition = getWeatherCondition(current.weatherCode, current.isDay);
  const CurrentIcon = weatherIcons[condition.icon] || weatherIcons['cloud'];

  // Combine background classes dynamically
  const bgGradient = settings.darkMode ? condition.bgGradientDark : condition.bgGradientLight;

  return (
    <div id="home-view-container" className="space-y-6">
      {/* Pull To Refresh Ambient Indicator */}
      <div className="flex justify-center -mb-2">
        {isRefreshing && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center space-x-2 text-xs text-blue-500 bg-blue-50 dark:bg-slate-900 border border-blue-100 dark:border-slate-800 px-3 py-1 rounded-full shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>{trans.pullToRefresh}...</span>
          </motion.div>
        )}
      </div>

      {/* Top Location Bar */}
      <div className="flex items-center justify-between px-1" id="top-location-bar">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-blue-500/10 rounded-2xl">
            <MapPin className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                {city.name}
              </h2>
              {city.country_code && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                  {city.country_code}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {formatDate(new Date(), lang)}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Favorite Toggle Button */}
          <button 
            onClick={onToggleFavorite}
            className={`p-2.5 rounded-2xl border transition duration-200 ${
              isFavorited 
                ? 'bg-rose-500/10 border-rose-100 dark:border-rose-950 text-rose-500' 
                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:text-rose-500'
            }`}
            aria-label="Toggle Favorite"
          >
            <Heart className="w-5 h-5 fill-current" />
          </button>

          {/* Manual Refresh Trigger */}
          <button 
            onClick={handleRefreshClick}
            disabled={isLoading || isRefreshing}
            className="p-2.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm active:scale-95"
            aria-label="Refresh weather"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Hero Temperature Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-tr ${bgGradient} text-white p-6 shadow-xl border border-white/10`}
        id="hero-weather-card"
      >
        {/* Absolute subtle background decorative effect */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />

        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-5xl font-extrabold tracking-tighter">
              {formatTemp(current.temp, settings.tempUnit)}
            </h3>
            <p className="text-lg font-bold capitalize">
              {lang === 'id' ? condition.labelId : condition.labelEn}
            </p>
            <div className="flex items-center space-x-2 text-xs font-semibold text-white/80">
              <span>{trans.feelsLike} {formatTemp(current.feelsLike, settings.tempUnit)}</span>
              <span>•</span>
              <span>H: {formatTemp(daily[0]?.tempMax ?? current.temp, settings.tempUnit)} L: {formatTemp(daily[0]?.tempMin ?? current.temp, settings.tempUnit)}</span>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <CurrentIcon className="w-20 h-20 text-white drop-shadow-[0_8px_16px_rgba(255,255,255,0.4)]" />
          </motion.div>
        </div>

        {/* Ambient current location details */}
        <div className="mt-6 pt-4 border-t border-white/10 flex justify-between text-xs text-white/90 font-medium">
          <div>Lat: {city.latitude.toFixed(2)}° • Lon: {city.longitude.toFixed(2)}°</div>
          <div>Refreshed {new Date(weather.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      </motion.div>

      {/* Hourly Forecast */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800" id="hourly-forecast-section">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight flex items-center space-x-2">
          {React.createElement(weatherIcons['refresh-cw'], { className: 'w-4 h-4 text-blue-500' })}
          <span>{trans.hourlyForecast}</span>
        </h4>
        
        <div className="flex space-x-3 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {hourly.map((h, index) => {
            const hCond = getWeatherCondition(h.weatherCode, h.isDay);
            const HourIcon = weatherIcons[hCond.icon] || weatherIcons['cloud'];
            return (
              <div 
                key={index} 
                className={`flex flex-col items-center space-y-2 min-w-[72px] p-3 rounded-2xl border transition ${
                  index === 0 
                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' 
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800'
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {index === 0 ? (lang === 'en' ? 'Now' : 'Sekarang') : formatTime(h.time, lang)}
                </span>
                <HourIcon className={`w-7 h-7 ${index === 0 ? 'text-blue-500' : 'text-slate-600 dark:text-slate-400'}`} />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatTemp(h.temp, settings.tempUnit)}
                </span>
                {h.rainChance > 0 && (
                  <span className="text-[10px] font-bold text-blue-500 flex items-center">
                    {h.rainChance}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Air Quality Index Card */}
      {airQuality && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800" id="air-quality-section">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center space-x-2">
              {React.createElement(weatherIcons['leaf'], { className: 'w-4 h-4 text-emerald-500' })}
              <span>{trans.airQuality}</span>
            </h4>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 ${getAqiLabel(airQuality.aqi, lang).color}`}>
              AQI {airQuality.aqi} • {getAqiLabel(airQuality.aqi, lang).label}
            </span>
          </div>

          {/* Simple AQI progress tracker bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-4">
            <div 
              className={`h-full rounded-full ${
                airQuality.aqi <= 50 ? 'bg-emerald-500' :
                airQuality.aqi <= 100 ? 'bg-green-500' :
                airQuality.aqi <= 150 ? 'bg-amber-500' :
                airQuality.aqi <= 200 ? 'bg-orange-500' : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, (airQuality.aqi / 300) * 100)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100/50 dark:border-slate-800/50">
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">PM2.5</div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{airQuality.pm2_5.toFixed(1)} µg/m³</div>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100/50 dark:border-slate-800/50">
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">PM10</div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{airQuality.pm10.toFixed(1)} µg/m³</div>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100/50 dark:border-slate-800/50">
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Ozone (O₃)</div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{airQuality.o3.toFixed(1)} µg/m³</div>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Weather Details */}
      <div className="grid grid-cols-2 gap-4" id="weather-detail-grid">
        {/* Humidity */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-blue-500/10 rounded-2xl text-blue-500">
            {React.createElement(weatherIcons['humidity'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.humidity}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{current.humidity}%</span>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-sky-500/10 rounded-2xl text-sky-500">
            {React.createElement(weatherIcons['wind'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.windSpeed}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {formatWindSpeed(current.windSpeed, settings.windSpeedUnit)}
            </span>
          </div>
        </div>

        {/* Pressure */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-purple-500/10 rounded-2xl text-purple-500">
            {React.createElement(weatherIcons['pressure'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.pressure}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{current.pressure} hPa</span>
          </div>
        </div>

        {/* Visibility */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 rounded-2xl text-amber-500">
            {React.createElement(weatherIcons['visibility'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.visibility}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {(current.visibility / 1000).toFixed(1)} km
            </span>
          </div>
        </div>

        {/* UV Index */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-orange-500/10 rounded-2xl text-orange-500">
            {React.createElement(weatherIcons['uv'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.uvIndex}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{current.uvIndex.toFixed(0)}</span>
          </div>
        </div>

        {/* Rain Chance */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-2xl text-indigo-500">
            {React.createElement(weatherIcons['Rain Probability'] || weatherIcons['cloud-drizzle'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.rainChance}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{current.rainChance}%</span>
          </div>
        </div>

        {/* Sunrise */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-yellow-500/10 rounded-2xl text-yellow-500">
            {React.createElement(weatherIcons['sunrise'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.sunrise}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{formatTime(current.sunrise, lang)}</span>
          </div>
        </div>

        {/* Sunset */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-md border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-rose-500/10 rounded-2xl text-rose-500">
            {React.createElement(weatherIcons['sunset'], { className: 'w-5 h-5' })}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.sunset}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{formatTime(current.sunset, lang)}</span>
          </div>
        </div>
      </div>

      {/* 7 Days Forecast */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800" id="daily-forecast-section">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight flex items-center space-x-2">
          {React.createElement(weatherIcons['Forecast'] || weatherIcons['calendar-days'], { className: 'w-4 h-4 text-blue-500' })}
          <span>{trans.dailyForecast}</span>
        </h4>

        <div className="space-y-4">
          {daily.map((d, index) => {
            const dCond = getWeatherCondition(d.weatherCode, true);
            const DayIcon = weatherIcons[dCond.icon] || weatherIcons['cloud'];
            const isToday = index === 0;

            return (
              <div key={index} className="flex items-center justify-between text-sm py-1">
                <span className="w-20 font-semibold text-slate-700 dark:text-slate-300">
                  {isToday ? (lang === 'en' ? 'Today' : 'Hari Ini') : formatDate(d.date, lang).split(',')[0]}
                </span>
                
                <div className="flex items-center space-x-1.5 w-12 justify-center">
                  <DayIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  {d.rainChance > 20 && (
                    <span className="text-[10px] font-bold text-blue-500">
                      {d.rainChance}%
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-3 flex-1 justify-end">
                  <span className="text-xs text-slate-400 dark:text-slate-500 min-w-[32px] text-right">
                    {formatTemp(d.tempMin, settings.tempUnit)}
                  </span>
                  
                  {/* Subtle bar visual representing temperature spread */}
                  <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                    <div 
                      className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 to-amber-400" 
                      style={{ left: '20%', width: '60%' }}
                    />
                  </div>

                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300 min-w-[32px] text-right">
                    {formatTemp(d.tempMax, settings.tempUnit)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
