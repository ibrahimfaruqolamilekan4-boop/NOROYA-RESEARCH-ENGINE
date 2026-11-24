import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Compass, Sun, Moon, Sunrise, Sunset, BookOpen } from 'lucide-react';
import { POPULAR_CITIES, calculatePrayerTimes, CityPreset } from '../utils/prayerTimes';

export const PrayerTimesView: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<CityPreset>(POPULAR_CITIES[0]); // Makkah default
  const [times, setTimes] = useState<{ [key: string]: string }>({});
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  useEffect(() => {
    const calculated = calculatePrayerTimes(
      currentDate,
      selectedCity.lat,
      selectedCity.lng,
      selectedCity.timezoneOffset
    );
    setTimes(calculated);
  }, [selectedCity, currentDate]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }

    setLocationStatus('Locating your position...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const offset = -new Date().getTimezoneOffset() / 60;
        const customCity: CityPreset = {
          name: 'My Location',
          country: 'Current Position',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          timezoneOffset: offset,
        };
        setSelectedCity(customCity);
        setLocationStatus(null);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setLocationStatus('Could not access current location. Showing selected city.');
      }
    );
  };

  const prayers = [
    { id: 'fajr', name: 'Fajr', arabic: 'الفَجْر', icon: Sunrise, time: times.fajr || '--:--' },
    { id: 'sunrise', name: 'Sunrise', arabic: 'الشُّرُوق', icon: Sun, time: times.sunrise || '--:--' },
    { id: 'dhuhr', name: 'Dhuhr', arabic: 'الظُّهْر', icon: Sun, time: times.dhuhr || '--:--' },
    { id: 'asr', name: 'Asr', arabic: 'العَصْر', icon: Sunset, time: times.asr || '--:--' },
    { id: 'maghrib', name: 'Maghrib', arabic: 'المَغْرِب', icon: Sunset, time: times.maghrib || '--:--' },
    { id: 'isha', name: 'Isha', arabic: 'العِشَاء', icon: Moon, time: times.isha || '--:--' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Prescribed Times of Worship
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Prayer Times Companion · أَوْقَاتُ الصَّلَاةِ
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          "Indeed, prayer has been decreed upon the believers a decree of specified times." [Surah An-Nisa 4:103]
        </p>
      </div>

      {/* City Selector & Geolocation */}
      <div className="bg-white border border-[#E7DFD3] rounded-2xl p-4 sm:p-5 shadow-xs mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <MapPin className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span className="text-xs font-medium text-[#574E45]">Location:</span>
          <select
            value={selectedCity.name}
            onChange={(e) => {
              const found = POPULAR_CITIES.find((c) => c.name === e.target.value);
              if (found) setSelectedCity(found);
            }}
            className="bg-[#FAF7F2] border border-[#D5C9B8] rounded-lg px-3 py-1.5 text-xs sm:text-sm text-[#062A20] font-semibold focus:outline-hidden"
          >
            {selectedCity.name === 'My Location' && (
              <option value="My Location">My Current Location</option>
            )}
            {POPULAR_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}, {c.country}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleUseMyLocation}
          className="text-xs text-[#062A20] font-medium hover:underline flex items-center gap-1.5 self-end sm:self-center"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Use My GPS Coordinates</span>
        </button>
      </div>

      {locationStatus && (
        <div className="text-xs text-[#8C7A65] mb-4 text-center">{locationStatus}</div>
      )}

      {/* Prayer Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-8">
        {prayers.map((p) => {
          const IconComp = p.icon;
          const isSunnahTime = p.id === 'sunrise';

          return (
            <div
              key={p.id}
              className={`p-4 rounded-2xl border text-center transition-all ${
                isSunnahTime
                  ? 'bg-[#FAF7F2] border-[#E7DFD3] text-[#8C7A65]'
                  : 'bg-white border-[#E7DFD3] hover:border-[#062A20] shadow-xs text-[#1C1917]'
              }`}
            >
              <div className="flex justify-center mb-2">
                <IconComp className="w-5 h-5 text-[#C5A059]" />
              </div>
              <div className="arabic-text text-sm font-serif text-[#062A20] mb-0.5">
                {p.arabic}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#8C7A65] mb-2">
                {p.name}
              </div>
              <div className="text-base sm:text-lg font-serif font-bold text-[#062A20] tabular-nums">
                {p.time}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sacred Etiquette of Salah */}
      <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-2xl p-6 shadow-xs">
        <h3 className="text-sm font-serif font-bold text-[#062A20] mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#C5A059]" />
          <span>Prophetic Wisdom on Prayer (Salah)</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#574E45]">
          <div className="border-l-2 border-[#C5A059] pl-3 py-1">
            <span className="font-semibold text-[#062A20]">The Dua Between Adhan & Iqamah:</span>
            <p className="mt-1 leading-relaxed">
              The Messenger of Allah ﷺ said: "The supplication made between the Adhan and the Iqamah is not rejected." (Sunan Abi Dawud 521, Sahih).
            </p>
          </div>
          <div className="border-l-2 border-[#C5A059] pl-3 py-1">
            <span className="font-semibold text-[#062A20]">Presence of Heart (Khushu):</span>
            <p className="mt-1 leading-relaxed">
              "Successful indeed are the believers: those who are humble in their prayers." [Surah Al-Mu'minun 23:1-2]. Pray each prayer as if it were your farewell prayer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
