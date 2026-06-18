/* route.js — Route planning state and logic for MSFS 2024 Companion
   ================================================================== */

const RouteState = {
  departure: null,
  arrival: null,
  waypoints: [],  // array of { icao, name }

  setDep(icao) {
    const a = lookupAirport(icao);
    this.departure = a ? { icao, ...a } : null;
    return a;
  },

  setArr(icao) {
    const a = lookupAirport(icao);
    this.arrival = a ? { icao, ...a } : null;
    return a;
  },

  addWaypoint(icao) {
    const a = lookupAirport(icao);
    if (!a) return false;
    // Avoid duplicate ICAO codes
    if (this.waypoints.find(w => w.icao === icao.toUpperCase())) return "dup";
    this.waypoints.push({ icao: icao.toUpperCase(), name: `${a.name} (${a.city})` });
    return true;
  },

  removeWaypoint(index) {
    this.waypoints.splice(index, 1);
  },

  clear() {
    this.departure = null;
    this.arrival = null;
    this.waypoints = [];
  },

  /**
   * Build ordered list of all route points
   */
  getRoutePoints() {
    const pts = [];
    if (this.departure) pts.push(this.departure.icao);
    for (const w of this.waypoints) pts.push(w.icao);
    if (this.arrival) pts.push(this.arrival.icao);
    return pts;
  },

  /**
   * Calculate total distance in nautical miles
   */
  getTotalDistance() {
    const pts = this.getRoutePoints();
    if (pts.length < 2) return null;
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = calcDistance(pts[i], pts[i + 1]);
      if (d === null) return null;
      total += d;
    }
    return total;
  },

  /**
   * Format route as ICAO string
   */
  toRouteString() {
    return this.getRoutePoints().join(" ");
  },

  /**
   * Calculate ETE given speed in knots
   */
  getETE(speedKts) {
    const dist = this.getTotalDistance();
    if (!dist || !speedKts) return null;
    const totalMins = Math.round((dist / speedKts) * 60);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `${hrs}h ${String(mins).padStart(2, "0")}m`;
  }
};

/* ──────────────────────────────────────────────────────
   Waypoint list renderer
────────────────────────────────────────────────────── */
function renderWaypointList() {
  const list = document.getElementById("waypoints-list");
  if (RouteState.waypoints.length === 0) {
    list.innerHTML = '<div class="waypoints-empty">No waypoints added — direct route</div>';
    return;
  }
  list.innerHTML = RouteState.waypoints.map((w, i) => `
    <div class="waypoint-row">
      <span class="waypoint-num">${i + 1}</span>
      <span class="waypoint-icao">${w.icao}</span>
      <span class="waypoint-name">${w.name}</span>
      <button class="waypoint-del" data-idx="${i}" aria-label="Remove waypoint ${w.icao}" title="Remove">×</button>
    </div>
  `).join("");

  list.querySelectorAll(".waypoint-del").forEach(btn => {
    btn.addEventListener("click", () => {
      RouteState.removeWaypoint(parseInt(btn.dataset.idx));
      renderWaypointList();
      updateRouteSummary();
    });
  });
}

function updateRouteSummary() {
  const speed = parseInt(document.getElementById("cruise-speed").value) || 450;
  const alt = parseInt(document.getElementById("cruise-alt").value) || 35000;
  const dist = RouteState.getTotalDistance();
  const ete = RouteState.getETE(speed);

  document.getElementById("sum-distance").textContent = dist ? dist.toLocaleString() : "—";
  document.getElementById("sum-ete").textContent = ete || "—";
  document.getElementById("sum-altitude").textContent = alt ? `FL${Math.round(alt / 100)}` : "—";
}

