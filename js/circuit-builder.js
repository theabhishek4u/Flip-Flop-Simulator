(function (global) {
  'use strict';

  const { StateManager, FlipFlops, Router } = global.FFLab;

  const COMPONENT_DEFS = {
    SWITCH: { cat: 'Inputs', label: 'Toggle Switch', short: 'SWITCH', inputs: [], outputs: ['OUT'], w: 94, h: 46 },
    BUTTON: { cat: 'Inputs', label: 'Push Button', short: 'BUTTON', inputs: [], outputs: ['OUT'], w: 94, h: 46 },
    CLOCK: { cat: 'Inputs', label: 'Clock', short: 'CLOCK', inputs: [], outputs: ['CLK'], w: 90, h: 46 },
    CONST_1: { cat: 'Inputs', label: 'Constant 1', short: 'HIGH (1)', inputs: [], outputs: ['OUT'], w: 88, h: 40 },
    CONST_0: { cat: 'Inputs', label: 'Constant 0', short: 'LOW (0)', inputs: [], outputs: ['OUT'], w: 88, h: 40 },

    AND: { cat: 'Logic Gates', label: 'AND', short: 'AND', inputs: ['A', 'B'], outputs: ['Y'], w: 82, h: 52 },
    OR: { cat: 'Logic Gates', label: 'OR', short: 'OR', inputs: ['A', 'B'], outputs: ['Y'], w: 82, h: 52 },
    NOT: { cat: 'Logic Gates', label: 'NOT', short: 'NOT', inputs: ['A'], outputs: ['Y'], w: 76, h: 44 },
    NAND: { cat: 'Logic Gates', label: 'NAND', short: 'NAND', inputs: ['A', 'B'], outputs: ['Y'], w: 82, h: 52 },
    NOR: { cat: 'Logic Gates', label: 'NOR', short: 'NOR', inputs: ['A', 'B'], outputs: ['Y'], w: 82, h: 52 },
    XOR: { cat: 'Logic Gates', label: 'XOR', short: 'XOR', inputs: ['A', 'B'], outputs: ['Y'], w: 82, h: 52 },
    XNOR: { cat: 'Logic Gates', label: 'XNOR', short: 'XNOR', inputs: ['A', 'B'], outputs: ['Y'], w: 82, h: 52 },

    SR_LATCH: { cat: 'Sequential', label: 'SR Latch', short: 'SR Latch', inputs: ['S', 'R'], outputs: ['Q', 'Q̅'], w: 102, h: 68 },
    SR_FF: { cat: 'Sequential', label: 'SR Flip-Flop', short: 'SR-FF', inputs: ['S', 'CLK', 'R'], outputs: ['Q', 'Q̅'], w: 112, h: 86 },
    D_FF: { cat: 'Sequential', label: 'D Flip-Flop', short: 'D-FF', inputs: ['D', 'CLK'], outputs: ['Q', 'Q̅'], w: 108, h: 74 },
    JK_FF: { cat: 'Sequential', label: 'JK Flip-Flop', short: 'JK-FF', inputs: ['J', 'CLK', 'K'], outputs: ['Q', 'Q̅'], w: 112, h: 86 },
    T_FF: { cat: 'Sequential', label: 'T Flip-Flop', short: 'T-FF', inputs: ['T', 'CLK'], outputs: ['Q', 'Q̅'], w: 108, h: 74 },

    LED: { cat: 'Outputs', label: 'LED', short: 'LED', inputs: ['IN'], outputs: [], w: 76, h: 46 },
    PROBE: { cat: 'Outputs', label: 'Logic Probe', short: 'PROBE', inputs: ['IN'], outputs: [], w: 88, h: 46 },
    Q_OUT: { cat: 'Outputs', label: 'Q Output', short: 'Q OUT', inputs: ['IN'], outputs: [], w: 88, h: 44 },
    QBAR_OUT: { cat: 'Outputs', label: 'Q̅ Output', short: 'Q̅ OUT', inputs: ['IN'], outputs: [], w: 88, h: 44 }
  };

  const PRESETS = {
    d_ff: {
      name: 'D Flip-Flop Latch',
      nodes: [
        { id: 'n1', type: 'SWITCH', x: 70, y: 120, rot: 0, state: { val: 1 } },
        { id: 'n2', type: 'CLOCK', x: 70, y: 220, rot: 0, state: { val: 0 } },
        { id: 'n3', type: 'D_FF', x: 280, y: 155, rot: 0, state: { Q: 0, QBar: 1, prevClk: 0 } },
        { id: 'n4', type: 'LED', x: 490, y: 145, rot: 0, state: { val: 0 } },
        { id: 'n5', type: 'PROBE', x: 490, y: 215, rot: 0, state: { val: 1 } }
      ],
      wires: [
        { id: 'w1', fromNode: 'n1', fromPin: 'OUT', toNode: 'n3', toPin: 'D' },
        { id: 'w2', fromNode: 'n2', fromPin: 'CLK', toNode: 'n3', toPin: 'CLK' },
        { id: 'w3', fromNode: 'n3', fromPin: 'Q', toNode: 'n4', toPin: 'IN' },
        { id: 'w4', fromNode: 'n3', fromPin: 'Q̅', toNode: 'n5', toPin: 'IN' }
      ]
    },
    jk_toggle: {
      name: 'JK Toggle Counter',
      nodes: [
        { id: 'n1', type: 'CONST_1', x: 70, y: 110, rot: 0, state: { val: 1 } },
        { id: 'n2', type: 'CLOCK', x: 70, y: 190, rot: 0, state: { val: 0 } },
        { id: 'n3', type: 'CONST_1', x: 70, y: 270, rot: 0, state: { val: 1 } },
        { id: 'n4', type: 'JK_FF', x: 280, y: 165, rot: 0, state: { Q: 0, QBar: 1, prevClk: 0 } },
        { id: 'n5', type: 'LED', x: 490, y: 165, rot: 0, state: { val: 0 } },
        { id: 'n6', type: 'PROBE', x: 490, y: 235, rot: 0, state: { val: 1 } }
      ],
      wires: [
        { id: 'w1', fromNode: 'n1', fromPin: 'OUT', toNode: 'n4', toPin: 'J' },
        { id: 'w2', fromNode: 'n2', fromPin: 'CLK', toNode: 'n4', toPin: 'CLK' },
        { id: 'w3', fromNode: 'n3', fromPin: 'OUT', toNode: 'n4', toPin: 'K' },
        { id: 'w4', fromNode: 'n4', fromPin: 'Q', toNode: 'n5', toPin: 'IN' },
        { id: 'w5', fromNode: 'n4', fromPin: 'Q̅', toNode: 'n6', toPin: 'IN' }
      ]
    },
    and_not: {
      name: 'AND + NOT Gate Demo',
      nodes: [
        { id: 'n1', type: 'SWITCH', x: 70, y: 120, rot: 0, state: { val: 1 } },
        { id: 'n2', type: 'SWITCH', x: 70, y: 210, rot: 0, state: { val: 1 } },
        { id: 'n3', type: 'AND', x: 250, y: 160, rot: 0, state: { out: 1 } },
        { id: 'n4', type: 'NOT', x: 400, y: 164, rot: 0, state: { out: 0 } },
        { id: 'n5', type: 'LED', x: 540, y: 120, rot: 0, state: { val: 1 } },
        { id: 'n6', type: 'LED', x: 540, y: 190, rot: 0, state: { val: 0 } }
      ],
      wires: [
        { id: 'w1', fromNode: 'n1', fromPin: 'OUT', toNode: 'n3', toPin: 'A' },
        { id: 'w2', fromNode: 'n2', fromPin: 'OUT', toNode: 'n3', toPin: 'B' },
        { id: 'w3', fromNode: 'n3', fromPin: 'Y', toNode: 'n4', toPin: 'A' },
        { id: 'w4', fromNode: 'n3', fromPin: 'Y', toNode: 'n5', toPin: 'IN' },
        { id: 'w5', fromNode: 'n4', fromPin: 'Y', toNode: 'n6', toPin: 'IN' }
      ]
    }
  };

  function logicAnd(a, b) {
    if (a === 0 || b === 0) return 0;
    if (a === 1 && b === 1) return 1;
    return 'X';
  }
  function logicOr(a, b) {
    if (a === 1 || b === 1) return 1;
    if (a === 0 && b === 0) return 0;
    return 'X';
  }
  function logicNot(a) {
    if (a === 1) return 0;
    if (a === 0) return 1;
    return 'X';
  }

  const CircuitBuilder = {
    nodes: [],
    wires: [],
    mode: 'edit', // 'edit' | 'operate'
    selectedNodeId: null,
    pendingPin: null, // { nodeId, pinName, isOutput }
    mousePos: null,
    undoStack: [],
    redoStack: [],
    clipboard: null,
    nextId: 1,
    zoom: 1,
    autoClockRunning: false,
    clockTimer: null,
    draggingNode: null,
    dragOffset: { x: 0, y: 0 },
    keyListenerAttached: false,

    initDefaultCircuit() {
      if (this.nodes.length > 0) return;
      this.loadPreset('d_ff', true);
    },

    loadPreset(key, silent = false) {
      const preset = PRESETS[key];
      if (!preset) return;
      if (!silent) this.pushUndo();
      this.nodes = JSON.parse(JSON.stringify(preset.nodes));
      this.wires = JSON.parse(JSON.stringify(preset.wires));
      this.nextId = this.nodes.length + this.wires.length + 2;
      this.selectedNodeId = null;
      this.pendingPin = null;
      this.evaluateCircuit();
      if (!silent) StateManager.showToast(`Loaded "${preset.name}"`, 'success', 2000);
    },

    stopAutoClock() {
      this.autoClockRunning = false;
      if (this.clockTimer) {
        clearInterval(this.clockTimer);
        this.clockTimer = null;
      }
    },

    toggleAutoClock(container) {
      if (this.autoClockRunning) {
        this.stopAutoClock();
        this.render(container);
        return;
      }
      if (this.mode !== 'operate') {
        this.mode = 'operate';
      }
      this.autoClockRunning = true;
      this.clockTimer = setInterval(() => {
        if (!this.autoClockRunning || Router.currentRoute !== 'designer') {
          this.stopAutoClock();
          return;
        }
        this.nodes.forEach(n => {
          if (n.type === 'CLOCK') {
            n.state.val = n.state.val === 1 ? 0 : 1;
          }
        });
        this.renderCanvas(container);
      }, 750);
      this.render(container);
    },

    pushUndo() {
      this.undoStack.push(JSON.stringify({ nodes: this.nodes, wires: this.wires }));
      if (this.undoStack.length > 30) this.undoStack.shift();
      this.redoStack = [];
    },

    undo() {
      if (this.undoStack.length === 0) return;
      this.redoStack.push(JSON.stringify({ nodes: this.nodes, wires: this.wires }));
      const prev = JSON.parse(this.undoStack.pop());
      this.nodes = prev.nodes;
      this.wires = prev.wires;
      this.selectedNodeId = null;
      this.evaluateCircuit();
    },

    redo() {
      if (this.redoStack.length === 0) return;
      this.undoStack.push(JSON.stringify({ nodes: this.nodes, wires: this.wires }));
      const next = JSON.parse(this.redoStack.pop());
      this.nodes = next.nodes;
      this.wires = next.wires;
      this.selectedNodeId = null;
      this.evaluateCircuit();
    },

    addNode(type, x = 220, y = 180) {
      const def = COMPONENT_DEFS[type];
      if (!def) return;
      this.pushUndo();
      const id = `n${this.nextId++}`;
      const state = def.cat === 'Sequential'
        ? { Q: 0, QBar: 1, prevClk: 0 }
        : (def.cat === 'Logic Gates' ? { out: 'X' } : { val: type === 'CONST_1' ? 1 : 0 });
      this.nodes.push({ id, type, x: Math.round(x / 10) * 10, y: Math.round(y / 10) * 10, rot: 0, state });
      this.selectedNodeId = id;
      this.evaluateCircuit();
    },

    deleteSelected() {
      if (!this.selectedNodeId) return;
      this.pushUndo();
      this.nodes = this.nodes.filter(n => n.id !== this.selectedNodeId);
      this.wires = this.wires.filter(w => w.fromNode !== this.selectedNodeId && w.toNode !== this.selectedNodeId);
      this.selectedNodeId = null;
      this.evaluateCircuit();
    },

    duplicateSelected() {
      const node = this.nodes.find(n => n.id === this.selectedNodeId);
      if (!node) return;
      this.pushUndo();
      const id = `n${this.nextId++}`;
      this.nodes.push({
        id,
        type: node.type,
        x: node.x + 30,
        y: node.y + 30,
        rot: node.rot,
        state: Object.assign({}, node.state)
      });
      this.selectedNodeId = id;
      this.evaluateCircuit();
    },

    copySelected() {
      const node = this.nodes.find(n => n.id === this.selectedNodeId);
      if (node) {
        this.clipboard = JSON.parse(JSON.stringify(node));
        StateManager.showToast(`Copied ${COMPONENT_DEFS[node.type].label}`, 'info', 1800);
      }
    },

    pasteClipboard() {
      if (!this.clipboard) return;
      this.pushUndo();
      const id = `n${this.nextId++}`;
      this.nodes.push({
        id,
        type: this.clipboard.type,
        x: this.clipboard.x + 40,
        y: this.clipboard.y + 40,
        rot: this.clipboard.rot,
        state: Object.assign({}, this.clipboard.state)
      });
      this.selectedNodeId = id;
      this.evaluateCircuit();
    },

    clearCanvas() {
      this.pushUndo();
      this.stopAutoClock();
      this.nodes = [];
      this.wires = [];
      this.selectedNodeId = null;
      this.pendingPin = null;
    },

    getPinCoords(node, pinName, isOutput) {
      const def = COMPONENT_DEFS[node.type];
      const list = isOutput ? def.outputs : def.inputs;
      const idx = list.indexOf(pinName);
      const count = list.length;
      const yOffset = ((idx + 1) / (count + 1)) * def.h;
      return {
        x: isOutput ? node.x + def.w : node.x,
        y: node.y + yOffset
      };
    },

    // Two-phase evaluation: settle combinational logic, trigger Flip-Flop rising edges, then settle outputs
    evaluateCircuit() {
      const getOutputVal = (node, pin) => {
        if (node.type === 'CONST_1') return 1;
        if (node.type === 'CONST_0') return 0;
        if (node.type === 'SWITCH' || node.type === 'BUTTON' || node.type === 'CLOCK') return node.state.val;
        if (pin === 'Q') return node.state.Q;
        if (pin === 'Q̅') return node.state.QBar;
        return node.state.out !== undefined ? node.state.out : 'Z';
      };

      const readInput = (nodeId, pinName) => {
        const wire = this.wires.find(w => w.toNode === nodeId && w.toPin === pinName);
        if (!wire) return 'Z';
        const srcNode = this.nodes.find(n => n.id === wire.fromNode);
        if (!srcNode) return 'Z';
        return getOutputVal(srcNode, wire.fromPin);
      };

      const runCombinational = () => {
        this.nodes.forEach(node => {
          const def = COMPONENT_DEFS[node.type];
          const ins = {};
          def.inputs.forEach(p => { ins[p] = readInput(node.id, p); });
          const a = ins.A === 'Z' ? 'X' : ins.A;
          const b = ins.B === 'Z' ? 'X' : ins.B;

          switch (node.type) {
            case 'AND': node.state.out = logicAnd(a, b); break;
            case 'OR': node.state.out = logicOr(a, b); break;
            case 'NOT': node.state.out = logicNot(a); break;
            case 'NAND': node.state.out = logicNot(logicAnd(a, b)); break;
            case 'NOR': node.state.out = logicNot(logicOr(a, b)); break;
            case 'XOR': node.state.out = (a === 'X' || b === 'X') ? 'X' : (a ^ b); break;
            case 'XNOR': node.state.out = (a === 'X' || b === 'X') ? 'X' : (a === b ? 1 : 0); break;
            case 'LED':
            case 'PROBE':
            case 'Q_OUT':
            case 'QBAR_OUT':
              node.state.val = ins.IN;
              break;
            case 'SR_LATCH': {
              const S = ins.S === 1 ? 1 : 0;
              const R = ins.R === 1 ? 1 : 0;
              if (S === 1 && R === 1) { node.state.Q = 'X'; node.state.QBar = 'X'; }
              else if (S === 1) { node.state.Q = 1; node.state.QBar = 0; }
              else if (R === 1) { node.state.Q = 0; node.state.QBar = 1; }
              break;
            }
          }
        });
      };

      // Phase 1: Settle combinational gates
      for (let i = 0; i < 4; i++) runCombinational();

      // Phase 2: Evaluate sequential Flip-Flops on rising CLK edge
      this.nodes.forEach(node => {
        if (!['SR_FF', 'JK_FF', 'D_FF', 'T_FF'].includes(node.type)) return;
        const def = COMPONENT_DEFS[node.type];
        const ins = {};
        def.inputs.forEach(p => { ins[p] = readInput(node.id, p); });
        const clk = ins.CLK === 1 ? 1 : 0;
        const prevClk = node.state.prevClk || 0;
        if (prevClk === 0 && clk === 1) {
          const ffKey = node.type.replace('_FF', '');
          const model = FlipFlops[ffKey];
          if (model) {
            const res = model.evaluate(ins, node.state, 'rising');
            node.state.Q = res.Q;
            node.state.QBar = res.QBar;
          }
        }
        node.state.prevClk = clk;
      });

      // Phase 3: Settle downstream outputs & LEDs
      for (let i = 0; i < 3; i++) runCombinational();
    },

    render(container) {
      this.initDefaultCircuit();
      const categories = ['Inputs', 'Logic Gates', 'Sequential', 'Outputs'];

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Circuit Designer</h1>
            <p class="view-subtitle">Drag components onto the canvas, wire pins together, and switch to Operate Mode to simulate.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select id="cd-preset-select" class="select" style="width:auto;height:30px;padding:0 10px;font-size:0.8rem;" aria-label="Load Preset Circuit">
              <option value="">Load Preset...</option>
              ${Object.entries(PRESETS).map(([k, p]) => `<option value="${k}">${p.name}</option>`).join('')}
            </select>
            <button id="cd-mode-edit" class="btn btn-sm ${this.mode === 'edit' ? 'btn-primary' : 'btn-secondary'}">Edit Mode</button>
            <button id="cd-mode-operate" class="btn btn-sm ${this.mode === 'operate' ? 'btn-primary' : 'btn-secondary'}">Operate Mode</button>
            <button id="cd-auto-clock" class="btn btn-sm ${this.autoClockRunning ? 'btn-primary' : 'btn-secondary'}">${this.autoClockRunning ? 'Stop Clock' : 'Auto Clock'}</button>
            <button id="cd-save-proj" class="btn btn-secondary btn-sm">Save</button>
            <button id="cd-export-svg" class="btn btn-outline btn-sm">Export SVG</button>
          </div>
        </div>

        <div class="designer-shell">
          <!-- Component Palette -->
          <div class="card palette-card">
            <h3 style="margin-bottom:12px;">Components</h3>
            ${categories.map(cat => `
              <div class="palette-category">
                <div class="palette-category-title">${cat}</div>
                <div class="palette-items">
                  ${Object.entries(COMPONENT_DEFS).filter(([, d]) => d.cat === cat).map(([type, d]) => `
                    <div class="palette-item" draggable="true" data-add-type="${type}" title="Drag or click to add ${d.label}">
                      ${d.label}
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Canvas -->
          <div class="card" style="padding:0;overflow:hidden;">
            <div class="circuit-toolbar">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button id="cd-undo" class="btn btn-secondary btn-sm">Undo</button>
                <button id="cd-redo" class="btn btn-secondary btn-sm">Redo</button>
                <button id="cd-copy" class="btn btn-secondary btn-sm">Copy</button>
                <button id="cd-paste" class="btn btn-secondary btn-sm">Paste</button>
                <button id="cd-dup" class="btn btn-secondary btn-sm">Duplicate</button>
                <button id="cd-del" class="btn btn-secondary btn-sm">Delete</button>
                <button id="cd-clear" class="btn btn-secondary btn-sm">Clear</button>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="badge ${this.mode === 'operate' ? 'badge-high' : 'badge-neutral'}">${this.mode === 'operate' ? 'OPERATE' : 'EDIT'}</span>
                <button id="cd-zoom-out" class="btn btn-secondary btn-sm">-</button>
                <button id="cd-zoom-fit" class="btn btn-secondary btn-sm">Reset</button>
                <button id="cd-zoom-in" class="btn btn-secondary btn-sm">+</button>
              </div>
            </div>
            <div id="cd-canvas-wrap" class="designer-canvas-wrap"></div>
          </div>

          <!-- Inspector & Instructions -->
          <div class="card">
            <h3 style="margin-bottom:12px;">Inspector</h3>
            <div id="cd-inspector" style="font-size:0.85rem;color:var(--text-secondary);"></div>
            <hr style="border:none;border-top:1px solid var(--border-subtle);margin:14px 0;"/>
            <h4 style="margin-bottom:6px;">Quick Guide</h4>
            <ul style="font-size:0.8rem;color:var(--text-muted);display:flex;flex-direction:column;gap:4px;">
              <li>• Drag or click a component to place it.</li>
              <li>• Click any two pins (out ↔ in) to wire.</li>
              <li>• Click a wire in Edit Mode to remove it.</li>
              <li>• Press <code class="mono">Del</code> to remove, <code class="mono">Ctrl+Z</code> to undo.</li>
              <li>• Use <strong>Operate Mode</strong> or <strong>Auto Clock</strong> to run!</li>
            </ul>
          </div>
        </div>
      `;

      this.bindDesignerEvents(container);
      this.renderCanvas(container);
    },

    bindDesignerEvents(container) {
      const canvasWrap = container.querySelector('#cd-canvas-wrap');

      container.querySelector('#cd-preset-select').addEventListener('change', (e) => {
        if (!e.target.value) return;
        this.loadPreset(e.target.value);
        this.renderCanvas(container);
        e.target.value = '';
      });

      container.querySelector('#cd-mode-edit').addEventListener('click', () => {
        this.mode = 'edit';
        this.stopAutoClock();
        this.pendingPin = null;
        this.render(container);
      });
      container.querySelector('#cd-mode-operate').addEventListener('click', () => {
        this.mode = 'operate';
        this.pendingPin = null;
        this.render(container);
      });
      container.querySelector('#cd-auto-clock').addEventListener('click', () => {
        this.toggleAutoClock(container);
      });

      container.querySelectorAll('.palette-item').forEach(item => {
        item.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', item.dataset.addType);
        });
        item.addEventListener('click', () => {
          this.addNode(item.dataset.addType, 180 + Math.random() * 80, 140 + Math.random() * 80);
          this.renderCanvas(container);
        });
      });

      canvasWrap.addEventListener('dragover', (e) => e.preventDefault());
      canvasWrap.addEventListener('drop', (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain');
        if (!type) return;
        const rect = canvasWrap.getBoundingClientRect();
        const x = ((e.clientX - rect.left) * (900 / rect.width)) / this.zoom;
        const y = ((e.clientY - rect.top) * (600 / rect.height)) / this.zoom;
        this.addNode(type, x - 45, y - 24);
        this.renderCanvas(container);
      });

      container.querySelector('#cd-undo').addEventListener('click', () => { this.undo(); this.renderCanvas(container); });
      container.querySelector('#cd-redo').addEventListener('click', () => { this.redo(); this.renderCanvas(container); });
      container.querySelector('#cd-copy').addEventListener('click', () => this.copySelected());
      container.querySelector('#cd-paste').addEventListener('click', () => { this.pasteClipboard(); this.renderCanvas(container); });
      container.querySelector('#cd-dup').addEventListener('click', () => { this.duplicateSelected(); this.renderCanvas(container); });
      container.querySelector('#cd-del').addEventListener('click', () => { this.deleteSelected(); this.renderCanvas(container); });
      container.querySelector('#cd-clear').addEventListener('click', () => { this.clearCanvas(); this.renderCanvas(container); });

      container.querySelector('#cd-zoom-in').addEventListener('click', () => { this.zoom = Math.min(1.8, this.zoom + 0.15); this.renderCanvas(container); });
      container.querySelector('#cd-zoom-out').addEventListener('click', () => { this.zoom = Math.max(0.5, this.zoom - 0.15); this.renderCanvas(container); });
      container.querySelector('#cd-zoom-fit').addEventListener('click', () => { this.zoom = 1; this.renderCanvas(container); });

      container.querySelector('#cd-export-svg').addEventListener('click', () => {
        const svg = document.getElementById('designer-svg');
        if (!svg) return;
        const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'custom_circuit.svg';
        a.click();
        URL.revokeObjectURL(url);
      });

      container.querySelector('#cd-save-proj').addEventListener('click', () => {
        if (global.FFLab.ProjectManager) {
          global.FFLab.ProjectManager.promptSaveDesignerCircuit({
            nodes: this.nodes,
            wires: this.wires
          });
        }
      });

      if (!this.keyListenerAttached) {
        this.keyListenerAttached = true;
        window.addEventListener('keydown', (e) => {
          if (Router.currentRoute !== 'designer') return;
          if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
          const wrap = document.getElementById('cd-canvas-wrap');
          if (!wrap) return;
          const root = wrap.closest('.main-content');

          if (e.key === 'Delete' || e.key === 'Backspace') {
            this.deleteSelected();
            this.renderCanvas(root);
          } else if (e.key === 'Escape') {
            this.pendingPin = null;
            this.renderCanvas(root);
          } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            this.undo();
            this.renderCanvas(root);
          } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
            e.preventDefault();
            this.redo();
            this.renderCanvas(root);
          }
        });
      }
    },

    renderNodeVisual(n, def) {
      const cx = n.x + def.w / 2;
      const cy = n.y + def.h / 2;
      const val = n.state.val;

      if (n.type === 'LED') {
        const isOn = val === 1;
        return `
          <circle cx="${cx + 4}" cy="${cy - 4}" r="10" fill="${isOn ? 'var(--sig-high)' : 'var(--bg-surface-muted)'}" stroke="${isOn ? 'var(--sig-high)' : 'var(--border-strong)'}" stroke-width="2"/>
          <text x="${cx + 4}" y="${cy + 16}" text-anchor="middle" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="${isOn ? 'var(--sig-high)' : 'var(--text-muted)'}">${isOn ? 'LED ON' : 'LED OFF'}</text>
        `;
      }
      if (n.type === 'PROBE') {
        const col = val === 1 ? 'var(--sig-high)' : (val === 0 ? 'var(--text-muted)' : 'var(--sig-unknown)');
        return `
          <text x="${cx + 6}" y="${cy - 3}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-primary)">${def.short}</text>
          <text x="${cx + 6}" y="${cy + 12}" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="${col}">${val}</text>
        `;
      }
      if (n.type === 'SWITCH' || n.type === 'BUTTON' || n.type === 'CLOCK') {
        const isOn = val === 1;
        return `
          <text x="${cx - 6}" y="${cy - 3}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-primary)">${def.short}</text>
          <rect x="${cx - 20}" y="${cy + 3}" width="28" height="14" rx="7" fill="${isOn ? 'var(--sig-high)' : 'var(--bg-surface-muted)'}" stroke="var(--border-strong)" stroke-width="1"/>
          <text x="${cx - 6}" y="${cy + 13}" text-anchor="middle" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="${isOn ? '#fff' : 'var(--text-secondary)'}">${val}</text>
        `;
      }
      if (def.cat === 'Sequential') {
        const qCol = n.state.Q === 1 ? 'var(--sig-high)' : (n.state.Q === 'X' ? 'var(--sig-invalid)' : 'var(--text-muted)');
        return `
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-primary)">${def.short}</text>
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="${qCol}">Q=${n.state.Q}</text>
        `;
      }
      const outVal = n.state.out !== undefined ? n.state.out : (val !== undefined ? val : '');
      const outCol = outVal === 1 ? 'var(--sig-high)' : (outVal === 0 ? 'var(--text-muted)' : 'var(--sig-unknown)');
      return `
        <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-primary)">${def.short}</text>
        <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="${outCol}">${outVal}</text>
      `;
    },

    renderCanvas(container) {
      const wrap = container.querySelector('#cd-canvas-wrap');
      if (!wrap) return;
      this.evaluateCircuit();

      const wiresSvg = this.wires.map(w => {
        const src = this.nodes.find(n => n.id === w.fromNode);
        const dst = this.nodes.find(n => n.id === w.toNode);
        if (!src || !dst) return '';
        const p1 = this.getPinCoords(src, w.fromPin, true);
        const p2 = this.getPinCoords(dst, w.toPin, false);
        const mx = (p1.x + p2.x) / 2;
        const val = w.fromPin === 'Q' ? src.state.Q : (w.fromPin === 'Q̅' ? src.state.QBar : (src.state.val !== undefined ? src.state.val : src.state.out));
        const cls = val === 1 ? 'sig-1' : (val === 0 ? 'sig-0' : (val === 'Z' ? 'sig-Z' : 'sig-X'));
        return `<path class="wire ${cls}" data-wire-id="${w.id}" d="M ${p1.x} ${p1.y} C ${mx} ${p1.y}, ${mx} ${p2.y}, ${p2.x} ${p2.y}" style="cursor:${this.mode === 'edit' ? 'pointer' : 'default'}"/>`;
      }).join('');

      let previewWire = '';
      if (this.pendingPin && this.mousePos) {
        const srcNode = this.nodes.find(n => n.id === this.pendingPin.nodeId);
        if (srcNode) {
          const p1 = this.getPinCoords(srcNode, this.pendingPin.pinName, this.pendingPin.isOutput);
          previewWire = `<line x1="${p1.x}" y1="${p1.y}" x2="${this.mousePos.x}" y2="${this.mousePos.y}" stroke="var(--accent-link)" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/>`;
        }
      }

      const nodesSvg = this.nodes.map(n => {
        const def = COMPONENT_DEFS[n.type];
        const selected = n.id === this.selectedNodeId;

        const inPins = def.inputs.map(p => {
          const c = this.getPinCoords(n, p, false);
          const isPending = this.pendingPin && this.pendingPin.nodeId === n.id && this.pendingPin.pinName === p && !this.pendingPin.isOutput;
          return `<circle class="designer-pin" data-node="${n.id}" data-pin="${p}" data-dir="in" cx="${c.x}" cy="${c.y}" r="${isPending ? 6.5 : 5}" fill="${isPending ? 'var(--accent-link)' : 'var(--bg-surface)'}" stroke="var(--gate-stroke)" stroke-width="2"/>
                  <text x="${c.x + 8}" y="${c.y + 3}" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">${p}</text>`;
        }).join('');

        const outPins = def.outputs.map(p => {
          const c = this.getPinCoords(n, p, true);
          const isPending = this.pendingPin && this.pendingPin.nodeId === n.id && this.pendingPin.pinName === p && this.pendingPin.isOutput;
          return `<circle class="designer-pin" data-node="${n.id}" data-pin="${p}" data-dir="out" cx="${c.x}" cy="${c.y}" r="${isPending ? 6.5 : 5}" fill="${isPending ? 'var(--sig-high)' : 'var(--accent-primary)'}" stroke="var(--gate-stroke)" stroke-width="2"/>
                  <text x="${c.x - 8}" y="${c.y + 3}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">${p}</text>`;
        }).join('');

        return `
          <g class="designer-node ${this.mode === 'operate' ? 'operate-mode' : ''}" data-node-id="${n.id}">
            <rect x="${n.x}" y="${n.y}" width="${def.w}" height="${def.h}" rx="6" fill="var(--gate-fill)" stroke="${selected ? 'var(--accent-link)' : 'var(--gate-stroke)'}" stroke-width="${selected ? 2.5 : 1.6}"/>
            ${this.renderNodeVisual(n, def)}
            ${inPins}
            ${outPins}
          </g>
        `;
      }).join('');

      wrap.innerHTML = `
        <svg id="designer-svg" viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
          <g transform="scale(${this.zoom})">
            ${wiresSvg}
            ${previewWire}
            ${nodesSvg}
          </g>
        </svg>
      `;

      const svg = wrap.querySelector('#designer-svg');

      // Bidirectional Pin Wiring
      svg.querySelectorAll('.designer-pin').forEach(pinEl => {
        pinEl.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.mode !== 'edit') return;
          const nodeId = pinEl.dataset.node;
          const pinName = pinEl.dataset.pin;
          const isOutput = pinEl.dataset.dir === 'out';

          if (!this.pendingPin) {
            this.pendingPin = { nodeId, pinName, isOutput };
            this.renderCanvas(container);
            return;
          }

          if (this.pendingPin.nodeId !== nodeId && this.pendingPin.isOutput !== isOutput) {
            const from = this.pendingPin.isOutput ? this.pendingPin : { nodeId, pinName };
            const to = this.pendingPin.isOutput ? { nodeId, pinName } : this.pendingPin;
            this.pushUndo();
            this.wires = this.wires.filter(w => !(w.toNode === to.nodeId && w.toPin === to.pinName));
            this.wires.push({
              id: `w${this.nextId++}`,
              fromNode: from.nodeId,
              fromPin: from.pinName,
              toNode: to.nodeId,
              toPin: to.pinName
            });
            this.pendingPin = null;
            this.renderCanvas(container);
          } else {
            this.pendingPin = null;
            this.renderCanvas(container);
          }
        });
      });

      // Wire removal
      svg.querySelectorAll('.wire[data-wire-id]').forEach(wEl => {
        wEl.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.mode !== 'edit') return;
          this.pushUndo();
          this.wires = this.wires.filter(w => w.id !== wEl.dataset.wireId);
          this.renderCanvas(container);
        });
      });

      // Node drag / operate
      svg.querySelectorAll('.designer-node').forEach(nEl => {
        nEl.addEventListener('mousedown', (e) => {
          const id = nEl.dataset.nodeId;
          const node = this.nodes.find(n => n.id === id);
          if (!node) return;
          this.selectedNodeId = id;

          if (this.mode === 'operate') {
            if (node.type === 'SWITCH' || node.type === 'CLOCK') {
              node.state.val = node.state.val === 1 ? 0 : 1;
              this.renderCanvas(container);
            } else if (node.type === 'BUTTON') {
              node.state.val = 1;
              this.renderCanvas(container);
              setTimeout(() => {
                node.state.val = 0;
                this.renderCanvas(container);
              }, 220);
            } else {
              this.renderInspector(container.querySelector('#cd-inspector'));
            }
            return;
          }

          const rect = svg.getBoundingClientRect();
          const ptX = ((e.clientX - rect.left) * (900 / rect.width)) / this.zoom;
          const ptY = ((e.clientY - rect.top) * (600 / rect.height)) / this.zoom;
          this.draggingNode = node;
          this.dragOffset = { x: ptX - node.x, y: ptY - node.y };
        });
      });

      svg.addEventListener('mousemove', (e) => {
        const rect = svg.getBoundingClientRect();
        const ptX = ((e.clientX - rect.left) * (900 / rect.width)) / this.zoom;
        const ptY = ((e.clientY - rect.top) * (600 / rect.height)) / this.zoom;
        this.mousePos = { x: ptX, y: ptY };

        if (this.draggingNode && this.mode === 'edit') {
          this.draggingNode.x = Math.max(10, Math.round((ptX - this.dragOffset.x) / 10) * 10);
          this.draggingNode.y = Math.max(10, Math.round((ptY - this.dragOffset.y) / 10) * 10);
          this.renderCanvas(container);
        } else if (this.pendingPin) {
          this.renderCanvas(container);
        }
      });

      svg.addEventListener('click', () => {
        if (this.pendingPin) {
          this.pendingPin = null;
          this.renderCanvas(container);
        }
      });

      window.addEventListener('mouseup', () => {
        this.draggingNode = null;
      }, { once: true });

      this.renderInspector(container.querySelector('#cd-inspector'));
    },

    renderInspector(el) {
      if (!el) return;
      const node = this.nodes.find(n => n.id === this.selectedNodeId);
      if (!node) {
        el.innerHTML = 'Select a component on the canvas to inspect its state and pins.';
        return;
      }
      const def = COMPONENT_DEFS[node.type];
      const stateEntries = [];
      if (def.cat === 'Sequential') {
        stateEntries.push(['Q', node.state.Q]);
        stateEntries.push(['Q̅', node.state.QBar]);
      } else if (def.cat === 'Logic Gates') {
        stateEntries.push(['Output Y', node.state.out]);
      } else {
        stateEntries.push(['Signal', node.state.val]);
      }

      el.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div class="output-metric"><span>Component</span><strong>${def.label}</strong></div>
          <div class="output-metric"><span>Category</span><span class="badge badge-neutral">${def.cat}</span></div>
          <div class="output-metric"><span>Position</span><span class="mono">${node.x}, ${node.y}</span></div>
          ${stateEntries.map(([k, v]) => `
            <div class="output-metric">
              <span>${k}</span>
              <span class="badge ${v === 1 ? 'badge-high' : (v === 0 ? 'badge-low' : 'badge-unknown')}">${v}</span>
            </div>
          `).join('')}
        </div>
      `;
    }
  };

  global.FFLab.CircuitBuilder = CircuitBuilder;
})(window);
