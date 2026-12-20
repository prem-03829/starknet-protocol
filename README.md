# A.E.G.I.S. // Stark Defense Network

**A retro-terminal emergency intelligence prototype for exploring threat awareness, shelter matching, rescue coordination, and evacuation workflows.**

> **Safety notice:** A.E.G.I.S. is a hackathon prototype. It is not an emergency service, and it does not provide verified safety advice, official shelter information, or real rescue dispatch. Do not rely on it during an emergency; contact local emergency services and authorities.

## Overview

Emergency coordination depends on timely, location-aware information. A.E.G.I.S. explores how a single map interface could bring together incident reports, shelter capacity, route conditions, evacuation progress, and regional notices.

The application combines a Leaflet map with a pixel-art command console and a manually controlled five-phase DOOM scenario. Its operational records and event responses are simulated, so the project is suitable for demonstrations and interface development—not real-world response.

## Mission and objectives

- Prototype a shared geographic view for incidents, shelters, threats, and operations.
- Demonstrate explainable shelter and rescue recommendations.
- Show how simulated capacity, threat, and road conditions can affect evacuation choices.
- Keep operational data provenance visible and distinguish demo records from real geographic references.
- Explore a compact, responsive retro-terminal interface without presenting a prototype as an authority.

## Implemented features

- **Interactive map:** Leaflet/OpenStreetMap map, map presets, category and layer controls, marker details, and browser geolocation when permission is granted.
- **Locality and place search:** local Panvel catalog search with optional OpenStreetMap Nominatim search.
- **Shelter intelligence:** simulated shelter records, capacity/facility filters, status calculations, suitability recommendations, and demo occupancy assignment/reset.
- **SOS and rescue coordination:** simulated SOS creation and lifecycle controls, capability-based team matching, team assignment/release, and road-route display.
- **Population and evacuation:** simulated locality estimates, affected-population summaries, a map overlay, evacuation-operation controls, and shelter-capacity integration.
- **Emergency communications:** global, regional, and locality-scoped demo broadcasts; feed filters, read/acknowledgement state, expiry history, survivor messages, and report flags.
- **Event-generated notices:** phase-linked threat alerts and notices for simulated road, shelter, SOS, dispatch, and evacuation changes.
- **DOOM simulation:** five manually selectable phases, playback, reset, phase warnings, and progressive LCD screen damage. These effects change the console presentation, not the underlying real world.
- **Retro interface:** navigation modules, activity feed, sound toggle, scanlines, and responsive console framing.

All dispatches, operations, recommendations, alerts, and capacity updates run in the browser against demo state. They do not contact emergency services.

## Planned or incomplete

- No backend, database, durable storage, or real-time multi-user synchronization.
- No production authentication or authorization. The operator switch is a local demo control, not a secure role system.
- No connection to official emergency feeds, verified shelter operators, live incident reports, or real rescue teams.
- Survivor reports can be flagged in the interface, but there is no moderation service or review queue.
- Population zones are approximate demo regions; there are no authoritative locality boundaries or census integrations.
- Character portraits and official franchise logos are intentionally not bundled without distribution rights; dossiers use labeled placeholders. The boot sequence and network module include original A.E.G.I.S. wordmark and response-network SVG assets, alongside the existing inline vector symbols. See [`frontend/public/assets/README.md`](./frontend/public/assets/README.md) before adding media.
- No automated unit, integration, or end-to-end test suite is currently configured.

## Technology stack

- React 19 and TypeScript
- Vite 6
- Leaflet and OpenStreetMap tiles
- Tailwind CSS 4 via the Vite plugin
- GSAP for boot-sequence animation
- Lucide React icons
- OpenStreetMap Nominatim for optional place search
- Public OSRM routing service for road-route requests
- Google Fonts for the Press Start 2P and VT323 typefaces

There is no backend framework or database in this repository. The frontend stores operational/demo state in React memory; reloading the page restores the seeded initial state.

## Architecture

```text
Browser
└── React application (frontend/src/App.tsx owns shared page and simulation state)
    ├── components/             Console frame, Leaflet map, navigation, overlays
    ├── components/modules/     In-screen feature pages
    ├── data/                   Static geographic references and demo seed records
    └── services/               Routing, geocoding, shelter, rescue, and population logic
         ├── OpenStreetMap tiles / Nominatim (external)
         └── OSRM public routing service (external)
```

`App.tsx` coordinates the existing map and shared feature state. Typed seed records are in `src/data/`; calculation and integration logic is in `src/services/`. The feature modules render that state inside the same console and Leaflet map rather than starting separate map instances.

## Repository structure

```text
.
├── .gitignore
├── LICENSE
├── README.md
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── public/
    │   └── assets/                 Included recon image and asset notes
    ├── src/
    │   ├── App.tsx                 Shared UI and simulation state
    │   ├── components/             Console, map, navigation, overlays
    │   │   └── modules/            In-screen feature modules
    │   ├── data/                   Typed seed datasets and marker data
    │   ├── services/               Feature calculations and external-service clients
    │   ├── index.css
    │   └── main.tsx
    ├── tsconfig.json
    └── vite.config.ts
```

There is currently no backend directory or root-level package manifest. Install dependencies and run npm scripts from `frontend/`.

## Requirements

