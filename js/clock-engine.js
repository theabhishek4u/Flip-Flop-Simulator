(function (global) {
  'use strict';

  const { StateManager, SimulationEngine } = global.FFLab;

  const ClockEngine = {
    running: false,
    paused: false,
    frequencyHz: 1, // 0.5 to 5 Hz
    timerId: null,
    onTickCallback: null,

    setFrequency(hz) {
      this.frequencyHz = Math.max(0.25, Math.min(5, Number(hz) || 1));
      if (this.running && !this.paused) {
        this.restartTimer();
      }
      StateManager.emit('clock:statusChanged', this.getStatus());
    },

    start(onTick = null) {
      if (onTick) this.onTickCallback = onTick;
      this.running = true;
      this.paused = false;
      this.restartTimer();
      StateManager.emit('clock:statusChanged', this.getStatus());
    },

    pause() {
      if (!this.running) return;
      this.paused = true;
      this.clearTimer();
      StateManager.emit('clock:statusChanged', this.getStatus());
    },

    resume() {
      if (!this.running) {
        this.start();
        return;
      }
      this.paused = false;
      this.restartTimer();
      StateManager.emit('clock:statusChanged', this.getStatus());
    },

    stop() {
      this.running = false;
      this.paused = false;
      this.clearTimer();
      if (SimulationEngine.clockValue === 1) {
        SimulationEngine.stepClock(0);
      }
      StateManager.emit('clock:statusChanged', this.getStatus());
    },

    singleStep() {
      this.pause();
      const nextClk = SimulationEngine.clockValue === 0 ? 1 : 0;
      SimulationEngine.stepClock(nextClk);
      if (this.onTickCallback) this.onTickCallback(nextClk);
    },

    manualPulse() {
      SimulationEngine.pulseClock();
      if (this.onTickCallback) this.onTickCallback(SimulationEngine.clockValue);
    },

    restartTimer() {
      this.clearTimer();
      const speedMult = StateManager.getSettings().simulationSpeed || 1;
      // Half-period in ms
      const halfPeriodMs = Math.max(120, Math.round(500 / (this.frequencyHz * speedMult)));
      this.timerId = setInterval(() => {
        if (!this.running || this.paused) return;
        const nextClk = SimulationEngine.clockValue === 0 ? 1 : 0;
        SimulationEngine.stepClock(nextClk);
        if (this.onTickCallback) this.onTickCallback(nextClk);
      }, halfPeriodMs);
    },

    clearTimer() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    },

    getStatus() {
      return {
        running: this.running,
        paused: this.paused,
        frequencyHz: this.frequencyHz,
        clockValue: SimulationEngine.clockValue
      };
    }
  };

  global.FFLab.ClockEngine = ClockEngine;
})(window);
