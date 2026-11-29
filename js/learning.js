(function (global) {
  'use strict';

  const { StateManager, SimulationEngine, CircuitRenderer, FlipFlops } = global.FFLab;

  const LESSONS = [
    {
      id: 'SR',
      title: 'SR Flip-Flop (Set-Reset)',
      intro: 'The SR Flip-Flop is the fundamental 1-bit memory element built from cross-coupled NOR or NAND gates with clock steering.',
      inputDesc: 'S (Set) drives Q to 1; R (Reset) drives Q to 0. Both S=1 and R=1 simultaneously is forbidden.',
      clockDesc: 'When CLK is active, steering gates pass S and R to the cross-coupled latch.',
      outputDesc: 'Q stores the bit and Q̅ is its logical complement (except in the invalid S=1, R=1 state).',
      application: 'Switch debouncing, basic control latches, and state flags.',
      steps: [
        { label: 'Step 1: Initial Reset State', inputs: { S: 0, R: 0 }, action: 'reset', note: 'Start with Q = 0, Q̅ = 1, S = 0, R = 0.' },
        { label: 'Step 2: Apply Set Input (S=1, R=0)', inputs: { S: 1, R: 0 }, action: 'load', note: 'Set S = 1 and R = 0. Output waits for the clock edge.' },
        { label: 'Step 3: Clock Pulse Latches Q = 1', inputs: { S: 1, R: 0 }, action: 'pulse', note: 'Clock edge arrives! Steering gate sets Q = 1 and Q̅ = 0.' },
        { label: 'Step 4: Hold State (S=0, R=0)', inputs: { S: 0, R: 0 }, action: 'pulse', note: 'Return S=0, R=0 and pulse clock. Q remains 1 (Memory Hold).' },
        { label: 'Step 5: Reset State (S=0, R=1)', inputs: { S: 0, R: 1 }, action: 'pulse', note: 'Set R=1 and pulse clock. Q resets back to 0.' }
      ],
      check: { q: 'What happens in a clocked SR Flip-Flop when S=0 and R=0 on a clock edge?', opts: ['Q resets to 0', 'Q holds its previous state', 'Invalid state'], ans: 1 }
    },
    {
      id: 'JK',
      title: 'JK Flip-Flop & Toggle Operation',
      intro: 'The JK Flip-Flop eliminates the SR invalid state by feeding Q and Q̅ back into the input steering gates.',
      inputDesc: 'J acts like Set, K acts like Reset, and J=1, K=1 triggers a Toggle (Q inverts).',
      clockDesc: 'Edge-triggered or Master-Slave clocking prevents continuous oscillation (race-around).',
      outputDesc: 'Q toggles cleanly on each active clock edge when J=1 and K=1.',
      application: 'Binary counters, frequency dividers, and general-purpose state machines.',
      steps: [
        { label: 'Step 1: Reset JK Flip-Flop', inputs: { J: 0, K: 0 }, action: 'reset', note: 'Initialize Q = 0, Q̅ = 1.' },
        { label: 'Step 2: Set via J=1, K=0', inputs: { J: 1, K: 0 }, action: 'pulse', note: 'Pulse clock with J=1, K=0 → Q becomes 1.' },
        { label: 'Step 3: Toggle Mode (J=1, K=1)', inputs: { J: 1, K: 1 }, action: 'pulse', note: 'Both J=1 and K=1! Clock edge toggles Q from 1 to 0.' },
        { label: 'Step 4: Second Toggle', inputs: { J: 1, K: 1 }, action: 'pulse', note: 'Another clock pulse toggles Q from 0 back to 1.' }
      ],
      check: { q: 'When J=1 and K=1 on a clock edge, what does the JK Flip-Flop do?', opts: ['Hold', 'Reset', 'Toggle'], ans: 2 }
    },
    {
      id: 'D',
      title: 'D Flip-Flop (Data / Delay)',
      intro: 'The D Flip-Flop has a single data input D, ensuring Q and Q̅ are always complements with zero invalid states.',
      inputDesc: 'D = 1 stores 1 into Q; D = 0 stores 0 into Q.',
      clockDesc: 'Data is sampled strictly at the active clock edge (rising or falling). Setup & Hold times ensure clean sampling.',
      outputDesc: 'Q(next) = D. Acts as a 1-clock-cycle delay element.',
      application: 'Registers, shift registers, pipeline stages, and RAM cells.',
      steps: [
        { label: 'Step 1: Reset D Flip-Flop', inputs: { D: 0 }, action: 'reset', note: 'Start with Q = 0, D = 0.' },
        { label: 'Step 2: Apply D = 1 (Before Clock)', inputs: { D: 1 }, action: 'load', note: 'D is now 1, but Q stays 0 until the clock edge.' },
        { label: 'Step 3: Active Clock Edge Samples D', inputs: { D: 1 }, action: 'pulse', note: 'Clock edge samples D=1 and stores Q=1.' },
        { label: 'Step 4: Store 0 (D = 0)', inputs: { D: 0 }, action: 'pulse', note: 'D=0 on clock edge updates Q=0.' }
      ],
      check: { q: 'What is the characteristic equation of a D Flip-Flop?', opts: ['Q(next) = D', 'Q(next) = D̅', 'Q(next) = D ⊕ Q'], ans: 0 }
    },
    {
      id: 'T',
      title: 'T Flip-Flop (Toggle & Frequency Division)',
      intro: 'The T Flip-Flop toggles its output whenever T=1 and holds when T=0, making it ideal for binary counters.',
      inputDesc: 'T = 0 holds Q; T = 1 inverts Q on every active clock edge.',
      clockDesc: 'With T = 1, Q completes one full cycle for every two clock cycles (f_out = f_clk / 2).',
      outputDesc: 'Q(next) = T ⊕ Q.',
      application: 'Ripple counters, synchronous counters, and clock frequency dividers.',
      steps: [
        { label: 'Step 1: Initialize T Flip-Flop', inputs: { T: 0 }, action: 'reset', note: 'Start at Q = 0.' },
        { label: 'Step 2: Hold Mode (T = 0)', inputs: { T: 0 }, action: 'pulse', note: 'Clock pulse with T=0 keeps Q = 0.' },
        { label: 'Step 3: Toggle 0 → 1 (T = 1)', inputs: { T: 1 }, action: 'pulse', note: 'First pulse with T=1 toggles Q to 1.' },
        { label: 'Step 4: Toggle 1 → 0 (T = 1)', inputs: { T: 1 }, action: 'pulse', note: 'Second pulse with T=1 toggles Q back to 0 (1/2 frequency).' }
      ],
      check: { q: 'If a 10 kHz clock drives a T Flip-Flop with T=1, what is the output frequency at Q?', opts: ['20 kHz', '10 kHz', '5 kHz'], ans: 2 }
    }
  ];

  const LearningCenter = {
    activeTab: 'guided', // 'guided' | 'compare'
    lessonIdx: 0,
    stepIdx: 0,
    autoTimer: null,

    render(container) {
      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Learning Center</h1>
            <p class="view-subtitle">Step-by-step guided lessons with interactive "Show Me How It Works" demonstrations and Flip-Flop comparison.</p>
          </div>
          <div class="tabs" style="margin-bottom:0;border-bottom:none;">
            <button class="tab-btn ${this.activeTab === 'guided' ? 'active' : ''}" data-learn-tab="guided">Guided Lessons</button>
            <button class="tab-btn ${this.activeTab === 'compare' ? 'active' : ''}" data-learn-tab="compare">Flip-Flop Comparison</button>
          </div>
        </div>
        <div id="learning-body"></div>
      `;

      container.querySelectorAll('[data-learn-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.stopDemo();
          this.activeTab = btn.dataset.learnTab;
          this.render(container);
        });
      });

      const body = container.querySelector('#learning-body');
      if (this.activeTab === 'compare') {
        this.renderComparison(body);
      } else {
        this.renderLesson(body);
      }
    },

    renderLesson(container) {
      const lesson = LESSONS[this.lessonIdx];
      const model = FlipFlops[lesson.id];

      container.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
          ${LESSONS.map((l, idx) => `
            <button class="btn btn-sm ${idx === this.lessonIdx ? 'btn-primary' : 'btn-secondary'}" data-lesson-idx="${idx}">${l.id} Flip-Flop</button>
          `).join('')}
        </div>

        <div class="analyzer-grid">
          <div class="card">
            <div class="card-header">
              <span class="card-title">${lesson.title}</span>
              <button id="learn-show-me" class="btn btn-primary btn-sm">Show Me How It Works</button>
            </div>

            <div id="learn-svg-wrap" class="circuit-svg-container" style="height:340px;border-radius:8px;border:1px solid var(--border-subtle);margin-bottom:14px;"></div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
              <div style="display:flex;gap:6px;">
                <button id="learn-prev" class="btn btn-secondary btn-sm">← Prev</button>
                <button id="learn-next" class="btn btn-secondary btn-sm">Next →</button>
                <button id="learn-pause" class="btn btn-secondary btn-sm">Pause</button>
                <button id="learn-replay" class="btn btn-secondary btn-sm">Replay</button>
              </div>
              <span id="learn-step-badge" class="badge badge-accent">Step ${this.stepIdx + 1} / ${lesson.steps.length}</span>
            </div>

            <div id="learn-step-note" class="sim-explanation-box"></div>
          </div>

          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="card">
              <h3 style="margin-bottom:10px;">Concept &amp; Theory</h3>
              <p style="margin-bottom:8px;">${lesson.intro}</p>
              <div style="font-size:0.85rem;display:flex;flex-direction:column;gap:6px;">
                <div><strong>Inputs:</strong> ${lesson.inputDesc}</div>
                <div><strong>Clock:</strong> ${lesson.clockDesc}</div>
                <div><strong>Outputs:</strong> ${lesson.outputDesc}</div>
                <div><strong>Equation:</strong> <code class="mono">${model.equation}</code></div>
                <div><strong>Applications:</strong> ${lesson.application}</div>
              </div>
            </div>

            <div class="card">
              <h3 style="margin-bottom:10px;">Quick Knowledge Check</h3>
              <p style="font-size:0.88rem;margin-bottom:10px;">${lesson.check.q}</p>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${lesson.check.opts.map((o, idx) => `
                  <button class="btn btn-outline btn-sm" style="justify-content:flex-start;" data-check-opt="${idx}">${o}</button>
                `).join('')}
              </div>
              <div id="learn-check-feedback" style="margin-top:8px;font-size:0.85rem;"></div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-lesson-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.stopDemo();
          this.lessonIdx = Number(btn.dataset.lessonIdx);
          this.stepIdx = 0;
          this.renderLesson(container);
        });
      });

      container.querySelector('#learn-show-me').addEventListener('click', () => this.startDemo(container));
      container.querySelector('#learn-prev').addEventListener('click', () => {
        this.stopDemo();
        this.stepIdx = Math.max(0, this.stepIdx - 1);
        this.applyStep(container);
      });
      container.querySelector('#learn-next').addEventListener('click', () => {
        this.stopDemo();
        this.stepIdx = Math.min(lesson.steps.length - 1, this.stepIdx + 1);
        this.applyStep(container);
      });
      container.querySelector('#learn-pause').addEventListener('click', () => this.stopDemo());
      container.querySelector('#learn-replay').addEventListener('click', () => {
        this.stepIdx = 0;
        this.startDemo(container);
      });

      container.querySelectorAll('[data-check-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.dataset.checkOpt);
          const fb = container.querySelector('#learn-check-feedback');
          if (chosen === lesson.check.ans) {
            fb.innerHTML = '<span class="text-high"><strong>Correct!</strong> Well done.</span>';
          } else {
            fb.innerHTML = `<span class="text-invalid"><strong>Not quite.</strong> Correct answer: ${lesson.check.opts[lesson.check.ans]}</span>`;
          }
        });
      });

      SimulationEngine.selectFlipFlop(lesson.id, true);
      this.applyStep(container);
    },

    applyStep(container) {
      const lesson = LESSONS[this.lessonIdx];
      const step = lesson.steps[this.stepIdx];
      if (!step) return;

      if (step.action === 'reset') {
        SimulationEngine.reset(true);
      } else if (step.action === 'load') {
        SimulationEngine.loadInputs(step.inputs);
      } else if (step.action === 'pulse') {
        SimulationEngine.loadInputs(step.inputs);
        SimulationEngine.pulseClock();
      }

      const svgWrap = container.querySelector('#learn-svg-wrap');
      const snap = SimulationEngine.getSnapshot();
      CircuitRenderer.renderFlipFlop(svgWrap, snap);
      CircuitRenderer.triggerPropagationAnimation(svgWrap);

      const badge = container.querySelector('#learn-step-badge');
      const note = container.querySelector('#learn-step-note');
      if (badge) badge.textContent = `Step ${this.stepIdx + 1} / ${lesson.steps.length}`;
      if (note) note.innerHTML = `<strong>${step.label}:</strong> ${step.note}`;
    },

    startDemo(container) {
      this.stopDemo();
      const lesson = LESSONS[this.lessonIdx];
      this.applyStep(container);
      this.autoTimer = setInterval(() => {
        if (this.stepIdx < lesson.steps.length - 1) {
          this.stepIdx += 1;
          this.applyStep(container);
        } else {
          this.stopDemo();
          StateManager.showToast('Guided demonstration complete!', 'success', 2200);
        }
      }, 2200);
    },

    stopDemo() {
      if (this.autoTimer) {
        clearInterval(this.autoTimer);
        this.autoTimer = null;
      }
    },

    renderComparison(container) {
      container.innerHTML = `
        <div class="card">
          <h3 style="margin-bottom:12px;">Flip-Flop Feature Comparison</h3>
          <div class="table-wrap" style="margin-bottom:20px;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>SR Flip-Flop</th>
                  <th>JK Flip-Flop</th>
                  <th>D Flip-Flop</th>
                  <th>T Flip-Flop</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Inputs</strong></td><td class="mono">S, R, CLK</td><td class="mono">J, K, CLK</td><td class="mono">D, CLK</td><td class="mono">T, CLK</td></tr>
                <tr><td><strong>Hold State</strong></td><td>Yes (0, 0)</td><td>Yes (0, 0)</td><td>Via D = Q</td><td>Yes (T = 0)</td></tr>
                <tr><td><strong>Set (Q=1)</strong></td><td>Yes (1, 0)</td><td>Yes (1, 0)</td><td>Yes (D = 1)</td><td>Via Toggle</td></tr>
                <tr><td><strong>Reset (Q=0)</strong></td><td>Yes (0, 1)</td><td>Yes (0, 1)</td><td>Yes (D = 0)</td><td>Via Toggle</td></tr>
                <tr><td><strong>Toggle</strong></td><td>No</td><td>Yes (1, 1)</td><td>No</td><td>Yes (T = 1)</td></tr>
                <tr><td><strong>Invalid State</strong></td><td class="text-invalid">Yes (1, 1)</td><td class="text-high">None</td><td class="text-high">None</td><td class="text-high">None</td></tr>
                <tr><td><strong>Characteristic Eq.</strong></td><td class="mono">Q+ = S + R̅Q</td><td class="mono">Q+ = JQ̅ + K̅Q</td><td class="mono">Q+ = D</td><td class="mono">Q+ = T ⊕ Q</td></tr>
                <tr><td><strong>Main Use</strong></td><td>Basic memory</td><td>Flexible control</td><td>Data storage / Registers</td><td>Counters / Dividers</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
  };

  global.FFLab.LearningCenter = LearningCenter;
})(window);
