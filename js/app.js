/* app.js — Main controller for MSFS 2024 Companion
   Handles panel navigation, event wiring, UTC clock
   ================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* ─── UTC CLOCK ──────────────────────────────────── */
  function updateClock() {
    const now = new Date();
    const hh = String(now.getUTCHours()).padStart(2, "0");
    const mm = String(now.getUTCMinutes()).padStart(2, "0");
    const ss = String(now.getUTCSeconds()).padStart(2, "0");
    document.getElementById("clock-display").textContent = `${hh}:${mm}:${ss}Z`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ─── PANEL NAV ───────────────────────────────────── */
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.panel;
      document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
      document.getElementById(`panel-${target}`).classList.add("active");
    });
  });

  /* ─── WEATHER PANEL ───────────────────────────────── */
  const icaoInput = document.getElementById("airport-icao");
  const fetchBtn  = document.getElementById("fetch-weather-btn");

  async function doWeatherFetch(icao) {
    icao = icao.trim().toUpperCase();
    if (!icao || icao.length < 3 || icao.length > 4) {
      showWeatherError("Please enter a valid 3–4 character ICAO code (e.g. EGLL, KJFK).");
      return;
    }

    document.getElementById("weather-result").classList.add("hidden");
    document.getElementById("weather-error").classList.add("hidden");
    document.getElementById("weather-loading").classList.remove("hidden");
    fetchBtn.disabled = true;

    try {
      const { metar, taf } = await WeatherAPI.fetchAll(icao);
      renderWeather(icao, metar, taf);
    } catch (e) {
      showWeatherError(e.message || "Failed to fetch weather. Check the ICAO code and try again.");
    } finally {
      document.getElementById("weather-loading").classList.add("hidden");
      fetchBtn.disabled = false;
    }
  }

  function showWeatherError(msg) {
    const el = document.getElementById("weather-error");
    el.textContent = `⚠ ${msg}`;
    el.classList.remove("hidden");
  }

  fetchBtn.addEventListener("click", () => doWeatherFetch(icaoInput.value));
  icaoInput.addEventListener("keydown", e => {
    if (e.key === "Enter") doWeatherFetch(icaoInput.value);
  });
  icaoInput.addEventListener("input", () => {
    icaoInput.value = icaoInput.value.toUpperCase().replace(/[^A-Z]/g, "");
  });

  // Quick-select chips
  document.querySelectorAll(".airport-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      icaoInput.value = chip.dataset.icao;
      doWeatherFetch(chip.dataset.icao);
    });
  });

  /* ─── ROUTE PANEL ─────────────────────────────────── */

  // Airport lookup helper (updates info block)
  function lookupAndDisplay(icaoInputEl, infoEl) {
    const icao = icaoInputEl.value.trim().toUpperCase();
    const a = lookupAirport(icao);
    if (a) {
      infoEl.innerHTML = `<strong>${a.name}</strong><br>${a.city}, ${a.country}`;
    } else if (icao.length >= 3) {
      infoEl.innerHTML = `<span style="color:var(--text-muted)">Airport not found in local database — will still be used in route</span>`;
    } else {
      infoEl.textContent = "";
    }
    return a;
  }

  // Auto-uppercase on route inputs
  ["dep-icao", "arr-icao"].forEach(id => {
    document.getElementById(id).addEventListener("input", function() {
      this.value = this.value.toUpperCase().replace(/[^A-Z]/g, "");
    });
  });

  // Departure lookup
  document.getElementById("lookup-dep-btn").addEventListener("click", () => {
    const icao = document.getElementById("dep-icao").value.trim().toUpperCase();
    RouteState.setDep(icao);
    lookupAndDisplay(document.getElementById("dep-icao"), document.getElementById("dep-info"));
    updateRouteSummary();
  });
  document.getElementById("dep-icao").addEventListener("keydown", e => {
    if (e.key === "Enter") document.getElementById("lookup-dep-btn").click();
  });

  // Arrival lookup
  document.getElementById("lookup-arr-btn").addEventListener("click", () => {
    const icao = document.getElementById("arr-icao").value.trim().toUpperCase();
    RouteState.setArr(icao);
    lookupAndDisplay(document.getElementById("arr-icao"), document.getElementById("arr-info"));
    updateRouteSummary();
  });
  document.getElementById("arr-icao").addEventListener("keydown", e => {
    if (e.key === "Enter") document.getElementById("lookup-arr-btn").click();
  });

  // Add waypoint
  document.getElementById("add-waypoint-btn").addEventListener("click", () => {
    const icao = prompt("Enter waypoint ICAO code:");
    if (!icao) return;
    const result = RouteState.addWaypoint(icao.trim().toUpperCase());
    if (result === "dup") {
      alert(`${icao.toUpperCase()} is already in the route.`);
      return;
    }
    if (!result) {
      const proceed = confirm(`${icao.toUpperCase()} not found in local database. Add anyway?`);
      if (!proceed) return;
      RouteState.waypoints.push({ icao: icao.trim().toUpperCase(), name: "Unknown airport" });
    }
    renderWaypointList();
    updateRouteSummary();
  });

  // Cruise params — live update summary
  ["cruise-alt", "cruise-speed"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateRouteSummary);
  });

  // Generate brief
  document.getElementById("generate-brief-btn").addEventListener("click", () => {
    // Update dep/arr from inputs in case user typed without clicking lookup
    const depIcao = document.getElementById("dep-icao").value.trim().toUpperCase();
    const arrIcao = document.getElementById("arr-icao").value.trim().toUpperCase();
    if (depIcao) RouteState.setDep(depIcao);
    if (arrIcao) RouteState.setArr(arrIcao);
    generateBriefing();
  });

  // Copy route string
  document.getElementById("copy-route-btn").addEventListener("click", () => {
    const depIcao = document.getElementById("dep-icao").value.trim().toUpperCase();
    const arrIcao = document.getElementById("arr-icao").value.trim().toUpperCase();
    if (depIcao) RouteState.setDep(depIcao);
    if (arrIcao) RouteState.setArr(arrIcao);
    const str = RouteState.toRouteString();
    if (!str) { alert("Build a route first."); return; }
    navigator.clipboard.writeText(str).then(() => {
      const btn = document.getElementById("copy-route-btn");
      const origText = btn.innerHTML;
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> Copied!`;
      setTimeout(() => { btn.innerHTML = origText; }, 1500);
    });
  });

  // Clear route
  document.getElementById("clear-route-btn").addEventListener("click", () => {
    if (!confirm("Clear the entire route?")) return;
    RouteState.clear();
    document.getElementById("dep-icao").value = "";
    document.getElementById("arr-icao").value = "";
    document.getElementById("dep-info").textContent = "";
    document.getElementById("arr-info").textContent = "";
    renderWaypointList();
    updateRouteSummary();
  });

  /* ─── BRIEFING PANEL ──────────────────────────────── */
  document.getElementById("print-brief-btn").addEventListener("click", () => window.print());

  /* ─── INITIAL STATE ───────────────────────────────── */
  updateRouteSummary();
});
