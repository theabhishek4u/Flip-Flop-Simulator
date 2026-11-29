(function (global) {
  'use strict';

  const { StateManager, SimulationEngine, FlipFlops } = global.FFLab;

  const WaveformEngine = {
    zoomStepWidth: 48,
    selectedEventId: null,

    getSignalsForType(type) {
      const model = FlipFlops[type] || FlipFlops.SR;
      return ['CLK', ...model.inputs, 'Q', 'QBar'];
    },

    buildWaveformSVG(history, type, stepWidth = 48) {
      const filtered = history.filter(e => e.type === type);
      const signals = this.getSignalsForType(type);
      const rowHeight = 46;
      const leftMargin = 70;
      const topMargin = 28;
      const count = Math.max(filtered.length, 1);
      const width = Math.max(680, leftMargin + count * stepWidth + 40);
      const height = topMargin + signals.length * rowHeight + 24;

      let gridLines = '';
      let timeLabels = '';
      for (let i = 0; i < count; i++) {
        const x = leftMargin + i * stepWidth;
        const evt = filtered[i];
        const isEdge = evt && evt.kind === 'clock-edge';
        gridLines += `<line x1="${x}" y1="${topMargin}" x2="${x}" y2="${height - 20}" stroke="${isEdge ? 'var(--accent-primary)' : 'var(--border-subtle)'}" stroke-dasharray="${isEdge ? '3 3' : 'none'}" stroke-width="${isEdge ? 1.5 : 1}"/>`;
        timeLabels += `<text x="${x + stepWidth / 2}" y="18" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">t${evt ? evt.id : i}</text>`;
      }

      let traces = '';
      signals.forEach((sig, sIdx) => {
        const yBase = topMargin + sIdx * rowHeight;
        const yHigh = yBase + 10;
        const yLow = yBase + 34;
        const yMid = yBase + 22;
        const label = sig === 'QBar' ? 'Q̅' : sig;

        traces += `<text x="12" y="${yMid + 4}" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">${label}</text>`;
        traces += `<line x1="${leftMargin}" y1="${yBase + rowHeight}" x2="${width}" y2="${yBase + rowHeight}" stroke="var(--border-subtle)" stroke-width="1"/>`;

        if (filtered.length === 0) return;

        let pathD = '';
        let prevY = null;
        filtered.forEach((evt, i) => {
          const x0 = leftMargin + i * stepWidth;
          const x1 = x0 + stepWidth;
          let val;
          if (sig === 'CLK') val = evt.clock;
          else if (sig === 'Q') val = evt.Q;
          else if (sig === 'QBar') val = evt.QBar;
          else val = evt.inputs[sig];

          const y = val === 1 ? yHigh : (val === 0 ? yLow : yMid);
          if (i === 0) {
            pathD += `M ${x0} ${y} L ${x1} ${y}`;
          } else {
            if (prevY !== y) {
              pathD += ` L ${x0} ${y}`;
            }
            pathD += ` L ${x1} ${y}`;
          }
          prevY = y;
        });

        const strokeCol = sig === 'CLK' ? 'var(--sig-clock)' : (sig === 'Q' || sig === 'QBar' ? 'var(--sig-high)' : 'var(--accent-primary)');
        traces += `<path d="${pathD}" fill="none" stroke="${strokeCol}" stroke-width="2.2"/>`;
      });

      // Clickable event hit columns
      let hitCols = '';
      filtered.forEach((evt, i) => {
        const x = leftMargin + i * stepWidth;
        const isSelected = evt.id === this.selectedEventId;
        hitCols += `<rect class="wf-event-col" data-evt-id="${evt.id}" x="${x}" y="${topMargin}" width="${stepWidth}" height="${height - topMargin - 20}" fill="${isSelected ? 'var(--accent-primary-soft)' : 'transparent'}" style="cursor:pointer;"/>`;
      });

      return `
        <svg id="waveform-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
          ${gridLines}
          ${timeLabels}
          ${traces}
          ${hitCols}
        </svg>
      `;
    },

    renderTimingView(container) {
      const type = SimulationEngine.activeType;
      const history = SimulationEngine.history;

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Timing Diagram &amp; Logic Analyzer</h1>
            <p class="view-subtitle">Real-time digital waveforms and event transition logs generated directly from simulation history.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="wf-zoom-out" class="btn btn-secondary btn-sm">Zoom -</button>
            <button id="wf-zoom-in" class="btn btn-secondary btn-sm">Zoom +</button>
            <button id="wf-pause-btn" class="btn btn-secondary btn-sm">${SimulationEngine.capturePaused ? 'Resume Capture' : 'Pause Capture'}</button>
            <button id="wf-clear-btn" class="btn btn-secondary btn-sm">Clear History</button>
            <button id="wf-export-svg" class="btn btn-primary btn-sm">Export SVG</button>
            <button id="wf-export-png" class="btn btn-outline btn-sm">Export PNG</button>
          </div>
        </div>

        <div class="analyzer-grid">
          <div class="card">
            <div class="card-header">
              <span class="card-title">${type} Flip-Flop Timing Waveform (${history.filter(e => e.type === type).length} events)</span>
              <span class="badge badge-accent">Click any column to inspect</span>
            </div>
            <div id="wf-scroll-wrap" class="waveform-container"></div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Event Inspector</span>
            </div>
            <div id="wf-inspector" class="event-inspector">
              Select a waveform column to inspect input values, clock edge, state transition, and operation explanation.
            </div>
          </div>
        </div>

        <div class="card" style="margin-top:16px;">
          <div class="card-header">
            <span class="card-title">Logic Analyzer — Chronological Event Log</span>
            <button id="la-export-csv" class="btn btn-secondary btn-sm">Export Log CSV</button>
          </div>
          <div id="la-table-wrap" class="table-wrap"></div>
        </div>
      `;

      const updateWaveform = () => {
        const wrap = container.querySelector('#wf-scroll-wrap');
        if (!wrap) return;
        wrap.innerHTML = this.buildWaveformSVG(SimulationEngine.history, SimulationEngine.activeType, this.zoomStepWidth);
        wrap.querySelectorAll('.wf-event-col').forEach(col => {
          col.addEventListener('click', () => {
            this.selectedEventId = Number(col.dataset.evtId);
            updateWaveform();
            this.renderInspector(container.querySelector('#wf-inspector'), this.selectedEventId);
          });
        });
        if (global.FFLab.LogicAnalyzer) {
          global.FFLab.LogicAnalyzer.renderTable(container.querySelector('#la-table-wrap'));
        }
      };

      container.querySelector('#wf-zoom-in').addEventListener('click', () => {
        this.zoomStepWidth = Math.min(96, this.zoomStepWidth + 12);
        updateWaveform();
      });
      container.querySelector('#wf-zoom-out').addEventListener('click', () => {
        this.zoomStepWidth = Math.max(24, this.zoomStepWidth - 12);
        updateWaveform();
      });
      container.querySelector('#wf-pause-btn').addEventListener('click', (e) => {
        SimulationEngine.capturePaused = !SimulationEngine.capturePaused;
        e.target.textContent = SimulationEngine.capturePaused ? 'Resume Capture' : 'Pause Capture';
      });
      container.querySelector('#wf-clear-btn').addEventListener('click', () => {
        SimulationEngine.clearHistory();
        this.selectedEventId = null;
        updateWaveform();
      });
      container.querySelector('#wf-export-svg').addEventListener('click', () => this.exportSVG());
      container.querySelector('#wf-export-png').addEventListener('click', () => this.exportPNG());
      container.querySelector('#la-export-csv').addEventListener('click', () => {
        if (global.FFLab.LogicAnalyzer) global.FFLab.LogicAnalyzer.exportCSV();
      });

      updateWaveform();
    },

    renderInspector(el, eventId) {
      if (!el) return;
      const evt = SimulationEngine.history.find(e => e.id === eventId);
      if (!evt) return;
      const inputsStr = Object.entries(evt.inputs).map(([k, v]) => `${k}=${v}`).join(', ');
      el.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div class="output-metric"><span>Event Time</span><strong class="mono">t${evt.id}</strong></div>
          <div class="output-metric"><span>Inputs</span><strong class="mono">${inputsStr}</strong></div>
          <div class="output-metric"><span>Clock / Edge</span><strong class="mono">CLK=${evt.clock} (${evt.edge || 'none'})</strong></div>
          <div class="output-metric"><span>State Transition</span><strong class="mono">${evt.prevQ} → ${evt.Q}</strong></div>
          <div class="output-metric"><span>Operation</span><strong>${StateManager.escapeHtml(evt.operation)}</strong></div>
          <p style="margin-top:6px;">${StateManager.escapeHtml(evt.explanation)}</p>
        </div>
      `;
    },

    exportSVG() {
      const svg = document.getElementById('waveform-svg');
      if (!svg) return;
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(svg);
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `waveform_${SimulationEngine.activeType}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    },

    exportPNG() {
      const svg = document.getElementById('waveform-svg');
      if (!svg) return;
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(svg);
      const img = new Image();
      const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = svg.width.baseVal.value || 800;
        canvas.height = svg.height.baseVal.value || 300;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--canvas-bg') || '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `waveform_${SimulationEngine.activeType}.png`;
        a.click();
      };
      img.src = url;
    }
  };

  global.FFLab.WaveformEngine = WaveformEngine;
})(window);
