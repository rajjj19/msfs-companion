# MSFS 2024 Companion

A clean, no-install companion web app for Microsoft Flight Simulator 2024. Built as a single HTML/CSS/JS project — open in any browser, no backend, no API key.

![MSFS 2024 Companion Screenshot](assets/screenshot.png)

## Features

### ✈️ Aviation Weather
- Fetch real **METAR** and **TAF** for any ICAO airport worldwide
- Color-coded **flight rules** (VFR / MVFR / IFR / LIFR)
- Live wind, visibility, temperature, dewpoint, altimeter, and cloud data
- Raw METAR and TAF strings for advanced users
- Quick-select chips for major international airports
- Powered by [NOAA Aviation Weather Center](https://aviationweather.gov) — **no API key required**

### 🗺️ Route Planner
- Set departure and destination by ICAO code
- Add intermediate **waypoints**
- Built-in **airport database** with 80+ major world airports (MSFS-relevant)
- Auto-calculates **great-circle distance** (nm) and **estimated time en route**
- Copy route string directly to clipboard (paste into MSFS World Map)
- Aircraft type and cruise altitude/speed parameters

### 📋 Flight Brief
- One-click **flight briefing** combining your route + live weather
- Pre-flight **checklist** you can tick off
- Departure and destination weather fetched automatically
- Print-ready layout

### ⏱️ Live UTC Clock
- Always-visible UTC/Zulu time in the top bar

## Getting Started

1. **Clone or download** this repository
2. Open `index.html` in your browser — no build step, no Node.js required
3. Or serve it locally:
   ```bash
   # Python
   python3 -m http.server 8080

   # Node.js (npx)
   npx serve .
   ```

## Deploying

This app is entirely static — host it anywhere:

- **GitHub Pages**: Push to a `gh-pages` branch or set your repo's Pages source to `main / root`
- **Netlify**: Drag the folder into netlify.com/drop
- **Vercel**: `vercel --prod` in the project directory

## Weather API

Weather data comes from the [NOAA Aviation Weather Center API](https://aviationweather.gov/api/documentation):
```
GET https://aviationweather.gov/api/data/metar?ids=EGLL&format=json
GET https://aviationweather.gov/api/data/taf?ids=EGLL&format=json
```

No registration or API key needed. Data is authoritative FAA/NOAA METAR/TAF.

> ⚠️ Due to browser CORS policies, weather fetching works when the app is served over HTTP(S). If you open the file directly as `file://`, the weather feature will not work — use `python3 -m http.server 8080` instead.

## Airport Database

The app ships with 80+ major MSFS airports in `js/airports.js`. To add more airports, add an entry to the `AIRPORTS` object:

```js
KXXX: { name: "My Airport", city: "City, ST", lat: 00.0000, lon: -00.0000, country: "USA" },
```

ICAO codes are automatically used to:
- Display airport names and locations
- Calculate great-circle distances
- Compute initial heading

## Project Structure

```
msfs-companion/
├── index.html          # App shell and layout
├── css/
│   └── style.css       # Dark cockpit aesthetic
├── js/
│   ├── airports.js     # Airport database + distance math
│   ├── weather.js      # NOAA API + METAR parser + renderer
│   ├── route.js        # Route state, waypoints, brief generator
│   └── app.js          # Main controller + event wiring
├── assets/
│   └── favicon.svg     # App icon
└── README.md
```

## Contributing

Pull requests welcome. Some ideas:
- Expand the airport database
- Add winds-aloft data
- SID/STAR lookup integration
- SIGMET / PIREP overlays
- Dark/light theme toggle

## License

MIT — free to use, fork, and modify.

---

*Not affiliated with Microsoft or Asobo Studio. Weather data © NOAA/FAA.*
