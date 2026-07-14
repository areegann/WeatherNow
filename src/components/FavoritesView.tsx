import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchQuickWeather } from '../utils/weatherApi';
import { City, FavoriteCity, WeatherSettings } from '../types';
import { 
  TRANSLATIONS, 
  getWeatherCondition, 
  formatTemp, 
  weatherIcons 
} from '../utils/weatherUtils';
import { Heart, Trash2, MapPin, ArrowRight, RefreshCw, SunMedium } from 'lucide-react';

interface FavoritesViewProps {
  settings: WeatherSettings;
  favorites: City[];
  onRemoveFavorite: (cityId: number) => void;
  onSelectCity: (city: City) => void;
  onNavigateToSearch: () => void;
}

export default function FavoritesView({
  settings,
  favorites,
  onRemoveFavorite,
  onSelectCity,
  onNavigateToSearch
}: FavoritesViewProps) {
  const [favoriteDetails, setFavoriteDetails] = useState<FavoriteCity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const lang = settings.language;
  const trans = TRANSLATIONS[lang];

  // Fetch quick weather details for all favorited cities
  useEffect(() => {
    let active = true;
    async function loadFavoritesWeather() {
      if (favorites.length === 0) {
        setFavoriteDetails([]);
        return;
      }
      
      setIsLoading(true);
      try {
        const details = await Promise.all(
          favorites.map(async (city) => {
            try {
              const data = await fetchQuickWeather(city.latitude, city.longitude);
              return { city, temp: data.temp, weatherCode: data.weatherCode };
            } catch {
              return { city };
            }
          })
        );
        if (active) {
          setFavoriteDetails(details);
        }
      } catch (e) {
        console.error('Failed to load favorites weather', e);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadFavoritesWeather();
    return () => {
      active = false;
    };
  }, [favorites]);

  return (
    <div id="favorites-view-root" className="space-y-6">
      {/* Favorites Title Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {trans.favorites}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            {lang === 'en' ? 'Manage your pinned quick locations' : 'Kelola lokasi cepat pilihan Anda'}
          </p>
        </div>
        {isLoading && (
          <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
        )}
      </div>

      {/* Favorites Cities List */}
      <AnimatePresence mode="popLayout">
        {favoriteDetails.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5" id="favorites-grid">
            {favoriteDetails.map(({ city, temp, weatherCode }) => {
              const hasWeather = temp !== undefined;
              const cond = hasWeather ? getWeatherCondition(weatherCode ?? 0, true) : null;
              const Icon = cond ? weatherIcons[cond.icon] : SunMedium;
              const bgGradient = cond && !settings.darkMode ? cond.bgGradientLight : 'from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800/80';

              return (
                <motion.div
                  key={city.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, x: -30 }}
                  transition={{ duration: 0.3 }}
                  className={`group relative overflow-hidden rounded-3xl p-5 border border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer shadow-sm hover:shadow-md transition bg-gradient-to-tr ${bgGradient}`}
                  onClick={() => onSelectCity(city)}
                >
                  <div className="flex items-center space-x-4 z-10">
                    <div className="p-3 bg-white/20 dark:bg-slate-800/40 rounded-2xl backdrop-blur-md">
                      <Icon className="w-8 h-8 text-slate-800 dark:text-white" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-800 dark:text-white text-lg tracking-tight">
                        {city.name}
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-300 font-semibold flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 mr-0.5 text-blue-500" />
                        <span>{city.country_code ? `${city.country_code}, ` : ''}{city.country}</span>
                      </span>
                    </div>
                  </div>

                  {/* Weather Info & Delete button */}
                  <div className="flex items-center space-x-4 z-10">
                    <div className="text-right">
                      <span className="text-2xl font-black text-slate-800 dark:text-white block">
                        {hasWeather ? formatTemp(temp!, settings.tempUnit) : '--'}
                      </span>
                      {cond && (
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider block">
                          {lang === 'id' ? cond.labelId : cond.labelEn}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(city.id);
                      }}
                      className="p-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl transition duration-200"
                      aria-label="Remove Favorite"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* Empty Favorites State */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
            id="favorites-empty-state"
          >
            <div className="p-4 bg-blue-500/10 rounded-full text-blue-500 mb-4 animate-pulse">
              <Heart className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {lang === 'en' ? 'Your Pinned Cities' : 'Daftar Favorit Kosong'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xs leading-relaxed">
              {trans.emptyFavorites}
            </p>
            
            <button
              onClick={onNavigateToSearch}
              className="mt-6 px-5 py-2.5 bg-blue-500 text-white font-semibold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-600 flex items-center space-x-2 transition"
            >
              <span>{lang === 'en' ? 'Add City' : 'Tambah Kota'}</span>
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
