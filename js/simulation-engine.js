(function (global) {
  'use strict';

  const { StateManager, FlipFlops } = global.FFLab;

  const SimulationEngine = {
    activeType: 'SR',
    topology: 'nor',
    clockEdge: 'rising', // 'rising' | 'falling'
    inputs: { S: 0, R: 0 },
    state: { Q: 0, QBar: 1, masterQ: 0, masterQBar: 1 },
    previousState: { Q: 0, QBar: 1 },
    clockValue: 0,
    tickCount: 0,
    lastOperation: 'Initialized',
    lastTransition: 'None',
    explanation: 'Simulator ready. Toggle inputs and trigger a clock pulse to observe state transitions.',
    history: [], // Event history shared with WaveformEngine and LogicAnalyzer
    capturePaused: false,

    init() {
      const settings = StateManager.getSettings();
      this.clockEdge = settings.defaultClockEdge || 'rising';
      this.selectFlipFlop('SR', true);
    },

    getModel(type = this.activeType) {
      return FlipFlops[type] || FlipFlops.SR;
    },

    selectFlipFlop(type, silent = false) {
      if (!FlipFlops[type]) return;
      this.activeType = type;
      const model = this.getModel(type);
      this.topology = model.topologies[0].id;
      this.inputs = Object.assign({}, model.defaultInputs);
      this.reset(silent);
      StateManager.recordActivity('recentSimulator', { type, name: model.name });
      if (!silent) {
        StateManager.emit('sim:typeChanged', this.getSnapshot());
      }
    },

    setTopology(topologyId) {
      this.topology = topologyId;
      this.reset(false);
    },

    setClockEdge(edge) {
      this.clockEdge = edge === 'falling' ? 'falling' : 'rising';
      StateManager.emit('sim:updated', this.getSnapshot());
    },

    setInput(name, value) {
      if (!(name in this.inputs)) return;
      const val = Number(value) === 1 ? 1 : 0;
      if (this.inputs[name] === val) return;
      this.inputs[name] = val;
      this.explanation = `Input ${name} changed to ${val}. Trigger a ${this.clockEdge} clock edge to latch.`;
      this.recordEvent('input-change', null);
      StateManager.emit('sim:updated', this.getSnapshot());
    },

    loadInputs(inputObj) {
      Object.keys(inputObj).forEach(k => {
        if (k in this.inputs) {
          this.inputs[k] = Number(inputObj[k]) === 1 ? 1 : 0;
        }
      });
      this.explanation = `Loaded inputs (${Object.entries(this.inputs).map(([k, v]) => `${k}=${v}`).join(', ')}). Trigger clock pulse to evaluate.`;
      this.recordEvent('input-load', null);
      StateManager.emit('sim:updated', this.getSnapshot());
    },

    // Deterministic clock transition: only triggers flip-flop evaluation on configured edge (or both edges in Master-Slave JK)
    stepClock(nextClockVal) {
      const prevClk = this.clockValue;
      const nextClk = Number(nextClockVal) === 1 ? 1 : 0;
      if (prevClk === nextClk) return;

      this.clockValue = nextClk;
      const edge = prevClk === 0 && nextClk === 1 ? 'rising' : 'falling';

      const isMasterSlave = this.activeType === 'JK' && this.topology === 'master-slave';
      const shouldEvaluate = isMasterSlave || edge === this.clockEdge;

      if (shouldEvaluate) {
        this.evaluateOnEdge(edge);
      } else {
        this.recordEvent('clock-idle-edge', edge);
        this.explanation = `Clock transitioned (${edge} edge), but active edge is set to ${this.clockEdge}. Output Q remains ${this.state.Q}.`;
        StateManager.emit('sim:updated', this.getSnapshot());
      }
    },

    pulseClock() {
      // Full deterministic pulse: 0 -> 1 -> 0
      if (this.clockValue === 1) {
        this.stepClock(0);
      }
      this.stepClock(1);
      this.stepClock(0);
    },

    evaluateOnEdge(edge) {
      const model = this.getModel();
      this.previousState = { Q: this.state.Q, QBar: this.state.QBar };
      const result = model.evaluate(this.inputs, this.state, edge, { topology: this.topology });

      this.state = {
        Q: result.Q,
        QBar: result.QBar,
        masterQ: result.masterQ !== undefined ? result.masterQ : result.Q,
        masterQBar: result.masterQBar !== undefined ? result.masterQBar : result.QBar
      };
      this.lastOperation = result.operation;
      this.lastTransition = `${this.previousState.Q} → ${this.state.Q}`;
      this.explanation = result.explanation;

      this.recordEvent('clock-edge', edge);
      StateManager.emit('sim:evaluated', this.getSnapshot());
      StateManager.emit('sim:updated', this.getSnapshot());
    },

    recordEvent(kind, edge) {
      if (this.capturePaused) return;
      this.tickCount += 1;
      const evt = {
        id: this.tickCount,
        time: this.tickCount,
        timestamp: Date.now(),
        kind,
        edge,
        type: this.activeType,
        clock: this.clockValue,
        inputs: Object.assign({}, this.inputs),
        prevQ: this.previousState.Q,
        Q: this.state.Q,
        QBar: this.state.QBar,
        operation: this.lastOperation,
        explanation: this.explanation
      };
      this.history.push(evt);
      if (this.history.length > 200) {
        this.history.shift();
      }
      StateManager.emit('sim:historyUpdated', this.history);
    },

    clearHistory() {
      this.history = [];
      this.tickCount = 0;
      this.recordEvent('reset', null);
      StateManager.emit('sim:historyUpdated', this.history);
    },

    reset(silent = false) {
      const model = this.getModel();
      this.inputs = Object.assign({}, model.defaultInputs);
      this.previousState = { Q: 0, QBar: 1 };
      this.state = { Q: 0, QBar: 1, masterQ: 0, masterQBar: 1 };
      this.clockValue = 0;
      this.lastOperation = 'Reset';
      this.lastTransition = 'None';
      this.explanation = `${model.name} reset to initial state (Q = 0, Q̅ = 1).`;
      this.recordEvent('reset', null);
      if (!silent) {
        StateManager.emit('sim:updated', this.getSnapshot());
      }
    },

    getSnapshot() {
      return {
        type: this.activeType,
        topology: this.topology,
        clockEdge: this.clockEdge,
        clockValue: this.clockValue,
        inputs: Object.assign({}, this.inputs),
        state: Object.assign({}, this.state),
        previousState: Object.assign({}, this.previousState),
        lastOperation: this.lastOperation,
        lastTransition: this.lastTransition,
        explanation: this.explanation,
        historyCount: this.history.length
      };
    }
  };

  global.FFLab.SimulationEngine = SimulationEngine;
})(window);
