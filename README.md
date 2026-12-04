# DEEP//SCAN — Anomaly Investigation Workstation

A single-screen deep-sea sonar workstation for the Kiroween Costume Contest. React + TypeScript + Vite, SVG sonar, no backend, no external assets.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build (tsc + vite)
npm run preview  # serve the production build
```

## How to play

1. Five unresolved returns drift on the scope. Click any blip to inspect it — classification, depth, signal strength, and a scan description appear in the Anomaly Inspector, and the Investigation Log records the inspection.
2. **HOLD SWEEP** pauses the beam and contact motion; **RESUME** restarts it. **CLEAR LOG** empties the log; **RESET INVESTIGATION** restores the initial survey.
3. After inspecting three anomalies, the station acquires **IT-000**, an unclassifiable signal that closes from 4,900 m. The scope goes to alert, proximity warnings stream into the log.
4. When IT-000 passes 560 m, it vanishes from the sonar — and the station delivers its final report: *"IT IS NOT ON THE SONAR. IT IS BELOW US."*

The Depth Monitor tracks keel depth, pressure, temperature, a scrolling depth graph, and shows every contact's depth on the vertical gauge.
