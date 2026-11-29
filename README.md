# Flip-Flop Simulator

**Learn. Build. Simulate. Analyze.**

**Live Demo:** [https://theabhishek4u.github.io/Flip-Flop-Simulator/#dashboard](https://theabhishek4u.github.io/Flip-Flop-Simulator/#dashboard)

An interactive, zero-backend **Digital Electronics Virtual Laboratory** built with **HTML5, CSS3, Vanilla JavaScript, SVG, IndexedDB, and LocalStorage**. Designed for **MEC1013 (Digital Electronics and Computer Organization)** to help students visualize, simulate, design, and analyze sequential logic circuits in real time.

---

## Key Features

- **4 Interactive Flip-Flop Simulators**
  - **SR Flip-Flop:** Clocked NOR & NAND cross-coupled topologies with forbidden state (`S=1, R=1`) detection and explanation.
  - **JK Flip-Flop:** Edge-triggered JK and separate **Master-Slave JK** two-stage mode eliminating the race-around condition.
  - **D Flip-Flop:** Edge-triggered data storage (`Q+ = D`) with setup/hold time educational notes.
  - **T Flip-Flop:** Toggle operation (`Q+ = T ⊕ Q`) and divide-by-2 frequency division (`f_out = f_clk / 2`).
- **Orthogonal SVG Circuit Engine**
  - Clean 90° schematic routing with junction dots, intermediate signal tags (`0`, `1`, `X`), and staged signal propagation animations.
  - Click any logic gate (`AND`, `NAND`, `NOR`, `NOT`, `XOR`) to inspect its datasheet and truth table.
- **Deterministic Clock & Live Timing Waveform**
  - Manual Clock Pulse, Single Step, Auto Clock (`0.5–4 Hz`), Pause/Resume, Stop, and Rising/Falling edge selection.
  - Real-time digital waveforms generated from actual simulation history with SVG, PNG, and CSV export.
- **Drag-and-Drop Circuit Designer**
  - 21 categorized components (Inputs, Logic Gates, Sequential Flip-Flops, Outputs).
  - **Edit Mode** & **Operate Mode**, bidirectional pin-to-pin wiring with live rubber-band preview, **Auto Clock**, 30-step Undo/Redo, Copy/Paste, keyboard shortcuts (`Del`, `Ctrl+Z`, `Ctrl+Y`, `Esc`), and 1-click circuit presets.
- **Guided Learning & Virtual Experiment Lab**
  - **"Show Me How It Works"** step-by-step automated circuit walkthroughs + Flip-Flop comparison matrix.
  - **8 Guided Virtual Experiments** with live observation recording, viva questions, CSV export, and Print/PDF lab reports.
- **Vercel Geist Light & Dark Themes**
  - Crisp monochrome hairline UI with Light, Dark, and System Default themes, global search, and responsive desktop/tablet/mobile layout.

---

## Screenshots

### Interactive Dashboard
![Interactive Dashboard](assets/images/dashboard.png)

### Flip-Flop Simulator (Orthogonal SVG Schematic & Live Waveform)
![Flip-Flop Simulator](assets/images/simulator.png)

### Drag-and-Drop Circuit Designer
![Circuit Designer](assets/images/circuit-designer.png)

### Virtual Experiment Lab
![Virtual Experiment Lab](assets/images/virtual-lab.png)

---

## System Architecture & Logic Diagrams

### 1. Simulation & Rendering Pipeline

```mermaid
flowchart LR
    UI["Input Switches & Controls"] --> SIM["SimulationEngine (0, 1, X, Z)"]
    CLK["ClockEngine (Manual / Auto / Edge)"] --> SIM
    SIM -->|"State & Event History"| SVG["CircuitRenderer (Orthogonal SVG)"]
    SIM -->|"Event Stream"| WF["WaveformEngine (Timing Diagram)"]
    SIM -->|"Live Row Match"| TT["Quick Truth Table"]
    SIM -->|"Recorded Steps"| LAB["Virtual Experiment Lab"]
```

### 2. Master-Slave JK Two-Phase Operation (Race-Around Prevention)

```mermaid
flowchart TD
    IN["Inputs: J, K, CLK"] --> P1{"CLK = 1 (Rising Phase)"}
    P1 -->|"Yes"| M["Master Latch Samples J & K (Slave Isolated)"]
    M --> P2{"CLK = 0 (Falling Phase)"}
    P2 -->|"Yes"| S["Master Locked -> Slave Transfers Qm to Q"]
```

---

## Project Structure

```text
Digital/
├── index.html                          # Application shell, sidebar, topbar & search
├── LICENSE                             # MIT License (Abhishek Kumar)
├── README.md                           # Project documentation
├── Project_Report_Flip_Flop_Abhishek_Kumar.pdf
├── Research_Paper_Flip_Flop_Simulator_Abhishek_Kumar.pdf
├── assets/
│   ├── icons/favicon.svg               # Custom Flip-Flop IC SVG icon
│   └── images/
│       ├── abhishek-kumar.jpg          # Developer profile avatar
│       ├── dashboard.png               # Dashboard screenshot
│       ├── simulator.png               # Simulator screenshot
│       ├── circuit-designer.png        # Circuit Designer screenshot
│       └── virtual-lab.png             # Virtual Lab screenshot
├── css/
│   ├── reset.css                       # CSS reset
│   ├── variables.css                   # Geist typography, spacing & radius tokens
│   ├── themes.css                      # Light & Dark mode color variables
│   ├── global.css                      # Base styles & view entrance animations
│   ├── layout.css                      # Sidebar, topbar, profile & footer layout
│   ├── components.css                  # Buttons, cards, switches, LEDs, modals & toasts
│   ├── dashboard.css                   # Hero mesh gradient & quick-access diagram cards
│   ├── simulator.css                   # Simulator 3-column grid, wires & segmented tabs
│   ├── circuit-designer.css            # Palette & SVG designer canvas styles
│   ├── waveform.css                    # Timing diagram & event inspector styles
│   └── responsive.css                  # Tablet & mobile drawer breakpoints
└── js/
    ├── app.js                          # Views, global search & attribution guard
    ├── router.js                       # Hash-based SPA router
    ├── state-manager.js                # LocalStorage persistence, event bus & UI helpers
    ├── theme-manager.js                # Light / Dark / System theme controller
    ├── simulation-engine.js            # Deterministic 4-valued logic & event history
    ├── clock-engine.js                 # Manual, single-step & auto clock generator
    ├── circuit-renderer.js             # Orthogonal SVG schematics & gate datasheets
    ├── circuit-builder.js              # Drag-and-drop Circuit Designer & presets
    ├── truth-table.js                  # Basic, Characteristic, Excitation & Transition tables
    ├── waveform-engine.js              # Live SVG timing waveforms & PNG/SVG export
    ├── logic-analyzer.js               # Chronological event log & CSV export
    ├── learning.js                     # Guided lessons & Flip-Flop comparison
    ├── experiment-lab.js               # 8 guided virtual experiments
    ├── quiz-engine.js                  # Interactive quiz & assessment engine
    ├── project-manager.js              # IndexedDB project save/import/export
    └── report-generator.js             # Printable experiment report generator
```

---

## Running Locally

No build step or backend server is required.

1. **Direct Browser Launch:** Open `index.html` directly in any modern browser.
2. **Local Static Server (Optional):**

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## Author & Academic Details

- **Developer:** Abhishek Kumar
- **Roll Number:** `202610101050043`
- **Course:** Digital Electronics and Computer Organization (`MEC1013`) — MCA (1st Year / 1st Sem.)
- **Institution:** Shri Ramswaroop Memorial University (Department of CSIS)
- **Live URL:** [Flip-Flop Simulator — Digital Electronics Virtual Laboratory](https://theabhishek4u.github.io/Flip-Flop-Simulator/#dashboard)
- **Repository:** [theabhishek4u/Flip-Flop-Simulator](https://github.com/theabhishek4u/Flip-Flop-Simulator)

---

## Copyright & License

© 2026 **Abhishek Kumar**. Licensed under the [MIT License](LICENSE).
