(function (global) {
  'use strict';

  const { StateManager } = global.FFLab;

  const QUESTION_BANK = [
    { cat: 'SR Flip-Flop', type: 'MCQ', q: 'In an active-high clocked SR Flip-Flop, what happens when S=1 and R=1 on a clock edge?', opts: ['Q becomes 1', 'Q toggles', 'Forbidden / Invalid state (Q=X)', 'Hold'], ans: 2, exp: 'Both S=1 and R=1 force both cross-coupled outputs to the same level, violating Q̅ = NOT(Q).' },
    { cat: 'SR Flip-Flop', type: 'True/False', q: 'When S=0 and R=0, a clocked SR Flip-Flop holds its previous output state.', opts: ['True', 'False'], ans: 0, exp: 'S=0, R=0 disables both Set and Reset steering paths, preserving the latched state.' },
    { cat: 'JK Flip-Flop', type: 'MCQ', q: 'Which input combination causes a JK Flip-Flop to toggle its output?', opts: ['J=0, K=0', 'J=0, K=1', 'J=1, K=0', 'J=1, K=1'], ans: 3, exp: 'When J=1 and K=1, Q(next) = Q̅(previous), which is the Toggle operation.' },
    { cat: 'JK Flip-Flop', type: 'MCQ', q: 'How does the Master-Slave JK Flip-Flop eliminate the race-around condition?', opts: ['By removing the clock', 'By using two latches active on opposite clock levels', 'By tying J to K', 'By using OR gates'], ans: 1, exp: 'The Master samples while CLK=1 and the Slave updates only when CLK=0, preventing multiple toggles per pulse.' },
    { cat: 'D Flip-Flop', type: 'MCQ', q: 'What is the next state Q(next) of a D Flip-Flop if D=1 and current Q=0 on an active clock edge?', opts: ['0', '1', 'X', 'Hold'], ans: 1, exp: 'For a D Flip-Flop, Q(next) = D regardless of the previous state.' },
    { cat: 'D Flip-Flop', type: 'True/False', q: 'Changing the D input while the clock is idle immediately changes the Q output of an edge-triggered D Flip-Flop.', opts: ['True', 'False'], ans: 1, exp: 'Edge-triggered D Flip-Flops sample D only on the configured active clock edge.' },
    { cat: 'T Flip-Flop', type: 'MCQ', q: 'A T Flip-Flop with T=1 divides the input clock frequency by:', opts: ['1', '2', '4', '8'], ans: 1, exp: 'Q toggles once per active clock edge, requiring 2 clock cycles for 1 full output cycle.' },
    { cat: 'Truth Tables', type: 'MCQ', q: 'In the JK excitation table, to transition Q from 0 to 1, what must J and K be?', opts: ['J=0, K=X', 'J=1, K=X', 'J=X, K=1', 'J=X, K=0'], ans: 1, exp: 'To go from 0 to 1, either Set (J=1, K=0) or Toggle (J=1, K=1) works, so J=1 and K=X.' },
    { cat: 'Sequential Logic', type: 'MCQ', q: 'Which Flip-Flop is most commonly used to build parallel data storage registers?', opts: ['SR Flip-Flop', 'D Flip-Flop', 'T Flip-Flop', 'Basic NOR Latch'], ans: 1, exp: 'D Flip-Flops store 1 bit cleanly per clock edge with Q(next) = D.' },
    { cat: 'Basic Digital Electronics', type: 'MCQ', q: 'Which two gates are known as universal gates and form the core of Flip-Flop latches?', opts: ['AND and OR', 'XOR and XNOR', 'NAND and NOR', 'NOT and Buffer'], ans: 2, exp: 'NAND and NOR gates can implement any Boolean function and form cross-coupled latches.' }
  ];

  const QuizEngine = {
    selectedCat: 'All',
    timedMode: false,
    activeQuestions: [],
    answers: {},
    submitted: false,
    secondsLeft: 120,
    timerId: null,

    render(container) {
      const categories = ['All', ...new Set(QUESTION_BANK.map(q => q.cat))];
      const prog = StateManager.getQuizProgress();

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Quiz &amp; Assessment Center</h1>
            <p class="view-subtitle">Test your understanding of Flip-Flops, truth tables, and sequential logic.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="badge badge-accent">Attempts: ${prog.attempts} | Best: ${prog.bestScore}%</span>
          </div>
        </div>

        <div class="card" style="margin-bottom:16px;">
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;">
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <label for="quiz-cat-select" style="font-size:0.85rem;font-weight:600;">Category:</label>
              <select id="quiz-cat-select" class="select" style="width:auto;">
                ${categories.map(c => `<option value="${c}" ${c === this.selectedCat ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
              <label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;cursor:pointer;">
                <input type="checkbox" id="quiz-timed-chk" ${this.timedMode ? 'checked' : ''} /> Timed Practice (2 min)
              </label>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span id="quiz-timer-badge" class="badge badge-neutral ${this.timedMode && this.activeQuestions.length ? '' : 'hidden'}">02:00</span>
              <button id="quiz-start-btn" class="btn btn-primary btn-sm">Start / Retry Quiz</button>
            </div>
          </div>
        </div>

        <div id="quiz-body"></div>
      `;

      container.querySelector('#quiz-cat-select').addEventListener('change', (e) => {
        this.selectedCat = e.target.value;
      });
      container.querySelector('#quiz-timed-chk').addEventListener('change', (e) => {
        this.timedMode = e.target.checked;
      });
      container.querySelector('#quiz-start-btn').addEventListener('click', () => {
        this.startQuiz(container);
      });

      if (this.activeQuestions.length === 0) {
        this.startQuiz(container);
      } else {
        this.renderQuestions(container);
      }
    },

    startQuiz(container) {
      this.stopTimer();
      this.answers = {};
      this.submitted = false;
      this.activeQuestions = this.selectedCat === 'All'
        ? QUESTION_BANK.slice()
        : QUESTION_BANK.filter(q => q.cat === this.selectedCat);

      if (this.timedMode) {
        this.secondsLeft = 120;
        const badge = container.querySelector('#quiz-timer-badge');
        if (badge) badge.classList.remove('hidden');
        this.timerId = setInterval(() => {
          this.secondsLeft -= 1;
          const b = document.getElementById('quiz-timer-badge');
          if (b) {
            const m = String(Math.floor(this.secondsLeft / 60)).padStart(2, '0');
            const s = String(this.secondsLeft % 60).padStart(2, '0');
            b.textContent = `${m}:${s}`;
          }
          if (this.secondsLeft <= 0) {
            this.stopTimer();
            this.submitQuiz(container);
          }
        }, 1000);
      }

      this.renderQuestions(container);
    },

    stopTimer() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    },

    renderQuestions(container) {
      const body = container.querySelector('#quiz-body');
      if (!body) return;

      let scoreSummary = '';
      if (this.submitted) {
        const correct = this.activeQuestions.filter((q, i) => this.answers[i] === q.ans).length;
        const pct = Math.round((correct / this.activeQuestions.length) * 100);
        scoreSummary = `
          <div class="alert ${pct >= 70 ? 'alert-info' : 'alert-warning'}" style="margin-bottom:16px;">
            <strong>Quiz Result:</strong> You scored <strong>${correct} / ${this.activeQuestions.length} (${pct}%)</strong>. Review explanations below.
          </div>
        `;
      }

      body.innerHTML = `
        ${scoreSummary}
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${this.activeQuestions.map((q, i) => {
            const chosen = this.answers[i];
            const isCorrect = this.submitted && chosen === q.ans;
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;">
                  <span class="badge badge-neutral">${q.cat} · ${q.type}</span>
                  ${this.submitted ? `<span class="badge ${isCorrect ? 'badge-high' : 'badge-invalid'}">${isCorrect ? 'Correct' : 'Incorrect'}</span>` : ''}
                </div>
                <p style="color:var(--text-primary);font-weight:600;margin-bottom:10px;">${i + 1}. ${q.q}</p>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${q.opts.map((opt, oIdx) => `
                    <label style="display:flex;align-items:center;gap:8px;font-size:0.875rem;cursor:pointer;">
                      <input type="radio" name="q_${i}" value="${oIdx}" ${chosen === oIdx ? 'checked' : ''} ${this.submitted ? 'disabled' : ''} />
                      <span>${opt}</span>
                    </label>
                  `).join('')}
                </div>
                ${this.submitted ? `<div class="sim-explanation-box" style="margin-top:10px;"><strong>Explanation:</strong> ${q.exp}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${!this.submitted ? `<div style="margin-top:16px;"><button id="quiz-submit-btn" class="btn btn-primary btn-lg">Submit Assessment</button></div>` : ''}
      `;

      body.querySelectorAll('input[type="radio"]').forEach(inp => {
        inp.addEventListener('change', () => {
          const qIdx = Number(inp.name.replace('q_', ''));
          this.answers[qIdx] = Number(inp.value);
        });
      });

      const submitBtn = body.querySelector('#quiz-submit-btn');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => this.submitQuiz(container));
      }
    },

    submitQuiz(container) {
      this.stopTimer();
      this.submitted = true;
      const correct = this.activeQuestions.filter((q, i) => this.answers[i] === q.ans).length;
      const total = this.activeQuestions.length;
      const percentage = Math.round((correct / total) * 100);
      StateManager.saveQuizResult({ category: this.selectedCat, correct, total, percentage });
      this.renderQuestions(container);
      StateManager.showToast(`Quiz submitted: ${correct}/${total} (${percentage}%)`, 'success');
    }
  };

  global.FFLab.QuizEngine = QuizEngine;
})(window);
