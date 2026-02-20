# Assignment 1 — Nairobi Health Facilities Web Map

**Student:** Kevin Kibush  
**GitHub:** [KevKibush](https://github.com/KevKibush)  
**Live Map:** https://kevkibush.github.io/assignment4  

---

## Overview

An interactive web map of **26 health facilities in Nairobi, Kenya**, sourced from OpenStreetMap (OSM). Facilities are displayed as colour-coded point markers categorised by facility type, with a full filtering system and detailed popups.

---

## Dataset

| Property | Details |
|---|---|
| File | `data/health_facilities.geojson` |
| Geometry | Points |
| Coverage | Nairobi, Kenya |
| Total Features | 26 facilities |
| Source | OpenStreetMap (OSM) |

---

## Facility Types

| Type | Colour | Count |
|---|---|---|
| National Referral Hospital | 🔴 Red | Varies |
| District Hospital | 🟠 Orange | Varies |
| Health Centre | 🔵 Blue | Varies |
| Dispensary | 🟢 Green | Varies |
| Medical Clinic | 🟣 Purple | Varies |

---

## Attribute Fields

| Field | Description |
|---|---|
| `Facility_N` | Name of the health facility |
| `Type` | Facility type (one of the 5 categories above) |
| `Owner` | Ownership (Government, Private, Faith-based, etc.) |
| `County` | County name |
| `Constituen` | Constituency |

---

## Features

- **Custom 14px circle markers** — colour-coded by facility type with white border and glow
- **4 tile service layers** — OpenStreetMap, CartoDB Light, CartoDB Dark, ESRI Satellite
- **Metrics bar** — 5 clickable cards showing count per facility type
- **Filter bar** — search by name + 4 dropdowns: Type, Owner, County, Constituency
- **All filters work together** using AND logic
- **Popups** — facility name (sentence case), type badge, owner, county, constituency
- **Result pill** — filtered vs total count
- **Map auto-fits** to Nairobi bounds on load

---

## File Structure

```
assignment4/
├── index.html                      # Main HTML structure
├── main.js                         # Map logic, filtering, markers
├── style.css                       # All styles
├── README.md                       # This file
└── data/
    └── health_facilities.geojson
```

---

## How to Run Locally

Requires a Python local server (due to local GeoJSON file):

```bash
cd assignment4
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

---

## Technologies Used

- [Leaflet.js](https://leafletjs.com/) v1.9.4
- OpenStreetMap data
- CartoDB & ESRI basemaps
- Plus Jakarta Sans (Google Fonts)
- Vanilla JavaScript (Fetch API)
