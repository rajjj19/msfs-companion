/* weather.js — Aviation weather via api.weather.gov (NWS)
   This endpoint has proper CORS headers — works from GitHub Pages.
   Falls back to raw METAR text parsing.
   ============================================================= */
 
const WeatherAPI = {
 
  // NWS Observations API — CORS-enabled, no key needed
  NWS_BASE: "https://api.weather.gov/stations",
 
  async fetchMetar(icao) {
    icao = icao.toUpperCase();
    const url = `${this.NWS_BASE}/${icao}/observations/latest`;
    const res = await fetch(url, {
      headers: { "Accept": "application/geo+json", "User-Agent": "MSFS2024Companion/1.0" }
    });
    if (res.status === 404) throw new Error(`Airport ${icao} not found. Check the ICAO code.`);
    if (!res.ok) throw new Error(`Weather service returned HTTP ${res.status}. Try again shortly.`);
    const data = await res.json();
    if (!data.properties) throw new Error(`No observation data for ${icao}.`);
    return data.properties;
  },
 
  async fetchAll(icao) {
    const metar = await this.fetchMetar(icao);
    return { metar, taf: null };
  }
};
 
/**
 * Parse NWS observation properties into readable fields
 */
function parseMetar(p) {
  // Wind
  let wind = "Calm";
  const wspd = p.windSpeed?.value;
  const wdir = p.windDirection?.value;
  const wgst = p.windGust?.value;
  if (wspd != null && wspd > 0) {
    const kts = Math.round(wspd * 0.539957);
    const dir = wdir != null ? String(Math.round(wdir)).padStart(3, "0") : "VRB";
    wind = `${dir}° / ${kts}kt`;
    if (wgst) wind += ` G${Math.round(wgst * 0.539957)}kt`;
  }
 
  // Visibility
  let vis = "Unknown";
  if (p.visibility?.value != null) {
    const mi = (p.visibility.value / 1609.34).toFixed(1);
    vis = parseFloat(mi) >= 10 ? "10+ SM" : `${mi} SM`;
  }
 
  // Temperature / Dewpoint
  let temp = "—";
  if (p.temperature?.value != null) {
    const t = Math.round(p.temperature.value);
    const d = p.dewpoint?.value != null ? Math.round(p.dewpoint.value) : "—";
    temp = `${t}°C / ${d}°C`;
  }
 
  // Altimeter
  let alt = "—";
  if (p.seaLevelPressure?.value != null) {
    const inHg = (p.seaLevelPressure.value * 0.0002953).toFixed(2);
    alt = `${inHg} inHg`;
  } else if (p.barometricPressure?.value != null) {
    const inHg = (p.barometricPressure.value * 0.0002953).toFixed(2);
    alt = `${inHg} inHg`;
  }
 
  // Clouds
  let clouds = "Clear";
  if (p.cloudLayers && p.cloudLayers.length > 0) {
    const layers = p.cloudLayers
      .filter(c => c.amount && c.amount !== "CLR" && c.amount !== "SKC")
      .map(c => {
        const ft = c.base?.value != null ? ` @ ${Math.round(c.base.value * 3.28084)}ft` : "";
        return `${c.amount}${ft}`;
      });
    clouds = layers.length > 0 ? layers.join(", ") : "Clear";
  }
 
  // Flight rules — derive from ceiling + visibility
  const flightRules = classifyFlightRules(p);
 
  // Observation time
  let observed = "";
  if (p.timestamp) {
    try {
      observed = "Observed: " + new Date(p.timestamp).toUTCString().replace("GMT", "UTC");
    } catch { observed = p.timestamp; }
  }
 
  // Raw METAR string
  const rawMetar = p.rawMessage || "";
 
  return { wind, vis, temp, alt, clouds, flightRules, observed, rawMetar };
}
 
function classifyFlightRules(p) {
  // Get ceiling in feet
  let ceil = 99999;
  if (p.cloudLayers) {
    for (const c of p.cloudLayers) {
      if ((c.amount === "BKN" || c.amount === "OVC") && c.base?.value != null) {
        const ft = c.base.value * 3.28084;
        if (ft < ceil) ceil = ft;
      }
    }
  }
  // Get visibility in SM
  let visSM = 99;
  if (p.visibility?.value != null) visSM = p.visibility.value / 1609.34;
 
  if (ceil < 500 || visSM < 1)   return "LIFR";
  if (ceil < 1000 || visSM < 3)  return "IFR";
  if (ceil < 3000 || visSM <= 5) return "MVFR";
  return "VFR";
}
 
/**
 * Render weather into the DOM
 */
function renderWeather(icao, metar, taf) {
  const parsed = parseMetar(metar);
  const airport = lookupAirport(icao);
 
  document.getElementById("wx-icao-display").textContent = icao.toUpperCase();
  document.getElementById("wx-airport-name").textContent = airport
    ? `${airport.name} — ${airport.city}, ${airport.country}`
    : (metar.stationIdentifier || icao);
  document.getElementById("wx-observed-time").textContent = parsed.observed;
 
  document.getElementById("wx-wind").textContent = parsed.wind;
  document.getElementById("wx-vis").textContent = parsed.vis;
  document.getElementById("wx-temp").textContent = parsed.temp;
  document.getElementById("wx-altimeter").textContent = parsed.alt;
  document.getElementById("wx-clouds").textContent = parsed.clouds;
 
  const fr = parsed.flightRules || "VFR";
  document.getElementById("wx-flight-rules").textContent = fr;
  document.getElementById("wx-flight-rules").style.color =
    fr === "VFR"  ? "var(--vfr)"  :
    fr === "MVFR" ? "#CE93D8"     :
    fr === "LIFR" ? "#F06292"     : "var(--red)";
 
  document.getElementById("raw-metar").textContent = parsed.rawMetar || "Raw METAR not available";
 
  const badge = document.getElementById("flight-rules-badge");
  badge.textContent = fr;
  badge.className = `flight-rules-badge badge-${fr}`;
 
  const remarksEl = document.getElementById("wx-remarks");
  const wxStr = metar.presentWeather?.map(w => w.weather).join(", ") || "";
  remarksEl.textContent = wxStr ? `Conditions: ${wxStr}` : "";
 
  // TAF — not available from this endpoint
  document.getElementById("taf-container").classList.remove("visible");
 
  document.getElementById("weather-result").classList.remove("hidden");
}
 
