export interface PrayerTimeData {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayer: string;
  timeRemaining: string;
}

export interface CityPreset {
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezoneOffset: number; // in hours from UTC
}

export const POPULAR_CITIES: CityPreset[] = [
  { name: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, timezoneOffset: 3 },
  { name: 'Madinah', country: 'Saudi Arabia', lat: 24.5247, lng: 39.5692, timezoneOffset: 3 },
  { name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, timezoneOffset: 2 },
  { name: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784, timezoneOffset: 3 },
  { name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, timezoneOffset: 1 },
  { name: 'New York', country: 'United States', lat: 40.7128, lng: -74.0060, timezoneOffset: -4 },
  { name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, timezoneOffset: 7 },
  { name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.1390, lng: 101.6869, timezoneOffset: 8 },
  { name: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, timezoneOffset: -4 },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, timezoneOffset: 4 },
];

/**
 * Astronomical calculation of solar prayer times using standard conventions:
 * Fajr: 18.0° sun altitude (Muslim World League)
 * Isha: 17.0° sun altitude
 * Asr: Standard Shafi'i/Hanbali/Maliki (shadow ratio = 1) or Hanafi (ratio = 2)
 */
export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  timezoneOffset: number
): { [key: string]: string } {
  const d = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  
  // Approximate solar declination and equation of time
  const B = (360 / 365) * (d - 81) * (Math.PI / 180);
  const EoT = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // in minutes
  const declination = 23.45 * Math.sin(B) * (Math.PI / 180); // in radians

  const latRad = lat * (Math.PI / 180);

  // Solar noon
  const solarNoon = 12 + (timezoneOffset * 60 - lng * 4 - EoT) / 60;

  // Helper for sun hour angle at angle alpha
  const hourAngle = (alpha: number) => {
    const alphaRad = alpha * (Math.PI / 180);
    const cosHA = (Math.sin(alphaRad) - Math.sin(latRad) * Math.sin(declination)) /
                  (Math.cos(latRad) * Math.cos(declination));
    if (cosHA > 1) return 0; // Midnight sun / perpetual
    if (cosHA < -1) return 12;
    return Math.acos(cosHA) * (180 / Math.PI) / 15;
  };

  // Fajr: Sun 18 degrees below horizon (-18)
  const fajrHA = hourAngle(-18);
  const sunriseHA = hourAngle(-0.833);
  
  // Asr: shadow = 1 + tan|lat - declination|
  const zenithDiff = Math.abs(latRad - declination);
  const asrAltitude = Math.atan(1 / (1 + Math.tan(zenithDiff))) * (180 / Math.PI);
  const asrHA = hourAngle(asrAltitude);

  // Maghrib: sunset (sun altitude -0.833)
  const maghribHA = sunriseHA;

  // Isha: Sun 17 degrees below horizon (-17)
  const ishaHA = hourAngle(-17);

  const formatTime = (hours: number): string => {
    let h = ((hours % 24) + 24) % 24;
    const m = Math.floor((h - Math.floor(h)) * 60);
    const hFloor = Math.floor(h);
    const period = hFloor >= 12 ? 'PM' : 'AM';
    const displayH = hFloor % 12 === 0 ? 12 : hFloor % 12;
    return `${displayH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${period}`;
  };

  const fajr = solarNoon - fajrHA;
  const sunrise = solarNoon - sunriseHA;
  const dhuhr = solarNoon + 0.05; // 3-4 mins after zenith
  const asr = solarNoon + asrHA;
  const maghrib = solarNoon + maghribHA;
  const isha = solarNoon + ishaHA;

  return {
    fajr: formatTime(fajr),
    sunrise: formatTime(sunrise),
    dhuhr: formatTime(dhuhr),
    asr: formatTime(asr),
    maghrib: formatTime(maghrib),
    isha: formatTime(isha),
  };
}
