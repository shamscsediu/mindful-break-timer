/**
 * @jest-environment jsdom
 */

const { MindfulTimer, MODES } = require('../app.js');

describe('MindfulTimer', () => {
  let timer;

  beforeEach(() => {
    // Setup Mock DOM
    document.body.innerHTML = `
      <div id="time-display">00:00</div>
      <svg>
        <circle id="progress-ring" />
      </svg>
      <div id="mode-text"></div>
      <div id="mindful-suggestion" class="hidden">
        <span id="suggestion-text"></span>
        <button id="skip-break-btn"></button>
      </div>
      <span id="today-sessions">0</span>
      <span id="total-sessions">0</span>
      <button id="start-btn"></button>
      <button id="pause-btn"></button>
      <button id="reset-btn"></button>
      <button id="settings-btn"></button>
      <div id="settings-modal" class="hidden">
        <button id="close-settings"></button>
        <button id="save-settings-btn"></button>
        <input id="work-minutes" value="25" />
        <input id="work-seconds" value="0" />
        <input id="break-minutes" value="5" />
        <input id="break-seconds" value="0" />
      </div>
    `;

    // Mock localStorage
    const localStorageMock = (function() {
      let store = {};
      return {
        getItem: jest.fn(key => store[key] || null),
        setItem: jest.fn((key, value) => { store[key] = value.toString(); }),
        clear: jest.fn(() => { store = {}; })
      };
    })();
    Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });

    // Mock timers
    jest.useFakeTimers();

    timer = new MindfulTimer();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('Initialization: should load default work duration', () => {
    expect(timer.state.timeLeft).toBe(25 * 60);
    expect(timer.state.mode).toBe(MODES.IDLE);
    expect(timer.state.isRunning).toBe(false);
  });

  test('Timer Start: should change mode to WORK and start countdown', () => {
    timer.start();
    expect(timer.state.mode).toBe(MODES.WORK);
    expect(timer.state.isRunning).toBe(true);
    
    jest.advanceTimersByTime(1000);
    expect(timer.state.timeLeft).toBe(25 * 60 - 1);
  });

  test('Timer Pause: should stop the countdown', () => {
    timer.start();
    jest.advanceTimersByTime(1000);
    timer.pause();
    expect(timer.state.isRunning).toBe(false);
    
    const timeBefore = timer.state.timeLeft;
    jest.advanceTimersByTime(1000);
    expect(timer.state.timeLeft).toBe(timeBefore);
  });

  test('Transition: should start break automatically after work finishes', () => {
    timer.start(); // Transition to WORK mode
    timer.state.timeLeft = 1; // Set timeLeft after starting to avoid reset
    
    // 1st tick: reduces to 0
    // 2nd tick: calls handleTimerComplete
    jest.advanceTimersByTime(2000);
    
    expect(timer.state.mode).toBe(MODES.BREAK);
    expect(timer.state.sessionsTotal).toBe(1);
    expect(timer.state.sessionsToday).toBe(1);
    // Break should auto-start
    expect(timer.state.isRunning).toBe(true);
  });

  test('Persistence: should save settings to localStorage', () => {
    document.getElementById('work-minutes').value = '10';
    document.getElementById('work-seconds').value = '30';
    timer.saveSettings();
    
    expect(localStorage.setItem).toHaveBeenCalledWith('mindful-work-duration-v2', 630);
    expect(timer.state.timeLeft).toBe(630);
  });

  test('UI: should update time display correctly', () => {
    timer.state.timeLeft = 125; // 02:05
    timer.updateTimeDisplay();
    expect(document.getElementById('time-display').textContent).toBe('02:05');
  });
});
