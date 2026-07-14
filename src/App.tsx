import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { City, WeatherData, WeatherSettings } from './types';
import { fetchWeatherData, getGPSCoordinates, getCityFromCoordinates } from './utils/weatherApi';
import { POPULAR_CITIES, TRANSLATIONS, weatherIcons } from './utils/weatherUtils';

// Screen views
import SplashScreen from './components/SplashScreen';
import HomeView from './components/HomeView';
import SearchView from './components/SearchView';
import FavoritesView from './components/FavoritesView';
import SettingsView from './components/SettingsView';
import WeatherDetailView from './components/WeatherDetailView';
import WeatherSkeleton from './components/WeatherSkeleton';

// Lucide Icons
import { House, Search, Heart, Settings, WifiOff, AlertTriangle } from 'lucide-react';

const DEFAULT_SETTINGS: WeatherSettings = {
  tempUnit: 'C',
  windSpeedUnit: 'kmh',
  language: 'en',
  autoDetect: false,
  darkMode: false
};

const DEFAULT_CITY: City = POPULAR_CITIES[0]; // Jakarta

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'favorites' | 'settings'>('home');
  const [settings, setSettings] = useState<WeatherSettings>(DEFAULT_SETTINGS);
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [favorites, setFavorites] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  // Detail view state (Screen 5: Weather Detail overlay)
  const [detailCity, setDetailCity] = useState<City | null>(null);

  const lang = settings.language;
  const trans = TRANSLATIONS[lang];

  // 1. Load initial cache & settings from LocalStorage
  useEffect(() => {
    try {
      // Load Settings
      const savedSettings = localStorage.getItem('weather_now_settings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }

      // Load Favorites
      const savedFavorites = localStorage.getItem('weather_now_favorites');
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }

      // Load Last Visited City
      const savedCity = localStorage.getItem('weather_last_cached_city');
      if (savedCity) {
        setSelectedCity(JSON.parse(savedCity));
      }
    } catch (e) {
      console.warn('LocalStorage load failed', e);
    }
  }, []);

  // 2. Load weather report for the active selected city
  const loadWeather = useCallback(async (city: City) => {
    setIsLoading(true);
    setError(null);
    setIsOffline(false);
    try {
      const data = await fetchWeatherData(city);
      setWeatherData(data);
    } catch (err) {
      console.error('Weather load error:', err);
      // Determine if network issue
      if (!navigator.onLine) {
        setIsOffline(true);
      } else {
        setError(lang === 'en' ? 'Failed to fetch weather report' : 'Gagal mengambil laporan cuaca');
      }
    } finally {
      setIsLoading(false);
    }
  }, [lang]);

  // Synchronize weather when active selected city changes
  useEffect(() => {
    if (selectedCity && !showSplash) {
      loadWeather(selectedCity);
    }
  }, [selectedCity, showSplash, loadWeather]);

  // Handle GPS detection logic
  const triggerGPSDetection = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const position = await getGPSCoordinates();
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      
      const cityObj = await getCityFromCoordinates(lat, lon);
      setSelectedCity(cityObj);
      setActiveTab('home');
    } catch (err) {
      console.warn('GPS detection failed', err);
      setError(
        lang === 'en' 
          ? 'Location access denied or timed out. Falling back to default.' 
          : 'Akses lokasi ditolak atau habis waktu. Kembali ke lokasi default.'
      );
      // Fallback
      setSelectedCity(DEFAULT_CITY);
    } finally {
      setIsLoading(false);
    }
  }, [lang]);

  // GPS autoDetect on-mount trigger if active in settings
  useEffect(() => {
    if (settings.autoDetect && !showSplash) {
      triggerGPSDetection();
    }
  }, [settings.autoDetect, showSplash, triggerGPSDetection]);

  // Save settings helper
  const updateSettings = (newSettings: Partial<WeatherSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      localStorage.setItem('weather_now_settings', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  };

  // Favorite toggle helpers
  const toggleFavorite = (cityToToggle: City) => {
    let updated: City[];
    const exists = favorites.some((c) => c.id === cityToToggle.id);
    if (exists) {
      updated = favorites.filter((c) => c.id !== cityToToggle.id);
    } else {
      updated = [...favorites, cityToToggle];
    }
    setFavorites(updated);
    try {
      localStorage.setItem('weather_now_favorites', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  };

  const removeFavoriteById = (id: number) => {
    const updated = favorites.filter((c) => c.id !== id);
    setFavorites(updated);
    try {
      localStorage.setItem('weather_now_favorites', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  };

  // Splash Screen completed callback
  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Render correct Active Tab View
  const renderView = () => {
    if (isLoading && !weatherData) {
      return (
        <div className="p-4 pt-16">
          <WeatherSkeleton />
        </div>
      );
    }

    if (isOffline) {
      return (
        <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6" id="offline-error-panel">
          <div className="p-4 bg-amber-500/10 rounded-full text-amber-500 mb-4 animate-bounce">
            <WifiOff className="w-12 h-12" />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {trans.noInternet}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-xs leading-relaxed">
            {lang === 'en' 
              ? 'Please check your connection and try again. Cached data will show when available.' 
              : 'Silakan periksa koneksi internet Anda. Data cache akan ditampilkan jika tersedia.'}
          </p>
          <button
            onClick={() => loadWeather(selectedCity)}
            className="mt-6 px-6 py-2.5 bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition text-sm"
          >
            {trans.retry}
          </button>
        </div>
      );
    }

    if (error && !weatherData) {
      return (
        <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6" id="error-fallback-panel">
          <div className="p-4 bg-rose-500/10 rounded-full text-rose-500 mb-4">
            <AlertTriangle className="w-12 h-12" />
          </div>
          <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {lang === 'en' ? 'Something went wrong' : 'Terjadi Kesalahan'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-xs leading-relaxed">
            {error}
          </p>
          <button
            onClick={() => loadWeather(selectedCity)}
            className="mt-6 px-6 py-2.5 bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition text-sm"
          >
            {trans.retry}
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeView
            weather={weatherData}
            settings={settings}
            isFavorited={favorites.some((c) => c.id === selectedCity.id)}
            onToggleFavorite={() => toggleFavorite(selectedCity)}
            onRefresh={() => loadWeather(selectedCity)}
            onNavigateToSearch={() => setActiveTab('search')}
            isLoading={isLoading}
          />
        );
      case 'search':
        return (
          <SearchView
            settings={settings}
            onSelectCity={(city) => {
              // Clicking a city from search navigates to Home tab & loads weather
              setSelectedCity(city);
              setActiveTab('home');
            }}
          />
        );
      case 'favorites':
        return (
          <FavoritesView
            settings={settings}
            favorites={favorites}
            onRemoveFavorite={removeFavoriteById}
            onSelectCity={(city) => {
              // Click a favorite city to open the detailed full-screen modal
              setDetailCity(city);
            }}
            onNavigateToSearch={() => setActiveTab('search')}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={updateSettings}
            onTriggerGPS={triggerGPSDetection}
          />
        );
      default:
        return null;
    }
  };

  // Splash Screen view wrapper
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <div className={settings.darkMode ? 'dark' : ''} id="applet-main-theme-wrapper">
      <div 
        className="w-full max-w-md mx-auto min-h-screen bg-[#F7F9FC] dark:bg-[#121212] flex flex-col justify-between shadow-2xl relative border-x border-slate-100 dark:border-slate-900 overflow-hidden"
        style={{ contentVisibility: 'auto' }}
      >
        
        {/* Dynamic weather alerts or warnings */}
        {error && weatherData && (
          <div className="absolute top-14 left-4 right-4 bg-red-500/10 border border-red-500/25 text-red-500 rounded-2xl p-3 text-xs font-semibold z-30 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="font-bold ml-2">Dismiss</button>
          </div>
        )}

        {/* Scrollable Screen Content */}
        <main className="flex-1 overflow-y-auto px-4 pt-4 pb-28">
          {renderView()}
        </main>

        {/* Full Screen Sliding Modal (Screen 5: Weather Detail) */}
        <AnimatePresence>
          {detailCity && (
            <WeatherDetailView
              city={detailCity}
              settings={settings}
              isFavorited={favorites.some((c) => c.id === detailCity.id)}
              onToggleFavorite={() => toggleFavorite(detailCity)}
              onClose={() => setDetailCity(null)}
            />
          )}
        </AnimatePresence>

        {/* Material Design 3 Bottom Navigation Bar */}
        <nav 
          className="fixed bottom-0 left-0 right-0 h-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 flex items-center justify-around px-4 pb-4 pt-2 z-35 max-w-md mx-auto"
          id="material-bottom-navigation"
        >
          {/* Home Tab Button */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex flex-col items-center justify-center flex-1 py-1"
            aria-label="Home Navigation Tab"
          >
            <div className={`px-5 py-1.5 rounded-full transition-all ${
              activeTab === 'home' 
                ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-500 font-extrabold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
            }`}>
              <House className="w-5.5 h-5.5" />
            </div>
            <span className={`text-[10px] mt-1 font-bold ${
              activeTab === 'home' ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'
            }`}>
              {lang === 'en' ? 'Home' : 'Beranda'}
            </span>
          </button>

          {/* Search Tab Button */}
          <button
            onClick={() => setActiveTab('search')}
            className="flex flex-col items-center justify-center flex-1 py-1"
            aria-label="Search Navigation Tab"
          >
            <div className={`px-5 py-1.5 rounded-full transition-all ${
              activeTab === 'search' 
                ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-500 font-extrabold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
            }`}>
              <Search className="w-5.5 h-5.5" />
            </div>
            <span className={`text-[10px] mt-1 font-bold ${
              activeTab === 'search' ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'
            }`}>
              {lang === 'en' ? 'Search' : 'Cari'}
            </span>
          </button>

          {/* Favorites Tab Button */}
          <button
            onClick={() => setActiveTab('favorites')}
            className="flex flex-col items-center justify-center flex-1 py-1"
            aria-label="Favorites Navigation Tab"
          >
            <div className={`px-5 py-1.5 rounded-full transition-all ${
              activeTab === 'favorites' 
                ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-500 font-extrabold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
            }`}>
              <Heart className="w-5.5 h-5.5" />
            </div>
            <span className={`text-[10px] mt-1 font-bold ${
              activeTab === 'favorites' ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'
            }`}>
              {lang === 'en' ? 'Favorites' : 'Favorit'}
            </span>
          </button>

          {/* Settings Tab Button */}
          <button
            onClick={() => setActiveTab('settings')}
            className="flex flex-col items-center justify-center flex-1 py-1"
            aria-label="Settings Navigation Tab"
          >
            <div className={`px-5 py-1.5 rounded-full transition-all ${
              activeTab === 'settings' 
                ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-500 font-extrabold' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
            }`}>
              <Settings className="w-5.5 h-5.5" />
            </div>
            <span className={`text-[10px] mt-1 font-bold ${
              activeTab === 'settings' ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'
            }`}>
              {lang === 'en' ? 'Settings' : 'Pengaturan'}
            </span>
          </button>
        </nav>

      </div>
    </div>
  );
}
