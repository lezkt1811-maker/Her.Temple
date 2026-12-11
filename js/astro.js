/* Low-precision Sun and Moon positions (based on Meeus), mapped onto the
 * 13 true-sky constellations along the ecliptic. Runs fully in the browser.
 */
const Astro = (() => {
  const rad = Math.PI / 180;
  const norm = (d) => ((d % 360) + 360) % 360;

  // Julian Day for a UTC date + hour.
  function julianDay(y, m, d, hour) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + hour / 24 + B - 1524.5;
  }

  function sunLongitude(jd) {
    const n = jd - 2451545.0;
    const L = 280.460 + 0.9856474 * n;
    const g = (357.528 + 0.9856003 * n) * rad;
    return norm(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  }

  function moonLongitude(jd) {
    const T = (jd - 2451545.0) / 36525;
    const Lp = 218.3164477 + 481267.88123421 * T;
    const D = (297.8501921 + 445267.1114034 * T) * rad;
    const M = (357.5291092 + 35999.0502909 * T) * rad;
    const Mp = (134.9633964 + 477198.8675055 * T) * rad;
    const F = (93.2720950 + 483202.0175233 * T) * rad;
    const s = Math.sin;
    return norm(Lp
      + 6.288774 * s(Mp) + 1.274027 * s(2 * D - Mp) + 0.658314 * s(2 * D)
      + 0.213618 * s(2 * Mp) - 0.185116 * s(M) - 0.114332 * s(2 * F)
      + 0.058793 * s(2 * D - 2 * Mp) + 0.057066 * s(2 * D - M - Mp)
      + 0.053322 * s(2 * D + Mp) + 0.045758 * s(2 * D - M)
      - 0.040923 * s(M - Mp) - 0.034720 * s(D) - 0.030383 * s(M + Mp));
  }

  // Shift a longitude of date back to the J2000 equinox, where the boundaries are defined.
  function toJ2000(lon, jd) {
    const T = (jd - 2451545.0) / 36525;
    return norm(lon - 1.3969713 * T);
  }

  // Healer whose constellation contains this J2000 ecliptic longitude.
  function healerAt(lon) {
    const sorted = [...HEALERS].sort((a, b) => a.start - b.start);
    let found = sorted[sorted.length - 1]; // Pisces wraps past 0°
    for (const h of sorted) if (lon >= h.start) found = h;
    return found;
  }

  // Without a birth time we check the whole day (UTC 0h–24h). If the body
  // crosses a boundary that day, both healers are returned.
  function bodyHealers(y, m, d, fn) {
    const out = [];
    for (const hour of [0, 12, 24]) {
      const jd = julianDay(y, m, d, hour);
      const h = healerAt(toJ2000(fn(jd), jd));
      if (!out.includes(h)) out.push(h);
    }
    return out;
  }

  return {
    sunHealers: (y, m, d) => bodyHealers(y, m, d, sunLongitude),
    moonHealers: (y, m, d) => bodyHealers(y, m, d, moonLongitude),
  };
})();
