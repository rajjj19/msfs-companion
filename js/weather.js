/* weather.js — Aviation weather fetching via NOAA aviationweather.gov
   Uses corsproxy.io to bypass CORS on GitHub Pages
   ================================================================= */

const WeatherAPI = {

  // corsproxy.io is a free, open CORS proxy — no key needed
  PROXY: "https://corsproxy.io/?",
  BASE: "https://aviationweather.gov/api/data",

  buildUrl(path) {
    return `${this.PROXY}${encodeURIComponent(this.BASE + path)}`;
  },

  /**
   * Fetch METAR for an ICAO code
   */
  async fetchMetar(icao) {
    const url = this.buildUrl(`/metar?ids=${encodeURIComponent(icao)}&format=json&taf=false&hours=2`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || data.length === 0) throw new Error(`No METAR found for ${icao}. Check the ICAO code.`);
    return data[0];
  },

  /**
   * Fetch TAF for an ICAO code
   */
  async fetchTaf(icao) {
    try {
      const url = this.buildUrl(`/taf?ids=${encodeURIComponent(icao)}&format=json&metar=false`);
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      return data && data.length > 0 ? data[0] : null;
    } catch {
      return null;
    }
  },

  /**
   * Fetch both METAR and TAF
   */
  async fetchAll(icao) {
    const [metar, taf] = await Promise.all([
      this.fetchMetar(icao),
      this.fetchTaf(icao)
    ]);
    return { metar, taf };
  }
};

/**
 * Parse METAR object and extract readable fields
 */
function parseMetar(m) {
  // Wind
  let wind = "Calm";
  if (m.wspd > 0) {
    const dir = m.wdir === 0 && m.wspd > 0 ? "VRB" : String(m.wdir || 0).padStart(3, "0");
    wind = `${dir}° / ${m.wspd}kt`;
    if (m.wgst) wind += ` G${m.wgst}kt`;
  }

  // Visibility
  let vis = "Unknown";
  if (m.visib !== undefined && m.visib !== null) {
    vis = m.visib >= 10 ? "10+ SM" : `${m.visib} SM`;
  }

  // Temperature / Dewpoint
  const temp = m.temp !== undefined ? `${Math.round(m.temp)}°C / ${Math.round(m.dewp || 0)}°C` : "—";

  // Altimeter
  let alt = "—";
  if (m.altim) alt = `${m.altim.toFixed(2)} inHg`;

  // Clouds
  let clouds = "Clear";
  if (m.clouds && m.clouds.length > 0) {
    clouds = m.clouds.map(c => `${c.cover}${c.base ? ` @ ${c.base}ft` : ''}`).join(", ");
  } else if (m.sky_condition && m.sky_condition.length > 0) {
    clouds = m.sky_condition.map(c => `${c.sky_cover} @ ${c.cloud_base_ft_agl}ft`).join(", ");
  }

  // Flight rules
  const flightRules = m.fltcat || m.flight_category || classifyFlightRules(m);

  // Observation time
  let observed = "";
  if (m.reportTime) {
    try {
      observed = "Observed: " + new Date(m.reportTime).toUTCString().replace("GMT", "UTC");
    } catch { observed = m.reportTime; }
  }

  return { wind, vis, temp, alt, clouds, flightRules, observed, rawMetar: m.rawOb || "" };
}

/**
 * Classify flight rules if not provided
 */
function classifyFlightRules(m) {
  const ceil = getCeiling(m);
  const vis = parseFloat(m.visib) || 99;

  if (ceil < 500 || vis < 1) return "LIFR";
  if (ceil < 1000 || vis < 3) return "IFR";
  if (ceil < 3000 || vis <= 5) return "MVFR";
  return "VFR";
}

function getCeiling(m) {
  const brokenOrOvercast = ["BKN", "OVC"];
  let lowest = 99999;
  const clouds = m.clouds || m.sky_condition || [];
  for (const c of clouds) {
    const cover = c.cover || c.sky_cover || "";
    const base = c.base || c.cloud_base_ft_agl || 99999;
    if (brokenOrOvercast.includes(cover) && base < lowest) lowest = base;
  }
  return lowest;
}

/**
 * Render weather into the DOM
 */
function renderWeather(icao, metar, taf) {
  const parsed = parseMetar(metar);
  const airport = lookupAirport(icao);

  document.getElementById("wx-icao-display").textContent = icao.toUpperCase();
  document.getElementById("wx-airport-name").textContent = airport
    ? `${airport.name} — ${airport.city}, ${airport.country}` : "";
  document.getElementById("wx-observed-time").textContent = parsed.observed;

  document.getElementById("wx-wind").textContent = parsed.wind;
  document.getElementById("wx-vis").textContent = parsed.vis;
  document.getElementById("wx-temp").textContent = parsed.temp;
  document.getElementById("wx-altimeter").textContent = parsed.alt;
  document.getElementById("wx-clouds").textContent = parsed.clouds;

  const fr = parsed.flightRules || "VFR";
  document.getElementById("wx-flight-rules").textContent = fr;
  document.getElementById("wx-flight-rules").style.color =
    fr === "VFR" ? "var(--vfr)" : fr === "MVFR" ? "#CE93D8" : fr === "LIFR" ? "#F06292" : "var(--red)";

  document.getElementById("raw-metar").textContent = parsed.rawMetar;

  const badge = document.getElementById("flight-rules-badge");
  badge.textContent = fr;
  badge.className = `flight-rules-badge badge-${fr}`;

  const remarksEl = document.getElementById("wx-remarks");
  const wxStr = (metar.wxString || metar.wx_string || "");
  remarksEl.textContent = wxStr ? `Conditions: ${wxStr}` : "";

  // TAF
  const tafContainer = document.getElementById("taf-container");
  if (taf && (taf.rawTAF || taf.raw_text)) {
    document.getElementById("raw-taf").textContent = taf.rawTAF || taf.raw_text;
    tafContainer.classList.add("visible");
  } else {
    tafContainer.classList.remove("visible");
  }

  document.getElementById("weather-result").classList.remove("hidden");
}
