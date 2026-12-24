# 🌊 Flood Evacuation Route Planner

A browser-based decision-support prototype that calculates the safest evacuation route to an emergency shelter using **flood-aware A\* routing** on a weighted road graph.

> ⚠️ **Disclaimer:** This is a prototype. Flood conditions are user-provided or simulated. It is **not** a real-time flood prediction tool. Always follow official emergency authority guidance.

---

## Overview

When roads flood, the shortest route is often not the safest one. This project models a city road network as a graph, applies safety penalties to flooded roads, removes blocked roads entirely, and uses A\* search to find the route with the lowest combined distance and risk cost. It also offers an alternative route and explains why a route was chosen.

## Features

- **Flood-aware routing:** A\* search with safety penalties per road segment
- **Four risk levels:** Safe, Moderate, High Risk and Blocked
- **Flexible location input:** demo start points, manual coordinates or browser geolocation (snapped to the nearest network node)
- **Flood condition inputs:** overall flood level, optional water depth and manually blocked roads
- **Recommended and alternative routes:** compare both on the map and in the step-by-step instructions
- **Route statistics:** distance, estimated time, safety score and road status breakdown
- **Explainability:** a "Why this route?" section lists excluded and penalized roads
- **Dynamic rerouting simulation:** watch the engine recalculate when a road is blocked
- **Interactive map:** built with Leaflet, with colour-coded roads and shelter markers

## Tech Stack

| Area | Technology |
|------|------------|
| Frontend | HTML5, CSS3, vanilla JavaScript (ES6) |
| Mapping | [Leaflet](https://leafletjs.com/) 1.9.4 |
| Routing | A\* search with a scaled haversine heuristic |

No build step and no framework are needed.

## Project Structure

```
flood-evacuation-planner/
├── index.html              # Pages: dashboard, assessment, results, simulation, methodology
├── Open-Project.bat        # Windows launcher
├── css/
│   ├── styles.css          # Theme and layout
│   └── leaflet-lite.css    # Minimal map styles
└── js/
    ├── data.js             # Nodes, shelters, road edges, flood rules, shared state
    ├── engine.js           # Haversine, graph building, A* routing, risk assessment
    ├── analyze.js          # Form handling, location snapping, depth-to-level logic
    ├── render.js           # Results page rendering
    ├── maps.js             # Leaflet maps, route steps, route selection
    ├── simulation.js       # Dynamic rerouting simulation
    └── ui.js               # Navigation, geolocation, initialization
```

> The scripts share global variables, so keep the load order defined in `index.html`.

## Getting Started

### Option 1: Open directly
Open `index.html` in any modern browser.

### Option 2: Local server (recommended)
```bash
cd flood-evacuation-planner
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

### Option 3: VS Code
Install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

### Option 4: Windows
Double-click `Open-Project.bat`.

> An internet connection is required on first load because Leaflet is loaded from cdnjs.

## How It Works

### Graph model
The road network is a weighted graph:

- **Nodes:** junctions (12 in the demo)
- **Edges:** road segments with distance, travel time and flood status (17 in the demo)
- **Shelters:** 4 emergency shelters attached to network nodes

### Cost function

```
cost(edge) = distance + safety_penalty
```

| Status | Penalty |
|--------|---------|
| Safe | +0 |
| Moderate risk | +500 |
| High risk | +2000 |
| Blocked | Removed from the graph |

### A\* search

```
f(n) = g(n) + h(n)
g(n) = actual cost so far (distance + penalties)
h(n) = haversine distance to the destination, scaled to stay admissible
```

Because penalties are added to `g(n)`, the algorithm prefers a longer, safer road over a shorter, flooded one.

### Flood level and water depth
The selected flood level and the optional water depth are combined, and the more severe of the two is used:

| Water depth | Minimum flood level |
|-------------|---------------------|
| 10 cm or more | Low |
| 30 cm or more | Moderate |
| 60 cm or more | Severe |

### Routing pipeline

```
User input → Flood assessment → Graph update → Remove blocked roads
          → Apply safety penalties → A* search → Safe route
```

## Usage

1. Open the **Assessment** tab.
2. Choose your location and an emergency shelter.
3. Set the flood condition, and optionally the water depth and any blocked roads.
4. Click **Analyze & Find Safest Route**.
5. Review the route on the **Route Results** tab. Select the alternative route to compare.
6. Open the **Simulation** tab to see live rerouting after a road is blocked.

## Customization

To use your own network, edit `js/data.js`:

- `NODES`: junction names and coordinates
- `SHELTERS`: shelter locations, capacity and status
- `BASE_EDGES`: road segments, distances and flood-zone classification
- `FLOOD_ZONE_EFFECTS`: how each flood level affects each zone type

## Limitations

- Uses a simulated demo network, not real road data
- Flood conditions are manually entered, not sensor-driven
- Travel times are simplified estimates
- Intended for demonstration and education, not operational emergency use

## Roadmap

- [ ] Real road data from OpenStreetMap
- [ ] Live water-level sensor feeds
- [ ] Weather API integration
- [ ] Official road closure data from emergency authorities
- [ ] Live GPS tracking and traffic data
- [ ] Multi-language support

The graph engine is independent of the data source and the UI, so new data feeds can be added without changing the routing logic.

## Contributing

Contributions are welcome. Fork the repository, create a feature branch, and open a pull request.

## License

Distributed under the MIT License. See `LICENSE` for details.

## Author

**[Your Name]**
[GitHub](https://github.com/your-username) · [LinkedIn](https://linkedin.com/in/your-profile)

---

*Built to help people find the safer way out when roads become unsafe.*
