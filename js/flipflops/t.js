(function (global) {
  'use strict';

  const TFlipFlop = {
    id: 'T',
    name: 'T Flip-Flop',
    fullName: 'Toggle (T) Flip-Flop',
    inputs: ['T'],
    outputs: ['Q', 'QBar'],
    equation: 'Q(next) = T ⊕ Q = T·Q̅ + T̅·Q',
    topologies: [
      { id: 'edge', label: 'Edge-Triggered T Flip-Flop' }
    ],
    defaultInputs: { T: 0 },

    evaluate(inputs, prevState, clockEvent) {
      const T = Number(inputs.T) === 1 ? 1 : 0;
      const prevQ = prevState.Q === 'X' ? 0 : Number(prevState.Q);
      const prevQBar = prevQ === 1 ? 0 : 1;

      if (!clockEvent) {
        return {
          Q: prevState.Q,
          QBar: prevState.QBar,
          operation: 'No Clock Edge',
          invalid: false,
          explanation: `Clock is idle. T = ${T}. Output Q remains ${prevState.Q}.`
        };
      }

      if (T === 0) {
        return {
          Q: prevQ,
          QBar: prevQBar,
          operation: 'Hold',
          invalid: false,
          explanation: `T = 0 on ${clockEvent} clock edge. Hold operation: Q remains ${prevQ}.`
        };
      }

      const nextQ = prevQ === 1 ? 0 : 1;
      const nextQBar = nextQ === 1 ? 0 : 1;
      return {
        Q: nextQ,
        QBar: nextQBar,
        operation: 'Toggle',
        invalid: false,
        explanation: `T = 1 on ${clockEvent} clock edge. Toggle operation: Q inverted from ${prevQ} to ${nextQ} (divides clock frequency by 2).`
      };
    },

    getTruthTable() {
      return [
        { T: 0, prevQ: '0', nextQ: '0', nextQBar: '1', op: 'Hold' },
        { T: 0, prevQ: '1', nextQ: '1', nextQBar: '0', op: 'Hold' },
        { T: 1, prevQ: '0', nextQ: '1', nextQBar: '0', op: 'Toggle' },
        { T: 1, prevQ: '1', nextQ: '0', nextQBar: '1', op: 'Toggle' }
      ];
    },

    getCharacteristicTable() {
      return [
        { T: 0, Q: 0, nextQ: 0, op: 'Hold' },
        { T: 0, Q: 1, nextQ: 1, op: 'Hold' },
        { T: 1, Q: 0, nextQ: 1, op: 'Toggle' },
        { T: 1, Q: 1, nextQ: 0, op: 'Toggle' }
      ];
    },

    getExcitationTable() {
      return [
        { Q: 0, nextQ: 0, T: '0', note: 'No change (Hold)' },
        { Q: 0, nextQ: 1, T: '1', note: 'State change (Toggle)' },
        { Q: 1, nextQ: 0, T: '1', note: 'State change (Toggle)' },
        { Q: 1, nextQ: 1, T: '0', note: 'No change (Hold)' }
      ];
    }
  };

  global.FFLab = global.FFLab || {};
  global.FFLab.FlipFlops = global.FFLab.FlipFlops || {};
  global.FFLab.FlipFlops.T = TFlipFlop;
})(window);
