const MINDFUL_ACTIVITIES = [
  "Take 5 deep belly breaths.",
  "Stand up and do a quick stretch.",
  "Look at something 20 feet away for 20 seconds.",
  "Drink a glass of water.",
  "Drop your shoulders and relax your jaw.",
  "Roll your neck gently side to side.",
  "Close your eyes and listen to ambient sounds.",
  "Walk around the room for a minute.",
  "Do 5 shoulder shrugs.",
  "Stretch your arms above your head."
];

const MODES = {
  IDLE: 'idle',
  WORK: 'work',
  BREAK: 'break'
};

class MindfulTimer {
  constructor() {
    this.state = {
      mode: MODES.IDLE,
      timeLeft: this.getWorkDuration(),
      isRunning: false,
      intervalId: null,
      sessionsToday: 0,
      sessionsTotal: 0,
    };

    // DOM Elements
    this.DOM = {
      body: document.body,
      timeDisplay: document.getElementById('time-display'),
      progressRing: document.getElementById('progress-ring'),
      startBtn: document.getElementById('start-btn'),
      pauseBtn: document.getElementById('pause-btn'),
      resetBtn: document.getElementById('reset-btn'),
      modeText: document.getElementById('mode-text'),
      suggestionSect: document.getElementById('mindful-suggestion'),
      suggestionText: document.getElementById('suggestion-text'),
      skipBreakBtn: document.getElementById('skip-break-btn'),
      todaySessions: document.getElementById('today-sessions'),
      totalSessions: document.getElementById('total-sessions'),
      settingsBtn: document.getElementById('settings-btn'),
      settingsModal: document.getElementById('settings-modal'),
      closeSettings: document.getElementById('close-settings'),
      saveSettingsBtn: document.getElementById('save-settings-btn'),
      workMins: document.getElementById('work-minutes'),
      workSecs: document.getElementById('work-seconds'),
      breakMins: document.getElementById('break-minutes'),
      breakSecs: document.getElementById('break-seconds')
    };

    // Ring settings
    this.ringCircumference = 2 * Math.PI * 130; // r=130

    this.init();
  }

  init() {
    this.loadHistory();
    this.updateUI();
    this.bindEvents();
    
    // Sync forms
    const workTotal = this.getWorkDuration();
    this.DOM.workMins.value = Math.floor(workTotal / 60);
    this.DOM.workSecs.value = workTotal % 60;

    const breakTotal = this.getBreakDuration();
    this.DOM.breakMins.value = Math.floor(breakTotal / 60);
    this.DOM.breakSecs.value = breakTotal % 60;
  }

  bindEvents() {
    this.DOM.startBtn.addEventListener('click', () => this.start());
    this.DOM.pauseBtn.addEventListener('click', () => this.pause());
    this.DOM.resetBtn.addEventListener('click', () => this.reset());
    this.DOM.skipBreakBtn.addEventListener('click', () => this.endBreak());
    
    this.DOM.settingsBtn.addEventListener('click', () => this.openSettings());
    this.DOM.closeSettings.addEventListener('click', () => this.closeSettings());
    this.DOM.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
  }

  // --- Storage & Config ---

  getWorkDuration() {
    return parseInt(localStorage.getItem('mindful-work-duration-v2')) || 25 * 60;
  }

  getBreakDuration() {
    return parseInt(localStorage.getItem('mindful-break-duration-v2')) || 5 * 60;
  }

  loadHistory() {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem('mindful-last-date');
    const total = parseInt(localStorage.getItem('mindful-total-sessions')) || 0;
    let todayCount = parseInt(localStorage.getItem('mindful-today-sessions')) || 0;

    if (storedDate !== today) {
      todayCount = 0;
      localStorage.setItem('mindful-last-date', today);
      localStorage.setItem('mindful-today-sessions', 0);
    }

    this.state.sessionsTotal = total;
    this.state.sessionsToday = todayCount;
  }

  saveHistory() {
    const today = new Date().toDateString();
    this.state.sessionsTotal++;
    this.state.sessionsToday++;

    localStorage.setItem('mindful-last-date', today);
    localStorage.setItem('mindful-total-sessions', this.state.sessionsTotal);
    localStorage.setItem('mindful-today-sessions', this.state.sessionsToday);
    
    this.updateStats();
  }

  // --- Timer Operations ---

  start() {
    if (this.state.isRunning) return;

    if (this.state.mode === MODES.IDLE) {
      this.state.mode = MODES.WORK;
      this.state.timeLeft = this.getWorkDuration();
    }

    this.state.isRunning = true;
    this.updateUI();

    this.state.intervalId = setInterval(() => {
      if (this.state.timeLeft > 0) {
        this.state.timeLeft--;
        this.updateTimeDisplay();
      } else {
        this.handleTimerComplete();
      }
    }, 1000);
  }

  pause() {
    if (!this.state.isRunning) return;
    this.state.isRunning = false;
    clearInterval(this.state.intervalId);
    this.updateUI();
  }