/* ──────────────────────────────────────────────────────
   Flight briefing generator
────────────────────────────────────────────────────── */
function generateBriefing() {
  const dep = RouteState.departure;
  const arr = RouteState.arrival;
  if (!dep || !arr) {
    alert("Set both a departure and destination airport first.");
    return;
  }

  const aircraft = document.getElementById("aircraft-type").value;
  const altitude = parseInt(document.getElementById("cruise-alt").value) || 35000;
  const speed = parseInt(document.getElementById("cruise-speed").value) || 450;
  const rules = document.getElementById("flight-rules-sel").value;
  const dist = RouteState.getTotalDistance();
  const ete = RouteState.getETE(speed);
  const bearing = calcBearing(dep.icao, arr.icao);
  const routeStr = RouteState.toRouteString();

  // Header
  document.getElementById("brief-header").innerHTML = `
    <div class="brief-route-line">${dep.icao} → ${arr.icao}</div>
    <div class="brief-meta">${dep.name} → ${arr.name}</div>
  `;

  // Route
  document.getElementById("brief-route").textContent = routeStr;

  // Plan grid
  document.getElementById("brief-plan").innerHTML = `
    <div class="brief-row">
      <div class="brief-row-label">Aircraft</div>
      <div class="brief-row-val">${aircraft}</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Flight Rules</div>
      <div class="brief-row-val">${rules}</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Cruise Altitude</div>
      <div class="brief-row-val">FL${Math.round(altitude / 100)} (${altitude.toLocaleString()} ft)</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Cruise Speed</div>
      <div class="brief-row-val">${speed} kts</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Est. Distance</div>
      <div class="brief-row-val">${dist ? dist.toLocaleString() + " nm" : "—"}</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Est. Time En Route</div>
      <div class="brief-row-val">${ete || "—"}</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Initial Bearing</div>
      <div class="brief-row-val">${bearing ? bearing + "°" : "—"}</div>
    </div>
    <div class="brief-row">
      <div class="brief-row-label">Generated (UTC)</div>
      <div class="brief-row-val">${new Date().toUTCString().replace("GMT", "UTC")}</div>
    </div>
  `;

  // Weather blocks — fetch
  renderBriefWeather("brief-dep-wx", dep.icao);
  renderBriefWeather("brief-arr-wx", arr.icao);

  // Checklist
  const checks = [
    "Check NOTAMs for departure and destination",
    "Review METAR and TAF at departure",
    "Review METAR and TAF at destination",
    "File IFR/VFR flight plan",
    "Verify aircraft loaded and fuel sufficient",
    "Set cruise altitude in autopilot",
    "Load SID for departure airport",
    "Load STAR and approach for destination",
    "Set transponder code (squawk 2000 IFR)",
    "Obtain departure ATIS / AWOS",
    "Contact ground / clearance delivery",
    "Confirm altimeter setting",
    "Check alternate airport if IFR"
  ];

  document.getElementById("brief-checklist").innerHTML = checks.map(c => `
    <div class="checklist-item">
      <div class="checklist-box"></div>
      <div class="checklist-text">${c}</div>
    </div>
  `).join("");

  document.getElementById("brief-checklist").querySelectorAll(".checklist-item").forEach(item => {
    item.addEventListener("click", () => item.classList.toggle("done"));
  });

  // Show briefing panel
  document.getElementById("briefing-placeholder").classList.add("hidden");
  document.getElementById("briefing-content").classList.remove("hidden");

  // Switch to briefing tab
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.querySelector('[data-panel="briefing"]').classList.add("active");
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.getElementById("panel-briefing").classList.add("active");
}

async function renderBriefWeather(elId, icao) {
  const el = document.getElementById(elId);
  el.innerHTML = `<span class="brief-wx-loading">Fetching ${icao} weather…</span>`;
  try {
    const { metar } = await WeatherAPI.fetchAll(icao);
    const p = parseMetar(metar);
    el.textContent = [
      `ICAO: ${icao}`,
      `Wind: ${p.wind}`,
      `Visibility: ${p.vis}`,
      `Clouds: ${p.clouds}`,
      `Temp/Dew: ${p.temp}`,
      `Altimeter: ${p.alt}`,
      `Flight Rules: ${p.flightRules}`,
      ``,
      p.rawMetar
    ].join("\n");
  } catch (e) {
    el.textContent = `Weather unavailable for ${icao}: ${e.message}`;
    el.style.color = "var(--text-muted)";
  }
}
