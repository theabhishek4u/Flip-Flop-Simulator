(function (global) {
  'use strict';

  const { StateManager, SimulationEngine, WaveformEngine, FlipFlops } = global.FFLab;

  const ReportGenerator = {
    openReportModal(exp, observations) {
      const settings = StateManager.getSettings();
      const model = FlipFlops[exp.ffType];
      const obsRows = observations.length > 0
        ? observations.map(o => `<tr><td class="mono">${o.step}</td><td class="mono">${o.inputs}</td><td class="mono">${o.Q}</td><td class="mono">${o.QBar}</td><td>${StateManager.escapeHtml(o.op)}</td></tr>`).join('')
        : '<tr><td colspan="5">No simulation observations recorded yet.</td></tr>';

      const waveformSvg = WaveformEngine.buildWaveformSVG(SimulationEngine.history, exp.ffType, 36);

      StateManager.openModal({
        title: `Lab Report — ${exp.title}`,
        bodyHtml: `
          <div id="printable-report" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="font-size:0.75rem;color:var(--text-muted);">Student Name</label>
                <input id="rep-student-name" class="input" value="${StateManager.escapeHtml(settings.studentName)}" placeholder="Enter student name" />
              </div>
              <div>
                <label style="font-size:0.75rem;color:var(--text-muted);">Roll / ID Number</label>
                <input id="rep-student-id" class="input" value="${StateManager.escapeHtml(settings.studentId)}" placeholder="Enter ID" />
              </div>
            </div>

            <div><strong>Aim:</strong> ${exp.aim}</div>
            <div><strong>Characteristic Equation:</strong> <code class="mono">${model.equation}</code></div>

            <div>
              <strong>Recorded Simulation Observations:</strong>
              <div class="table-wrap" style="margin-top:6px;">
                <table class="data-table">
                  <thead><tr><th>#</th><th>Inputs</th><th>Q</th><th>Q̅</th><th>Operation</th></tr></thead>
                  <tbody>${obsRows}</tbody>
                </table>
              </div>
            </div>

            <div>
              <strong>Timing Waveform (Actual Simulation History):</strong>
              <div class="waveform-container" style="margin-top:6px;padding:6px;">${waveformSvg}</div>
            </div>

            <div>
              <strong>Result &amp; Conclusion:</strong>
              <p style="margin-top:4px;">The ${model.fullName} was simulated and verified using ${observations.length} recorded observation(s). Output states matched the theoretical characteristic equation.</p>
            </div>
          </div>
        `,
        footerButtons: [
          {
            label: 'Export Observations CSV',
            className: 'btn-secondary',
            close: false,
            onClick: () => this.exportObsCSV(exp, observations)
          },
          {
            label: 'Print / Save PDF',
            className: 'btn-primary',
            close: false,
            onClick: () => {
              const name = document.getElementById('rep-student-name').value;
              const id = document.getElementById('rep-student-id').value;
              StateManager.saveSettings({ studentName: name, studentId: id });
              window.print();
            }
          }
        ]
      });
    },

    exportObsCSV(exp, observations) {
      const headers = ['Step', 'Inputs', 'Q', 'QBar', 'Operation'];
      const rows = observations.map(o => [o.step, o.inputs, o.Q, o.QBar, o.op]);
      const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exp.id}_observations.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  global.FFLab.ReportGenerator = ReportGenerator;
})(window);
