/* weather.js — Aviation weather using Open-Meteo (CORS-safe, no API key)
   + raw METAR text from aviationweather.gov text endpoint
   Falls back gracefully if METAR text is unavailable.
   ================================================================= */

const WeatherAPI = {

  // Open-Meteo: truly CORS-enabled, no key, globally reliable
  OPEN_METEO: "https://api.open-meteo.com/v1/forecast",

  // aviationweather.gov plain-text METAR — works via fetch in some browsers
  AWC_TEXT: "https://aviationweather.gov/api/data/metar",

  async fetchMetar(icao) {
    icao = icao.toUpperCase();

    // Look up airport coordinates from local DB
    const airport = lookupAirport(icao);
    if (!airport) throw new Error(`Airport ${icao} not found in database. Add it to airports.js or check the ICAO code.`);

    // Fetch weather from Open-Meteo using airport coordinates
    const params = new URLSearchParams({
      latitude: airport.lat,
      longitude: airport.lon,
      current: [
        "temperature_2m", "relative_humidity_2m", "dew_point_2m",
        "apparent_temperature", "wind_speed_10m", "wind_direction_10m",
        "wind_gusts_10m", "cloud_cover", "visibility",
        "weather_code", "surface_pressure", "precipitation"
      ].join(","),
      wind_speed_unit: "kn",
      timezone: "UTC"
    });

    const res = await fetch(`${this.OPEN_METEO}?${params}`);
    if (!res.ok) throw new Error(`Weather service error: HTTP ${res.status}`);
    const data = await res.json();
    if (!data.current) throw new Error("No weather data returned.");

    // Also try to get raw METAR text (best-effort, may fail due to CORS)
    let rawMetar = "";
    try {
      const metarRes = await fetch(
        `${this.AWC_TEXT}?ids=${icao}&format=raw&hours=2`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (metarRes.ok) {
        const text = await metarRes.text();
        // Extract the METAR line (starts with ICAO code)
        const line = text.split("\n").find(l => l.trim().startsWith(icao));
        if (line) rawMetar = line.trim();
      }
    } catch { /* CORS blocked — that's ok, we still have Open-Meteo data */ }

    return { openMeteo: data.current, airport, icao, rawMetar };
  },

  async fetchAll(icao) {
    const metar = await this.fetchMetar(icao);
    return { metar, taf: null };
  }
};

// WMO weather code → human readable
function wmoDescription(code) {
  const codes = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Icy fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
    77: "Snow grains", 80: "Slight showers", 81: "Moderate showers", 82: "Heavy showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm w/ hail", 99: "Thunderstorm w/ heavy hail"
  };
  return codes[code] || `Code ${code}`;
}

// Cloud cover % → aviation layer
function cloudCoverToLayer(pct) {
  if (pct <= 12)  return "SKC";
  if (pct <= 25)  return "FEW";
  if (pct <= 50)  return "SCT";
  if (pct <= 87)  return "BKN";
  return "OVC";
}

function parseMetar(m) {
  const c = m.openMeteo;

  // Wind (already in knots from Open-Meteo)
  let wind = "Calm";
  const wspd = Math.round(c.wind_speed_10m || 0);
  if (wspd > 0) {
    const dir = String(Math.round(c.wind_direction_10m || 0)).padStart(3, "0");
    wind = `${dir}° / ${wspd}kt`;
    const gust = Math.round(c.wind_gusts_10m || 0);
    if (gust > wspd + 5) wind += ` G${gust}kt`;
  }

  // Visibility (Open-Meteo gives meters)
  let vis = "Unknown";
  if (c.visibility != null) {
    const mi = (c.visibility / 1609.34);
    vis = mi >= 10 ? "10+ SM" : `${mi.toFixed(1)} SM`;
  }

  // Temp / Dew
  const temp = c.temperature_2m != null
    ? `${Math.round(c.temperature_2m)}°C / ${Math.round(c.dew_point_2m)}°C`
    : "—";

  // Altimeter (hPa → inHg)
  let alt = "—";
  if (c.surface_pressure != null) {
    alt = `${(c.surface_pressure * 0.02953).toFixed(2)} inHg`;
  }

  // Clouds from cover %
  const cover = c.cloud_cover ?? 0;
  const layer = cloudCoverToLayer(cover);
  const clouds = layer === "SKC" ? "Clear" : `${layer} (${cover}% cover)`;

  // Flight rules (estimate from visibility + cloud cover)
  const visSM = c.visibility != null ? c.visibility / 1609.34 : 99;
  const isBrokenPlus = cover > 50;
  let flightRules = "VFR";
  if (visSM < 1 || (isBrokenPlus && cover > 87 && visSM < 3))      flightRules = "LIFR";
  else if (visSM < 3 || (isBrokenPlus && visSM < 5))                flightRules = "IFR";
  else if (visSM <= 5 || (cover > 50 && visSM <= 5))                flightRules = "MVFR";

  // Observed time
  const observed = c.time
    ? "Observed: " + new Date(c.time + "Z").toUTCString().replace("GMT", "UTC")
    : "";

  // Conditions from WMO code
  const conditions = wmoDescription(c.weather_code ?? 0);

  return { wind, vis, temp, alt, clouds, flightRules, observed, rawMetar: m.rawMetar, conditions };
}

function renderWeather(icao, metar, taf) {
  const parsed = parseMetar(metar);
  const airport = metar.airport;

  document.getElementById("wx-icao-display").textContent = icao.toUpperCase();
  document.getElementById("wx-airport-name").textContent = airport
    ? `${airport.name} — ${airport.city}, ${airport.country}` : icao;
  document.getElementById("wx-observed-time").textContent = parsed.observed;

  document.getElementById("wx-wind").textContent = parsed.wind;
  document.getElementById("wx-vis").textContent = parsed.vis;
  document.getElementById("wx-temp").textContent = parsed.temp;
  document.getElementById("wx-altimeter").textContent = parsed.alt;
  document.getElementById("wx-clouds").textContent = parsed.clouds;

  const fr = parsed.flightRules;
  document.getElementById("wx-flight-rules").textContent = fr;
  document.getElementById("wx-flight-rules").style.color =
    fr === "VFR"  ? "var(--vfr)"  :
    fr === "MVFR" ? "#CE93D8"     :
    fr === "LIFR" ? "#F06292"     : "var(--red)";

  document.getElementById("raw-metar").textContent =
    parsed.rawMetar || "Raw METAR unavailable — showing Open-Meteo data above";

  const badge = document.getElementById("flight-rules-badge");
  badge.textContent = fr;
  badge.className = `flight-rules-badge badge-${fr}`;

  document.getElementById("wx-remarks").textContent = parsed.conditions
    ? `Conditions: ${parsed.conditions}` : "";

  document.getElementById("taf-container").classList.remove("visible");
  document.getElementById("weather-result").classList.remove("hidden");
}
