import type { Sky } from "./src/utils/liveStatus";

export interface Place {
  latitude: number;
  longitude: number;
}

const TOKYO: Place = { latitude: 36, longitude: 140 };

const RAD = Math.PI / 180;
const DAY_MS = 24 * 60 * 60 * 1000;
const J2000 = Date.UTC(2000, 0, 1, 12);
/** The upper edge of the sun touches the horizon, bent light (refraction) included. */
const HORIZON = -0.833;

/**
 * "latitude,longitude" in degrees; Tokyo when missing or wrong. Rounded to whole
 * degrees: anyone can watch when the picture changes, and work out where that is.
 */
export const parsePlace = (text: string | undefined): Place => {
  const [latitude, longitude, ...rest] = (text ?? "").split(",").map((part) => Number(part || NaN));
  const valid = rest.length === 0 && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  return valid ? { latitude: Math.round(latitude), longitude: Math.round(longitude) } : TOKYO;
};

/**
 * Whether the sun is up right now. Position of the sun after the low-precision
 * formulas of the Astronomical Almanac (within about 0.01 degrees until 2050).
 */
export const skyAt = (time: number, { latitude, longitude }: Place): Sky => {
  const days = (time - J2000) / DAY_MS;
  const anomaly = (357.528 + 0.9856003 * days) * RAD;
  const ecliptic =
    (280.46 + 0.9856474 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = (23.439 - 0.0000004 * days) * RAD;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));
  const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
  const siderealTime = (280.46062 + 360.98564737 * days + longitude) * RAD;
  const altitude = Math.asin(
    Math.sin(latitude * RAD) * Math.sin(declination) +
      Math.cos(latitude * RAD) * Math.cos(declination) * Math.cos(siderealTime - ascension),
  );
  return altitude > HORIZON * RAD ? "day" : "night";
};
