(function (global) {
  'use strict';

  const { StateManager, SimulationEngine, CircuitBuilder, Router } = global.FFLab;

  const DB_NAME = 'FlipFlopLabProDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'projects';
  const FALLBACK_KEY = 'fflab_projects_fallback_v2';

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const ProjectManager = {
    async listProjects() {
      try {
        const db = await openDB();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = store.getAll();
          req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.updatedAt - a.updatedAt));
          req.onerror = () => reject(req.error);
        });
      } catch {
        try {
          return JSON.parse(localStorage.getItem(FALLBACK_KEY) || '[]');
        } catch {
          return [];
        }
      }
    },

    async saveProject(project) {
      const record = Object.assign({
        id: project.id || `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        updatedAt: Date.now()
      }, project);

      try {
        const db = await openDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        const list = await this.listProjects();
        const idx = list.findIndex(p => p.id === record.id);
        if (idx >= 0) list[idx] = record;
        else list.unshift(record);
        localStorage.setItem(FALLBACK_KEY, JSON.stringify(list));
      }

      StateManager.recordActivity('recentProject', { id: record.id, name: record.projectName });
      StateManager.emit('projects:changed');
      return record;
    },

    async deleteProject(id) {
      try {
        const db = await openDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        const list = (await this.listProjects()).filter(p => p.id !== id);
        localStorage.setItem(FALLBACK_KEY, JSON.stringify(list));
      }
      StateManager.emit('projects:changed');
    },

    validateProjectData(data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { valid: false, error: 'Root JSON must be an object.' };
      }
      if (typeof data.projectName !== 'string' || !data.projectName.trim()) {
        return { valid: false, error: 'Missing or invalid projectName.' };
      }
      const isFF = ['SR', 'JK', 'D', 'T'].includes(data.componentType);
      const isDesigner = data.componentType === 'DESIGNER' &&
        data.designerCircuit &&
        Array.isArray(data.designerCircuit.nodes) &&
        Array.isArray(data.designerCircuit.wires);

      if (!isFF && !isDesigner) {
        return { valid: false, error: 'Unsupported componentType or malformed circuit data.' };
      }
      return { valid: true };
    },

    promptSaveSimulatorProject() {
      const snap = SimulationEngine.getSnapshot();
      StateManager.openModal({
        title: 'Save Flip-Flop Simulation Project',
        bodyHtml: `
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Project Name</label>
          <input id="pm-name-input" class="input" value="${snap.type} Flip-Flop Simulation" />
        `,
        footerButtons: [
          { label: 'Cancel', className: 'btn-secondary' },
          {
            label: 'Save Project',
            className: 'btn-primary',
            onClick: async () => {
              const name = document.getElementById('pm-name-input').value.trim() || `${snap.type} Project`;
              await this.saveProject({
                projectName: name,
                componentType: snap.type,
                topology: snap.topology,
                inputs: snap.inputs,
                state: snap.state,
                clockEdge: snap.clockEdge,
                history: SimulationEngine.history.slice(-50)
              });
              StateManager.showToast(`Saved "${name}"`, 'success');
            }
          }
        ]
      });
    },

    promptSaveDesignerCircuit(designerCircuit) {
      StateManager.openModal({
        title: 'Save Custom Circuit Project',
        bodyHtml: `
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Circuit Project Name</label>
          <input id="pm-cd-name-input" class="input" value="Custom Logic Circuit" />
        `,
        footerButtons: [
          { label: 'Cancel', className: 'btn-secondary' },
          {
            label: 'Save Circuit',
            className: 'btn-primary',
            onClick: async () => {
              const name = document.getElementById('pm-cd-name-input').value.trim() || 'Custom Circuit';
              await this.saveProject({
                projectName: name,
                componentType: 'DESIGNER',
                designerCircuit
              });
              StateManager.showToast(`Saved "${name}"`, 'success');
            }
          }
        ]
      });
    },

    openProject(proj) {
      if (proj.componentType === 'DESIGNER' && proj.designerCircuit) {
        CircuitBuilder.nodes = JSON.parse(JSON.stringify(proj.designerCircuit.nodes));
        CircuitBuilder.wires = JSON.parse(JSON.stringify(proj.designerCircuit.wires));
        CircuitBuilder.selectedNodeId = null;
        StateManager.recordActivity('recentProject', { id: proj.id, name: proj.projectName });
        Router.navigate('designer');
        StateManager.showToast(`Opened "${proj.projectName}"`, 'success');
        return;
      }

      SimulationEngine.selectFlipFlop(proj.componentType, true);
      if (proj.topology) SimulationEngine.setTopology(proj.topology);
      if (proj.clockEdge) SimulationEngine.setClockEdge(proj.clockEdge);
      if (proj.inputs) SimulationEngine.loadInputs(proj.inputs);
      if (proj.state) SimulationEngine.state = Object.assign({}, proj.state);
      StateManager.recordActivity('recentProject', { id: proj.id, name: proj.projectName });
      Router.navigate('simulator');
      StateManager.showToast(`Opened "${proj.projectName}"`, 'success');
    },

    exportJSON(proj) {
      const blob = new Blob([JSON.stringify(proj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${proj.projectName.replace(/[^a-z0-9_-]/gi, '_')}.fflab.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    async render(container) {
      const projects = await this.listProjects();

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>My Projects</h1>
            <p class="view-subtitle">Manage locally stored Flip-Flop simulations and custom circuits (IndexedDB).</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="proj-new-sim" class="btn btn-primary btn-sm">+ Save Current Simulation</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              Import JSON
              <input type="file" id="proj-import-file" accept=".json" class="hidden" />
            </label>
          </div>
        </div>

        <div class="card">
          ${projects.length === 0
            ? `<div style="padding:24px;text-align:center;color:var(--text-muted);">No saved projects yet. Save a simulation or circuit from the Simulator or Circuit Designer.</div>`
            : `<div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Project Name</th>
                      <th>Type</th>
                      <th>Last Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${projects.map(p => `
                      <tr>
                        <td><strong>${StateManager.escapeHtml(p.projectName)}</strong></td>
                        <td><span class="badge badge-accent">${StateManager.escapeHtml(p.componentType)}</span></td>
                        <td class="mono">${new Date(p.updatedAt).toLocaleString()}</td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button class="btn btn-primary btn-sm" data-open="${p.id}">Open</button>
                            <button class="btn btn-secondary btn-sm" data-rename="${p.id}">Rename</button>
                            <button class="btn btn-secondary btn-sm" data-dup="${p.id}">Duplicate</button>
                            <button class="btn btn-secondary btn-sm" data-export="${p.id}">Export JSON</button>
                            <button class="btn btn-danger btn-sm" data-del="${p.id}">Delete</button>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>`
          }
        </div>
      `;

      container.querySelector('#proj-new-sim').addEventListener('click', () => {
        this.promptSaveSimulatorProject();
      });

      container.querySelector('#proj-import-file').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const check = this.validateProjectData(parsed);
          if (!check.valid) {
            StateManager.showToast(`Invalid project file: ${check.error}`, 'error', 4000);
            return;
          }
          delete parsed.id;
          await this.saveProject(parsed);
          StateManager.showToast(`Imported "${parsed.projectName}"`, 'success');
          this.render(container);
        } catch {
          StateManager.showToast('Failed to parse JSON file.', 'error');
        }
      });

      container.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
        const p = projects.find(x => x.id === b.dataset.open);
        if (p) this.openProject(p);
      }));

      container.querySelectorAll('[data-export]').forEach(b => b.addEventListener('click', () => {
        const p = projects.find(x => x.id === b.dataset.export);
        if (p) this.exportJSON(p);
      }));

      container.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', async () => {
        const p = projects.find(x => x.id === b.dataset.dup);
        if (!p) return;
        const copy = Object.assign({}, p, { id: undefined, projectName: `${p.projectName} (Copy)` });
        await this.saveProject(copy);
        this.render(container);
      }));

      container.querySelectorAll('[data-rename]').forEach(b => b.addEventListener('click', () => {
        const p = projects.find(x => x.id === b.dataset.rename);
        if (!p) return;
        StateManager.openModal({
          title: 'Rename Project',
          bodyHtml: `<input id="pm-rename-input" class="input" value="${StateManager.escapeHtml(p.projectName)}" />`,
          footerButtons: [
            { label: 'Cancel', className: 'btn-secondary' },
            {
              label: 'Save',
              className: 'btn-primary',
              onClick: async () => {
                const nextName = document.getElementById('pm-rename-input').value.trim();
                if (nextName) {
                  p.projectName = nextName;
                  await this.saveProject(p);
                  this.render(container);
                }
              }
            }
          ]
        });
      }));

      container.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
        await this.deleteProject(b.dataset.del);
        StateManager.showToast('Project deleted', 'info');
        this.render(container);
      }));
    }
  };

  global.FFLab.ProjectManager = ProjectManager;
})(window);