  reset() {
    this.pause();
    this.state.mode = MODES.IDLE;
    this.state.timeLeft = this.getWorkDuration();
    this.updateUI();
  }

  handleTimerComplete() {
    this.pause();
    
    if (this.state.mode === MODES.WORK) {
      // Completed Work
      this.saveHistory();
      this.startBreak();
    } else if (this.state.mode === MODES.BREAK) {
      // Completed Break
      this.endBreak();
    }
  }

  startBreak() {
    this.state.mode = MODES.BREAK;
    this.state.timeLeft = this.getBreakDuration();
    
    // Show random suggestion
    const randomActivity = MINDFUL_ACTIVITIES[Math.floor(Math.random() * MINDFUL_ACTIVITIES.length)];
    this.DOM.suggestionText.textContent = randomActivity;
    
    this.updateUI();
    // Auto-start break timer
    this.start();
  }

  endBreak() {
    this.reset();
  }

  // --- UI Updates ---

  updateUI() {
    this.updateTimeDisplay();
    this.updateStats();

    // Body classes
    this.DOM.body.className = '';
    if (this.state.mode === MODES.WORK) this.DOM.body.classList.add('work-mode');
    if (this.state.mode === MODES.BREAK) this.DOM.body.classList.add('break-mode');

    // Controls
    if (this.state.isRunning) {
      this.DOM.startBtn.classList.add('hidden');
      this.DOM.pauseBtn.classList.remove('hidden');
    } else {
      this.DOM.startBtn.classList.remove('hidden');
      this.DOM.pauseBtn.classList.add('hidden');
      if (this.state.mode === MODES.IDLE) {
        this.DOM.startBtn.innerHTML = '<i class="fas fa-play"></i> Start Focus';
      } else {
        this.DOM.startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
      }
    }

    // Mode Text
    if (this.state.mode === MODES.IDLE) {
      this.DOM.modeText.textContent = "Ready to focus?";
      this.DOM.suggestionSect.classList.add('hidden');
    } else if (this.state.mode === MODES.WORK) {
      this.DOM.modeText.textContent = "Focusing...";
      this.DOM.suggestionSect.classList.add('hidden');
    } else if (this.state.mode === MODES.BREAK) {
      this.DOM.modeText.textContent = "Taking a break";
      this.DOM.suggestionSect.classList.remove('hidden');
    }
  }

  updateTimeDisplay() {
    const m = Math.floor(this.state.timeLeft / 60);
    const s = this.state.timeLeft % 60;
    const formatted = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    
    this.DOM.timeDisplay.textContent = formatted;
    document.title = `${formatted} - Mindful Flow`;

    // Update Progress Ring
    let totalSecs = 1;
    if (this.state.mode === MODES.IDLE || this.state.mode === MODES.WORK) {
      totalSecs = this.getWorkDuration();
    } else if (this.state.mode === MODES.BREAK) {
      totalSecs = this.getBreakDuration();
    }
    
    // prevent division by zero gracefully
    if (totalSecs <= 0) totalSecs = 1;
    
    const fraction = this.state.timeLeft / totalSecs;
    const offset = this.ringCircumference - (fraction * this.ringCircumference);
    this.DOM.progressRing.style.strokeDashoffset = offset;
  }

  updateStats() {
    this.DOM.todaySessions.textContent = this.state.sessionsToday;
    this.DOM.totalSessions.textContent = this.state.sessionsTotal;
  }

  // --- Settings ---

  openSettings() {
    this.pause(); // Pause timer while settings are open
    this.DOM.settingsModal.classList.remove('hidden');
  }

  closeSettings() {
    this.DOM.settingsModal.classList.add('hidden');
  }

  saveSettings() {
    const wMins = parseInt(this.DOM.workMins.value) || 0;
    const wSecs = parseInt(this.DOM.workSecs.value) || 0;
    const bMins = parseInt(this.DOM.breakMins.value) || 0;
    const bSecs = parseInt(this.DOM.breakSecs.value) || 0;
    
    let wTotal = wMins * 60 + wSecs;
    let bTotal = bMins * 60 + bSecs;
    
    if (wTotal < 1) wTotal = 25 * 60;
    if (bTotal < 1) bTotal = 5 * 60;

    localStorage.setItem('mindful-work-duration-v2', wTotal);
    localStorage.setItem('mindful-break-duration-v2', bTotal);
    
    this.closeSettings();
    if (this.state.mode === MODES.IDLE || this.state.mode === MODES.WORK) {
      this.state.timeLeft = wTotal;
      this.updateUI();
    } else if (this.state.mode === MODES.BREAK) {
      this.state.timeLeft = bTotal;
      this.updateUI();
    }
  }
}

// Init App
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    window.mindfulApp = new MindfulTimer();
  });
}

// Export for Testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MindfulTimer, MODES, MINDFUL_ACTIVITIES };
}
