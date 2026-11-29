(function (global) {
  'use strict';

  const { StateManager } = global.FFLab;

  const COMPONENT_DATASHEETS = {
    AND: {
      name: 'AND Gate',
      symbol: 'Y = A · B',
      description: 'Outputs HIGH (1) only when all inputs are HIGH (1). Used as clock-steering enable gate in SR/D latches.',
      inputs: ['A', 'B'],
      outputs: ['Y'],
      truthTable: [['0', '0', '0'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '1']],
      applications: 'Clock gating, enable logic, address decoding.'
    },
    NAND: {
      name: 'NAND Gate',
      symbol: 'Y = (A · B)̅',
      description: 'Universal gate. Outputs LOW (0) only when all inputs are HIGH (1). Forms the core of active-low latches.',
      inputs: ['A', 'B'],
      outputs: ['Y'],
      truthTable: [['0', '0', '1'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']],
      applications: 'Cross-coupled latches, universal combinational & sequential logic.'
    },
    NOR: {
      name: 'NOR Gate',
      symbol: 'Y = (A + B)̅',
      description: 'Universal gate. Outputs HIGH (1) only when all inputs are LOW (0). Forms the core of active-high SR latches.',
      inputs: ['A', 'B'],
      outputs: ['Y'],
      truthTable: [['0', '0', '1'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '0']],
      applications: 'Cross-coupled SR latches, reset priority circuits.'
    },
    NOT: {
      name: 'NOT Gate (Inverter)',
      symbol: 'Y = A̅',
      description: 'Inverts the input logic level. Used in D Flip-Flops to derive K/R from D and in Master-Slave clocks.',
      inputs: ['A'],
      outputs: ['Y'],
      truthTable: [['0', '1'], ['1', '0']],
      applications: 'Complementary signal generation, clock inversion.'
    },
    XOR: {
      name: 'XOR Gate',
      symbol: 'Y = A ⊕ B',
      description: 'Outputs HIGH when inputs differ. Used in T Flip-Flops to implement Q(next) = T ⊕ Q.',
      inputs: ['A', 'B'],
      outputs: ['Y'],
      truthTable: [['0', '0', '0'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']],
      applications: 'Toggle logic, parity checking, binary adders.'
    }
  };

  function sigClass(val) {
    if (val === 1 || val === '1') return 'sig-1';
    if (val === 0 || val === '0') return 'sig-0';
    if (val === 'Z') return 'sig-Z';
    return 'sig-X';
  }

  function sigColor(val) {
    if (val === 1 || val === '1') return 'var(--sig-high)';
    if (val === 0 || val === '0') return 'var(--sig-low)';
    if (val === 'Z') return 'var(--sig-z)';
    return 'var(--sig-unknown)';
  }

  function gateSvgPath(type, x, y) {
    // Standard 56x40 gate centered around (x, y)
    switch (type) {
      case 'AND':
        return `<path class="gate-body" d="M ${x} ${y - 20} L ${x + 28} ${y - 20} A 20 20 0 0 1 ${x + 28} ${y + 20} L ${x} ${y + 20} Z"/>`;
      case 'NAND':
        return `<path class="gate-body" d="M ${x} ${y - 20} L ${x + 24} ${y - 20} A 20 20 0 0 1 ${x + 24} ${y + 20} L ${x} ${y + 20} Z"/>
                <circle class="gate-body" cx="${x + 49}" cy="${y}" r="5"/>`;
      case 'NOR':
        return `<path class="gate-body" d="M ${x} ${y - 20} Q ${x + 12} ${y} ${x} ${y + 20} Q ${x + 30} ${y + 20} ${x + 44} ${y} Q ${x + 30} ${y - 20} ${x} ${y - 20} Z"/>
                <circle class="gate-body" cx="${x + 49}" cy="${y}" r="5"/>`;
      case 'OR':
        return `<path class="gate-body" d="M ${x} ${y - 20} Q ${x + 12} ${y} ${x} ${y + 20} Q ${x + 30} ${y + 20} ${x + 46} ${y} Q ${x + 30} ${y - 20} ${x} ${y - 20} Z"/>`;
      case 'XOR':
        return `<path class="gate-body" fill="none" d="M ${x - 6} ${y - 20} Q ${x + 6} ${y} ${x - 6} ${y + 20}"/>
                <path class="gate-body" d="M ${x} ${y - 20} Q ${x + 12} ${y} ${x} ${y + 20} Q ${x + 30} ${y + 20} ${x + 46} ${y} Q ${x + 30} ${y - 20} ${x} ${y - 20} Z"/>`;
      case 'NOT':
        return `<polygon class="gate-body" points="${x},${y - 16} ${x + 32},${y} ${x},${y + 16}"/>
                <circle class="gate-body" cx="${x + 37}" cy="${y}" r="5"/>`;
      default:
        return `<rect class="gate-body" x="${x}" y="${y - 20}" width="46" height="40" rx="4"/>`;
    }
  }

  const CircuitRenderer = {
    zoom: 1,
    animationPlaying: true,
    animationSpeed: 1,
    lastPropagateTimeout: null,

    renderFlipFlop(container, snapshot) {
      if (!container) return;
      const { type, topology, inputs, state, clockValue } = snapshot;
      const Q = state.Q;
      const QBar = state.QBar;

      let innerSvg = '';
      if (type === 'SR') {
        innerSvg = this.buildSRDiagram(topology, inputs, clockValue, Q, QBar);
      } else if (type === 'JK') {
        innerSvg = topology === 'master-slave'
          ? this.buildMasterSlaveJKDiagram(inputs, clockValue, state)
          : this.buildJKDiagram(inputs, clockValue, Q, QBar);
      } else if (type === 'D') {
        innerSvg = this.buildDDiagram(inputs, clockValue, Q, QBar);
      } else if (type === 'T') {
        innerSvg = this.buildTDiagram(inputs, clockValue, Q, QBar);
      }

      container.innerHTML = `
        <svg id="sim-circuit-svg" viewBox="0 0 760 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${type} Flip-Flop Interactive Circuit Diagram">
          <g id="circuit-zoom-group" transform="translate(${380 * (1 - this.zoom)}, ${200 * (1 - this.zoom)}) scale(${this.zoom})">
            ${innerSvg}
          </g>
        </svg>
      `;

      // Attach click handlers for component datasheet inspection
      container.querySelectorAll('.gate-group[data-comp]').forEach(g => {
        g.addEventListener('click', () => {
          this.openComponentModal(g.dataset.comp);
        });
      });
    },

    terminal(x, y, label, val, isOutput = false) {
      const col = sigColor(val);
      const txtX = isOutput ? x + 18 : x - 18;
      const anchor = isOutput ? 'start' : 'end';
      return `
        <g class="terminal-group">
          <circle cx="${x}" cy="${y}" r="8" fill="${col}" stroke="var(--gate-stroke)" stroke-width="2"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="#ffffff">${val}</text>
          <text x="${txtX}" y="${y + 5}" text-anchor="${anchor}" font-size="13" font-weight="700" font-family="var(--font-mono)" fill="var(--text-primary)">${label}</text>
        </g>
      `;
    },

    wire(d, val, stage = 1) {
      return `<path class="wire ${sigClass(val)}" data-stage="${stage}" d="${d}"/>`;
    },

    junction(x, y, val) {
      return `<circle cx="${x}" cy="${y}" r="3.8" fill="${sigColor(val)}" stroke="var(--canvas-bg)" stroke-width="1"/>`;
    },

    signalTag(x, y, val) {
      return `
        <g>
          <rect x="${x - 10}" y="${y - 9}" width="20" height="16" rx="4" fill="var(--bg-surface)" stroke="${sigColor(val)}" stroke-width="1.2"/>
          <text x="${x}" y="${y + 3}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="${sigColor(val)}">${val}</text>
        </g>
      `;
    },

    legend() {
      return `
        <g transform="translate(20, 368)">
          <circle cx="8" cy="8" r="4" fill="var(--sig-high)"/>
          <text x="16" y="12" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">1 HIGH</text>
          <circle cx="72" cy="8" r="4" fill="var(--sig-low)"/>
          <text x="80" y="12" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">0 LOW</text>
          <circle cx="132" cy="8" r="4" fill="var(--sig-unknown)"/>
          <text x="140" y="12" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">X INVALID</text>
        </g>
      `;
    },

    gate(type, x, y, label) {
      return `
        <g class="gate-group" data-comp="${type}" tabindex="0" role="button" aria-label="Inspect ${type} Gate">
          ${gateSvgPath(type, x, y)}
          <text x="${x + 20}" y="${y + 33}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--text-muted)">${label || type}</text>
        </g>
      `;
    },

    buildSRDiagram(topology, inputs, clk, Q, QBar) {
      const S = inputs.S;
      const R = inputs.R;
      const isNand = topology === 'nand';
      const steerGate = isNand ? 'NAND' : 'AND';
      const latchGate = isNand ? 'NAND' : 'NOR';

      // Standard textbook topology:
      // - NOR latch: Top gate receives R_steer -> Q, Bottom gate receives S_steer -> QBar
      // - NAND latch: Top gate receives S_steer_bar -> Q, Bottom gate receives R_steer_bar -> QBar
      const topInput = isNand ? S : R;
      const botInput = isNand ? R : S;
      const topLabel = isNand ? 'S' : 'R';
      const botLabel = isNand ? 'R' : 'S';

      const topSteerOut = isNand ? (topInput && clk ? 0 : 1) : (topInput && clk ? 1 : 0);
      const botSteerOut = isNand ? (botInput && clk ? 0 : 1) : (botInput && clk ? 1 : 0);

      return `
        <!-- Input Wires -->
        ${this.wire('M 90 100 L 210 100', topInput, 1)}
        ${this.wire('M 90 200 L 160 200 L 160 124 L 210 124', clk, 1)}
        ${this.wire('M 160 200 L 160 276 L 210 276', clk, 1)}
        ${this.wire('M 90 300 L 210 300', botInput, 1)}

        <!-- Steering Gate Outputs to Latch -->
        ${this.wire('M 264 112 L 420 112', topSteerOut, 2)}
        ${this.wire('M 264 288 L 420 288', botSteerOut, 2)}

        <!-- Orthogonal Cross-Coupled Feedback Wires -->
        ${this.wire('M 474 124 L 540 124 L 540 184 L 380 184 L 380 264 L 420 264', Q, 3)}
        ${this.wire('M 474 276 L 540 276 L 540 216 L 394 216 L 394 136 L 420 136', QBar, 3)}

        <!-- Output Wires -->
        ${this.wire('M 540 124 L 660 124', Q, 3)}
        ${this.wire('M 540 276 L 660 276', QBar, 3)}

        <!-- Junctions & Intermediate Signal Tags -->
        ${this.junction(160, 200, clk)}
        ${this.junction(540, 124, Q)}
        ${this.junction(540, 276, QBar)}
        ${this.signalTag(330, 112, topSteerOut)}
        ${this.signalTag(330, 288, botSteerOut)}

        <!-- Gates -->
        ${this.gate(steerGate, 210, 112, `${steerGate}1 (${topLabel})`)}
        ${this.gate(steerGate, 210, 288, `${steerGate}2 (${botLabel})`)}
        ${this.gate(latchGate, 420, 124, `${latchGate}1`)}
        ${this.gate(latchGate, 420, 276, `${latchGate}2`)}

        <!-- Terminals -->
        ${this.terminal(90, 100, topLabel, topInput, false)}
        ${this.terminal(90, 200, 'CLK', clk, false)}
        ${this.terminal(90, 300, botLabel, botInput, false)}
        ${this.terminal(660, 124, 'Q', Q, true)}
        ${this.terminal(660, 276, 'Q̅', QBar, true)}

        <text x="380" y="34" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-secondary)">
          Clocked SR Flip-Flop (${isNand ? 'NAND' : 'NOR'} Cross-Coupled Topology)
        </text>
        ${this.legend()}
      `;
    },

    buildJKDiagram(inputs, clk, Q, QBar) {
      const J = inputs.J;
      const K = inputs.K;
      const topOut = (J && clk && QBar === 1) ? 0 : 1;
      const botOut = (K && clk && Q === 1) ? 0 : 1;

      return `
        <!-- Feedback from Q and QBar to input NANDs -->
        ${this.wire('M 560 276 L 580 276 L 580 55 L 155 55 L 155 96 L 210 96', QBar, 1)}
        ${this.wire('M 560 124 L 600 124 L 600 345 L 155 345 L 155 304 L 210 304', Q, 1)}

        <!-- Inputs J, CLK, K -->
        ${this.wire('M 90 112 L 210 112', J, 1)}
        ${this.wire('M 90 200 L 175 200 L 175 128 L 210 128', clk, 1)}
        ${this.wire('M 175 200 L 175 272 L 210 272', clk, 1)}
        ${this.wire('M 90 288 L 210 288', K, 1)}

        <!-- Steering NAND to Latch NAND -->
        ${this.wire('M 264 112 L 420 112', topOut, 2)}
        ${this.wire('M 264 288 L 420 288', botOut, 2)}

        <!-- Orthogonal Cross-coupled latch -->
        ${this.wire('M 474 124 L 540 124 L 540 184 L 380 184 L 380 264 L 420 264', Q, 3)}
        ${this.wire('M 474 276 L 540 276 L 540 216 L 394 216 L 394 136 L 420 136', QBar, 3)}

        <!-- Outputs -->
        ${this.wire('M 540 124 L 660 124', Q, 3)}
        ${this.wire('M 540 276 L 660 276', QBar, 3)}

        <!-- Junctions & Signal Tags -->
        ${this.junction(175, 200, clk)}
        ${this.junction(540, 124, Q)}
        ${this.junction(540, 276, QBar)}
        ${this.junction(600, 124, Q)}
        ${this.junction(580, 276, QBar)}
        ${this.signalTag(330, 112, topOut)}
        ${this.signalTag(330, 288, botOut)}

        ${this.gate('NAND', 210, 112, 'NAND1 (J)')}
        ${this.gate('NAND', 210, 288, 'NAND2 (K)')}
        ${this.gate('NAND', 420, 124, 'NAND3')}
        ${this.gate('NAND', 420, 276, 'NAND4')}

        ${this.terminal(90, 112, 'J', J, false)}
        ${this.terminal(90, 200, 'CLK', clk, false)}
        ${this.terminal(90, 288, 'K', K, false)}
        ${this.terminal(660, 124, 'Q', Q, true)}
        ${this.terminal(660, 276, 'Q̅', QBar, true)}

        <text x="380" y="30" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-secondary)">
          Edge-Triggered JK Flip-Flop
        </text>
        ${this.legend()}
      `;
    },

    buildMasterSlaveJKDiagram(inputs, clk, state) {
      const J = inputs.J;
      const K = inputs.K;
      const mQ = state.masterQ !== undefined ? state.masterQ : state.Q;
      const mQBar = state.masterQBar !== undefined ? state.masterQBar : state.QBar;
      const clkBar = clk === 1 ? 0 : 1;

      return `
        <!-- Inputs -->
        ${this.wire('M 75 130 L 180 130', J, 1)}
        ${this.wire('M 75 270 L 180 270', K, 1)}
        ${this.wire('M 75 200 L 180 200', clk, 1)}
        ${this.wire('M 140 200 L 140 340 L 340 340', clk, 1)}
        ${this.wire('M 382 340 L 470 340 L 470 200', clkBar, 2)}

        <!-- Master Block -->
        <rect x="180" y="95" width="150" height="205" rx="8" class="gate-body"/>
        <text x="255" y="122" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">MASTER</text>
        <text x="255" y="142" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--text-muted)">Active: CLK=1</text>
        <text x="255" y="195" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="${sigColor(mQ)}">Qm = ${mQ}</text>
        <text x="255" y="220" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="${sigColor(mQBar)}">Q̅m = ${mQBar}</text>

        <!-- Inter-stage connections -->
        ${this.wire('M 330 140 L 430 140', mQ, 2)}
        ${this.wire('M 330 260 L 430 260', mQBar, 2)}

        <!-- Slave Block -->
        <rect x="430" y="95" width="150" height="205" rx="8" class="gate-body"/>
        <text x="505" y="122" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">SLAVE</text>
        <text x="505" y="142" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--text-muted)">Active: CLK̅=1</text>
        <text x="505" y="195" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="${sigColor(state.Q)}">Qs = ${state.Q}</text>
        <text x="505" y="220" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="${sigColor(state.QBar)}">Q̅s = ${state.QBar}</text>

        ${this.gate('NOT', 340, 340, 'CLK Inverter')}

        <!-- Outputs -->
        ${this.wire('M 580 140 L 675 140', state.Q, 3)}
        ${this.wire('M 580 260 L 675 260', state.QBar, 3)}

        ${this.terminal(75, 130, 'J', J, false)}
        ${this.terminal(75, 200, 'CLK', clk, false)}
        ${this.terminal(75, 270, 'K', K, false)}
        ${this.terminal(675, 140, 'Q', state.Q, true)}
        ${this.terminal(675, 260, 'Q̅', state.QBar, true)}

        <text x="380" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-secondary)">
          Master-Slave JK Flip-Flop (Two-Stage Pulse Triggered)
        </text>
      `;
    },

    buildDDiagram(inputs, clk, Q, QBar) {
      const D = inputs.D;
      const DBar = D === 1 ? 0 : 1;
      const sSteer = (D && clk) ? 0 : 1;
      const rSteer = (DBar && clk) ? 0 : 1;

      return `
        <!-- D and Inverter -->
        ${this.wire('M 85 100 L 220 100', D, 1)}
        ${this.wire('M 125 100 L 125 300 L 150 300', D, 1)}
        ${this.wire('M 192 300 L 220 300', DBar, 1)}

        <!-- Clock -->
        ${this.wire('M 85 200 L 195 200 L 195 124 L 220 124', clk, 1)}
        ${this.wire('M 195 200 L 195 276 L 220 276', clk, 1)}

        <!-- Steering to Latch -->
        ${this.wire('M 274 112 L 420 112', sSteer, 2)}
        ${this.wire('M 274 288 L 420 288', rSteer, 2)}

        <!-- Orthogonal Cross coupled -->
        ${this.wire('M 474 124 L 540 124 L 540 184 L 380 184 L 380 264 L 420 264', Q, 3)}
        ${this.wire('M 474 276 L 540 276 L 540 216 L 394 216 L 394 136 L 420 136', QBar, 3)}

        <!-- Outputs -->
        ${this.wire('M 540 124 L 660 124', Q, 3)}
        ${this.wire('M 540 276 L 660 276', QBar, 3)}

        <!-- Junctions & Signal Tags -->
        ${this.junction(125, 100, D)}
        ${this.junction(195, 200, clk)}
        ${this.junction(540, 124, Q)}
        ${this.junction(540, 276, QBar)}
        ${this.signalTag(330, 112, sSteer)}
        ${this.signalTag(330, 288, rSteer)}

        ${this.gate('NOT', 150, 300, 'NOT')}
        ${this.gate('NAND', 220, 112, 'NAND1')}
        ${this.gate('NAND', 220, 288, 'NAND2')}
        ${this.gate('NAND', 420, 124, 'NAND3')}
        ${this.gate('NAND', 420, 276, 'NAND4')}

        ${this.terminal(85, 100, 'D', D, false)}
        ${this.terminal(85, 200, 'CLK', clk, false)}
        ${this.terminal(660, 124, 'Q', Q, true)}
        ${this.terminal(660, 276, 'Q̅', QBar, true)}

        <text x="380" y="34" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-secondary)">
          Edge-Triggered D (Data) Flip-Flop
        </text>
        ${this.legend()}
      `;
    },

    buildTDiagram(inputs, clk, Q, QBar) {
      const T = inputs.T;
      const qNum = Q === 'X' ? 0 : Number(Q);
      const xorOut = T ^ qNum;

      return `
        <!-- Feedback Q to XOR -->
        ${this.wire('M 560 124 L 560 55 L 145 55 L 145 148 L 185 148', Q, 1)}
        ${this.wire('M 85 124 L 185 124', T, 1)}
        ${this.wire('M 231 136 L 280 136 L 280 155 L 320 155', xorOut, 2)}

        <!-- Clock -->
        ${this.wire('M 85 240 L 320 240', clk, 1)}

        <!-- D Flip-Flop Core Block -->
        <rect x="320" y="110" width="160" height="180" rx="8" class="gate-body"/>
        <text x="400" y="150" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text-primary)">D-FF Core</text>
        <text x="336" y="160" font-size="11" font-family="var(--font-mono)" fill="var(--text-secondary)">D=${xorOut}</text>
        <polygon points="320,232 332,240 320,248" fill="none" stroke="var(--gate-stroke)" stroke-width="2"/>
        <text x="400" y="210" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="var(--text-muted)">Q+ = T ⊕ Q</text>

        <!-- Outputs -->
        ${this.wire('M 480 155 L 560 155 L 560 124 L 660 124', Q, 3)}
        ${this.wire('M 480 245 L 660 245', QBar, 3)}

        ${this.gate('XOR', 185, 136, 'XOR')}

        ${this.terminal(85, 124, 'T', T, false)}
        ${this.terminal(85, 240, 'CLK', clk, false)}
        ${this.terminal(660, 124, 'Q', Q, true)}
        ${this.terminal(660, 245, 'Q̅', QBar, true)}

        <text x="380" y="34" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-secondary)">
          Edge-Triggered T (Toggle) Flip-Flop
        </text>
      `;
    },

    triggerPropagationAnimation(container) {
      if (!this.animationPlaying || !container) return;
      const stages = [1, 2, 3];
      const stepDelay = Math.round(220 / (this.animationSpeed || 1));

      if (this.lastPropagateTimeout) clearTimeout(this.lastPropagateTimeout);

      stages.forEach((stage, idx) => {
        setTimeout(() => {
          container.querySelectorAll(`.wire[data-stage="${stage}"]`).forEach(w => {
            w.classList.add('propagating');
            setTimeout(() => w.classList.remove('propagating'), stepDelay * 1.4);
          });
        }, idx * stepDelay);
      });
    },

    setZoom(val, container, snapshot) {
      this.zoom = Math.max(0.6, Math.min(1.8, val));
      if (container && snapshot) {
        this.renderFlipFlop(container, snapshot);
      }
    },

    openComponentModal(compType) {
      const ds = COMPONENT_DATASHEETS[compType];
      if (!ds) return;
      const ttRows = ds.truthTable.map(r => `<tr>${r.map(c => `<td class="mono">${c}</td>`).join('')}</tr>`).join('');
      const headers = [...ds.inputs, ...ds.outputs].map(h => `<th>${h}</th>`).join('');
      StateManager.openModal({
        title: `Component Datasheet — ${ds.name}`,
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="output-metric"><span>Boolean Function</span><strong class="mono">${ds.symbol}</strong></div>
            <p>${ds.description}</p>
            <div><strong>Inputs:</strong> ${ds.inputs.join(', ')} &nbsp;|&nbsp; <strong>Outputs:</strong> ${ds.outputs.join(', ')}</div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr>${headers}</tr></thead>
                <tbody>${ttRows}</tbody>
              </table>
            </div>
            <div><strong>Common Applications:</strong> ${ds.applications}</div>
          </div>
        `
      });
    },

    getDatasheets() {
      return COMPONENT_DATASHEETS;
    }
  };

  global.FFLab.CircuitRenderer = CircuitRenderer;
})(window);
