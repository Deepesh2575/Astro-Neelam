(() => {
  "use strict";

  const signs = [
    "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
    "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"
  ];
  const nakshatras = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
    "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha",
    "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha",
    "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada",
    "Uttara Bhadrapada", "Revati"
  ];
  const cities = [
    ["Agra", 27.1767, 78.0081], ["Ahmedabad", 23.0225, 72.5714],
    ["Amritsar", 31.6340, 74.8723], ["Bengaluru", 12.9716, 77.5946],
    ["Bhopal", 23.2599, 77.4126], ["Bhubaneswar", 20.2961, 85.8245],
    ["Chandigarh", 30.7333, 76.7794], ["Chennai", 13.0827, 80.2707],
    ["Coimbatore", 11.0168, 76.9558], ["Dehradun", 30.3165, 78.0322],
    ["Delhi", 28.6139, 77.2090], ["Goa", 15.2993, 74.1240],
    ["Guwahati", 26.1445, 91.7362], ["Hyderabad", 17.3850, 78.4867],
    ["Indore", 22.7196, 75.8577], ["Jaipur", 26.9124, 75.7873],
    ["Jammu", 32.7266, 74.8570], ["Kanpur", 26.4499, 80.3319],
    ["Kochi", 9.9312, 76.2673], ["Kolkata", 22.5726, 88.3639],
    ["Lucknow", 26.8467, 80.9462], ["Ludhiana", 30.9000, 75.8573],
    ["Mumbai", 19.0760, 72.8777], ["Mysuru", 12.2958, 76.6394],
    ["Nagpur", 21.1458, 79.0882], ["Nashik", 19.9975, 73.7898],
    ["Patna", 25.5941, 85.1376], ["Pune", 18.5204, 73.8567],
    ["Raipur", 21.2514, 81.6296], ["Ranchi", 23.3441, 85.3096],
    ["Srinagar", 34.0837, 74.7973], ["Surat", 21.1702, 72.8311],
    ["Thiruvananthapuram", 8.5241, 76.9366], ["Varanasi", 25.3176, 82.9739],
    ["Visakhapatnam", 17.6868, 83.2185]
  ];
  const planets = [
    { name: "Sun", short: "Su", elements: [0, 0, 282.9404, 1, 0.016709, 356.0470, 0, 0, 4.70935e-5, 0, -1.151e-9, 0.9856002585] },
    { name: "Mercury", short: "Me", elements: [48.3313, 7.0047, 29.1241, 0.387098, 0.205635, 168.6562, 3.24587e-5, 5e-8, 1.01444e-5, 0, 5.59e-10, 4.0923344368] },
    { name: "Venus", short: "Ve", elements: [76.6799, 3.3946, 54.8910, 0.723330, 0.006773, 48.0052, 2.46590e-5, 2.75e-8, 1.38374e-5, 0, -1.302e-9, 1.6021302244] },
    { name: "Mars", short: "Ma", elements: [49.5574, 1.8497, 286.5016, 1.523688, 0.093405, 18.6021, 2.11081e-5, -1.78e-8, 2.92961e-5, 0, 2.516e-9, 0.5240207766] },
    { name: "Jupiter", short: "Ju", elements: [100.4542, 1.3030, 273.8777, 5.20256, 0.048498, 19.8950, 2.76854e-5, -1.557e-7, 1.64505e-5, 0, 4.469e-9, 0.0830853001] },
    { name: "Saturn", short: "Sa", elements: [113.6634, 2.4886, 339.3939, 9.55475, 0.055546, 316.9670, 2.38980e-5, -1.081e-7, 2.97661e-5, 0, -9.499e-9, 0.0334442282] }
  ];
  const form = document.getElementById("kundali-form");
  if (!form) return;

  const error = document.getElementById("kundali-error");
  const results = document.getElementById("kundali-results");
  const cityInput = document.getElementById("birth-place");
  const cityList = document.getElementById("known-cities");

  cities.forEach(([name]) => {
    const option = document.createElement("option");
    option.value = name + ", India";
    cityList.appendChild(option);
  });

  cityInput.addEventListener("change", () => {
    const city = cityInput.value.split(",")[0].trim().toLowerCase();
    const match = cities.find(([name]) => name.toLowerCase() === city);
    if (!match) return;
    document.getElementById("latitude").value = match[1];
    document.getElementById("longitude").value = match[2];
  });

  document.getElementById("print-kundali").addEventListener("click", () => window.print());

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.hidden = true;
    results.hidden = true;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const date = data.get("date");
    const time = data.get("time");
    const birthMoment = getBirthMoment(date, time, Number(data.get("utcOffset")));
    if (!Number.isFinite(birthMoment.getTime()) || birthMoment.getTime() > Date.now()) {
      showError("Enter a valid birth date and time in the past.");
      return;
    }

    const latitude = Number(data.get("latitude"));
    const longitude = Number(data.get("longitude"));
    const utcOffset = Number(data.get("utcOffset"));
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180 || utcOffset < -12 || utcOffset > 14) {
      showError("Check that the coordinates and UTC offset are within their valid ranges.");
      return;
    }

    const chart = calculateChart(birthMoment, latitude, longitude);
    renderChart(chart, {
      name: String(data.get("name")).trim(),
      date,
      time,
      place: String(data.get("place")).trim(),
      utcOffset
    });
    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
    error.focus();
  }

  function getBirthMoment(dateValue, timeValue, utcOffset) {
    const [year, month, day] = dateValue.split("-").map(Number);
    const [hour, minute] = timeValue.split(":").map(Number);
    return new Date(Date.UTC(year, month - 1, day, hour, minute) - utcOffset * 3600000);
  }

  function mod(value, divisor) {
    return ((value % divisor) + divisor) % divisor;
  }

  function radians(degrees) {
    return degrees * Math.PI / 180;
  }

  function degrees(radiansValue) {
    return radiansValue * 180 / Math.PI;
  }

  function julianDay(date) {
    return date.getTime() / 86400000 + 2440587.5;
  }

  function orbitalPosition(elements, days) {
    const [node0, inclination0, perihelion0, axis, eccentricity0, anomaly0, nodeRate, inclinationRate, perihelionRate, axisRate, eccentricityRate, anomalyRate] = elements;
    const node = radians(node0 + nodeRate * days);
    const inclination = radians(inclination0 + inclinationRate * days);
    const perihelion = radians(perihelion0 + perihelionRate * days);
    const eccentricity = eccentricity0 + eccentricityRate * days;
    const meanAnomaly = radians(mod(anomaly0 + anomalyRate * days, 360));
    let eccentricAnomaly = meanAnomaly;

    for (let iteration = 0; iteration < 8; iteration += 1) {
      eccentricAnomaly -= (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) /
        (1 - eccentricity * Math.cos(eccentricAnomaly));
    }

    const xOrbital = axis * (Math.cos(eccentricAnomaly) - eccentricity);
    const yOrbital = axis * Math.sqrt(1 - eccentricity * eccentricity) * Math.sin(eccentricAnomaly);
    const trueAnomaly = Math.atan2(yOrbital, xOrbital);
    const radius = Math.sqrt(xOrbital * xOrbital + yOrbital * yOrbital);
    const argument = trueAnomaly + perihelion;
    return {
      x: radius * (Math.cos(node) * Math.cos(argument) - Math.sin(node) * Math.sin(argument) * Math.cos(inclination)),
      y: radius * (Math.sin(node) * Math.cos(argument) + Math.cos(node) * Math.sin(argument) * Math.cos(inclination)),
      z: radius * Math.sin(argument) * Math.sin(inclination)
    };
  }

  function lunarLongitude(days) {
    const node = radians(125.1228 - 0.0529538083 * days);
    const inclination = radians(5.1454);
    const perihelion = radians(318.0634 + 0.1643573223 * days);
    const eccentricity = 0.0549;
    const meanAnomaly = radians(mod(115.3654 + 13.0649929509 * days, 360));
    let eccentricAnomaly = meanAnomaly;

    for (let iteration = 0; iteration < 8; iteration += 1) {
      eccentricAnomaly -= (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) /
        (1 - eccentricity * Math.cos(eccentricAnomaly));
    }

    const xOrbital = 60.2666 * (Math.cos(eccentricAnomaly) - eccentricity);
    const yOrbital = 60.2666 * Math.sqrt(1 - eccentricity * eccentricity) * Math.sin(eccentricAnomaly);
    const trueAnomaly = Math.atan2(yOrbital, xOrbital);
    const argument = trueAnomaly + perihelion;
    const x = Math.cos(node) * Math.cos(argument) - Math.sin(node) * Math.sin(argument) * Math.cos(inclination);
    const y = Math.sin(node) * Math.cos(argument) + Math.cos(node) * Math.sin(argument) * Math.cos(inclination);
    const tropicalLongitude = degrees(Math.atan2(y, x));

    const sunMeanAnomaly = radians(mod(356.0470 + 0.9856002585 * days, 360));
    const sunPerihelion = radians(282.9404 + 4.70935e-5 * days);
    const sunLongitude = sunMeanAnomaly + sunPerihelion;
    const moonLongitude = radians(tropicalLongitude);
    const elongation = moonLongitude - sunLongitude;
    const argumentOfLatitude = moonLongitude - node;
    const correction =
      -1.274 * Math.sin(meanAnomaly - 2 * elongation) +
      0.658 * Math.sin(2 * elongation) -
      0.186 * Math.sin(sunMeanAnomaly) -
      0.059 * Math.sin(2 * meanAnomaly - 2 * elongation) -
      0.057 * Math.sin(meanAnomaly - 2 * elongation + sunMeanAnomaly) +
      0.053 * Math.sin(meanAnomaly + 2 * elongation) +
      0.046 * Math.sin(2 * elongation - sunMeanAnomaly) +
      0.041 * Math.sin(meanAnomaly - sunMeanAnomaly) -
      0.035 * Math.sin(elongation) -
      0.031 * Math.sin(meanAnomaly + sunMeanAnomaly) -
      0.015 * Math.sin(2 * argumentOfLatitude - 2 * elongation) +
      0.011 * Math.sin(meanAnomaly - 4 * elongation);
    return mod(tropicalLongitude + correction, 360);
  }

  function ascendantLongitude(jd, latitude, longitude) {
    const centuries = (jd - 2451545) / 36525;
    const siderealTime = mod(
      280.46061837 +
      360.98564736629 * (jd - 2451545) +
      0.000387933 * centuries * centuries -
      centuries * centuries * centuries / 38710000 +
      longitude,
      360
    );
    const obliquity = radians(23.439291 - 0.0130042 * centuries);
    const phi = radians(latitude);
    const theta = radians(siderealTime);

    const normal = { x: 0, y: -Math.sin(obliquity), z: Math.cos(obliquity) };
    const zenith = {
      x: Math.cos(phi) * Math.cos(theta),
      y: Math.cos(phi) * Math.sin(theta),
      z: Math.sin(phi)
    };
    let eastPoint = {
      x: normal.y * zenith.z - normal.z * zenith.y,
      y: normal.z * zenith.x - normal.x * zenith.z,
      z: normal.x * zenith.y - normal.y * zenith.x
    };
    const east = { x: -Math.sin(theta), y: Math.cos(theta), z: 0 };
    if (eastPoint.x * east.x + eastPoint.y * east.y < 0) {
      eastPoint = { x: -eastPoint.x, y: -eastPoint.y, z: -eastPoint.z };
    }

    const eclipticY = eastPoint.y * Math.cos(obliquity) + eastPoint.z * Math.sin(obliquity);
    return mod(degrees(Math.atan2(eclipticY, eastPoint.x)), 360);
  }

  function calculateChart(birthMoment, latitude, longitude) {
    const jd = julianDay(birthMoment);
    const days = jd - 2451543.5;
    const centuries = (jd - 2451545) / 36525;
    const ayanamsa = 23.8531 + 1.3969713 * centuries + 0.0003086 * centuries * centuries;
    const earth = orbitalPosition(planets[0].elements, days);
    const positions = planets.map((planet) => {
      let tropicalLongitude;
      if (planet.name === "Sun") {
        tropicalLongitude = mod(degrees(Math.atan2(earth.y, earth.x)), 360);
      } else {
        const body = orbitalPosition(planet.elements, days);
        tropicalLongitude = mod(degrees(Math.atan2(body.y + earth.y, body.x + earth.x)), 360);
      }
      return { name: planet.name, short: planet.short, longitude: mod(tropicalLongitude - ayanamsa, 360) };
    });
    positions.push({ name: "Moon", short: "Mo", longitude: mod(lunarLongitude(days) - ayanamsa, 360) });

    const rahuTropical = mod(125.04452 - 1934.136261 * centuries + 0.0020708 * centuries * centuries + centuries * centuries * centuries / 450000, 360);
    positions.push({ name: "Rahu", short: "Ra", longitude: mod(rahuTropical - ayanamsa, 360) });
    positions.push({ name: "Ketu", short: "Ke", longitude: mod(rahuTropical + 180 - ayanamsa, 360) });

    const ascendant = mod(ascendantLongitude(jd, latitude, longitude) - ayanamsa, 360);
    const ascendantSign = Math.floor(ascendant / 30);
    const moonLongitude = positions.find((planet) => planet.name === "Moon").longitude;
    const nakshatraIndex = Math.floor(moonLongitude / (360 / 27));
    const nakshatraProgress = mod(moonLongitude, 360 / 27) / (360 / 27);

    return {
      ascendant,
      ascendantSign,
      moonSign: Math.floor(moonLongitude / 30),
      nakshatra: nakshatras[nakshatraIndex],
      pada: Math.floor(nakshatraProgress * 4) + 1,
      positions: positions.map((planet) => {
        const roundedLongitude = mod(Math.round(planet.longitude * 60) / 60, 360);
        const sign = Math.floor(roundedLongitude / 30);
        return {
          ...planet,
          sign,
          degree: mod(roundedLongitude, 30),
          house: mod(sign - ascendantSign, 12) + 1
        };
      })
    };
  }

  function formatDegree(value) {
    const totalMinutes = Math.round(value * 60);
    const wholeDegrees = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return wholeDegrees + "° " + String(minutes).padStart(2, "0") + "'";
  }

  function renderChart(chart, birth) {
    const summary = document.getElementById("birth-summary");
    summary.replaceChildren();
    const details = [];
    if (birth.name) details.push(["Name", birth.name]);
    details.push(
      ["Date", birth.date],
      ["Local birth time", birth.time],
      ["Place", birth.place],
      ["UTC offset", (birth.utcOffset >= 0 ? "+" : "") + birth.utcOffset]
    );
    details.forEach(([label, value]) => {
      const item = document.createElement("span");
      const strong = document.createElement("strong");
      strong.textContent = label + ": ";
      item.append(strong, document.createTextNode(value));
      summary.appendChild(item);
    });

    const highlights = document.getElementById("kundali-highlights");
    highlights.replaceChildren();
    [
      ["Lagna (Ascendant)", signs[chart.ascendantSign]],
      ["Moon sign (Rashi)", signs[chart.moonSign]],
      ["Janma Nakshatra", chart.nakshatra + " · Pada " + chart.pada]
    ].forEach(([label, value]) => {
      const card = document.createElement("div");
      card.className = "kundali-highlight";
      const title = document.createElement("span");
      title.textContent = label;
      const result = document.createElement("strong");
      result.textContent = value;
      card.append(title, result);
      highlights.appendChild(card);
    });

    renderNorthIndianChart(chart);
    const table = document.getElementById("planet-positions");
    table.replaceChildren();
    chart.positions.forEach((planet) => {
      const row = document.createElement("tr");
      [planet.name, signs[planet.sign], formatDegree(planet.degree), String(planet.house)].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      table.appendChild(row);
    });
  }

  function renderNorthIndianChart(chart) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", "0 0 400 400");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "North Indian Vedic birth chart");
    const outline = document.createElementNS(namespace, "path");
    outline.setAttribute("d", "M1 1H399V399H1Z");
    outline.setAttribute("class", "chart-outline");
    svg.appendChild(outline);

    [
      "M200 0L400 200L200 400L0 200Z",
      "M0 0L200 200L400 400",
      "M400 0L200 200L0 400"
    ].forEach((pathData) => {
      const path = document.createElementNS(namespace, "path");
      path.setAttribute("d", pathData);
      path.setAttribute("class", "chart-divider");
      svg.appendChild(path);
    });

    const centers = [
      [200, 55], [110, 55], [55, 110], [55, 200], [55, 290], [110, 345],
      [200, 345], [290, 345], [345, 290], [345, 200], [345, 110], [290, 55]
    ];
    centers.forEach(([x, y], index) => {
      const houseNumber = index + 1;
      const signIndex = mod(chart.ascendantSign + index, 12);
      const planetsInHouse = chart.positions.filter((planet) => planet.house === houseNumber);
      const group = document.createElementNS(namespace, "g");
      const number = makeSvgText(namespace, x, y - 18, "chart-house-number", "H" + houseNumber);
      const sign = makeSvgText(namespace, x, y, "chart-sign", signs[signIndex]);
      const occupants = makeSvgText(namespace, x, y + 17, "chart-planets", planetsInHouse.map((planet) => planet.short).join(" · ") || "—");
      group.append(number, sign, occupants);
      group.setAttribute("text-anchor", "middle");
      svg.appendChild(group);
    });
    const container = document.getElementById("kundali-chart");
    container.replaceChildren(svg);
  }

  function makeSvgText(namespace, x, y, className, value) {
    const text = document.createElementNS(namespace, "text");
    text.setAttribute("x", x);
    text.setAttribute("y", y);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("class", className);
    text.textContent = value;
    return text;
  }
})();
