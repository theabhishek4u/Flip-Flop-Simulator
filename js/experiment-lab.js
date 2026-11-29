(function (global) {
  'use strict';

  const { StateManager, SimulationEngine, CircuitRenderer } = global.FFLab;

  const EXPERIMENTS = [
    {
      id: 'exp1',
      title: 'Experiment 1: SR Flip-Flop Verification',
      ffType: 'SR',
      topology: 'nor',
      aim: 'To verify the truth table and forbidden state behavior of a clocked SR Flip-Flop.',
      components: ['Clocked SR Flip-Flop (NOR/NAND)', 'S & R Input Switches', 'Clock Pulse Generator', 'Q & Q̅ Output Indicators'],
      theory: 'An SR Flip-Flop sets Q=1 when S=1, R=0; resets Q=0 when S=0, R=1; holds previous Q when S=0, R=0; and enters a forbidden state when S=1, R=1.',
      procedure: [
        'Reset the circuit to Q=0, Q̅=1.',
        'Set S=1, R=0 and apply a clock pulse. Record Q and Q̅.',
        'Set S=0, R=0 and apply a clock pulse to verify Hold.',
        'Set S=0, R=1 and apply a clock pulse to verify Reset.',
        'Test S=1, R=1 and observe the invalid state warning.'
      ],
      viva: [
        'Why is S=1, R=1 called a forbidden state?',
        'What is the characteristic equation of an SR Flip-Flop?'
      ]
    },
    {
      id: 'exp2',
      title: 'Experiment 2: JK Flip-Flop Verification',
      ffType: 'JK',
      topology: 'edge',
      aim: 'To verify Hold, Reset, Set, and Toggle operations of an edge-triggered JK Flip-Flop.',
      components: ['Edge-Triggered JK Flip-Flop', 'J & K Switches', 'Clock Generator', 'Logic Indicators'],
      theory: 'JK Flip-Flop resolves the SR invalid state by toggling Q when J=1 and K=1 on an active clock edge.',
      procedure: [
        'Initialize Q=0.',
        'Apply J=1, K=0 and pulse clock → Verify Set.',
        'Apply J=0, K=0 and pulse clock → Verify Hold.',
        'Apply J=0, K=1 and pulse clock → Verify Reset.',
        'Apply J=1, K=1 and pulse clock twice → Verify Toggle.'
      ],
      viva: ['How does JK eliminate the SR invalid state?', 'What is the race-around condition?']
    },
    {
      id: 'exp3',
      title: 'Experiment 3: D Flip-Flop Verification',
      ffType: 'D',
      topology: 'edge',
      aim: 'To verify data storage and edge-triggered sampling of a D Flip-Flop.',
      components: ['D Flip-Flop', 'D Input Switch', 'Clock Generator', 'Q & Q̅ Indicators'],
      theory: 'The D Flip-Flop transfers input D to output Q only on the active clock edge: Q(next) = D.',
      procedure: [
        'Set D=1 without pulsing clock. Observe Q does not change.',
        'Trigger a clock pulse. Observe Q=1.',
        'Set D=0 and trigger a clock pulse. Observe Q=0.'
      ],
      viva: ['Why is the D Flip-Flop called a Delay Flip-Flop?', 'Define Setup Time and Hold Time.']
    },
    {
      id: 'exp4',
      title: 'Experiment 4: T Flip-Flop Verification',
      ffType: 'T',
      topology: 'edge',
      aim: 'To verify Hold (T=0) and Toggle (T=1) behavior of a T Flip-Flop.',
      components: ['T Flip-Flop', 'T Input Switch', 'Clock Generator'],
      theory: 'When T=0, Q holds its state. When T=1, Q inverts on each active clock edge.',
      procedure: [
        'Set T=0 and pulse clock. Observe Hold.',
        'Set T=1 and pulse clock 4 times. Record each state transition.'
      ],
      viva: ['How can a T Flip-Flop be constructed from a JK Flip-Flop?']
    },
    {
      id: 'exp5',
      title: 'Experiment 5: Master-Slave JK Operation',
      ffType: 'JK',
      topology: 'master-slave',
      aim: 'To observe two-stage Master sampling (rising edge) and Slave transfer (falling edge) to eliminate race-around.',
      components: ['Master-Slave JK Flip-Flop', 'J, K Switches', 'Manual Clock Step'],
      theory: 'Master samples inputs when CLK=1 while Slave is isolated. On CLK=0, Slave copies Master.',
      procedure: [
        'Set J=1, K=1.',
        'Step clock to HIGH (rising edge) and observe Master Q changing while Slave Q holds.',
        'Step clock to LOW (falling edge) and observe Slave Q updating.'
      ],
      viva: ['Why does Master-Slave prevent race-around?']
    },
    {
      id: 'exp6',
      title: 'Experiment 6: Frequency Division Using T Flip-Flop',
      ffType: 'T',
      topology: 'edge',
      aim: 'To demonstrate divide-by-2 frequency division using a T Flip-Flop with T=1.',
      components: ['T Flip-Flop', 'T=1 Constant', 'Clock Pulse Generator'],
      theory: 'Two clock pulses are required for Q to complete one full 0 → 1 → 0 cycle, halving the clock frequency.',
      procedure: [
        'Set T=1.',
        'Apply 4 consecutive clock pulses and record Q after each pulse.'
      ],
      viva: ['How many T Flip-Flops are needed to divide frequency by 8?']
    },
    {
      id: 'exp7',
      title: 'Experiment 7: Data Storage Using D Flip-Flop',
      ffType: 'D',
      topology: 'edge',
      aim: 'To demonstrate 1-bit static data retention across clock cycles.',
      components: ['D Flip-Flop', 'D Switch', 'Clock Generator'],
      theory: 'Once latched on a clock edge, Q retains the stored bit even if D changes afterward.',
      procedure: [
        'Set D=1 and pulse clock to store 1.',
        'Change D=0 without pulsing clock; verify Q remains 1.'
      ],
      viva: ['Where are D Flip-Flops used in CPU architecture?']
    },
    {
      id: 'exp8',
      title: 'Experiment 8: Basic Register Demonstration',
      ffType: 'D',
      topology: 'edge',
      aim: 'To understand how multiple D Flip-Flops share a common clock to form a parallel register.',
      components: ['D Flip-Flop Array', 'Common Clock', 'Data Inputs'],
      theory: 'A 4-bit register uses 4 D Flip-Flops sharing a single clock line to latch a 4-bit word simultaneously.',
      procedure: [
        'Simulate latching individual bits (1, 0, 1, 1) with D Flip-Flop.',
        'Record each latched bit in the observation table.'
      ],
      viva: ['What is the difference between a SIPO and PIPO register?']
    }
  ];

  const ExperimentLab = {
    selectedExpId: 'exp1',
    observations: [],

    render(container) {
      const exp = EXPERIMENTS.find(e => e.id === this.selectedExpId) || EXPERIMENTS[0];
      const completedMap = StateManager.getCompletedExperiments();
      const isDone = Boolean(completedMap[exp.id]);

      SimulationEngine.selectFlipFlop(exp.ffType, true);
      SimulationEngine.setTopology(exp.topology);

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Virtual Experiment Lab</h1>
            <p class="view-subtitle">Perform guided academic experiments, record real simulation observations, and generate lab reports.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select id="lab-exp-select" class="select" style="width:auto;">
              ${EXPERIMENTS.map(e => `<option value="${e.id}" ${e.id === exp.id ? 'selected' : ''}>${e.title} ${completedMap[e.id] ? '✓' : ''}</option>`).join('')}
            </select>
            <button id="lab-report-btn" class="btn btn-primary btn-sm">Generate Lab Report</button>
          </div>
        </div>

        <div class="analyzer-grid">
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="card">
              <div class="card-header">
                <span class="card-title">${exp.title}</span>
                <span class="badge ${isDone ? 'badge-high' : 'badge-neutral'}">${isDone ? 'Completed' : 'In Progress'}</span>
              </div>
              <p style="margin-bottom:8px;"><strong>Aim:</strong> ${exp.aim}</p>
              <p style="margin-bottom:8px;"><strong>Theory:</strong> ${exp.theory}</p>
              <div style="margin-bottom:8px;"><strong>Required Components:</strong> ${exp.components.join(', ')}</div>
              <div>
                <strong>Procedure:</strong>
                <ol style="padding-left:18px;list-style:decimal;font-size:0.875rem;color:var(--text-secondary);margin-top:4px;">
                  ${exp.procedure.map(p => `<li>${p}</li>`).join('')}
                </ol>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <span class="card-title">Interactive Experiment Workbench</span>
                <div style="display:flex;gap:6px;">
                  <button id="lab-pulse-btn" class="btn btn-primary btn-sm">Clock Pulse</button>
                  <button id="lab-record-btn" class="btn btn-secondary btn-sm">Record Observation</button>
                </div>
              </div>
              <div id="lab-controls" style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px;"></div>
              <div id="lab-svg-wrap" class="circuit-svg-container" style="height:300px;border-radius:8px;border:1px solid var(--border-subtle);"></div>
              <div id="lab-sim-note" class="sim-explanation-box" style="margin-top:10px;"></div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="card">
              <div class="card-header">
                <span class="card-title">Observation Table (${this.observations.length})</span>
                <button id="lab-clear-obs" class="btn btn-secondary btn-sm">Clear</button>
              </div>
              <div id="lab-obs-table" class="table-wrap"></div>
              <div style="margin-top:12px;display:flex;gap:8px;">
                <button id="lab-complete-btn" class="btn btn-primary btn-sm" style="flex:1;">Mark Experiment Complete</button>
              </div>
            </div>

            <div class="card">
              <h3 style="margin-bottom:8px;">Viva Questions</h3>
              <ul style="font-size:0.85rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:6px;">
                ${exp.viva.map((v, i) => `<li><strong>Q${i + 1}:</strong> ${v}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      `;

      const refreshWorkbench = () => {
        const snap = SimulationEngine.getSnapshot();
        const ctrlWrap = container.querySelector('#lab-controls');
        ctrlWrap.innerHTML = Object.entries(snap.inputs).map(([k, v]) => `
          <label class="logic-switch">
            <span class="mono" style="font-weight:700;">${k} = ${v}</span>
            <span class="logic-switch-track ${v === 1 ? 'on' : ''}" data-lab-in="${k}">
              <span class="logic-switch-thumb"></span>
            </span>
          </label>
        `).join('');

        ctrlWrap.querySelectorAll('[data-lab-in]').forEach(el => {
          el.addEventListener('click', () => {
            const key = el.dataset.labIn;
            SimulationEngine.setInput(key, SimulationEngine.inputs[key] === 1 ? 0 : 1);
            refreshWorkbench();
          });
        });

        const svgWrap = container.querySelector('#lab-svg-wrap');
        CircuitRenderer.renderFlipFlop(svgWrap, snap);
        container.querySelector('#lab-sim-note').textContent = snap.explanation;
        this.renderObsTable(container.querySelector('#lab-obs-table'));
      };

      container.querySelector('#lab-exp-select').addEventListener('change', (e) => {
        this.selectedExpId = e.target.value;
        this.observations = [];
        this.render(container);
      });

      container.querySelector('#lab-pulse-btn').addEventListener('click', () => {
        SimulationEngine.pulseClock();
        refreshWorkbench();
        CircuitRenderer.triggerPropagationAnimation(container.querySelector('#lab-svg-wrap'));
      });

      container.querySelector('#lab-record-btn').addEventListener('click', () => {
        const snap = SimulationEngine.getSnapshot();
        this.observations.push({
          step: this.observations.length + 1,
          inputs: Object.entries(snap.inputs).map(([k, v]) => `${k}=${v}`).join(', '),
          Q: snap.state.Q,
          QBar: snap.state.QBar,
          op: snap.lastOperation
        });
        this.renderObsTable(container.querySelector('#lab-obs-table'));
        StateManager.showToast('Observation recorded from live simulation', 'success', 1800);
      });

      container.querySelector('#lab-clear-obs').addEventListener('click', () => {
        this.observations = [];
        this.renderObsTable(container.querySelector('#lab-obs-table'));
      });

      container.querySelector('#lab-complete-btn').addEventListener('click', () => {
        if (this.observations.length === 0) {
          StateManager.showToast('Record at least one simulation observation first.', 'warning');
          return;
        }
        StateManager.saveExperimentRecord(exp.id, {
          title: exp.title,
          observations: this.observations.slice(),
          completed: true
        });
        StateManager.showToast(`${exp.title} marked as completed!`, 'success');
        this.render(container);
      });

      container.querySelector('#lab-report-btn').addEventListener('click', () => {
        if (global.FFLab.ReportGenerator) {
          global.FFLab.ReportGenerator.openReportModal(exp, this.observations);
        }
      });

      refreshWorkbench();
    },

    renderObsTable(el) {
      if (!el) return;
      if (this.observations.length === 0) {
        el.innerHTML = '<div style="padding:12px;font-size:0.82rem;color:var(--text-muted);">No observations recorded yet.</div>';
        return;
      }
      el.innerHTML = `
        <table class="data-table">
          <thead><tr><th>#</th><th>Inputs</th><th>Q</th><th>Q̅</th><th>Operation</th></tr></thead>
          <tbody>
            ${this.observations.map(o => `
              <tr>
                <td class="mono">${o.step}</td>
                <td class="mono">${o.inputs}</td>
                <td class="mono">${o.Q}</td>
                <td class="mono">${o.QBar}</td>
                <td>${StateManager.escapeHtml(o.op)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  };

  global.FFLab.ExperimentLab = ExperimentLab;
})(window);
