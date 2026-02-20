// ============================================================
//  Kenya Health Facilities — Nairobi
//  Assignment 4: OSM Data Extraction & Vector Layer Web Map
// ============================================================

// ── 1. MAP INITIALISATION ──────────────────────────────────
const map = L.map("map", {
  center: [-1.2921, 36.8219],
  zoom: 12,
  zoomControl: true,
});

let healthFacilities; // global layer reference
let allData = [];     // raw feature cache for filtering

// ── 2. TILE LAYERS ─────────────────────────────────────────
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(map);

const cartoClair = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  { attribution: '&copy; <a href="https://carto.com/">CartoDB</a>', maxZoom: 19 }
);

const esriImagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { attribution: "Tiles &copy; Esri", maxZoom: 19 }
);

const topoMap = L.tileLayer(
  "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
  { attribution: '&copy; <a href="https://opentopomap.org">OpenTopoMap</a>', maxZoom: 17 }
);

const baseMaps = {
  "🗺 OpenStreetMap":   osm,
  "☁️ CartoDB Light":   cartoClair,
  "🛰 ESRI Satellite":  esriImagery,
  "🏔 OpenTopoMap":     topoMap,
};
L.control.layers(baseMaps, {}, { position: "topright", collapsed: false }).addTo(map);

// ── 3. COLOURS BY TYPE ─────────────────────────────────────
const TYPE_COLOUR = {
  "National Referral Hospital": "#c0392b",
  "District Hospital":          "#e67e22",
  "Health Centre":              "#27ae60",
  "Dispensary":                 "#2980b9",
  "Medical Clinic":             "#8e44ad",
};

const makeIcon = (type) => {
  const colour = TYPE_COLOUR[type] || "#555";
  return L.divIcon({
    className: "",
    html: `<div style="
      width:14px;height:14px;border-radius:50%;
      background:${colour};
      border:2px solid rgba(255,255,255,0.85);
      box-shadow:0 0 0 2px ${colour}55, 0 2px 6px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
};

// ── 4. POPUP BUILDER ───────────────────────────────────────
const buildPopup = (p) => {
  const colour = TYPE_COLOUR[p.Type] || "#555";
  return `<div class="popup-inner">
    <span class="popup-type" style="background:${colour}">${p.Type || "—"}</span>
    <div class="popup-name">${p.Facility_N || "Unnamed"}</div>
    <div class="popup-row"><strong>Owner</strong><span>${p.Owner || "—"}</span></div>
    <div class="popup-row"><strong>County</strong><span>${p.County || "—"}</span></div>
    <div class="popup-row"><strong>Constituency</strong><span>${p.Constituen || "—"}</span></div>
  </div>`;
};

// ── 5. RENDER LAYER ────────────────────────────────────────
const renderLayer = (features) => {
  if (healthFacilities) map.removeLayer(healthFacilities);

  healthFacilities = L.geoJSON({ type: "FeatureCollection", features }, {
    pointToLayer: (feature, latlng) =>
      L.marker(latlng, { icon: makeIcon(feature.properties.Type) }),
    onEachFeature: (feature, layer) => {
      layer.bindPopup(buildPopup(feature.properties), { maxWidth: 260 });
    },
  }).addTo(map);

  // Update result pill
  document.getElementById("result-pill").textContent =
    features.length === allData.length
      ? `Showing all ${features.length} facilities`
      : `Showing ${features.length} of ${allData.length} facilities`;
};

// ── 6. POPULATE DROPDOWNS ──────────────────────────────────
const populateSelect = (id, values) => {
  const sel = document.getElementById(id);
  const cur = sel.value;
  // Keep first "All" option, remove rest
  while (sel.options.length > 1) sel.remove(1);
  [...new Set(values)].sort().forEach(v => {
    const o = document.createElement("option");
    o.value = o.textContent = v;
    sel.appendChild(o);
  });
  if (cur) sel.value = cur;
};

// ── 7. METRICS ─────────────────────────────────────────────
const updateMetrics = (features) => {
  const counts = {
    "National Referral Hospital": 0,
    "District Hospital": 0,
    "Health Centre": 0,
    "Dispensary": 0,
    "Medical Clinic": 0,
  };
  features.forEach(f => {
    const t = f.properties.Type;
    if (counts[t] !== undefined) counts[t]++;
  });
  document.getElementById("m-national").textContent   = counts["National Referral Hospital"];
  document.getElementById("m-district").textContent   = counts["District Hospital"];
  document.getElementById("m-centre").textContent     = counts["Health Centre"];
  document.getElementById("m-dispensary").textContent = counts["Dispensary"];
  document.getElementById("m-clinic").textContent     = counts["Medical Clinic"];
};

// ── 8. FILTER LOGIC ────────────────────────────────────────
const getFilters = () => ({
  search:  document.getElementById("search-input").value.trim().toLowerCase(),
  type:    document.getElementById("filter-type").value,
  owner:   document.getElementById("filter-owner").value,
  county:  document.getElementById("filter-county").value,
  const_:  document.getElementById("filter-const").value,
});

const applyFilters = () => {
  const f = getFilters();
  const filtered = allData.filter(feat => {
    const p = feat.properties;
    if (f.type   && p.Type       !== f.type)   return false;
    if (f.owner  && p.Owner      !== f.owner)  return false;
    if (f.county && p.County     !== f.county) return false;
    if (f.const_ && p.Constituen !== f.const_) return false;
    if (f.search && !(p.Facility_N || "").toLowerCase().includes(f.search)) return false;
    return true;
  });
  renderLayer(filtered);
  updateMetrics(filtered);

  // Highlight active metric cards
  document.querySelectorAll(".metric-card").forEach(card => {
    card.classList.toggle("active", card.dataset.type === f.type);
  });
};

window.applyFilters = applyFilters;
window.applySearch  = applyFilters; // search button calls same fn

window.clearAll = () => {
  document.getElementById("search-input").value = "";
  document.getElementById("filter-type").value  = "";
  document.getElementById("filter-owner").value = "";
  document.getElementById("filter-county").value = "";
  document.getElementById("filter-const").value = "";
  applyFilters();
};

// Allow Enter key in search box
document.getElementById("search-input")
  .addEventListener("keydown", e => { if (e.key === "Enter") applyFilters(); });

// Metric card click → filter by that type
document.querySelectorAll(".metric-card").forEach(card => {
  card.addEventListener("click", () => {
    const sel = document.getElementById("filter-type");
    const type = card.dataset.type;
    sel.value = sel.value === type ? "" : type;
    applyFilters();
  });
});

// ── 9. FETCH & LOAD DATA ───────────────────────────────────
fetch("data/health_facilities.geojson")
  .then(res => res.json())
  .then(data => {
    allData = data.features;

    // Populate dropdowns from data
    populateSelect("filter-owner",  allData.map(f => f.properties.Owner).filter(Boolean));
    populateSelect("filter-county", allData.map(f => f.properties.County).filter(Boolean));
    populateSelect("filter-const",  allData.map(f => f.properties.Constituen).filter(Boolean));

    // Initial render
    renderLayer(allData);
    updateMetrics(allData);

    document.getElementById("total-badge").textContent = `${allData.length} facilities`;

    map.fitBounds(healthFacilities.getBounds(), { padding: [30, 30] });
  })
  .catch(err => {
    console.error("GeoJSON load error:", err);
    document.getElementById("total-badge").textContent = "Error loading data";
    document.getElementById("result-pill").textContent = "⚠ Run with: python -m http.server 8000";
  });