/* airports.js — Major world airports database for MSFS 2024 Companion */

const AIRPORTS = {
  // North America
  KJFK: { name: "John F. Kennedy International", city: "New York, NY", lat: 40.6413, lon: -73.7781, country: "USA" },
  KLAX: { name: "Los Angeles International", city: "Los Angeles, CA", lat: 33.9425, lon: -118.4081, country: "USA" },
  KORD: { name: "O'Hare International", city: "Chicago, IL", lat: 41.9742, lon: -87.9073, country: "USA" },
  KATL: { name: "Hartsfield-Jackson Atlanta International", city: "Atlanta, GA", lat: 33.6407, lon: -84.4277, country: "USA" },
  KDFW: { name: "Dallas/Fort Worth International", city: "Dallas, TX", lat: 32.8998, lon: -97.0403, country: "USA" },
  KSFO: { name: "San Francisco International", city: "San Francisco, CA", lat: 37.6213, lon: -122.3790, country: "USA" },
  KMIA: { name: "Miami International", city: "Miami, FL", lat: 25.7959, lon: -80.2870, country: "USA" },
  KDEN: { name: "Denver International", city: "Denver, CO", lat: 39.8561, lon: -104.6737, country: "USA" },
  KSEA: { name: "Seattle-Tacoma International", city: "Seattle, WA", lat: 47.4502, lon: -122.3088, country: "USA" },
  KLAS: { name: "Harry Reid International", city: "Las Vegas, NV", lat: 36.0840, lon: -115.1537, country: "USA" },
  KBOS: { name: "Logan International", city: "Boston, MA", lat: 42.3656, lon: -71.0096, country: "USA" },
  KIAD: { name: "Dulles International", city: "Washington, DC", lat: 38.9531, lon: -77.4565, country: "USA" },
  KPHL: { name: "Philadelphia International", city: "Philadelphia, PA", lat: 39.8719, lon: -75.2411, country: "USA" },
  KDTW: { name: "Detroit Metropolitan Wayne County", city: "Detroit, MI", lat: 42.2162, lon: -83.3554, country: "USA" },
  KPHX: { name: "Phoenix Sky Harbor International", city: "Phoenix, AZ", lat: 33.4373, lon: -112.0078, country: "USA" },
  KMSP: { name: "Minneapolis–Saint Paul International", city: "Minneapolis, MN", lat: 44.8848, lon: -93.2223, country: "USA" },
  CYYZ: { name: "Toronto Pearson International", city: "Toronto, ON", lat: 43.6777, lon: -79.6248, country: "Canada" },
  CYVR: { name: "Vancouver International", city: "Vancouver, BC", lat: 49.1967, lon: -123.1815, country: "Canada" },
  CYMX: { name: "Montréal–Mirabel International", city: "Montréal, QC", lat: 45.6795, lon: -74.0387, country: "Canada" },
  MMMX: { name: "Benito Juárez International", city: "Mexico City", lat: 19.4361, lon: -99.0719, country: "Mexico" },

  // Europe
  EGLL: { name: "Heathrow Airport", city: "London", lat: 51.4700, lon: -0.4543, country: "UK" },
  EGKK: { name: "Gatwick Airport", city: "London", lat: 51.1481, lon: -0.1903, country: "UK" },
  EGCC: { name: "Manchester Airport", city: "Manchester", lat: 53.3537, lon: -2.2750, country: "UK" },
  EDDF: { name: "Frankfurt Airport", city: "Frankfurt", lat: 50.0264, lon: 8.5431, country: "Germany" },
  EDDM: { name: "Munich Airport", city: "Munich", lat: 48.3538, lon: 11.7861, country: "Germany" },
  LFPG: { name: "Charles de Gaulle Airport", city: "Paris", lat: 49.0097, lon: 2.5479, country: "France" },
  LFPO: { name: "Orly Airport", city: "Paris", lat: 48.7233, lon: 2.3794, country: "France" },
  LEMD: { name: "Adolfo Suárez Madrid–Barajas", city: "Madrid", lat: 40.4983, lon: -3.5676, country: "Spain" },
  LEBL: { name: "Josep Tarradellas Barcelona–El Prat", city: "Barcelona", lat: 41.2974, lon: 2.0833, country: "Spain" },
  LIRF: { name: "Leonardo da Vinci–Fiumicino Airport", city: "Rome", lat: 41.8003, lon: 12.2389, country: "Italy" },
  LSZH: { name: "Zurich Airport", city: "Zurich", lat: 47.4647, lon: 8.5492, country: "Switzerland" },
  EHAM: { name: "Amsterdam Airport Schiphol", city: "Amsterdam", lat: 52.3086, lon: 4.7639, country: "Netherlands" },
  LOWW: { name: "Vienna International Airport", city: "Vienna", lat: 48.1103, lon: 16.5697, country: "Austria" },
  EPWA: { name: "Warsaw Chopin Airport", city: "Warsaw", lat: 52.1657, lon: 20.9671, country: "Poland" },
  ESSA: { name: "Stockholm Arlanda Airport", city: "Stockholm", lat: 59.6519, lon: 17.9186, country: "Sweden" },
  EKCH: { name: "Copenhagen Airport", city: "Copenhagen", lat: 55.6180, lon: 12.6560, country: "Denmark" },
  ENGM: { name: "Oslo Airport, Gardermoen", city: "Oslo", lat: 60.1939, lon: 11.1004, country: "Norway" },
  EFHK: { name: "Helsinki Airport", city: "Helsinki", lat: 60.3172, lon: 24.9633, country: "Finland" },
  UUEE: { name: "Sheremetyevo International Airport", city: "Moscow", lat: 55.9726, lon: 37.4146, country: "Russia" },
  UKBB: { name: "Boryspil International Airport", city: "Kyiv", lat: 50.3450, lon: 30.8947, country: "Ukraine" },
  LGAV: { name: "Athens International Airport", city: "Athens", lat: 37.9364, lon: 23.9445, country: "Greece" },
  LTBA: { name: "Istanbul Atatürk Airport", city: "Istanbul", lat: 40.9769, lon: 28.8146, country: "Turkey" },
  LTFM: { name: "Istanbul Airport", city: "Istanbul", lat: 41.2608, lon: 28.7418, country: "Turkey" },

  // Asia Pacific
  RJTT: { name: "Tokyo Haneda Airport", city: "Tokyo", lat: 35.5494, lon: 139.7798, country: "Japan" },
  RJAA: { name: "Narita International Airport", city: "Tokyo", lat: 35.7720, lon: 140.3929, country: "Japan" },
  RKSI: { name: "Incheon International Airport", city: "Seoul", lat: 37.4602, lon: 126.4407, country: "South Korea" },
  VHHH: { name: "Hong Kong International Airport", city: "Hong Kong", lat: 22.3080, lon: 113.9185, country: "Hong Kong" },
  WSSS: { name: "Singapore Changi Airport", city: "Singapore", lat: 1.3644, lon: 103.9915, country: "Singapore" },
  ZBAA: { name: "Beijing Capital International Airport", city: "Beijing", lat: 40.0799, lon: 116.6031, country: "China" },
  ZSPD: { name: "Shanghai Pudong International Airport", city: "Shanghai", lat: 31.1434, lon: 121.8052, country: "China" },
  VTBS: { name: "Suvarnabhumi Airport", city: "Bangkok", lat: 13.6900, lon: 100.7501, country: "Thailand" },
  WMKK: { name: "Kuala Lumpur International Airport", city: "Kuala Lumpur", lat: 2.7456, lon: 101.7099, country: "Malaysia" },
  WIII: { name: "Soekarno–Hatta International Airport", city: "Jakarta", lat: -6.1256, lon: 106.6559, country: "Indonesia" },
  VIDP: { name: "Indira Gandhi International Airport", city: "New Delhi", lat: 28.5562, lon: 77.1000, country: "India" },
  VABB: { name: "Chhatrapati Shivaji Maharaj International", city: "Mumbai", lat: 19.0896, lon: 72.8656, country: "India" },
  YMML: { name: "Melbourne Airport", city: "Melbourne", lat: -37.6690, lon: 144.8410, country: "Australia" },
  YSSY: { name: "Sydney Airport", city: "Sydney", lat: -33.9399, lon: 151.1753, country: "Australia" },
  NZAA: { name: "Auckland Airport", city: "Auckland", lat: -37.0082, lon: 174.7917, country: "New Zealand" },

  // Middle East & Africa
  OMDB: { name: "Dubai International Airport", city: "Dubai", lat: 25.2532, lon: 55.3657, country: "UAE" },
  OERK: { name: "King Khalid International Airport", city: "Riyadh", lat: 24.9576, lon: 46.6988, country: "Saudi Arabia" },
  OTBD: { name: "Hamad International Airport", city: "Doha", lat: 25.2609, lon: 51.6138, country: "Qatar" },
  HECA: { name: "Cairo International Airport", city: "Cairo", lat: 30.1219, lon: 31.4056, country: "Egypt" },
  FAOR: { name: "O.R. Tambo International Airport", city: "Johannesburg", lat: -26.1367, lon: 28.2411, country: "South Africa" },

  // Latin America & Caribbean
  SBGR: { name: "Guarulhos International Airport", city: "São Paulo", lat: -23.4356, lon: -46.4731, country: "Brazil" },
  SAEZ: { name: "Ministro Pistarini International Airport", city: "Buenos Aires", lat: -34.8222, lon: -58.5358, country: "Argentina" },
  SKBO: { name: "El Dorado International Airport", city: "Bogotá", lat: 4.7016, lon: -74.1469, country: "Colombia" },

  // Small/GA airports
  KSMF: { name: "Sacramento International", city: "Sacramento, CA", lat: 38.6954, lon: -121.5908, country: "USA" },
  KVGT: { name: "North Las Vegas Airport", city: "Las Vegas, NV", lat: 36.2108, lon: -115.1942, country: "USA" },
  KSBA: { name: "Santa Barbara Municipal", city: "Santa Barbara, CA", lat: 34.4262, lon: -119.8396, country: "USA" },
  KCVH: { name: "Hollister Municipal Airport", city: "Hollister, CA", lat: 36.8933, lon: -121.4100, country: "USA" },
  EGNH: { name: "Blackpool Airport", city: "Blackpool", lat: 53.7733, lon: -3.0286, country: "UK" },
  EGPD: { name: "Aberdeen Airport", city: "Aberdeen", lat: 57.2019, lon: -2.1978, country: "UK" },
};

