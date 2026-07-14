import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { searchCities, fetchQuickWeather } from '../utils/weatherApi';
import { City, WeatherSettings } from '../types';
import { 
  POPULAR_CITIES, 
  TRANSLATIONS, 
  getWeatherCondition, 
  formatTemp, 
  weatherIcons 
} from '../utils/weatherUtils';
import { Search, X, Clock, MapPin, RefreshCw, ChevronRight } from 'lucide-react';

interface SearchViewProps {
  settings: WeatherSettings;
  onSelectCity: (city: City) => void;
}

interface PopularCityWithTemp extends City {
  temp?: number;
  weatherCode?: number;
}

export default function SearchView({ settings, onSelectCity }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [recentSearches, setRecentSearches] = useState<City[]>([]);
  const [popularWithTemps, setPopularWithTemps] = useState<PopularCityWithTemp[]>(POPULAR_CITIES);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lang = settings.language;
  const trans = TRANSLATIONS[lang];

  // Load Recent Searches on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('weather_recent_searches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to load recent searches', e);
    }
  }, []);

  // Fetch temperatures for Popular Cities to make it super premium
  useEffect(() => {
    let active = true;
    async function loadPopularTemps() {
      const updated = await Promise.all(
        POPULAR_CITIES.map(async (city) => {
          try {
            const data = await fetchQuickWeather(city.latitude, city.longitude);
            return { ...city, temp: data.temp, weatherCode: data.weatherCode };
          } catch {
            return city;
          }
        })
      );
      if (active) {
        setPopularWithTemps(updated);
      }
    }
    loadPopularTemps();
    return () => {
      active = false;
    };
  }, []);

  // Query autocompletion with 300ms debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      setError(null);
      try {
        const results = await searchCities(query);
        setSuggestions(results);
      } catch (err) {
        setError(lang === 'en' ? 'Failed to fetch suggestions' : 'Gagal memuat saran kota');
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query, lang]);

  const handleSelect = (city: City) => {
    // Add to Recent Searches (up to 5 unique)
    const updated = [city, ...recentSearches.filter(c => c.id !== city.id)].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
    onSelectCity(city);
  };

  const clearRecents = () => {
    setRecentSearches([]);
    localStorage.removeItem('weather_recent_searches');
  };

  const removeRecentItem = (cityId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentSearches.filter(c => c.id !== cityId);
    setRecentSearches(updated);
    localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
  };

  return (
    <div id="search-view-root" className="space-y-6">
      {/* Search Header Text */}
      <div className="px-1">
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
          {lang === 'en' ? 'Explore Weather' : 'Jelajahi Cuaca'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
          {lang === 'en' ? 'Check conditions worldwide instantly' : 'Cek kondisi cuaca global seketika'}
        </p>
      </div>

      {/* Modern Search Bar */}
      <div className="relative" id="search-input-wrapper">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
          <Search className="w-5 h-5" />
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={trans.searchPlaceholder}
          className="w-full pl-11 pr-11 py-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
        />

        <div className="absolute inset-y-0 right-0 pr-4 flex items-center space-x-2">
          {isSearching && (
            <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
          )}
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Auto Suggestions List */}
      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-lg overflow-hidden divide-y divide-slate-50 dark:divide-slate-800/50"
            id="suggestions-list"
          >
            {suggestions.map((city) => (
              <button
                key={city.id}
                onClick={() => handleSelect(city)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 block">
                      {city.name}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                      {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {city.country_code && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md">
                      {city.country_code}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Search Empty / Default Screen View */}
      {suggestions.length === 0 && !isSearching && (
        <div className="space-y-6">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="space-y-3" id="recent-searches-section">
              <div className="flex items-center justify-between px-1">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{trans.recentSearches}</span>
                </h4>
                <button 
                  onClick={clearRecents}
                  className="text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-red-500"
                >
                  {lang === 'en' ? 'Clear All' : 'Hapus Semua'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {recentSearches.map((city) => (
                  <div
                    key={city.id}
                    onClick={() => handleSelect(city)}
                    className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition"
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <div>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-100 block">{city.name}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{city.country}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => removeRecentItem(city.id, e)}
                      className="p-1 text-slate-300 hover:text-red-500 rounded-lg transition"
                      aria-label="Remove recent search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular Cities Grid */}
          <div className="space-y-3" id="popular-cities-section">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight px-1 flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span>{trans.popularCities}</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              {popularWithTemps.map((city) => {
                const hasTemp = city.temp !== undefined;
                const cond = hasTemp ? getWeatherCondition(city.weatherCode ?? 0, true) : null;
                const CityIcon = cond ? weatherIcons[cond.icon] : null;

                return (
                  <button
                    key={city.id}
                    onClick={() => handleSelect(city)}
                    className="flex flex-col justify-between p-4 text-left bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm hover:border-blue-500/30 hover:shadow-md transition group h-28 relative overflow-hidden"
                  >
                    {/* Tiny background accent */}
                    <div className="absolute right-0 bottom-0 w-12 h-12 bg-blue-500/5 rounded-tl-full group-hover:scale-125 transition" />

                    <div>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-500 transition block truncate">
                        {city.name}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold block">
                        {city.country}
                      </span>
                    </div>

                    <div className="flex items-end justify-between w-full mt-2">
                      <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                        {hasTemp ? formatTemp(city.temp!, settings.tempUnit) : '--'}
                      </span>
                      {CityIcon && (
                        <CityIcon className="w-6 h-6 text-slate-400 group-hover:text-blue-500 transition" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Empty search state statement if no recents */}
          {recentSearches.length === 0 && (
            <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400 dark:text-slate-500">
              <p className="text-xs max-w-xs leading-relaxed font-semibold">
                {trans.searchEmptyState}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
