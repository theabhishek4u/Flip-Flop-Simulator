(function (global) {
  'use strict';

  const DFlipFlop = {
    id: 'D',
    name: 'D Flip-Flop',
    fullName: 'Data / Delay (D) Flip-Flop',
    inputs: ['D'],
    outputs: ['Q', 'QBar'],
    equation: 'Q(next) = D',
    topologies: [
      { id: 'edge', label: 'Positive/Negative Edge-Triggered D' }
    ],
    defaultInputs: { D: 0 },

    evaluate(inputs, prevState, clockEvent) {
      const D = Number(inputs.D) === 1 ? 1 : 0;

      if (!clockEvent) {
        return {
          Q: prevState.Q,
          QBar: prevState.QBar,
          operation: 'No Clock Edge',
          invalid: false,
          explanation: `Clock is idle. D = ${D}, but output Q remains latched at ${prevState.Q} until the active clock edge.`
        };
      }

      const nextQ = D;
      const nextQBar = D === 1 ? 0 : 1;
      const op = D === 1 ? 'Set (Store 1)' : 'Reset (Store 0)';

      return {
        Q: nextQ,
        QBar: nextQBar,
        operation: op,
        invalid: false,
        explanation: `D = ${D} was sampled on the ${clockEvent} clock edge. Output Q updated to ${nextQ} and Q̅ to ${nextQBar}.`
      };
    },

    getTruthTable() {
      return [
        { D: 0, prevQ: '0', nextQ: '0', nextQBar: '1', op: 'Reset (Store 0)' },
        { D: 0, prevQ: '1', nextQ: '0', nextQBar: '1', op: 'Reset (Store 0)' },
        { D: 1, prevQ: '0', nextQ: '1', nextQBar: '0', op: 'Set (Store 1)' },
        { D: 1, prevQ: '1', nextQ: '1', nextQBar: '0', op: 'Set (Store 1)' }
      ];
    },

    getCharacteristicTable() {
      return [
        { D: 0, Q: 0, nextQ: 0, op: 'Reset' },
        { D: 0, Q: 1, nextQ: 0, op: 'Reset' },
        { D: 1, Q: 0, nextQ: 1, op: 'Set' },
        { D: 1, Q: 1, nextQ: 1, op: 'Set' }
      ];
    },

    getExcitationTable() {
      return [
        { Q: 0, nextQ: 0, D: '0', note: 'Input D matches desired next state' },
        { Q: 0, nextQ: 1, D: '1', note: 'Input D matches desired next state' },
        { Q: 1, nextQ: 0, D: '0', note: 'Input D matches desired next state' },
        { Q: 1, nextQ: 1, D: '1', note: 'Input D matches desired next state' }
      ];
    }
  };

  global.FFLab = global.FFLab || {};
  global.FFLab.FlipFlops = global.FFLab.FlipFlops || {};
  global.FFLab.FlipFlops.D = DFlipFlop;
})(window);
