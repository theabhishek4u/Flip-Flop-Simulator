(function (global) {
  'use strict';

  const { StateManager, FlipFlops } = global.FFLab;

  const COMPONENT_DEFS = {
    SWITCH: { cat: 'Inputs', label: 'Toggle Switch', inputs: [], outputs: ['OUT'], w: 72, h: 40 },
    BUTTON: { cat: 'Inputs', label: 'Push Button', inputs: [], outputs: ['OUT'], w: 72, h: 40 },
    CLOCK: { cat: 'Inputs', label: 'Clock', inputs: [], outputs: ['CLK'], w: 72, h: 40 },
    CONST_1: { cat: 'Inputs', label: 'Constant 1', inputs: [], outputs: ['OUT'], w: 64, h: 36 },
    CONST_0: { cat: 'Inputs', label: 'Constant 0', inputs: [], outputs: ['OUT'], w: 64, h: 36 },

    AND: { cat: 'Logic Gates', label: 'AND', inputs: ['A', 'B'], outputs: ['Y'], w: 74, h: 48 },
    OR: { cat: 'Logic Gates', label: 'OR', inputs: ['A', 'B'], outputs: ['Y'], w: 74, h: 48 },
    NOT: { cat: 'Logic Gates', label: 'NOT', inputs: ['A'], outputs: ['Y'], w: 68, h: 40 },
    NAND: { cat: 'Logic Gates', label: 'NAND', inputs: ['A', 'B'], outputs: ['Y'], w: 74, h: 48 },
    NOR: { cat: 'Logic Gates', label: 'NOR', inputs: ['A', 'B'], outputs: ['Y'], w: 74, h: 48 },
    XOR: { cat: 'Logic Gates', label: 'XOR', inputs: ['A', 'B'], outputs: ['Y'], w: 74, h: 48 },
    XNOR: { cat: 'Logic Gates', label: 'XNOR', inputs: ['A', 'B'], outputs: ['Y'], w: 74, h: 48 },

    SR_LATCH: { cat: 'Sequential', label: 'SR Latch', inputs: ['S', 'R'], outputs: ['Q', 'Q̅'], w: 86, h: 64 },
    SR_FF: { cat: 'Sequential', label: 'SR Flip-Flop', inputs: ['S', 'CLK', 'R'], outputs: ['Q', 'Q̅'], w: 92, h: 78 },
    D_FF: { cat: 'Sequential', label: 'D Flip-Flop', inputs: ['D', 'CLK'], outputs: ['Q', 'Q̅'], w: 92, h: 68 },
    JK_FF: { cat: 'Sequential', label: 'JK Flip-Flop', inputs: ['J', 'CLK', 'K'], outputs: ['Q', 'Q̅'], w: 92, h: 78 },
    T_FF: { cat: 'Sequential', label: 'T Flip-Flop', inputs: ['T', 'CLK'], outputs: ['Q', 'Q̅'], w: 92, h: 68 },

    LED: { cat: 'Outputs', label: 'LED', inputs: ['IN'], outputs: [], w: 60, h: 40 },
    PROBE: { cat: 'Outputs', label: 'Logic Probe', inputs: ['IN'], outputs: [], w: 76, h: 40 },
    Q_OUT: { cat: 'Outputs', label: 'Q Output', inputs: ['IN'], outputs: [], w: 72, h: 40 },
    QBAR_OUT: { cat: 'Outputs', label: 'Q̅ Output', inputs: ['IN'], outputs: [], w: 72, h: 40 }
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
    undoStack: [],
    redoStack: [],
    clipboard: null,
    nextId: 1,
    zoom: 1,
    clockTimer: null,
    draggingNode: null,
    dragOffset: { x: 0, y: 0 },

    initDefaultCircuit() {
      if (this.nodes.length > 0) return;
      this.nodes = [
        { id: 'n1', type: 'SWITCH', x: 80, y: 120, rot: 0, state: { val: 0 } },
        { id: 'n2', type: 'CLOCK', x: 80, y: 220, rot: 0, state: { val: 0 } },
        { id: 'n3', type: 'D_FF', x: 280, y: 155, rot: 0, state: { Q: 0, QBar: 1, prevClk: 0 } },
        { id: 'n4', type: 'LED', x: 470, y: 155, rot: 0, state: { val: 0 } },
        { id: 'n5', type: 'PROBE', x: 470, y: 215, rot: 0, state: { val: 1 } }
      ];
      this.wires = [
        { id: 'w1', fromNode: 'n1', fromPin: 'OUT', toNode: 'n3', toPin: 'D' },
        { id: 'w2', fromNode: 'n2', fromPin: 'CLK', toNode: 'n3', toPin: 'CLK' },
        { id: 'w3', fromNode: 'n3', fromPin: 'Q', toNode: 'n4', toPin: 'IN' },
        { id: 'w4', fromNode: 'n3', fromPin: 'Q̅', toNode: 'n5', toPin: 'IN' }
      ];
      this.nextId = 6;
      this.evaluateCircuit();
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
      const state = { Q: 0, QBar: 1, prevClk: 0, val: type === 'CONST_1' ? 1 : 0 };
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

    rotateSelected() {
      const node = this.nodes.find(n => n.id === this.selectedNodeId);
      if (!node) return;
      this.pushUndo();
      node.rot = (node.rot + 90) % 360;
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

    // Controlled cycle evaluation (max 6 passes to settle combinational + feedback without infinite loops)
    evaluateCircuit() {
      const pinValues = {}; // `${nodeId}:${pinName}` -> 0 | 1 | 'X' | 'Z'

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
        if (!wire) return 'Z'; // Disconnected pin
        const srcNode = this.nodes.find(n => n.id === wire.fromNode);
        if (!srcNode) return 'Z';
        return getOutputVal(srcNode, wire.fromPin);
      };

      // Combinational passes
      for (let pass = 0; pass < 6; pass++) {
        this.nodes.forEach(node => {
          const def = COMPONENT_DEFS[node.type];
          const ins = {};
          def.inputs.forEach(p => {
            const v = readInput(node.id, p);
            ins[p] = v;
            pinValues[`${node.id}:${p}`] = v;
          });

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
            case 'SR_FF':
            case 'JK_FF':
            case 'D_FF':
            case 'T_FF': {
              const clk = ins.CLK === 1 ? 1 : 0;
              const prevClk = node.state.prevClk || 0;
              if (prevClk === 0 && clk === 1 && pass === 0) {
                const ffKey = node.type.replace('_FF', '');
                const model = FlipFlops[ffKey];
                if (model) {
                  const res = model.evaluate(ins, node.state, 'rising');
                  node.state.Q = res.Q;
                  node.state.QBar = res.QBar;
                }
              }
              if (pass === 5) node.state.prevClk = clk;
              break;
            }
          }
        });
      }
      return pinValues;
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
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="cd-mode-edit" class="btn btn-sm ${this.mode === 'edit' ? 'btn-primary' : 'btn-secondary'}">Edit Mode</button>
            <button id="cd-mode-operate" class="btn btn-sm ${this.mode === 'operate' ? 'btn-primary' : 'btn-secondary'}">Operate Mode</button>
            <button id="cd-save-proj" class="btn btn-secondary btn-sm">Save Project</button>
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
              <div style="display:flex;gap:6px;">
                <button id="cd-zoom-out" class="btn btn-secondary btn-sm">-</button>
                <button id="cd-zoom-fit" class="btn btn-secondary btn-sm">Reset View</button>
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
              <li>• Click an output pin, then an input pin to wire.</li>
              <li>• Click a wire in Edit Mode to remove it.</li>
              <li>• Switch to <strong>Operate Mode</strong> to toggle switches &amp; pulse clocks.</li>
            </ul>
          </div>
        </div>
      `;

      this.bindDesignerEvents(container);
      this.renderCanvas(container);
    },

    bindDesignerEvents(container) {
      const canvasWrap = container.querySelector('#cd-canvas-wrap');

      container.querySelector('#cd-mode-edit').addEventListener('click', () => {
        this.mode = 'edit';
        this.pendingPin = null;
        this.render(container);
      });
      container.querySelector('#cd-mode-operate').addEventListener('click', () => {
        this.mode = 'operate';
        this.pendingPin = null;
        this.render(container);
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
        const x = (e.clientX - rect.left) / this.zoom;
        const y = (e.clientY - rect.top) / this.zoom;
        this.addNode(type, x - 35, y - 20);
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

      const nodesSvg = this.nodes.map(n => {
        const def = COMPONENT_DEFS[n.type];
        const selected = n.id === this.selectedNodeId;
        const valBadge = n.state.Q !== undefined && def.cat === 'Sequential'
          ? `Q=${n.state.Q}`
          : (n.state.val !== undefined ? `${n.state.val}` : (n.state.out !== undefined ? `${n.state.out}` : ''));

        const inPins = def.inputs.map(p => {
          const c = this.getPinCoords(n, p, false);
          return `<circle class="designer-pin" data-node="${n.id}" data-pin="${p}" data-dir="in" cx="${c.x}" cy="${c.y}" r="5" fill="var(--bg-surface)" stroke="var(--gate-stroke)" stroke-width="2"/>
                  <text x="${c.x + 8}" y="${c.y + 3}" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">${p}</text>`;
        }).join('');

        const outPins = def.outputs.map(p => {
          const c = this.getPinCoords(n, p, true);
          return `<circle class="designer-pin" data-node="${n.id}" data-pin="${p}" data-dir="out" cx="${c.x}" cy="${c.y}" r="5" fill="var(--accent-primary)" stroke="var(--gate-stroke)" stroke-width="2"/>
                  <text x="${c.x - 8}" y="${c.y + 3}" text-anchor="end" font-size="9" font-family="var(--font-mono)" fill="var(--text-muted)">${p}</text>`;
        }).join('');

        const fillCol = n.type === 'LED' && n.state.val === 1 ? 'var(--sig-high-bg)' : 'var(--gate-fill)';

        return `
          <g class="designer-node ${this.mode === 'operate' ? 'operate-mode' : ''}" data-node-id="${n.id}">
            <rect x="${n.x}" y="${n.y}" width="${def.w}" height="${def.h}" rx="6" fill="${fillCol}" stroke="${selected ? 'var(--accent-primary)' : 'var(--gate-stroke)'}" stroke-width="${selected ? 2.5 : 1.8}"/>
            <text x="${n.x + def.w / 2}" y="${n.y + def.h / 2 - 2}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-primary)">${def.label}</text>
            <text x="${n.x + def.w / 2}" y="${n.y + def.h / 2 + 12}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--accent-primary)">${valBadge}</text>
            ${inPins}
            ${outPins}
          </g>
        `;
      }).join('');

      wrap.innerHTML = `
        <svg id="designer-svg" viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
          <g transform="scale(${this.zoom})">
            ${wiresSvg}
            ${nodesSvg}
          </g>
        </svg>
      `;

      const svg = wrap.querySelector('#designer-svg');

      // Pin wiring
      svg.querySelectorAll('.designer-pin').forEach(pinEl => {
        pinEl.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.mode !== 'edit') return;
          const nodeId = pinEl.dataset.node;
          const pinName = pinEl.dataset.pin;
          const isOut = pinEl.dataset.dir === 'out';

          if (!this.pendingPin && isOut) {
            this.pendingPin = { nodeId, pinName };
            StateManager.showToast(`Select an input pin to connect from ${pinName}`, 'info', 1800);
          } else if (this.pendingPin && !isOut && this.pendingPin.nodeId !== nodeId) {
            this.pushUndo();
            // Remove existing wire to same input pin
            this.wires = this.wires.filter(w => !(w.toNode === nodeId && w.toPin === pinName));
            this.wires.push({
              id: `w${this.nextId++}`,
              fromNode: this.pendingPin.nodeId,
              fromPin: this.pendingPin.pinName,
              toNode: nodeId,
              toPin: pinName
            });
            this.pendingPin = null;
            this.renderCanvas(container);
          } else {
            this.pendingPin = null;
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
        if (!this.draggingNode || this.mode !== 'edit') return;
        const rect = svg.getBoundingClientRect();
        const ptX = ((e.clientX - rect.left) * (900 / rect.width)) / this.zoom;
        const ptY = ((e.clientY - rect.top) * (600 / rect.height)) / this.zoom;
        this.draggingNode.x = Math.max(10, Math.round((ptX - this.dragOffset.x) / 10) * 10);
        this.draggingNode.y = Math.max(10, Math.round((ptY - this.dragOffset.y) / 10) * 10);
        this.renderCanvas(container);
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
      el.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div class="output-metric"><span>Component</span><strong>${def.label}</strong></div>
          <div class="output-metric"><span>ID</span><span class="mono">${node.id}</span></div>
          <div class="output-metric"><span>Position</span><span class="mono">${node.x}, ${node.y}</span></div>
          <div class="output-metric"><span>State</span><span class="mono">${JSON.stringify(node.state)}</span></div>
        </div>
      `;
    }
  };

  global.FFLab.CircuitBuilder = CircuitBuilder;
})(window);
