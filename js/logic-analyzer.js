(function (global) {
  'use strict';

  const { StateManager, SimulationEngine } = global.FFLab;

  const LogicAnalyzer = {
    renderTable(container) {
      if (!container) return;
      const history = SimulationEngine.history.slice().reverse().slice(0, 40);
      if (history.length === 0) {
        container.innerHTML = '<div style="padding:16px;color:var(--text-muted);">No events captured yet.</div>';
        return;
      }

      const rows = history.map(evt => {
        const inputsStr = Object.entries(evt.inputs).map(([k, v]) => `${k}=${v}`).join(' ');
        return `
          <tr>
            <td class="mono">t${evt.id}</td>
            <td><span class="badge badge-neutral">${evt.type}</span></td>
            <td class="mono">${inputsStr}</td>
            <td class="mono">CLK=${evt.clock} ${evt.edge ? `(${evt.edge})` : ''}</td>
            <td class="mono">${evt.prevQ} → <strong>${evt.Q}</strong></td>
            <td>${StateManager.escapeHtml(evt.operation)}</td>
          </tr>
        `;
      }).join('');

      container.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Circuit</th>
              <th>Inputs</th>
              <th>Clock</th>
              <th>Transition</th>
              <th>Operation</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    },

    exportCSV() {
      const headers = ['Time', 'Circuit', 'Inputs', 'Clock', 'Edge', 'PrevQ', 'Q', 'QBar', 'Operation'];
      const rows = SimulationEngine.history.map(e => [
        `t${e.id}`,
        e.type,
        Object.entries(e.inputs).map(([k, v]) => `${k}=${v}`).join(' '),
        e.clock,
        e.edge || 'none',
        e.prevQ,
        e.Q,
        e.QBar,
        e.operation
      ]);
      const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `logic_analyzer_log.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  global.FFLab.LogicAnalyzer = LogicAnalyzer;
})(window);
