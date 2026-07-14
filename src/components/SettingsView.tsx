import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WeatherSettings } from '../types';
import { TRANSLATIONS } from '../utils/weatherUtils';
import { 
  Moon, Thermometer, Wind, Languages, MapPin, 
  ShieldCheck, Info, Sparkles, ChevronRight, X 
} from 'lucide-react';

interface SettingsViewProps {
  settings: WeatherSettings;
  onUpdateSettings: (settings: Partial<WeatherSettings>) => void;
  onTriggerGPS: () => void;
}

export default function SettingsView({
  settings,
  onUpdateSettings,
  onTriggerGPS
}: SettingsViewProps) {
  const [activeModal, setActiveModal] = useState<'privacy' | 'about' | null>(null);
  const lang = settings.language;
  const trans = TRANSLATIONS[lang];

  const handleLanguageChange = () => {
    onUpdateSettings({ language: settings.language === 'en' ? 'id' : 'en' });
  };

  const handleGPSChange = () => {
    const newValue = !settings.autoDetect;
    onUpdateSettings({ autoDetect: newValue });
    if (newValue) {
      onTriggerGPS();
    }
  };

  return (
    <div id="settings-view-root" className="space-y-6">
      {/* Settings Title Header */}
      <div className="px-1">
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
          {trans.settings}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
          {lang === 'en' ? 'Configure preferences & app options' : 'Atur preferensi & konfigurasi aplikasi'}
        </p>
      </div>

      {/* Main Settings Panel Wrapper */}
      <div className="space-y-4">
        {/* Unit Preferences Group Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1">
            {lang === 'en' ? 'Preferences' : 'Preferensi'}
          </h3>

          {/* Temperature Unit Row */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500">
                <Thermometer className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.tempUnit}
              </span>
            </div>
            
            <div className="bg-slate-100 dark:bg-slate-950 p-1 rounded-xl flex space-x-1">
              <button
                onClick={() => onUpdateSettings({ tempUnit: 'C' })}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  settings.tempUnit === 'C' 
                    ? 'bg-blue-500 text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                }`}
              >
                °C
              </button>
              <button
                onClick={() => onUpdateSettings({ tempUnit: 'F' })}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  settings.tempUnit === 'F' 
                    ? 'bg-blue-500 text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                }`}
              >
                °F
              </button>
            </div>
          </div>

          <div className="h-px bg-slate-50 dark:bg-slate-800/60" />

          {/* Wind Speed Unit Row */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
                <Wind className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.windUnit}
              </span>
            </div>

            <div className="bg-slate-100 dark:bg-slate-950 p-1 rounded-xl flex space-x-1">
              {(['kmh', 'ms', 'mph'] as const).map((unit) => (
                <button
                  key={unit}
                  onClick={() => onUpdateSettings({ windSpeedUnit: unit })}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase transition ${
                    settings.windSpeedUnit === unit 
                      ? 'bg-blue-500 text-white shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {unit === 'kmh' ? 'km/h' : unit === 'ms' ? 'm/s' : 'mph'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-slate-50 dark:bg-slate-800/60" />

          {/* Language Toggle Row */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
                <Languages className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.language}
              </span>
            </div>

            <button
              onClick={handleLanguageChange}
              className="px-4 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-sm"
            >
              {settings.language === 'en' ? 'English (EN)' : 'Bahasa Indonesia (ID)'}
            </button>
          </div>
        </div>

        {/* System & Theme Configuration Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1">
            {lang === 'en' ? 'Appearance & Location' : 'Tampilan & Lokasi'}
          </h3>

          {/* Dark Mode Row */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
                <Moon className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.darkMode}
              </span>
            </div>

            {/* Premium toggle switch styling */}
            <button
              onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
                settings.darkMode ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-750'
              }`}
              aria-label="Toggle Dark Mode"
            >
              <div 
                className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${
                  settings.darkMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="h-px bg-slate-50 dark:bg-slate-800/60" />

          {/* GPS Auto Detect Location Row */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-sky-500/10 rounded-xl text-sky-500">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.autoLocation}
              </span>
            </div>

            {/* GPS Toggle Switch */}
            <button
              onClick={handleGPSChange}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
                settings.autoDetect ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-750'
              }`}
              aria-label="Toggle GPS Auto Detection"
            >
              <div 
                className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${
                  settings.autoDetect ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Information & Legal Group Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1">
            {lang === 'en' ? 'Information' : 'Informasi'}
          </h3>

          {/* Privacy Policy Trigger */}
          <button
            onClick={() => setActiveModal('privacy')}
            className="w-full flex items-center justify-between py-1 hover:opacity-80 transition text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.privacy}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <div className="h-px bg-slate-50 dark:bg-slate-800/60" />

          {/* About Trigger */}
          <button
            onClick={() => setActiveModal('about')}
            className="w-full flex items-center justify-between py-1 hover:opacity-80 transition text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
                <Info className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {trans.about}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <div className="h-px bg-slate-50 dark:bg-slate-800/60" />

          {/* Version Info (Read Only) */}
          <div className="flex items-center justify-between py-1 text-xs">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-500/10 rounded-xl text-slate-500">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {trans.version}
              </span>
            </div>
            <span className="font-bold font-mono text-slate-400 dark:text-slate-500 mr-2">
              v1.2.0 (Release)
            </span>
          </div>
        </div>
      </div>

      {/* Modern Pop-Up Dialog Modal for Privacy / About */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-slate-950"
            />
            
            {/* Modal Body Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative z-10"
              id="settings-modal-dialog"
            >
              <button 
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 p-1.5 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white rounded-full transition"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center space-x-3 mb-4">
                <div className={`p-2.5 rounded-2xl ${
                  activeModal === 'privacy' ? 'bg-rose-500/10 text-rose-500' : 'bg-indigo-500/10 text-indigo-500'
                }`}>
                  {activeModal === 'privacy' ? <ShieldCheck className="w-6 h-6" /> : <Info className="w-6 h-6" />}
                </div>
                <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">
                  {activeModal === 'privacy' ? trans.privacy : trans.about}
                </h3>
              </div>

              <p className="text-sm text-slate-500 dark:text-slate-300 leading-relaxed font-semibold">
                {activeModal === 'privacy' ? trans.privacyText : trans.aboutText}
              </p>

              <button
                onClick={() => setActiveModal(null)}
                className="w-full mt-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-98 transition text-sm"
              >
                {lang === 'en' ? 'Close' : 'Tutup'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
