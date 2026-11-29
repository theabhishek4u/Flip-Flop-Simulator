(function (global) {
  'use strict';

  const SRFlipFlop = {
    id: 'SR',
    name: 'SR Flip-Flop',
    fullName: 'Set-Reset (SR) Flip-Flop',
    inputs: ['S', 'R'],
    outputs: ['Q', 'QBar'],
    equation: 'Q(next) = S + R̅·Q  (Constraint: S·R = 0)',
    topologies: [
      { id: 'nor', label: 'Clocked NOR Latch (Default)' },
      { id: 'nand', label: 'Clocked NAND Latch' }
    ],
    defaultInputs: { S: 0, R: 0 },

    evaluate(inputs, prevState, clockEvent, options = {}) {
      const S = Number(inputs.S) === 1 ? 1 : 0;
      const R = Number(inputs.R) === 1 ? 1 : 0;
      const prevQ = prevState.Q;
      const prevQBar = prevState.QBar;

      if (!clockEvent) {
        return {
          Q: prevQ,
          QBar: prevQBar,
          operation: 'No Clock Edge',
          invalid: prevQ === 'X',
          explanation: `Clock is idle. S = ${S}, R = ${R}. Output remains latched at Q = ${prevQ}, Q̅ = ${prevQBar}.`
        };
      }

      if (S === 0 && R === 0) {
        return {
          Q: prevQ,
          QBar: prevQBar,
          operation: 'Hold',
          invalid: prevQ === 'X',
          explanation: `S = 0 and R = 0 on ${clockEvent} clock edge. Hold operation: SR Flip-Flop retains previous state (Q = ${prevQ}).`
        };
      }

      if (S === 0 && R === 1) {
        return {
          Q: 0,
          QBar: 1,
          operation: 'Reset',
          invalid: false,
          explanation: `S = 0 and R = 1 on ${clockEvent} clock edge. Reset operation: Q is cleared to 0 and Q̅ becomes 1.`
        };
      }

      if (S === 1 && R === 0) {
        return {
          Q: 1,
          QBar: 0,
          operation: 'Set',
          invalid: false,
          explanation: `S = 1 and R = 0 on ${clockEvent} clock edge. Set operation: Q is set to 1 and Q̅ becomes 0.`
        };
      }

      // S === 1 && R === 1
      return {
        Q: 'X',
        QBar: 'X',
        operation: 'Invalid (Forbidden)',
        invalid: true,
        explanation: `FORBIDDEN STATE: S = 1 and R = 1 on ${clockEvent} clock edge! Both cross-coupled gates are forced simultaneously, violating Q̅ = NOT(Q) and causing an unpredictable race condition when the clock returns low.`
      };
    },

    getTruthTable() {
      return [
        { S: 0, R: 0, prevQ: '0', nextQ: '0', nextQBar: '1', op: 'Hold' },
        { S: 0, R: 0, prevQ: '1', nextQ: '1', nextQBar: '0', op: 'Hold' },
        { S: 0, R: 1, prevQ: '0', nextQ: '0', nextQBar: '1', op: 'Reset' },
        { S: 0, R: 1, prevQ: '1', nextQ: '0', nextQBar: '1', op: 'Reset' },
        { S: 1, R: 0, prevQ: '0', nextQ: '1', nextQBar: '0', op: 'Set' },
        { S: 1, R: 0, prevQ: '1', nextQ: '1', nextQBar: '0', op: 'Set' },
        { S: 1, R: 1, prevQ: '0', nextQ: 'X', nextQBar: 'X', op: 'Invalid' },
        { S: 1, R: 1, prevQ: '1', nextQ: 'X', nextQBar: 'X', op: 'Invalid' }
      ];
    },

    getCharacteristicTable() {
      return [
        { S: 0, R: 0, Q: 0, nextQ: 0, op: 'Hold' },
        { S: 0, R: 0, Q: 1, nextQ: 1, op: 'Hold' },
        { S: 0, R: 1, Q: 0, nextQ: 0, op: 'Reset' },
        { S: 0, R: 1, Q: 1, nextQ: 0, op: 'Reset' },
        { S: 1, R: 0, Q: 0, nextQ: 1, op: 'Set' },
        { S: 1, R: 0, Q: 1, nextQ: 1, op: 'Set' },
        { S: 1, R: 1, Q: 0, nextQ: 'X', op: 'Forbidden' },
        { S: 1, R: 1, Q: 1, nextQ: 'X', op: 'Forbidden' }
      ];
    },

    getExcitationTable() {
      return [
        { Q: 0, nextQ: 0, S: '0', R: 'X', note: 'Hold or Reset' },
        { Q: 0, nextQ: 1, S: '1', R: '0', note: 'Set required' },
        { Q: 1, nextQ: 0, S: '0', R: '1', note: 'Reset required' },
        { Q: 1, nextQ: 1, S: 'X', R: '0', note: 'Hold or Set' }
      ];
    }
  };

  global.FFLab = global.FFLab || {};
  global.FFLab.FlipFlops = global.FFLab.FlipFlops || {};
  global.FFLab.FlipFlops.SR = SRFlipFlop;
})(window);
