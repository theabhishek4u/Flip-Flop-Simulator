(function (global) {
  'use strict';

  const JKFlipFlop = {
    id: 'JK',
    name: 'JK Flip-Flop',
    fullName: 'Jack-Kilby (JK) Flip-Flop',
    inputs: ['J', 'K'],
    outputs: ['Q', 'QBar'],
    equation: 'Q(next) = J·Q̅ + K̅·Q',
    topologies: [
      { id: 'edge', label: 'Edge-Triggered JK (Default)' },
      { id: 'master-slave', label: 'Master-Slave JK (Educational)' }
    ],
    defaultInputs: { J: 0, K: 0 },

    evaluate(inputs, prevState, clockEvent, options = {}) {
      const J = Number(inputs.J) === 1 ? 1 : 0;
      const K = Number(inputs.K) === 1 ? 1 : 0;
      const prevQ = prevState.Q === 'X' ? 0 : Number(prevState.Q);
      const prevQBar = prevQ === 1 ? 0 : 1;

      if (options.topology === 'master-slave') {
        return this.evaluateMasterSlave(J, K, prevState, clockEvent);
      }

      if (!clockEvent) {
        return {
          Q: prevState.Q,
          QBar: prevState.QBar,
          operation: 'No Clock Edge',
          invalid: false,
          explanation: `Clock is idle. J = ${J}, K = ${K}. Output remains latched at Q = ${prevState.Q}.`
        };
      }

      if (J === 0 && K === 0) {
        return {
          Q: prevQ,
          QBar: prevQBar,
          operation: 'Hold',
          invalid: false,
          explanation: `J = 0 and K = 0 on ${clockEvent} clock edge. Hold operation: Q remains ${prevQ}.`
        };
      }

      if (J === 0 && K === 1) {
        return {
          Q: 0,
          QBar: 1,
          operation: 'Reset',
          invalid: false,
          explanation: `J = 0 and K = 1 on ${clockEvent} clock edge. Reset operation: Q becomes 0, Q̅ becomes 1.`
        };
      }

      if (J === 1 && K === 0) {
        return {
          Q: 1,
          QBar: 0,
          operation: 'Set',
          invalid: false,
          explanation: `J = 1 and K = 0 on ${clockEvent} clock edge. Set operation: Q becomes 1, Q̅ becomes 0.`
        };
      }

      // J === 1 && K === 1 -> Toggle
      const nextQ = prevQ === 1 ? 0 : 1;
      const nextQBar = nextQ === 1 ? 0 : 1;
      return {
        Q: nextQ,
        QBar: nextQBar,
        operation: 'Toggle',
        invalid: false,
        explanation: `J = 1 and K = 1. A ${clockEvent} clock edge was detected. The JK Flip-Flop toggled its previous state (${prevQ} → ${nextQ}).`
      };
    },

    evaluateMasterSlave(J, K, prevState, clockEvent) {
      const slaveQ = prevState.Q === 'X' ? 0 : Number(prevState.Q);
      const slaveQBar = slaveQ === 1 ? 0 : 1;
      let masterQ = prevState.masterQ !== undefined ? prevState.masterQ : slaveQ;
      let masterQBar = masterQ === 1 ? 0 : 1;

      if (clockEvent === 'rising') {
        // Master captures inputs when CLK goes HIGH (Slave is isolated)
        if (J === 0 && K === 1) masterQ = 0;
        else if (J === 1 && K === 0) masterQ = 1;
        else if (J === 1 && K === 1) masterQ = slaveQ === 1 ? 0 : 1;
        masterQBar = masterQ === 1 ? 0 : 1;

        return {
          Q: slaveQ,
          QBar: slaveQBar,
          masterQ,
          masterQBar,
          operation: 'Master Sampling (CLK=1)',
          invalid: false,
          explanation: `Master-Slave JK (Rising Edge): Master latch sampled J=${J}, K=${K} → Master Q = ${masterQ}. Slave output Q remains ${slaveQ} until falling edge.`
        };
      }

      if (clockEvent === 'falling') {
        // Slave copies Master when CLK goes LOW
        const nextQ = masterQ;
        const nextQBar = nextQ === 1 ? 0 : 1;
        return {
          Q: nextQ,
          QBar: nextQBar,
          masterQ,
          masterQBar,
          operation: 'Slave Transfer (CLK=0)',
          invalid: false,
          explanation: `Master-Slave JK (Falling Edge): Master is isolated; Slave transfers Master Q (${masterQ}) to final output Q = ${nextQ}. Race-around is eliminated!`
        };
      }

      return {
        Q: slaveQ,
        QBar: slaveQBar,
        masterQ,
        masterQBar,
        operation: 'Idle',
        invalid: false,
        explanation: `Master-Slave JK idle. Master Q = ${masterQ}, Slave Q = ${slaveQ}.`
      };
    },

    getTruthTable() {
      return [
        { J: 0, K: 0, prevQ: '0', nextQ: '0', nextQBar: '1', op: 'Hold' },
        { J: 0, K: 0, prevQ: '1', nextQ: '1', nextQBar: '0', op: 'Hold' },
        { J: 0, K: 1, prevQ: '0', nextQ: '0', nextQBar: '1', op: 'Reset' },
        { J: 0, K: 1, prevQ: '1', nextQ: '0', nextQBar: '1', op: 'Reset' },
        { J: 1, K: 0, prevQ: '0', nextQ: '1', nextQBar: '0', op: 'Set' },
        { J: 1, K: 0, prevQ: '1', nextQ: '1', nextQBar: '0', op: 'Set' },
        { J: 1, K: 1, prevQ: '0', nextQ: '1', nextQBar: '0', op: 'Toggle' },
        { J: 1, K: 1, prevQ: '1', nextQ: '0', nextQBar: '1', op: 'Toggle' }
      ];
    },

    getCharacteristicTable() {
      return this.getTruthTable().map(r => ({
        J: r.J, K: r.K, Q: Number(r.prevQ), nextQ: Number(r.nextQ), op: r.op
      }));
    },

    getExcitationTable() {
      return [
        { Q: 0, nextQ: 0, J: '0', K: 'X', note: 'Hold or Reset' },
        { Q: 0, nextQ: 1, J: '1', K: 'X', note: 'Set or Toggle' },
        { Q: 1, nextQ: 0, J: 'X', K: '1', note: 'Reset or Toggle' },
        { Q: 1, nextQ: 1, J: 'X', K: '0', note: 'Hold or Set' }
      ];
    }
  };

  global.FFLab = global.FFLab || {};
  global.FFLab.FlipFlops = global.FFLab.FlipFlops || {};
  global.FFLab.FlipFlops.JK = JKFlipFlop;
})(window);
