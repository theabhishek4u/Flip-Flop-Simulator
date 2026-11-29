(function (global) {
  'use strict';

  const { StateManager, SimulationEngine, FlipFlops, Router } = global.FFLab;

  const TruthTableExplorer = {
    selectedType: 'SR',
    activeTab: 'basic', // 'basic' | 'characteristic' | 'excitation' | 'transition'
    searchQuery: '',

    render(container) {
      this.selectedType = SimulationEngine.activeType || 'SR';
      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Truth Table Explorer</h1>
            <p class="view-subtitle">Analyze Basic, Characteristic, Excitation, and State Transition tables. Click any valid row to load inputs into the simulator.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select id="tt-type-select" class="select" style="width:auto;" aria-label="Select Flip-Flop Type">
              <option value="SR" ${this.selectedType === 'SR' ? 'selected' : ''}>SR Flip-Flop</option>
              <option value="JK" ${this.selectedType === 'JK' ? 'selected' : ''}>JK Flip-Flop</option>
              <option value="D" ${this.selectedType === 'D' ? 'selected' : ''}>D Flip-Flop</option>
              <option value="T" ${this.selectedType === 'T' ? 'selected' : ''}>T Flip-Flop</option>
            </select>
            <button id="tt-copy-btn" class="btn btn-secondary btn-sm">Copy Table</button>
            <button id="tt-csv-btn" class="btn btn-secondary btn-sm">Export CSV</button>
            <button id="tt-print-btn" class="btn btn-secondary btn-sm">Print</button>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
            <div class="tabs" style="margin-bottom:0;border-bottom:none;">
              <button class="tab-btn ${this.activeTab === 'basic' ? 'active' : ''}" data-tt-tab="basic">Basic Truth Table</button>
              <button class="tab-btn ${this.activeTab === 'characteristic' ? 'active' : ''}" data-tt-tab="characteristic">Characteristic Table</button>
              <button class="tab-btn ${this.activeTab === 'excitation' ? 'active' : ''}" data-tt-tab="excitation">Excitation Table</button>
              <button class="tab-btn ${this.activeTab === 'transition' ? 'active' : ''}" data-tt-tab="transition">State Transition</button>
            </div>
            <input type="search" id="tt-filter-input" class="input" style="max-width:240px;" placeholder="Filter rows (e.g. Toggle, 1)..." value="${StateManager.escapeHtml(this.searchQuery)}" />
          </div>

          <div id="tt-equation-banner" class="alert alert-info" style="margin-bottom:16px;"></div>
          <div id="tt-table-container" class="table-wrap"></div>
        </div>
      `;

      container.querySelector('#tt-type-select').addEventListener('change', (e) => {
        this.selectedType = e.target.value;
        SimulationEngine.selectFlipFlop(this.selectedType);
        this.renderTableContent(container);
      });

      container.querySelectorAll('[data-tt-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.activeTab = btn.dataset.ttTab;
          container.querySelectorAll('[data-tt-tab]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderTableContent(container);
        });
      });

      container.querySelector('#tt-filter-input').addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTableContent(container);
      });

      container.querySelector('#tt-copy-btn').addEventListener('click', () => this.copyTable());
      container.querySelector('#tt-csv-btn').addEventListener('click', () => this.exportCSV());
      container.querySelector('#tt-print-btn').addEventListener('click', () => window.print());

      this.renderTableContent(container);
    },

    getTableData() {
      const model = FlipFlops[this.selectedType];
      const inputs = model.inputs;
      let headers = [];
      let rows = [];

      if (this.activeTab === 'basic') {
        headers = [...inputs, 'Q(prev)', 'Q(next)', 'Q̅(next)', 'Operation'];
        rows = model.getTruthTable().map(r => ({
          cells: [...inputs.map(k => r[k]), r.prevQ, r.nextQ, r.nextQBar, r.op],
          inputValues: Object.fromEntries(inputs.map(k => [k, r[k]])),
          prevQ: r.prevQ,
          invalid: r.nextQ === 'X'
        }));
      } else if (this.activeTab === 'characteristic') {
        headers = [...inputs, 'Q(t)', 'Q(t+1)', 'Operation'];
        rows = model.getCharacteristicTable().map(r => ({
          cells: [...inputs.map(k => r[k]), r.Q, r.nextQ, r.op],
          inputValues: Object.fromEntries(inputs.map(k => [k, r[k]])),
          prevQ: String(r.Q),
          invalid: r.nextQ === 'X'
        }));
      } else if (this.activeTab === 'excitation') {
        headers = ['Q(t)', 'Q(t+1)', ...inputs, 'Notes'];
        rows = model.getExcitationTable().map(r => ({
          cells: [r.Q, r.nextQ, ...inputs.map(k => r[k]), r.note],
          inputValues: null,
          invalid: false
        }));
      } else {
        headers = ['Present State Q', ...inputs, 'Next State Q+', 'Transition'];
        rows = model.getTruthTable().map(r => ({
          cells: [r.prevQ, ...inputs.map(k => r[k]), r.nextQ, `${r.prevQ} → ${r.nextQ} (${r.op})`],
          inputValues: Object.fromEntries(inputs.map(k => [k, r[k]])),
          prevQ: r.prevQ,
          invalid: r.nextQ === 'X'
        }));
      }

      if (this.searchQuery) {
        rows = rows.filter(r => r.cells.some(c => String(c).toLowerCase().includes(this.searchQuery)));
      }

      return { headers, rows, model };
    },

    renderTableContent(container) {
      const { headers, rows, model } = this.getTableData();
      const banner = container.querySelector('#tt-equation-banner');
      banner.innerHTML = `<strong>${model.fullName}</strong> &nbsp;|&nbsp; Characteristic Equation: <code class="mono">${model.equation}</code>`;

      const simSnap = SimulationEngine.getSnapshot();
      const wrap = container.querySelector('#tt-table-container');

      const tbody = rows.map((row, idx) => {
        const isCurrent = simSnap.type === this.selectedType && row.inputValues &&
          Object.entries(row.inputValues).every(([k, v]) => Number(simSnap.inputs[k]) === Number(v)) &&
          String(simSnap.state.Q) === String(row.prevQ);

        const clickable = row.inputValues && !row.invalid;
        return `
          <tr class="${isCurrent ? 'active-row' : ''}" ${clickable ? `data-row-idx="${idx}" style="cursor:pointer;" title="Click to load inputs into Simulator"` : ''}>
            ${row.cells.map(c => `<td class="mono">${StateManager.escapeHtml(c)}</td>`).join('')}
          </tr>
        `;
      }).join('');

      wrap.innerHTML = `
        <table class="data-table">
          <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${tbody || '<tr><td colspan="10">No matching rows found.</td></tr>'}</tbody>
        </table>
      `;

      wrap.querySelectorAll('tr[data-row-idx]').forEach(tr => {
        tr.addEventListener('click', () => {
          const row = rows[Number(tr.dataset.rowIdx)];
          if (row && row.inputValues) {
            SimulationEngine.selectFlipFlop(this.selectedType);
            SimulationEngine.loadInputs(row.inputValues);
            StateManager.showToast(`Loaded ${this.selectedType} inputs into Simulator`, 'success');
            Router.navigate('simulator');
          }
        });
      });
    },

    copyTable() {
      const { headers, rows } = this.getTableData();
      const text = [headers.join('\t'), ...rows.map(r => r.cells.join('\t'))].join('\n');
      navigator.clipboard.writeText(text).then(() => {
        StateManager.showToast('Table copied to clipboard', 'success');
      }).catch(() => {
        StateManager.showToast('Clipboard copy unavailable', 'warning');
      });
    },

    exportCSV() {
      const { headers, rows } = this.getTableData();
      const csv = [headers.join(','), ...rows.map(r => r.cells.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.selectedType}_${this.activeTab}_table.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  global.FFLab.TruthTableExplorer = TruthTableExplorer;
})(window);
