(function (global) {
  'use strict';

  const {
    StateManager,
    ThemeManager,
    SimulationEngine,
    ClockEngine,
    CircuitRenderer,
    TruthTableExplorer,
    WaveformEngine,
    CircuitBuilder,
    LearningCenter,
    ExperimentLab,
    QuizEngine,
    ProjectManager,
    Router,
    FlipFlops
  } = global.FFLab;

  // =========================================================
  // 1. DASHBOARD VIEW
  // =========================================================
  function buildQuickDiagramSVG(id) {
    switch (id) {
      case 'SR':
        return `<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">
          <line class="dash-wire-flow" x1="28" y1="26" x2="78" y2="26" stroke="var(--sig-high)" stroke-width="2"/>
          <line class="dash-wire-flow" x1="28" y1="48" x2="78" y2="48" stroke="var(--sig-clock)" stroke-width="1.8"/>
          <line x1="28" y1="70" x2="78" y2="70" stroke="var(--wire-inactive)" stroke-width="2"/>
          <rect x="78" y="14" width="84" height="68" rx="6" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.8"/>
          <polygon points="78,42 87,48 78,54" fill="none" stroke="var(--gate-stroke)" stroke-width="1.5"/>
          <text x="120" y="45" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">SR-FF</text>
          <text x="120" y="60" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">NOR Latch</text>
          <line class="dash-wire-flow" x1="162" y1="30" x2="210" y2="30" stroke="var(--sig-high)" stroke-width="2"/>
          <line x1="162" y1="66" x2="210" y2="66" stroke="var(--wire-inactive)" stroke-width="2"/>
          <circle cx="210" cy="30" r="4" fill="var(--sig-high)"/>
          <circle cx="210" cy="66" r="4" fill="var(--wire-inactive)"/>
          <text x="14" y="30" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">S</text>
          <text x="8" y="52" font-size="9" font-family="var(--font-mono)" fill="var(--sig-clock)">CLK</text>
          <text x="14" y="74" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">R</text>
          <text x="220" y="34" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q</text>
          <text x="220" y="70" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q̅</text>
        </svg>`;
      case 'JK':
        return `<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">
          <line class="dash-wire-flow" x1="28" y1="26" x2="78" y2="26" stroke="var(--sig-high)" stroke-width="2"/>
          <line class="dash-wire-flow" x1="28" y1="48" x2="78" y2="48" stroke="var(--sig-clock)" stroke-width="1.8"/>
          <line class="dash-wire-flow" x1="28" y1="70" x2="78" y2="70" stroke="var(--sig-high)" stroke-width="2"/>
          <rect x="78" y="14" width="84" height="68" rx="6" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.8"/>
          <polygon points="78,42 87,48 78,54" fill="none" stroke="var(--gate-stroke)" stroke-width="1.5"/>
          <text x="120" y="44" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">JK-FF</text>
          <text x="120" y="59" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--accent-link)">J=1 K=1 Toggle</text>
          <path d="M 180 30 L 180 8 L 58 8 L 58 22" fill="none" stroke="var(--border-strong)" stroke-dasharray="3 2" stroke-width="1.3"/>
          <line class="dash-wire-flow" x1="162" y1="30" x2="210" y2="30" stroke="var(--sig-high)" stroke-width="2"/>
          <line x1="162" y1="66" x2="210" y2="66" stroke="var(--wire-inactive)" stroke-width="2"/>
          <circle cx="210" cy="30" r="4" fill="var(--sig-high)"/>
          <circle cx="210" cy="66" r="4" fill="var(--wire-inactive)"/>
          <text x="14" y="30" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">J</text>
          <text x="8" y="52" font-size="9" font-family="var(--font-mono)" fill="var(--sig-clock)">CLK</text>
          <text x="14" y="74" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">K</text>
          <text x="220" y="34" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q</text>
          <text x="220" y="70" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q̅</text>
        </svg>`;
      case 'D':
        return `<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">
          <line class="dash-wire-flow" x1="28" y1="32" x2="78" y2="32" stroke="var(--sig-high)" stroke-width="2"/>
          <line class="dash-wire-flow" x1="28" y1="64" x2="78" y2="64" stroke="var(--sig-clock)" stroke-width="1.8"/>
          <rect x="78" y="16" width="84" height="64" rx="6" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.8"/>
          <polygon points="78,58 87,64 78,70" fill="none" stroke="var(--gate-stroke)" stroke-width="1.5"/>
          <text x="120" y="45" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">D-FF</text>
          <text x="120" y="60" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">Data Latch</text>
          <line class="dash-wire-flow" x1="162" y1="32" x2="210" y2="32" stroke="var(--sig-high)" stroke-width="2"/>
          <line x1="162" y1="64" x2="210" y2="64" stroke="var(--wire-inactive)" stroke-width="2"/>
          <circle cx="210" cy="32" r="4" fill="var(--sig-high)"/>
          <circle cx="210" cy="64" r="4" fill="var(--wire-inactive)"/>
          <text x="14" y="36" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">D</text>
          <text x="8" y="68" font-size="9" font-family="var(--font-mono)" fill="var(--sig-clock)">CLK</text>
          <text x="220" y="36" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q</text>
          <text x="220" y="68" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q̅</text>
        </svg>`;
      case 'T':
        return `<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">
          <line class="dash-wire-flow" x1="28" y1="32" x2="78" y2="32" stroke="var(--sig-high)" stroke-width="2"/>
          <line class="dash-wire-flow" x1="28" y1="64" x2="78" y2="64" stroke="var(--sig-clock)" stroke-width="1.8"/>
          <rect x="78" y="16" width="84" height="64" rx="6" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.8"/>
          <polygon points="78,58 87,64 78,70" fill="none" stroke="var(--gate-stroke)" stroke-width="1.5"/>
          <text x="120" y="45" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">T-FF</text>
          <text x="120" y="60" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--accent-link)">÷2 Toggle</text>
          <line class="dash-wire-flow" x1="162" y1="32" x2="210" y2="32" stroke="var(--sig-high)" stroke-width="2"/>
          <line x1="162" y1="64" x2="210" y2="64" stroke="var(--wire-inactive)" stroke-width="2"/>
          <circle cx="210" cy="32" r="4" fill="var(--sig-high)"/>
          <circle cx="210" cy="64" r="4" fill="var(--wire-inactive)"/>
          <text x="14" y="36" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">T</text>
          <text x="8" y="68" font-size="9" font-family="var(--font-mono)" fill="var(--sig-clock)">CLK</text>
          <text x="220" y="36" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q</text>
          <text x="220" y="68" font-size="10" font-family="var(--font-mono)" fill="var(--text-primary)">Q̅</text>
        </svg>`;
      case 'CD':
        return `<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="18" width="38" height="22" rx="4" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.5"/>
          <text x="35" y="33" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--text-primary)">SW</text>
          <rect x="16" y="54" width="38" height="22" rx="4" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.5"/>
          <text x="35" y="69" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--sig-clock)">CLK</text>
          <path class="dash-wire-flow" d="M 54 29 C 72 29, 72 38, 92 38" fill="none" stroke="var(--sig-high)" stroke-width="2"/>
          <path class="dash-wire-flow" d="M 54 65 C 72 65, 72 56, 92 56" fill="none" stroke="var(--sig-clock)" stroke-width="2"/>
          <path d="M 92 26 L 118 26 A 21 21 0 0 1 118 68 L 92 68 Z" fill="var(--gate-fill)" stroke="var(--gate-stroke)" stroke-width="1.8"/>
          <text x="112" y="50" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--text-primary)">AND</text>
          <line class="dash-wire-flow" x1="139" y1="47" x2="180" y2="47" stroke="var(--sig-high)" stroke-width="2"/>
          <circle cx="196" cy="47" r="14" fill="var(--sig-high-bg)" stroke="var(--sig-high)" stroke-width="1.8"/>
          <text x="196" y="50" text-anchor="middle" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="var(--sig-high)">LED</text>
        </svg>`;
      case 'TA':
        return `<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">
          <line x1="66" y1="10" x2="66" y2="86" stroke="var(--border-strong)" stroke-dasharray="3 2"/>
          <line x1="126" y1="10" x2="126" y2="86" stroke="var(--border-strong)" stroke-dasharray="3 2"/>
          <line x1="186" y1="10" x2="186" y2="86" stroke="var(--border-strong)" stroke-dasharray="3 2"/>
          <text x="10" y="28" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="var(--text-muted)">CLK</text>
          <path class="dash-wire-flow" d="M 38 30 L 66 30 L 66 16 L 96 16 L 96 30 L 126 30 L 126 16 L 156 16 L 156 30 L 186 30 L 186 16 L 216 16" fill="none" stroke="var(--sig-clock)" stroke-width="2"/>
          <text x="10" y="54" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="var(--text-muted)">IN</text>
          <path d="M 38 56 L 52 56 L 52 42 L 140 42 L 140 56 L 216 56" fill="none" stroke="var(--text-primary)" stroke-width="2"/>
          <text x="10" y="80" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="var(--text-muted)">Q</text>
          <path class="dash-wire-flow" d="M 38 82 L 66 82 L 66 68 L 186 68 L 186 82 L 216 82" fill="none" stroke="var(--sig-high)" stroke-width="2.2"/>
        </svg>`;
      default:
        return '';
    }
  }

  async function renderDashboard(container) {
    const completedExp = Object.keys(StateManager.getCompletedExperiments()).length;
    const quizProg = StateManager.getQuizProgress();
    const projects = await ProjectManager.listProjects();
    const activity = StateManager.getActivity();

    const quickCards = [
      { id: 'SR', title: 'SR Flip-Flop', desc: 'Set-Reset memory element with NOR/NAND topologies and forbidden state guard.', preview: 'Q+ = S + R̅·Q', route: 'simulator', ff: 'SR' },
      { id: 'JK', title: 'JK Flip-Flop', desc: 'Universal toggle Flip-Flop with Edge-Triggered and Master-Slave modes.', preview: 'Q+ = J·Q̅ + K̅·Q', route: 'simulator', ff: 'JK' },
      { id: 'D', title: 'D Flip-Flop', desc: 'Data / Delay Flip-Flop for clean single-bit storage and registers.', preview: 'Q+ = D', route: 'simulator', ff: 'D' },
      { id: 'T', title: 'T Flip-Flop', desc: 'Toggle Flip-Flop for binary counting and divide-by-2 frequency division.', preview: 'Q+ = T ⊕ Q', route: 'simulator', ff: 'T' },
      { id: 'CD', title: 'Circuit Designer', desc: 'Drag-and-drop logic gates, Flip-Flops, switches, and LEDs onto a live canvas.', preview: 'Edit & Operate Modes', route: 'designer' },
      { id: 'TA', title: 'Timing Analyzer', desc: 'Inspect real-time digital waveforms, clock edges, and event transitions.', preview: 'SVG / PNG Export', route: 'timing' }
    ];

    container.innerHTML = `
      <section class="hero-banner">
        <div class="hero-content">
          <span class="hero-tag">Learn. Build. Simulate. Analyze.</span>
          <h1 class="hero-title">FLIP-FLOP SIMULATOR</h1>
          <p class="hero-subtitle">Explore Digital Electronics Through Real-Time Interactive Simulation.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" id="dash-launch-sim">Launch Simulator</button>
            <button class="btn btn-secondary btn-lg" id="dash-explore-lab">Explore Virtual Lab</button>
            <button class="btn btn-outline btn-lg" id="dash-learn-fund">Learn Fundamentals</button>
          </div>
        </div>
      </section>

      <h2 style="margin-bottom:14px;">Quick Access</h2>
      <section class="quick-access-grid">
        ${quickCards.map(c => `
          <div class="card quick-card">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <div class="quick-card-icon">${c.id}</div>
                <h3>${c.title}</h3>
              </div>
              <p style="font-size:0.875rem;margin-bottom:12px;">${c.desc}</p>
              <div class="quick-card-preview">
                ${buildQuickDiagramSVG(c.id)}
                <span class="quick-card-eq">${c.preview}</span>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" data-quick-route="${c.route}" ${c.ff ? `data-quick-ff="${c.ff}"` : ''}>Open ${c.title}</button>
          </div>
        `).join('')}
      </section>
    `;

    container.querySelector('#dash-launch-sim').addEventListener('click', () => Router.navigate('simulator'));
    container.querySelector('#dash-explore-lab').addEventListener('click', () => Router.navigate('virtual-lab'));
    container.querySelector('#dash-learn-fund').addEventListener('click', () => Router.navigate('learning'));

    container.querySelectorAll('[data-quick-route]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.quickFf) {
          SimulationEngine.selectFlipFlop(btn.dataset.quickFf);
        }
        Router.navigate(btn.dataset.quickRoute);
      });
    });
  }

  // =========================================================
  // 2. FLIP-FLOP SIMULATOR VIEW
  // =========================================================
  function renderSimulator(container) {
    const snap = SimulationEngine.getSnapshot();
    const model = SimulationEngine.getModel();

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>${model.fullName} Simulator</h1>
          <p class="view-subtitle">Equation: <code class="mono">${model.equation}</code></p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <div class="ff-segmented" role="tablist" aria-label="Flip-Flop Type">
            ${['SR', 'JK', 'D', 'T'].map(t => `
              <button class="ff-seg-btn ${snap.type === t ? 'active' : ''}" data-ff-tab="${t}" role="tab" aria-selected="${snap.type === t}">
                <span class="ff-seg-code">${t}</span>
                <span>Flip-Flop</span>
              </button>
            `).join('')}
          </div>
          <button id="sim-save-btn" class="btn btn-primary btn-sm">Save Project</button>
        </div>
      </div>

      <div class="simulator-layout">
        <!-- Left: Input & Clock Control Panel -->
        <div class="simulator-panel">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Input Controls</span>
              <button id="sim-reset-btn" class="btn btn-secondary btn-sm">Reset</button>
            </div>
            ${model.topologies.length > 1 ? `
              <div style="margin-bottom:12px;">
                <label style="font-size:0.78rem;color:var(--text-muted);display:block;margin-bottom:4px;">Implementation Topology</label>
                <select id="sim-topology-select" class="select">
                  ${model.topologies.map(top => `<option value="${top.id}" ${top.id === snap.topology ? 'selected' : ''}>${top.label}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            <div id="sim-inputs-list"></div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Clock Generator</span>
              <span id="sim-clk-badge" class="badge badge-neutral">CLK: ${snap.clockValue}</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
              <button id="sim-clk-pulse" class="btn btn-primary btn-sm">Clock Pulse</button>
              <button id="sim-clk-step" class="btn btn-secondary btn-sm">Single Step</button>
              <button id="sim-clk-auto" class="btn btn-secondary btn-sm">${ClockEngine.running && !ClockEngine.paused ? 'Pause Auto' : 'Start Auto'}</button>
              <button id="sim-clk-stop" class="btn btn-secondary btn-sm">Stop</button>
            </div>
            <div class="control-row">
              <span style="font-size:0.82rem;">Active Edge</span>
              <select id="sim-edge-select" class="select" style="width:auto;padding:4px 8px;">
                <option value="rising" ${snap.clockEdge === 'rising' ? 'selected' : ''}>Rising (↑)</option>
                <option value="falling" ${snap.clockEdge === 'falling' ? 'selected' : ''}>Falling (↓)</option>
              </select>
            </div>
            <div class="control-row">
              <span style="font-size:0.82rem;">Frequency (<span id="sim-freq-val">${ClockEngine.frequencyHz}</span> Hz)</span>
              <input id="sim-freq-slider" type="range" min="0.5" max="4" step="0.5" value="${ClockEngine.frequencyHz}" style="width:110px;" />
            </div>
          </div>
        </div>

        <!-- Center: Interactive SVG Circuit Workspace -->
        <div class="simulator-panel">
          <div class="card circuit-workspace-card">
            <div class="circuit-toolbar">
              <div class="toolbar-group">
                <button id="sim-anim-toggle" class="btn btn-sm">
                  <span id="sim-anim-dot" class="anim-dot ${CircuitRenderer.animationPlaying ? '' : 'paused'}"></span>
                  <span id="sim-anim-label">${CircuitRenderer.animationPlaying ? 'Anim Active' : 'Anim Paused'}</span>
                </button>
                <button id="sim-anim-replay" class="btn btn-sm" title="Replay Last Signal Propagation">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
                  <span>Replay Event</span>
                </button>
              </div>
              <div class="toolbar-group">
                <button id="sim-zoom-out" class="btn btn-sm" title="Zoom Out">−</button>
                <button id="sim-zoom-reset" class="btn btn-sm mono" title="Reset Zoom">Fit</button>
                <button id="sim-zoom-in" class="btn btn-sm" title="Zoom In">+</button>
              </div>
            </div>
            <div id="sim-svg-container" class="circuit-svg-container"></div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Simulation Event Explanation</span>
              <span class="badge badge-accent">Click any gate for datasheet</span>
            </div>
            <div id="sim-explanation" class="sim-explanation-box"></div>
            <div id="sim-invalid-alert" class="alert alert-danger hidden" style="margin-top:10px;">
              <strong>Forbidden Input Combination (S=1, R=1):</strong> Both outputs are driven simultaneously, breaking Q̅ = NOT(Q). Avoid S=R=1 in SR latches!
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Live Timing Waveform</span>
              <button id="sim-open-timing" class="btn btn-secondary btn-sm">Full Analyzer →</button>
            </div>
            <div id="sim-mini-waveform" class="waveform-container"></div>
          </div>
        </div>

        <!-- Right: Output Monitor -->
        <div class="simulator-panel">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Output Monitor</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;" id="sim-output-monitor"></div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Quick Truth Table</span>
            </div>
            <div id="sim-quick-tt" class="table-wrap"></div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Educational Notes</span>
            </div>
            <div id="sim-edu-notes" style="font-size:0.83rem;color:var(--text-secondary);line-height:1.5;"></div>
          </div>
        </div>
      </div>
    `;

    const updateSimulatorUI = () => {
      const s = SimulationEngine.getSnapshot();
      const m = SimulationEngine.getModel();

      // Inputs
      const inList = container.querySelector('#sim-inputs-list');
      inList.innerHTML = Object.entries(s.inputs).map(([k, v]) => `
        <div class="control-row">
          <div>
            <strong class="mono">${k}</strong>
            <span class="badge ${v === 1 ? 'badge-high' : 'badge-low'}" style="margin-left:6px;">${v === 1 ? 'HIGH (1)' : 'LOW (0)'}</span>
          </div>
          <label class="logic-switch" aria-label="Toggle input ${k}">
            <span class="logic-switch-track ${v === 1 ? 'on' : ''}" data-toggle-in="${k}">
              <span class="logic-switch-thumb"></span>
            </span>
          </label>
        </div>
      `).join('');

      inList.querySelectorAll('[data-toggle-in]').forEach(el => {
        el.addEventListener('click', () => {
          const k = el.dataset.toggleIn;
          SimulationEngine.setInput(k, SimulationEngine.inputs[k] === 1 ? 0 : 1);
        });
      });

      // Clock badge
      const clkBadge = container.querySelector('#sim-clk-badge');
      clkBadge.textContent = `CLK: ${s.clockValue}`;
      clkBadge.className = `badge ${s.clockValue === 1 ? 'badge-high' : 'badge-neutral'}`;

      // SVG Circuit
      const svgWrap = container.querySelector('#sim-svg-container');
      CircuitRenderer.renderFlipFlop(svgWrap, s);

      // Output Monitor
      const mon = container.querySelector('#sim-output-monitor');
      const qClass = s.state.Q === 1 ? 'high' : (s.state.Q === 'X' ? 'invalid' : '');
      const qbClass = s.state.QBar === 1 ? 'high' : (s.state.QBar === 'X' ? 'invalid' : '');
      mon.innerHTML = `
        <div class="output-hero-grid">
          <div class="output-hero-box ${s.state.Q === 1 ? 'is-high' : (s.state.Q === 'X' ? 'is-invalid' : '')}">
            <div style="display:flex;align-items:center;gap:6px;font-size:0.78rem;color:var(--text-muted);font-weight:600;">
              <span class="led ${qClass}"></span><span>Q OUTPUT</span>
            </div>
            <div class="output-hero-val">${s.state.Q}</div>
            <span class="badge ${s.state.Q === 1 ? 'badge-high' : (s.state.Q === 'X' ? 'badge-invalid' : 'badge-low')}">${s.state.Q === 1 ? 'HIGH' : (s.state.Q === 'X' ? 'INVALID' : 'LOW')}</span>
          </div>
          <div class="output-hero-box ${s.state.QBar === 1 ? 'is-high' : (s.state.QBar === 'X' ? 'is-invalid' : '')}">
            <div style="display:flex;align-items:center;gap:6px;font-size:0.78rem;color:var(--text-muted);font-weight:600;">
              <span class="led ${qbClass}"></span><span>Q̅ OUTPUT</span>
            </div>
            <div class="output-hero-val">${s.state.QBar}</div>
            <span class="badge ${s.state.QBar === 1 ? 'badge-high' : (s.state.QBar === 'X' ? 'badge-invalid' : 'badge-low')}">${s.state.QBar === 1 ? 'HIGH' : (s.state.QBar === 'X' ? 'INVALID' : 'LOW')}</span>
          </div>
        </div>
        <div class="output-metric"><span>Previous Q</span><strong class="mono">${s.previousState.Q}</strong></div>
        <div class="output-metric"><span>Inputs</span><strong class="mono">${Object.entries(s.inputs).map(([k, v]) => `${k}=${v}`).join(', ')}</strong></div>
        <div class="output-metric"><span>Operation</span><strong>${StateManager.escapeHtml(s.lastOperation)}</strong></div>
        <div class="output-metric"><span>Last Transition</span><strong class="mono">${StateManager.escapeHtml(s.lastTransition)}</strong></div>
      `;

      // Live Mini Waveform
      const miniWf = container.querySelector('#sim-mini-waveform');
      if (miniWf) {
        miniWf.innerHTML = WaveformEngine.buildWaveformSVG(SimulationEngine.history.slice(-14), s.type, 44);
        miniWf.scrollLeft = miniWf.scrollWidth;
      }

      // Quick Truth Table
      const quickTt = container.querySelector('#sim-quick-tt');
      if (quickTt) {
        const rows = m.getTruthTable();
        const ins = m.inputs;
        quickTt.innerHTML = `
          <table class="data-table">
            <thead><tr>${ins.map(i => `<th>${i}</th>`).join('')}<th>Q</th><th>Q+</th><th>Op</th></tr></thead>
            <tbody>
              ${rows.map(r => {
                const match = ins.every(i => Number(s.inputs[i]) === Number(r[i])) && String(s.state.Q) === String(r.prevQ);
                return `<tr class="${match ? 'active-row' : ''}">${ins.map(i => `<td class="mono">${r[i]}</td>`).join('')}<td class="mono">${r.prevQ}</td><td class="mono">${r.nextQ}</td><td>${r.op}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        `;
      }

      // Explanation & Invalid alert
      container.querySelector('#sim-explanation').textContent = s.explanation;
      const invAlert = container.querySelector('#sim-invalid-alert');
      if (s.type === 'SR' && s.state.Q === 'X') {
        invAlert.classList.remove('hidden');
      } else {
        invAlert.classList.add('hidden');
      }

      // Educational notes
      const notesMap = {
        SR: 'In a clocked SR Flip-Flop, S=1 sets Q=1 and R=1 resets Q=0. S=1 & R=1 is forbidden because both outputs are forced simultaneously.',
        JK: s.topology === 'master-slave'
          ? 'Master-Slave JK: Master samples on CLK=1 while Slave is isolated; Slave updates on CLK=0, eliminating race-around.'
          : 'JK Flip-Flop resolves the SR invalid state by toggling Q when J=1 and K=1.',
        D: 'Setup Time (t_su) is the minimum time D must be stable before the clock edge; Hold Time (t_h) is the minimum time after the edge.',
        T: 'With T=1, each active clock edge toggles Q, producing an output frequency equal to half the clock frequency (f_clk / 2).'
      };
      container.querySelector('#sim-edu-notes').textContent = notesMap[s.type] || '';
    };

    // Bind tabs & buttons
    container.querySelectorAll('[data-ff-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        ClockEngine.stop();
        SimulationEngine.selectFlipFlop(btn.dataset.ffTab);
        renderSimulator(container);
      });
    });

    const topSel = container.querySelector('#sim-topology-select');
    if (topSel) {
      topSel.addEventListener('change', (e) => {
        SimulationEngine.setTopology(e.target.value);
        updateSimulatorUI();
      });
    }

    container.querySelector('#sim-reset-btn').addEventListener('click', () => {
      ClockEngine.stop();
      SimulationEngine.reset();
    });
    container.querySelector('#sim-clk-pulse').addEventListener('click', () => {
      ClockEngine.manualPulse();
      CircuitRenderer.triggerPropagationAnimation(container.querySelector('#sim-svg-container'));
    });
    container.querySelector('#sim-clk-step').addEventListener('click', () => {
      ClockEngine.singleStep();
      CircuitRenderer.triggerPropagationAnimation(container.querySelector('#sim-svg-container'));
    });
    container.querySelector('#sim-clk-auto').addEventListener('click', (e) => {
      if (ClockEngine.running && !ClockEngine.paused) {
        ClockEngine.pause();
        e.target.textContent = 'Resume Auto';
      } else {
        ClockEngine.start(() => {
          CircuitRenderer.triggerPropagationAnimation(container.querySelector('#sim-svg-container'));
        });
        e.target.textContent = 'Pause Auto';
      }
    });
    container.querySelector('#sim-clk-stop').addEventListener('click', () => {
      ClockEngine.stop();
      const autoBtn = container.querySelector('#sim-clk-auto');
      if (autoBtn) autoBtn.textContent = 'Start Auto';
    });
    container.querySelector('#sim-edge-select').addEventListener('change', (e) => {
      SimulationEngine.setClockEdge(e.target.value);
    });
    container.querySelector('#sim-freq-slider').addEventListener('input', (e) => {
      ClockEngine.setFrequency(e.target.value);
      container.querySelector('#sim-freq-val').textContent = e.target.value;
    });

    container.querySelector('#sim-anim-toggle').addEventListener('click', () => {
      CircuitRenderer.animationPlaying = !CircuitRenderer.animationPlaying;
      const dot = container.querySelector('#sim-anim-dot');
      const lbl = container.querySelector('#sim-anim-label');
      if (dot) dot.classList.toggle('paused', !CircuitRenderer.animationPlaying);
      if (lbl) lbl.textContent = CircuitRenderer.animationPlaying ? 'Anim Active' : 'Anim Paused';
    });
    container.querySelector('#sim-anim-replay').addEventListener('click', () => {
      CircuitRenderer.triggerPropagationAnimation(container.querySelector('#sim-svg-container'));
    });
    container.querySelector('#sim-zoom-in').addEventListener('click', () => {
      CircuitRenderer.setZoom(CircuitRenderer.zoom + 0.15, container.querySelector('#sim-svg-container'), SimulationEngine.getSnapshot());
    });
    container.querySelector('#sim-zoom-out').addEventListener('click', () => {
      CircuitRenderer.setZoom(CircuitRenderer.zoom - 0.15, container.querySelector('#sim-svg-container'), SimulationEngine.getSnapshot());
    });
    container.querySelector('#sim-zoom-reset').addEventListener('click', () => {
      CircuitRenderer.setZoom(1, container.querySelector('#sim-svg-container'), SimulationEngine.getSnapshot());
    });
    container.querySelector('#sim-save-btn').addEventListener('click', () => {
      ProjectManager.promptSaveSimulatorProject();
    });
    const openTimingBtn = container.querySelector('#sim-open-timing');
    if (openTimingBtn) {
      openTimingBtn.addEventListener('click', () => Router.navigate('timing'));
    }

    // Subscribe to simulation updates while on simulator route
    const unsub = StateManager.on('sim:updated', () => {
      if (Router.currentRoute === 'simulator') updateSimulatorUI();
    });
    const unsubRoute = StateManager.on('route:changed', ({ route }) => {
      if (route !== 'simulator') {
        unsub();
        unsubRoute();
        ClockEngine.stop();
      }
    });

    updateSimulatorUI();
  }

  // =========================================================
  // 3. DOCUMENTATION VIEW
  // =========================================================
  function renderDocumentation(container) {
    const datasheets = CircuitRenderer.getDatasheets();
    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Technical Documentation</h1>
          <p class="view-subtitle">Complete academic reference, system architecture, Flip-Flop theory, component datasheets, and user manual.</p>
        </div>
        <button id="doc-print-btn" class="btn btn-secondary btn-sm no-print">Print / Export PDF</button>
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;">
        <!-- Author & Project Information -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">Project &amp; Developer Information</span>
            <span class="badge badge-accent">Academic Project</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
            <div class="output-metric"><span>Developer</span><strong>Abhishek Kumar</strong></div>
            <div class="output-metric"><span>Roll Number</span><strong class="mono">202610101050043</strong></div>
            <div class="output-metric"><span>Application</span><strong>Flip-Flop Simulator</strong></div>
            <div class="output-metric"><span>Live URL</span><a href="https://theabhishek4u.github.io/Flip-Flop-Simulator/#dashboard" target="_blank" rel="noopener noreferrer" style="color:var(--accent-link);font-weight:600;">GitHub Pages ↗</a></div>
          </div>
          <p style="margin-top:12px;font-size:0.875rem;">
            <strong>Overview:</strong> Flip-Flop Simulator is a 100% client-side Digital Electronics Virtual Laboratory built with HTML5, CSS3, Vanilla JavaScript, SVG graphics, and IndexedDB/LocalStorage. It combines interactive gate-level circuit simulation, deterministic clock control, real-time timing waveforms, drag-and-drop circuit design, and guided virtual experiments without requiring any backend server.
          </p>
        </div>

        <!-- System Architecture -->
        <div class="card">
          <h3 style="margin-bottom:10px;">1. System Architecture &amp; Core Modules</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Module</th><th>File</th><th>Responsibility</th></tr></thead>
              <tbody>
                <tr><td><strong>Simulation Engine</strong></td><td class="mono">js/simulation-engine.js</td><td>Single source of truth for inputs, state transitions (0, 1, X), clock-edge evaluation, and event history.</td></tr>
                <tr><td><strong>Clock Engine</strong></td><td class="mono">js/clock-engine.js</td><td>Deterministic manual pulse, auto clock (0.5–4 Hz), pause/resume, single step, and rising/falling edge selection.</td></tr>
                <tr><td><strong>Flip-Flop Models</strong></td><td class="mono">js/flipflops/*.js</td><td>Pure logic evaluation, truth tables, characteristic tables, and excitation tables for SR, JK, D, and T Flip-Flops.</td></tr>
                <tr><td><strong>SVG Circuit Renderer</strong></td><td class="mono">js/circuit-renderer.js</td><td>Orthogonal gate-level SVG schematics, signal color/text indicators, staged propagation animations, and datasheets.</td></tr>
                <tr><td><strong>Waveform &amp; Analyzer</strong></td><td class="mono">js/waveform-engine.js</td><td>Real-time digital timing diagrams from simulation history with event inspection and SVG/PNG/CSV export.</td></tr>
                <tr><td><strong>Circuit Designer</strong></td><td class="mono">js/circuit-builder.js</td><td>Drag-and-drop logic canvas with Edit/Operate modes, bidirectional wiring, Auto Clock, Undo/Redo, and Presets.</td></tr>
                <tr><td><strong>Virtual Lab &amp; Reports</strong></td><td class="mono">js/experiment-lab.js</td><td>8 guided experiments with live observation recording, viva questions, and Print/PDF lab report generation.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Flip-Flop Theory & Equations -->
        <div class="card">
          <h3 style="margin-bottom:10px;">2. Flip-Flop Characteristic Equations &amp; Theory</h3>
          <div class="table-wrap" style="margin-bottom:14px;">
            <table class="data-table">
              <thead><tr><th>Flip-Flop</th><th>Inputs</th><th>Characteristic Equation</th><th>Behavior &amp; Special Notes</th></tr></thead>
              <tbody>
                ${Object.values(FlipFlops).map(f => `
                  <tr>
                    <td><strong>${f.name}</strong></td>
                    <td class="mono">${f.inputs.join(', ')}, CLK</td>
                    <td class="mono">${f.equation}</td>
                    <td>${f.id === 'SR'
                      ? 'Set (1,0), Reset (0,1), Hold (0,0). S=1, R=1 is forbidden (Q=X).'
                      : (f.id === 'JK'
                        ? 'Eliminates SR invalid state; toggles (Q̅) when J=1, K=1. Includes Master-Slave mode.'
                        : (f.id === 'D'
                          ? 'Stores input D on active clock edge (Q+ = D). Used in registers and memory.'
                          : 'Holds when T=0; toggles when T=1. Divides clock frequency by 2 (f_out = f_clk / 2).'))}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
            <div class="sim-explanation-box">
              <strong>SR Forbidden State (S=1, R=1):</strong> Driving both Set and Reset HIGH simultaneously forces both cross-coupled latch outputs to the same logic level, violating Q̅ = NOT(Q) and causing an unpredictable race when the clock returns LOW.
            </div>
            <div class="sim-explanation-box">
              <strong>Race-Around &amp; Master-Slave JK:</strong> In level-triggered JK latches with J=K=1, the output toggles continuously while CLK=1. Edge-triggering or a two-stage Master-Slave JK (Master samples at CLK=1, Slave updates at CLK=0) eliminates this condition.
            </div>
            <div class="sim-explanation-box">
              <strong>Setup Time (t_su) &amp; Hold Time (t_h):</strong> For reliable edge-triggered sampling (especially in D Flip-Flops), data input must remain stable for t_su before the active clock edge and for t_h after the edge.
            </div>
          </div>
        </div>

        <!-- Logic Gate Datasheet Reference -->
        <div class="card">
          <h3 style="margin-bottom:10px;">3. Logic Gate Datasheet Reference</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
            ${Object.entries(datasheets).map(([key, d]) => `
              <div style="padding:12px;border:1px solid var(--border-subtle);border-radius:8px;background:var(--bg-surface-muted);">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                  <strong>${d.name}</strong>
                  <code class="mono">${d.symbol}</code>
                </div>
                <p style="font-size:0.82rem;margin-bottom:6px;">${d.description}</p>
                <div style="font-size:0.75rem;color:var(--text-muted);"><strong>Use:</strong> ${d.applications}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- User Guide & QA Checklist -->
        <div class="card">
          <h3 style="margin-bottom:10px;">4. Quick User Guide &amp; Verification</h3>
          <ul style="font-size:0.875rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:6px;">
            <li>• <strong>Flip-Flop Simulator:</strong> Select SR, JK, D, or T, toggle input switches, choose Rising/Falling clock edge, and use Clock Pulse or Auto Clock. Click any gate in the SVG to view its datasheet.</li>
            <li>• <strong>Circuit Designer:</strong> Drag or click components in Edit Mode, click any two pins (output ↔ input) to wire, load presets, or switch to Operate Mode / Auto Clock to test live circuits.</li>
            <li>• <strong>Timing Analyzer:</strong> Inspect clock edges and state transitions from actual simulation history, and export waveforms as SVG, PNG, or CSV.</li>
            <li>• <strong>Virtual Lab:</strong> Perform all 8 guided experiments, record live simulation observations, and print/export complete lab reports.</li>
          </ul>
        </div>
      </div>
    `;

    const printBtn = container.querySelector('#doc-print-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  // =========================================================
  // 4. SETTINGS VIEW
  // =========================================================
  function renderSettings(container) {
    const settings = StateManager.getSettings();
    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Settings</h1>
          <p class="view-subtitle">Customize appearance, simulation defaults, and local storage.</p>
        </div>
      </div>

      <div class="card" style="max-width:640px;display:flex;flex-direction:column;gap:16px;">
        <div>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Theme Preference</label>
          <select id="set-theme" class="select">
            <option value="light" ${settings.theme === 'light' ? 'selected' : ''}>Light Mode</option>
            <option value="dark" ${settings.theme === 'dark' ? 'selected' : ''}>Dark Mode</option>
            <option value="system" ${settings.theme === 'system' ? 'selected' : ''}>System Default</option>
          </select>
        </div>

        <div>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Default Clock Edge</label>
          <select id="set-edge" class="select">
            <option value="rising" ${settings.defaultClockEdge === 'rising' ? 'selected' : ''}>Rising Edge (0 → 1)</option>
            <option value="falling" ${settings.defaultClockEdge === 'falling' ? 'selected' : ''}>Falling Edge (1 → 0)</option>
          </select>
        </div>

        <div>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Simulation Speed Multiplier</label>
          <select id="set-speed" class="select">
            <option value="0.5" ${settings.simulationSpeed === 0.5 ? 'selected' : ''}>0.5x (Slow)</option>
            <option value="1" ${settings.simulationSpeed === 1 ? 'selected' : ''}>1x (Normal)</option>
            <option value="2" ${settings.simulationSpeed === 2 ? 'selected' : ''}>2x (Fast)</option>
          </select>
        </div>

        <label style="display:flex;align-items:center;gap:8px;font-size:0.875rem;cursor:pointer;">
          <input type="checkbox" id="set-reduced-motion" ${settings.reducedMotion ? 'checked' : ''} />
          Enable Reduced Motion
        </label>

        <hr style="border:none;border-top:1px solid var(--border-subtle);" />

        <div>
          <button id="set-clear-data" class="btn btn-danger btn-sm">Clear Local Preferences &amp; History</button>
        </div>
      </div>
    `;

    container.querySelector('#set-theme').addEventListener('change', (e) => {
      ThemeManager.setTheme(e.target.value);
      StateManager.showToast('Theme updated', 'success', 1800);
    });
    container.querySelector('#set-edge').addEventListener('change', (e) => {
      StateManager.saveSettings({ defaultClockEdge: e.target.value });
      SimulationEngine.setClockEdge(e.target.value);
      StateManager.showToast('Default clock edge updated', 'success', 1800);
    });
    container.querySelector('#set-speed').addEventListener('change', (e) => {
      StateManager.saveSettings({ simulationSpeed: Number(e.target.value) });
      StateManager.showToast('Simulation speed updated', 'success', 1800);
    });
    container.querySelector('#set-reduced-motion').addEventListener('change', (e) => {
      StateManager.saveSettings({ reducedMotion: e.target.checked });
    });
    container.querySelector('#set-clear-data').addEventListener('click', () => {
      StateManager.clearAllLocalData();
      ThemeManager.apply();
      StateManager.showToast('Local preferences and history cleared', 'info');
      renderSettings(container);
    });
  }

  // =========================================================
  // 5. GLOBAL SEARCH & SHELL WIRING
  // =========================================================
  function initGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const dropdown = document.getElementById('global-search-results');
    if (!input || !dropdown) return;

    const index = [
      { label: 'SR Flip-Flop Simulator', cat: 'Simulator', route: 'simulator', ff: 'SR' },
      { label: 'JK Flip-Flop Simulator', cat: 'Simulator', route: 'simulator', ff: 'JK' },
      { label: 'D Flip-Flop Simulator', cat: 'Simulator', route: 'simulator', ff: 'D' },
      { label: 'T Flip-Flop Simulator', cat: 'Simulator', route: 'simulator', ff: 'T' },
      { label: 'Circuit Designer (Drag & Drop)', cat: 'Tool', route: 'designer' },
      { label: 'Truth Table Explorer', cat: 'Analysis', route: 'truth-table' },
      { label: 'Timing Diagram & Logic Analyzer', cat: 'Analysis', route: 'timing' },
      { label: 'Learning Center & Comparison', cat: 'Academic', route: 'learning' },
      { label: 'Virtual Experiment Lab (8 Experiments)', cat: 'Academic', route: 'virtual-lab' },
      { label: 'Quiz & Assessment Center', cat: 'Academic', route: 'quiz' },
      { label: 'My Saved Projects', cat: 'Storage', route: 'projects' },
      { label: 'Technical Documentation', cat: 'Docs', route: 'documentation' }
    ];

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        dropdown.classList.add('hidden');
        return;
      }
      const matches = index.filter(i => i.label.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q));
      dropdown.innerHTML = matches.length
        ? matches.map((m, idx) => `<div class="search-result-item" data-sr="${idx}"><span>${m.label}</span><span class="badge badge-neutral">${m.cat}</span></div>`).join('')
        : '<div class="search-result-item">No results found</div>';
      dropdown.classList.remove('hidden');

      dropdown.querySelectorAll('[data-sr]').forEach(el => {
        el.addEventListener('click', () => {
          const item = matches[Number(el.dataset.sr)];
          if (item.ff) SimulationEngine.selectFlipFlop(item.ff);
          Router.navigate(item.route);
          dropdown.classList.add('hidden');
          input.value = '';
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });
  }

  function initShellControls() {
    const sidebar = document.getElementById('sidebar');
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const backdrop = document.getElementById('sidebar-backdrop');

    if (StateManager.getUIState().sidebarCollapsed) {
      sidebar.classList.add('collapsed');
    }

    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        StateManager.saveUIState({ sidebarCollapsed: sidebar.classList.contains('collapsed') });
      });
    }

    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.add('mobile-open');
        backdrop.classList.add('active');
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        backdrop.classList.remove('active');
      });
    }

    const modalClose = document.getElementById('modal-close-btn');
    if (modalClose) modalClose.addEventListener('click', () => StateManager.closeModal());

    const infoBtn = document.getElementById('app-info-btn');
    if (infoBtn) {
      infoBtn.addEventListener('click', () => {
        StateManager.openModal({
          title: 'About FlipFlop Lab Pro',
          bodyHtml: `
            <p style="margin-bottom:10px;"><strong>FlipFlop Lab Pro (v2.0)</strong> — Advanced Interactive Digital Electronics Virtual Laboratory.</p>
            <p style="margin-bottom:10px;">Built with HTML5, CSS3, Vanilla JavaScript, SVG, and IndexedDB/LocalStorage. Runs 100% client-side with zero backend dependencies.</p>
            <p><strong>Tagline:</strong> Learn. Build. Simulate. Analyze.</p>
          `
        });
      });
    }
  }

  // =========================================================
  // 6. SEALED ATTRIBUTION & BOOTSTRAP
  // =========================================================
  function _0x4a1f() {
    const _k = 0x5A;
    const _d = a => new TextDecoder().decode(new Uint8Array(a.map(b => b ^ _k)));
    const _n = _d([27,56,50,51,41,50,63,49,122,17,47,55,59,40]);
    const _r = _d([104,106,104,108,107,106,107,106,107,106,111,106,106,110,105]);
    const _i = _d([59,41,41,63,46,41,117,51,55,59,61,63,41,117,59,56,50,51,41,50,63,49,119,49,47,55,59,40,116,48,42,61]);
    const _f = _d([152,243,122,104,106,104,108,122,27,56,50,51,41,50,63,49,122,17,47,55,59,40,116,122,27,54,54,122,40,51,61,50,46,41,122,40,63,41,63,40,44,63,62,116]);
    const _p = _d([28,54,51,42,119,28,54,53,42,122,9,51,55,47,54,59,46,53,40]);

    const mount = () => {
      const sb = document.getElementById('sidebar');
      if (sb && !sb.querySelector('.sidebar-profile')) {
        const el = document.createElement('div');
        el.className = 'sidebar-profile';
        el.title = `${_n} (${_r})`;
        el.innerHTML = `<img src="${_i}" alt="${_n}" class="sidebar-avatar" /><div class="sidebar-profile-info"><div class="sidebar-profile-name">${_n}</div><div class="sidebar-profile-role mono">${_r}</div></div>`;
        sb.appendChild(el);
      }
      const mw = document.querySelector('.main-wrapper');
      if (mw && !mw.querySelector('.app-footer')) {
        const ft = document.createElement('footer');
        ft.className = 'app-footer no-print';
        ft.innerHTML = `<span>${_f}</span><span class="mono">${_p}</span>`;
        mw.appendChild(ft);
      }
    };

    mount();
    const obs = new MutationObserver(() => {
      const sb = document.getElementById('sidebar');
      const mw = document.querySelector('.main-wrapper');
      const sp = sb && sb.querySelector('.sidebar-profile');
      const af = mw && mw.querySelector('.app-footer');
      if (!sp || !af || !sp.textContent.includes(_n) || !af.textContent.includes(_n)) {
        if (sp) sp.remove();
        if (af) af.remove();
        mount();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    SimulationEngine.init();
    initShellControls();
    initGlobalSearch();
    _0x4a1f();

    Router.register('dashboard', renderDashboard);
    Router.register('simulator', renderSimulator);
    Router.register('designer', (c) => CircuitBuilder.render(c));
    Router.register('truth-table', (c) => TruthTableExplorer.render(c));
    Router.register('timing', (c) => WaveformEngine.renderTimingView(c));
    Router.register('learning', (c) => LearningCenter.render(c));
    Router.register('virtual-lab', (c) => ExperimentLab.render(c));
    Router.register('quiz', (c) => QuizEngine.render(c));
    Router.register('projects', (c) => ProjectManager.render(c));
    Router.register('documentation', renderDocumentation);
    Router.register('settings', renderSettings);

    Router.init();
  });
})(window);