- Node.js supported by the locked Vite version: Node 18, Node 20, or Node 22 and newer. Node 20 LTS is a good default.
- npm with `npm ci` support.
- Internet access for OpenStreetMap tiles, optional Nominatim searches, and OSRM road routes.
- A modern browser. Browser location features require the user's permission and a secure context (HTTPS or localhost).

## Installation and development

### Windows 11 (PowerShell)

From the repository root:

```powershell
Set-Location .\frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Other environments

```sh
cd frontend
npm ci
npm run dev
```

No environment file or API credential is required for the current frontend. Do not add real credentials to the repository. If future integrations introduce configuration, keep local values in an ignored `.env` file and document placeholder names in a separate `.env.example`.

## Commands, build, and tests

Run these commands from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run the TypeScript project build, then create the production bundle in `dist/`. |
| `npm run preview` | Preview the production bundle locally after building. |

There is no `test`, lint, or typecheck script in `package.json`. The production build includes the configured TypeScript checks. When adding tests, add and document the corresponding test runner and script rather than assuming one exists.

## Demo walkthrough

1. Start the development server and open the app.
2. Use the navigation control to open **DOOM Simulation**. Select a phase or use playback to advance through:
   - STARK GRID NOMINAL
   - LATVERIA ANOMALY
   - GLOBAL INCURSION
   - STARK GRID BREACH
   - DOOM ASCENDANT
3. Use the map's layer controls and the in-screen **Safe Zones**, **Emergency SOS**, **Population & Evacuation**, and **Broadcast Centre** pages to inspect the local demo workflows.
4. In **Broadcast Centre**, choose **Run Communications Demo** to replay the deterministic communications scenario. It advances the simulation, creates a demo survivor message and SOS, updates a shelter, and publishes related system notices.
5. Use **Reset Demo** to clear that communications scenario and restore its related demo state. The DOOM Simulation page also has its own phase controls and reset.

The simulated operator checkbox enables local `AUTHORITY` posts for demonstrations. It is not authentication and must not be used as an access-control mechanism.

## Data provenance and privacy

| Data | Provenance and limitations |
| --- | --- |
| Map tiles | OpenStreetMap tiles, with attribution shown in the map. Tile availability and use are subject to OpenStreetMap policies. |
| Geographic references | The Panvel catalog contains static coordinates for real-world points of interest such as transport, education, hospitals, and landmarks. These are geographic references only, may become outdated, and are not represented as operational shelters. The code comments describe some coordinates as OpenStreetMap-geocoded; independently verify them before any non-demo use. |
| Search results | Optional Nominatim searches are live external results, not verified by A.E.G.I.S. Search queries are sent to that public service. |
| Road routes | OSRM requests use the selected origin/destination coordinates and return real road-network route geometry where available. Route threat scores, closures, accessibility warnings, and operational conclusions are simulated—not official safety assessments. Public service availability is not guaranteed. |
| Threats, safe zones, and road advisories | Fictional scenario/demo data, including London and Panvel/Navi Mumbai examples. They do not describe current hazards or actual closures. |
| Shelters, capacity, facilities, and occupancy | Simulated records and values. No listed A.E.G.I.S. shelter is confirmed to be an operating public shelter. |
| Rescue teams, SOS requests, and Avengers sightings | Simulated demonstration records. They are not real people, services, responders, or dispatches. |
| Population and evacuation operations | Simulated estimates and deterministic demo calculations—not census figures, official boundaries, or confirmed evacuee counts. |
| Broadcasts and survivor messages | Local demo records held in browser memory. They are not transmitted to authorities or other users. |

Browser geolocation is used only after permission is granted. The app has no persistence/backend layer, but using external routing can send route endpoint coordinates to OSRM. Avoid entering sensitive locations into a demo that contacts public services.

## Deployment

The frontend builds to static files in `frontend/dist/`; no deployment configuration or backend is included.

For a manual Vercel setup, select `frontend` as the project root, use `npm run build` as the build command, and `dist` as the output directory. Other static hosts can use the same build output. Confirm that the host serves the SPA entry point and permits the required outbound requests to OpenStreetMap/Nominatim/OSRM. External service use remains subject to each provider's terms and availability.

## Known limitations

- Data changes are local and transient; a page reload restores seed data.
- Operator authorization is a demo checkbox and provides no security.
- Public routing and geocoding may be rate-limited, unavailable, or return incomplete results.
- Google Fonts and map/search/routing services require network access and are subject to their own availability and policies.
- Simulated risk/recommendation logic is illustrative and must not guide real evacuation or medical decisions.
- Simulated area overlays do not represent official administrative boundaries.
- Some referenced portrait/logo assets are absent by design and display placeholders. The included `latveria-recon.jpg` is described by the asset registry as generated.
- The project has no automated test suite, CI workflow, or production backend configured.

## Contributors

- Add project contributors and their GitHub profiles here.

## License and affiliation

This repository includes an MIT license in [`LICENSE`](./LICENSE). That license applies to the project code as stated in the license file; it does not grant rights to third-party names, characters, trademarks, or media.

A.E.G.I.S. is a fan-made, Marvel-inspired hackathon prototype. It is not affiliated with, endorsed by, or sponsored by Marvel, Disney, or Stark Industries. All character and universe references are fictional; use only media assets that you own or are authorized to distribute.
