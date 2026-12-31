// Prayer times and Hijri dates, worked out on the device. No internet needed.
const METHODS = {
  karachi: { name: 'Karachi (India, Pakistan, Bangladesh)', fajr: 18, isha: 18 },
  mwl: { name: 'Muslim World League', fajr: 18, isha: 17 },
  ummqura: { name: 'Umm al-Qura (Makkah)', fajr: 18.5, ishaMin: 90 },
  egypt: { name: 'Egyptian Authority', fajr: 19.5, isha: 17.5 },
  isna: { name: 'ISNA (North America)', fajr: 15, isha: 15 },
};
const HIJRI_MONTHS = ['Muharram', 'Safar', 'Rabi I', 'Rabi II', 'Jumada I', 'Jumada II',
  'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'];

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const wrap = (a, n) => ((a % n) + n) % n;

function sunAt(jd) {
  const D = jd - 2451545;
  const g = rad(357.529 + 0.98560028 * D);
  const q = wrap(280.459 + 0.98564736 * D, 360);
  const L = rad(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  const e = rad(23.439 - 0.00000036 * D);
  const ra = wrap(deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15, 24);
  let eqt = q / 15 - ra;
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { decl: Math.asin(Math.sin(e) * Math.sin(L)), eqt };
}

// Returns epoch milliseconds for each time on the civil date "YYYY-MM-DD".
function prayerTimes(key, o) {
  const [y, m, d] = key.split('-').map(Number);
  const midnight = Date.UTC(y, m - 1, d);
  const jd = midnight / 864e5 + 2440587.5;
  const lat = rad(o.lat), M = METHODS[o.method] || METHODS.mwl;
  const at = h => sunAt(jd + (h - o.lng / 15) / 24);
  const noon = h => 12 - at(h).eqt;
  const byAngle = (angle, guess, dir) => {
    const { decl } = at(guess);
    const c = (-Math.sin(rad(angle)) - Math.sin(decl) * Math.sin(lat)) / (Math.cos(decl) * Math.cos(lat));
    return noon(guess) + dir * deg(Math.acos(c)) / 15;
  };
  const asrAngle = () => {
    const f = o.asr === 'hanafi' ? 2 : 1;
    return -deg(Math.atan(1 / (f + Math.tan(Math.abs(lat - at(15).decl)))));
  };
  const t = {
    sunrise: byAngle(0.833, 6, -1),
    dhuhr: noon(12) + 2 / 60, // two minutes after the sun's peak
    asr: byAngle(asrAngle(), 15, 1),
    maghrib: byAngle(0.833, 18, 1),
  };
  // Where the sun never gets low enough, fall back to a seventh of the night.
  const seventh = (24 - (t.maghrib - t.sunrise)) / 7;
  const fajr = byAngle(M.fajr, 5, -1);
  const isha = M.ishaMin ? t.maghrib + M.ishaMin / 60 : byAngle(M.isha, 18, 1);
  t.fajr = Number.isFinite(fajr) ? fajr : t.sunrise - seventh;
  t.isha = Number.isFinite(isha) ? isha : t.maghrib + seventh;
  const out = {};
  for (const k in t) out[k] = Math.round((midnight + (t[k] - o.lng / 15) * 36e5) / 6e4) * 6e4;
  return out;
}

const hijriFormat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',
  { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });

function hijriDate(key, adjust = 0) {
  const [y, m, d] = key.split('-').map(Number);
  const p = {};
  hijriFormat.formatToParts(Date.UTC(y, m - 1, d + adjust, 12)).forEach(x => { p[x.type] = parseInt(x.value, 10); });
  return { day: p.day, month: HIJRI_MONTHS[p.month - 1], year: p.year };
}

if (typeof module !== 'undefined') module.exports = { prayerTimes, hijriDate };
