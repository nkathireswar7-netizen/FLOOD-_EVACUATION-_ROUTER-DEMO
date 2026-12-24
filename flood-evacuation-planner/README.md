# Flood Evacuation Route Planner

Prototype decision-support tool: flood-aware A* routing over a simulated road network to emergency shelters.
Not a real flood predictor. Always follow official emergency authority guidance.

## Run
Open `index.html` in a browser (internet needed once for the Leaflet script from cdnjs).
Or serve locally: `python3 -m http.server 8000` then visit http://localhost:8000

## Structure
- `index.html` – pages: dashboard, assessment, results, simulation, methodology
- `css/styles.css` – app theme and layout
- `css/leaflet-lite.css` – minimal Leaflet map styles (no external stylesheet)
- `js/data.js` – nodes, shelters, road edges, flood rules, shared state
- `js/engine.js` – haversine, graph build, A* routing, risk assessment
- `js/analyze.js` – form handling, location snapping, depth-to-level logic
- `js/render.js` – results page rendering
- `js/maps.js` – Leaflet maps, route steps, route selection
- `js/simulation.js` – dynamic rerouting simulation
- `js/ui.js` – navigation, loading, geolocation, init and boot

Scripts share globals, so keep the load order in `index.html`.

## Extending
Replace `NODES`, `SHELTERS` and `BASE_EDGES` in `js/data.js` with real data, or update edge status from live feeds before calling `buildGraph`.
