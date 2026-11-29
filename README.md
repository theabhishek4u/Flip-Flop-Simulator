# Flip-Flop Simulator

**Learn. Build. Simulate. Analyze.**

Flip-Flop Simulator is a browser-based Digital Electronics Virtual Laboratory built with HTML5, CSS3, and Vanilla JavaScript (SVG + IndexedDB + LocalStorage) with zero backend dependencies.

## Features

- **4 Interactive Flip-Flop Simulators:** SR (NOR/NAND topologies), JK (Edge-Triggered & Master-Slave), D, and T Flip-Flops.
- **Deterministic Simulation & Clock Engine:** Rising/falling edge selection, manual pulse, auto clock, pause/resume, single-step, and adjustable frequency.
- **SVG Circuit Renderer:** Animated signal propagation, color + text signal labels (`0`, `1`, `X`, `Z`), zoom/fit controls, and clickable component datasheets.
- **Truth Table Explorer:** Basic, Characteristic, Excitation, and State Transition tables with live row highlighting, filtering, CSV export, and click-to-load into simulator.
- **Timing Diagram & Logic Analyzer:** Real-time waveforms generated from actual simulation history, event inspector, zoom, SVG/PNG export, and CSV log export.
- **Drag-and-Drop Circuit Designer:** Categorized component palette, pin-to-pin wiring, Edit/Operate modes, Undo/Redo, Copy/Paste, and IndexedDB project saving.
- **Virtual Experiment Lab & Report Generator:** 8 guided experiments with live observation recording, viva questions, CSV export, and Print/PDF lab reports.
- **Guided Learning Mode & Quiz Center:** Step-by-step "Show Me How It Works" demonstrations, Flip-Flop comparison table, and timed/untimed quizzes.
- **Light, Dark & System Themes:** Accessible contrast and responsive layout for desktop, tablet, and mobile.

## Running Locally

Open `index.html` directly in any modern browser, or serve via any static HTTP server:

```bash
python -m http.server 8080
```

## Copyright & License

© 2026 **Abhishek Kumar** (Roll No: `202610101050043`). Licensed under the [MIT License](LICENSE).
