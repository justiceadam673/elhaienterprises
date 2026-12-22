/** Where the sun is over a city in Nigeria, and roughly what panels there make at that moment. */

export interface City {
  name: string;
  lat: number;
  lon: number;
}

export const CITIES: City[] = [
  { name: "Abuja", lat: 9.06, lon: 7.49 },
  { name: "Lagos", lat: 6.52, lon: 3.38 },
  { name: "Kano", lat: 12.0, lon: 8.52 },
  { name: "Maiduguri", lat: 11.83, lon: 13.15 },
  { name: "Jos", lat: 9.9, lon: 8.86 },
  { name: "Yola", lat: 9.2, lon: 12.48 },
  { name: "Enugu", lat: 6.44, lon: 7.5 },
  { name: "Port Harcourt", lat: 4.82, lon: 7.03 },
];

const RAD = Math.PI / 180;
export const DAY = 1440;

/** Nigeria is on UTC+1 all year. */
export function nigeriaNow(date = new Date()) {
  const t = new Date(date.getTime() + 3_600_000);
  const start = Date.UTC(t.getUTCFullYear(), 0, 0);
  return { minute: t.getUTCHours() * 60 + t.getUTCMinutes(), dayOfYear: Math.floor((t.getTime() - start) / 86_400_000) };
}

function daySetup(dayOfYear: number, city: City) {
  const b = ((360 / 365) * (dayOfYear - 81)) * RAD;
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  return {
    declination: 23.45 * Math.sin(b) * RAD,
    noon: 720 - (4 * (city.lon - 15) + equationOfTime),
  };
}

/** Degrees above the horizon. Negative at night. */
export function sunElevation(minute: number, dayOfYear: number, city: City) {
  const { declination, noon } = daySetup(dayOfYear, city);
  const hour = ((minute - noon) / 4) * RAD;
  const lat = city.lat * RAD;
  return Math.asin(Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(hour)) / RAD;
}

export function sunTimes(dayOfYear: number, city: City) {
  const { declination, noon } = daySetup(dayOfYear, city);
  const lat = city.lat * RAD;
  const half = (Math.acos((Math.sin(-0.833 * RAD) - Math.sin(lat) * Math.sin(declination)) / (Math.cos(lat) * Math.cos(declination))) / RAD) * 4;
  return { rise: Math.round(noon - half), set: Math.round(noon + half) };
}

/** Clear-sky output of an array in kW, after typical heat and wiring losses. */
export function solarOutput(arrayKw: number, elevation: number) {
  return elevation <= 0 ? 0 : arrayKw * 0.8 * Math.sin(elevation * RAD) ** 1.15;
}

export function clock(minute: number) {
  const m = ((Math.round(minute) % DAY) + DAY) % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
