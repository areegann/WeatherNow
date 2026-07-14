import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { City, WeatherData, WeatherSettings } from '../types';
import { fetchWeatherData } from '../utils/weatherApi';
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
import { X, MapPin, Navigation, Compass, ShieldAlert, Heart, CalendarDays } from 'lucide-react';
import WeatherSkeleton from './WeatherSkeleton';

interface WeatherDetailViewProps {
  city: City;
  settings: WeatherSettings;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}

export default function WeatherDetailView({
  city,
  settings,
  isFavorited,
  onToggleFavorite,
  onClose
}: WeatherDetailViewProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lang = settings.language;
  const trans = TRANSLATIONS[lang];

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchWeatherData(city);
        if (active) {
          setWeather(data);
        }
      } catch (err) {
        if (active) {
          setError(lang === 'en' ? 'Failed to load details' : 'Gagal memuat detail cuaca');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadDetail();
    return () => {
      active = false;
    };
  }, [city, lang]);

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 26, stiffness: 220 }}
      className="fixed inset-0 bg-slate-50 dark:bg-slate-950 z-40 overflow-y-auto"
      id="weather-detail-fullscreen-overlay"
    >
      {/* Scrollable Container */}
      <div className="max-w-md mx-auto min-h-screen px-4 pt-16 pb-24 relative">
        
        {/* Floating Top Header Bar */}
        <div className="fixed top-0 left-0 right-0 h-14 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-4 max-w-md mx-auto z-50 border-b border-slate-100 dark:border-slate-900">
          <button
            onClick={onClose}
            className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            aria-label="Back to previous screen"
          >
            <X className="w-5 h-5" />
          </button>
          
          <span className="font-extrabold text-sm text-slate-800 dark:text-white truncate max-w-[200px]">
            {city.name}
          </span>

          <button
            onClick={onToggleFavorite}
            className={`p-2 rounded-xl transition ${
              isFavorited 
                ? 'bg-rose-500/10 text-rose-500' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-rose-500'
            }`}
          >
            <Heart className="w-5 h-5 fill-current" />
          </button>
        </div>

        {/* Loading Spinner / Skeleton */}
        {isLoading && (
          <div className="pt-4" id="weather-detail-loader">
            <WeatherSkeleton />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="p-4 bg-red-500/10 text-red-500 rounded-full">
              <ShieldAlert className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">{error}</h3>
            <button
              onClick={() => onClose()}
              className="px-5 py-2.5 bg-blue-500 text-white font-semibold rounded-2xl"
            >
              {lang === 'en' ? 'Go Back' : 'Kembali'}
            </button>
          </div>
        )}

        {/* Loaded Detail Screen */}
        {weather && !isLoading && !error && (
          <div className="space-y-6 pt-4" id="weather-detail-content">
            {/* Header Readout */}
            <div className="text-center py-6 space-y-2">
              <span className="text-xs font-bold text-blue-500 uppercase tracking-widest block">
                {lang === 'en' ? 'Live report' : 'Laporan Langsung'}
              </span>
              <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">
                {city.name}
              </h2>
              <span className="text-sm text-slate-400 dark:text-slate-500 font-semibold block">
                {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
              </span>
              
              <div className="flex items-center justify-center space-x-2 mt-4">
                {React.createElement(weatherIcons[getWeatherCondition(weather.current.weatherCode, weather.current.isDay).icon] || weatherIcons['cloud'], {
                  className: 'w-16 h-16 text-slate-800 dark:text-white drop-shadow-md'
                })}
                <span className="text-6xl font-black text-slate-800 dark:text-white tracking-tighter">
                  {formatTemp(weather.current.temp, settings.tempUnit)}
                </span>
              </div>

              <p className="text-base font-bold text-slate-700 dark:text-slate-300 capitalize">
                {lang === 'id' 
                  ? getWeatherCondition(weather.current.weatherCode, weather.current.isDay).labelId
                  : getWeatherCondition(weather.current.weatherCode, weather.current.isDay).labelEn}
              </p>
              
              <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 space-x-2">
                <span>{trans.feelsLike} {formatTemp(weather.current.feelsLike, settings.tempUnit)}</span>
                <span>•</span>
                <span>H: {formatTemp(weather.daily[0]?.tempMax ?? weather.current.temp, settings.tempUnit)} L: {formatTemp(weather.daily[0]?.tempMin ?? weather.current.temp, settings.tempUnit)}</span>
              </div>
            </div>

            {/* Weather Radar Map Mock Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800 overflow-hidden" id="radar-map-card">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight flex items-center space-x-2">
                <Navigation className="w-4 h-4 text-blue-500" />
                <span>{lang === 'en' ? 'Live Radar & Satellites' : 'Radar & Satelit Langsung'}</span>
              </h4>

              {/* Graphical radar simulation canvas */}
              <div className="w-full h-44 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 relative overflow-hidden flex items-center justify-center">
                {/* Simulated Radar Sweep */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(33,150,243,0.1)_0%,transparent_70%)] animate-pulse" />
                
                {/* Concentric distance rings */}
                <div className="absolute w-24 h-24 border border-blue-500/10 rounded-full" />
                <div className="absolute w-44 h-44 border border-blue-500/10 rounded-full" />
                <div className="absolute w-64 h-64 border border-blue-500/10 rounded-full" />
                
                {/* Sweeping line */}
                <div className="absolute w-1/2 h-0.5 bg-gradient-to-r from-blue-500/40 to-transparent top-1/2 left-1/2 origin-left animate-spin" style={{ animationDuration: '4s' }} />

                {/* Animated Rain Doppler Blobs */}
                <div className="absolute top-1/3 left-1/2 w-14 h-8 bg-emerald-500/20 blur-md rounded-full" />
                <div className="absolute bottom-1/4 right-1/3 w-20 h-10 bg-blue-500/20 blur-lg rounded-full" />

                {/* Centered GPS Pin Indicator */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg shadow-blue-500/50 animate-bounce">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                  </div>
                  <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest mt-1 bg-white/95 dark:bg-slate-900/95 px-1.5 py-0.5 rounded shadow-sm border border-slate-100 dark:border-slate-800">
                    {city.name}
                  </span>
                </div>

                {/* Legend overlay */}
                <div className="absolute bottom-2.5 left-2.5 flex items-center space-x-2 text-[9px] font-bold text-slate-400 dark:text-slate-500 bg-white/90 dark:bg-slate-900/90 px-2 py-1 rounded-lg shadow-sm">
                  <Compass className="w-3 h-3 text-slate-400" />
                  <span>37.4 km Range</span>
                </div>
              </div>
            </div>

            {/* Hourly Forecast */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight flex items-center space-x-2">
                {React.createElement(weatherIcons['refresh-cw'], { className: 'w-4 h-4 text-blue-500' })}
                <span>{trans.hourlyForecast}</span>
              </h4>
              <div className="flex space-x-3 overflow-x-auto pb-1">
                {weather.hourly.map((h, index) => {
                  const hCond = getWeatherCondition(h.weatherCode, h.isDay);
                  const HourIcon = weatherIcons[hCond.icon] || weatherIcons['cloud'];
                  return (
                    <div key={index} className="flex flex-col items-center space-y-2 min-w-[70px] p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                        {index === 0 ? (lang === 'en' ? 'Now' : 'Sekarang') : formatTime(h.time, lang)}
                      </span>
                      <HourIcon className="w-7 h-7 text-slate-600 dark:text-slate-400" />
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {formatTemp(h.temp, settings.tempUnit)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Air Quality */}
            {weather.airQuality && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center space-x-2">
                    {React.createElement(weatherIcons['leaf'], { className: 'w-4 h-4 text-emerald-500' })}
                    <span>{trans.airQuality}</span>
                  </h4>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 ${getAqiLabel(weather.airQuality.aqi, lang).color}`}>
                    AQI {weather.airQuality.aqi} • {getAqiLabel(weather.airQuality.aqi, lang).label}
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-3">
                  <div 
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${Math.min(100, (weather.airQuality.aqi / 300) * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  {lang === 'en' 
                    ? `Current fine particle concentration (PM2.5) is ${weather.airQuality.pm2_5.toFixed(1)} µg/m³. This is considered safe for sensitive groups.` 
                    : `Konsentrasi partikel halus (PM2.5) saat ini adalah ${weather.airQuality.pm2_5.toFixed(1)} µg/m³. Kondisi ini dinilai aman bagi kelompok sensitif.`}
                </p>
              </div>
            )}

            {/* Detail Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
                <div className="p-2.5 bg-blue-500/10 rounded-2xl text-blue-500">
                  {React.createElement(weatherIcons['humidity'], { className: 'w-5 h-5' })}
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.humidity}</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{weather.current.humidity}%</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
                <div className="p-2.5 bg-sky-500/10 rounded-2xl text-sky-500">
                  {React.createElement(weatherIcons['wind'], { className: 'w-5 h-5' })}
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.windSpeed}</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {formatWindSpeed(weather.current.windSpeed, settings.windSpeedUnit)}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
                <div className="p-2.5 bg-purple-500/10 rounded-2xl text-purple-500">
                  {React.createElement(weatherIcons['pressure'], { className: 'w-5 h-5' })}
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.pressure}</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{weather.current.pressure} hPa</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-3">
                <div className="p-2.5 bg-indigo-500/10 rounded-2xl text-indigo-500">
                  {React.createElement(weatherIcons['cloud-drizzle'], { className: 'w-5 h-5' })}
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">{trans.rainChance}</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{weather.current.rainChance}%</span>
                </div>
              </div>
            </div>

            {/* Daily Outlook */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-md border border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight flex items-center space-x-2">
                <CalendarDays className="w-4 h-4 text-blue-500" />
                <span>{trans.dailyForecast}</span>
              </h4>
              <div className="space-y-4">
                {weather.daily.map((d, index) => {
                  const dCond = getWeatherCondition(d.weatherCode, true);
                  return (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="w-20 font-semibold text-slate-700 dark:text-slate-300">
                        {index === 0 ? (lang === 'en' ? 'Today' : 'Hari Ini') : formatDate(d.date, lang).split(',')[0]}
                      </span>
                      {React.createElement(weatherIcons[dCond.icon] || weatherIcons['cloud'], {
                        className: 'w-5 h-5 text-slate-600 dark:text-slate-400'
                      })}
                      <div className="flex space-x-2 font-bold">
                        <span className="text-slate-400 text-xs">{formatTemp(d.tempMin, settings.tempUnit)}</span>
                        <span className="text-slate-700 dark:text-slate-200">{formatTemp(d.tempMax, settings.tempUnit)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </div>
    </motion.div>
  );
}
