<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0ea5e9,100:1e3a8a&height=230&section=header&text=Flood%20Evacuation%20Planner&fontSize=54&fontColor=ffffff&fontAlignY=38&animation=fadeIn&desc=Find%20the%20safer%20way%20out%20when%20roads%20become%20unsafe&descAlignY=60&descSize=20" alt="Flood Evacuation Route Planner banner" width="100%"/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3000&pause=900&color=0EA5E9&center=true&vCenter=true&width=720&lines=Flood-aware+A*+routing+%F0%9F%8C%8A;Safest+route+to+the+nearest+shelter+%F0%9F%8F%A5;Blocked+roads+removed%2C+risky+roads+penalized;Zero+frameworks.+Pure+HTML%2C+CSS+%26+JavaScript." alt="Typing animation" />

<br/>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Leaflet](https://img.shields.io/badge/Leaflet_1.9.4-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![A*](https://img.shields.io/badge/Routing-A*_Search-0EA5E9?style=for-the-badge)
![Build](https://img.shields.io/badge/Build_Step-None-success?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Prototype-orange?style=for-the-badge)

<br/>

[🌟 Overview](#-overview) ·
[✨ Features](#-features) ·
[🧠 How It Works](#-how-it-works) ·
[🚀 Getting Started](#-getting-started) ·
[🧩 Customization](#-customization) ·
[🗺️ Roadmap](#️-roadmap)

</div>

---

> [!WARNING]
> **Prototype decision-support system.** Flood conditions are user-provided or simulated. This is **not** a real-time flood prediction tool. **Always follow official emergency authority guidance.**

---

## 🌟 Overview

When roads flood, **the shortest route is often not the safest one.**

This project models a city road network as a weighted graph. It applies safety penalties to flooded roads, removes blocked roads entirely, and uses **A\* search** to find the route with the lowest combined distance and risk cost. It also offers an alternative route and explains *why* a route was chosen.

<div align="center">

| 📍 You enter | ⚙️ The engine does | ✅ You get |
| :---: | :---: | :---: |
| Location, shelter and flood conditions | Updates the graph, removes blocked roads, applies penalties, runs A\* | Safest route, an alternative, steps and an explanation |

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧭 Smart Routing
- 🌊 **Flood-aware A\* search** with safety penalties per road segment
- 🚦 **Four risk levels:** Safe, Moderate, High Risk, Blocked
- 🔀 **Recommended and alternative routes** to compare
- 💡 **Explainability:** a "Why this route?" section lists excluded and penalized roads

</td>
<td width="50%" valign="top">

### 🎛️ Flexible Inputs
- 📍 **Demo start points**, manual coordinates or **browser geolocation** (snapped to the nearest network node)
- 🌧️ **Overall flood level**
- 📏 **Optional water depth**
- 🚫 **Manually blocked roads**

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📊 Clear Results
- 🗺️ **Interactive Leaflet map** with color-coded roads and shelter markers
- 📈 **Route statistics:** distance, estimated time, safety score, road status breakdown
- 📋 **Step-by-step instructions** for each route

</td>
<td width="50%" valign="top">

### 🎬 Live Simulation
- ⚡ **Dynamic rerouting simulation:** watch the engine recalculate when a road is blocked
- 🔁 Before and after maps side by side

</td>
</tr>
</table>

---

## 🚦 Risk Levels

<div align="center">

| Level | Meaning | Penalty |
| :---: | :--- | :---: |
| 🟢 **Safe** | No flooding. Normal travel. | `+0` |
| 🟡 **Moderate** | Low or moderate water. Passable with care. | `+500` |
| 🟠 **High Risk** | Severe flooding. Strong penalty applied. | `+2000` |
| 🔴 **Blocked** | Unusable. Removed from the graph. | ∞ |

</div>

---

## 🧠 How It Works

### 🔄 Routing pipeline

```mermaid
flowchart LR
    A[📍 User input] --> B[🌊 Flood assessment]
    B --> C[📊 Graph update]
    C --> D[🚫 Remove blocked roads]
    D --> E[⚖️ Apply safety penalties]
    E --> F[⭐ A* search]
    F --> G([✅ Safe route])
```

### 🕸️ Graph model

The road network is a weighted graph:

| Part | Meaning | Demo size |
| :--- | :--- | :---: |
| **Nodes** | Junctions and intersections | 12 |
| **Edges** | Road segments with distance, travel time and flood status | 17 |
| **Shelters** | Emergency shelters attached to network nodes | 4 |

### 🧮 Cost function

```text
cost(edge) = distance + safety_penalty
```

### ⭐ A\* search

```text
f(n) = g(n) + h(n)

g(n) = actual cost so far (distance + penalties)
h(n) = haversine distance to the destination, scaled to stay admissible
```

Because penalties are added to `g(n)`, the algorithm **prefers a longer, safer road over a shorter, flooded one.**

### 🌧️ Flood level and water depth

The selected flood level and the optional water depth are combined, and the **more severe of the two** is used:

| Water depth | Minimum flood level |
| :---: | :---: |
| 10 cm or more | 🟡 Low |
| 30 cm or more | 🟠 Moderate |
| 60 cm or more | 🔴 Severe |

### 🔀 Example: dynamic rerouting

```mermaid
sequenceDiagram
    participant U as User
    participant E as Routing Engine
    participant G as Road Graph
    U->>E: Request route A to Shelter
    E->>G: Run A* on current graph
    G-->>E: A → B → C → Shelter
    E-->>U: Original route
    Note over G: 🌊 Road B→C becomes BLOCKED
    E->>G: Remove edge, rerun A*
    G-->>E: A → B → J → E → C → Shelter
    E-->>U: New safe route (longer but safe)
```

---

## 🧭 Usage

1. 📍 Open the **Assessment** tab.
2. 🏥 Choose your location and an emergency shelter.
3. 🌊 Set the flood condition, and optionally the water depth and any blocked roads.
4. ▶️ Click **Analyze & Find Safest Route**.
5. 🗺️ Review the route on the **Route Results** tab. Select the alternative route to compare.
6. 🎬 Open the **Simulation** tab to see live rerouting after a road is blocked.

---

## 🚀 Getting Started

> 🌐 An internet connection is required on first load because Leaflet is loaded from cdnjs.

<details open>
<summary><b>⚡ Option 1: Open directly</b></summary>

Open `index.html` in any modern browser.

</details>

<details>
<summary><b>🖥️ Option 2: Local server (recommended)</b></summary>

```bash
cd flood-evacuation-planner
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

</details>

<details>
<summary><b>💻 Option 3: VS Code</b></summary>

Install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

</details>

<details>
<summary><b>🪟 Option 4: Windows</b></summary>

Double-click `Open-Project.bat`.

</details>

---

## 📦 Tech Stack

| Area | Technology |
| :--- | :--- |
| 🎨 Frontend | HTML5, CSS3, vanilla JavaScript (ES6) |
| 🗺️ Mapping | [Leaflet](https://leafletjs.com/) 1.9.4 |
| 🧭 Routing | A\* search with a scaled haversine heuristic |

✅ **No build step and no framework needed.**

---

## 📁 Project Structure

```text
flood-evacuation-planner/
├── 📄 index.html              # Pages: dashboard, assessment, results, simulation, methodology
├── 🪟 Open-Project.bat        # Windows launcher
├── 🎨 css/
│   ├── styles.css             # Theme and layout
│   └── leaflet-lite.css       # Minimal map styles
└── ⚙️ js/
    ├── data.js                # Nodes, shelters, road edges, flood rules, shared state
    ├── engine.js              # Haversine, graph building, A* routing, risk assessment
    ├── analyze.js             # Form handling, location snapping, depth-to-level logic
    ├── render.js              # Results page rendering
    ├── maps.js                # Leaflet maps, route steps, route selection
    ├── simulation.js          # Dynamic rerouting simulation
    └── ui.js                  # Navigation, geolocation, initialization
```

> [!NOTE]
> The scripts share global variables, so keep the load order defined in `index.html`.

---

## 🧩 Customization

To use your own network, edit `js/data.js`:

| Constant | What it controls |
| :--- | :--- |
| `NODES` | Junction names and coordinates |
| `SHELTERS` | Shelter locations, capacity and status |
| `BASE_EDGES` | Road segments, distances and flood-zone classification |
| `FLOOD_ZONE_EFFECTS` | How each flood level affects each zone type |

---

## ⚠️ Limitations

- 🧪 Uses a simulated demo network, not real road data
- ✍️ Flood conditions are manually entered, not sensor-driven
- ⏱️ Travel times are simplified estimates
- 🎓 Intended for demonstration and education, not operational emergency use

---

## 🗺️ Roadmap

- [ ] 🛣️ Real road data from OpenStreetMap
- [ ] 📡 Live water-level sensor feeds
- [ ] ⛈️ Weather API integration
- [ ] 🚧 Official road closure data from emergency authorities
- [ ] 📍 Live GPS tracking and traffic data
- [ ] 🌐 Multi-language support

The graph engine is independent of the data source and the UI, so new data feeds can be added without changing the routing logic.

---

## 🤝 Contributing

Contributions are welcome:

1. 🍴 Fork the repository
2. 🌿 Create a feature branch
3. 💾 Commit your changes
4. 📬 Open a pull request

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for details.

---

## 👤 Author

**N Kathireswar**
[![GitHub](https://img.shields.io/badge/GitHub-nkathireswar7--netizen-181717?style=flat-square&logo=github)](https://github.com/nkathireswar7-netizen)

---

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=16&duration=4000&pause=1500&color=0EA5E9&center=true&vCenter=true&width=560&lines=Built+to+help+people+find+the+safer+way+out+%F0%9F%8C%8A" alt="Footer typing animation" />

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0ea5e9,100:1e3a8a&height=120&section=footer" alt="Footer wave" width="100%"/>

</div>