/**
 * Look up an airport by ICAO code (case-insensitive)
 * @param {string} icao
 * @returns {object|null}
 */
function lookupAirport(icao) {
  const key = icao.trim().toUpperCase();
  return AIRPORTS[key] ? { icao: key, ...AIRPORTS[key] } : null;
}

/**
 * Calculate great-circle distance between two airports (Haversine formula)
 * @param {string} icao1
 * @param {string} icao2
 * @returns {number} distance in nautical miles
 */
function calcDistance(icao1, icao2) {
  const a = lookupAirport(icao1);
  const b = lookupAirport(icao2);
  if (!a || !b) return null;

  const R = 3440.065; // Earth radius in nautical miles
  const φ1 = a.lat * Math.PI / 180;
  const φ2 = b.lat * Math.PI / 180;
  const Δφ = (b.lat - a.lat) * Math.PI / 180;
  const Δλ = (b.lon - a.lon) * Math.PI / 180;

  const h = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2;
  return Math.round(R * 2 * Math.asin(Math.sqrt(h)));
}

/**
 * Calculate initial bearing (degrees) from airport a to airport b
 */
function calcBearing(icao1, icao2) {
  const a = lookupAirport(icao1);
  const b = lookupAirport(icao2);
  if (!a || !b) return null;

  const φ1 = a.lat * Math.PI / 180;
  const φ2 = b.lat * Math.PI / 180;
  const Δλ = (b.lon - a.lon) * Math.PI / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  return Math.round((θ * 180 / Math.PI + 360) % 360);
}
