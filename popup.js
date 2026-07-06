// Kairos Popup Script

// Local Cache of State
let localState = null;
let displayedQuoteIdx = null;
let tickInterval = null;

// DOM Elements
const appContainer = document.querySelector('.app-container');
const mainView = document.getElementById('main-view');
const settingsView = document.getElementById('settings-view');

const btnFloat = document.getElementById('btn-float');
const btnSettings = document.getElementById('btn-settings');
const btnBack = document.getElementById('btn-back');

const timerDigits = document.getElementById('timer-digits');
const timerStatus = document.getElementById('timer-status');
const progressRingSvg = document.getElementById('progress-ring-svg');
const progressRingActive = document.getElementById('progress-ring-active');

const iceGlassContainer = document.getElementById('ice-glass-container');
const iceWater = document.getElementById('ice-water');
const iceCube1Group = document.getElementById('ice-cube-1-group');
const iceCube2Group = document.getElementById('ice-cube-2-group');
const iceCube3Group = document.getElementById('ice-cube-3-group');

const btnPlayPause = document.getElementById('btn-play-pause');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const btnReset = document.getElementById('btn-reset');

const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const btnNextQuote = document.getElementById('btn-next-quote');

// Settings Elements
const inputDuration = document.getElementById('input-duration');
const durationVal = document.getElementById('duration-val');
const selectTheme = document.getElementById('select-theme');
const selectFrequency = document.getElementById('select-frequency');
const toggleNotify = document.getElementById('toggle-notify');
const presetChips = document.querySelectorAll('.chip-btn');

// Initial Load & Listeners
document.addEventListener('DOMContentLoaded', () => {
  // Check if floating mode is enabled
  const isFloatMode = new URL(window.location.href).searchParams.get('mode') === 'float';
  if (isFloatMode) {
    document.body.classList.add('float-window');
    if (btnFloat) btnFloat.classList.add('hidden');
  }

  // Load State
  chrome.storage.local.get(['timerState'], (result) => {
    if (result.timerState) {
      localState = result.timerState;
      initUI();
      startTicker();
    }
  });

  // Listen for Storage Changes (cross-context updates)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.timerState) {
      localState = changes.timerState.newValue;
      renderUI();
    }
  });

  // Setup Event Listeners
  setupEventListeners();
});

// Initialize UI Elements
function initUI() {
  if (!localState) return;

  // Set up initial settings values in inputs
  inputDuration.value = Math.round(localState.duration / 60);
  durationVal.textContent = `${inputDuration.value} min`;
  selectFrequency.value = localState.quoteFrequency;
  toggleNotify.checked = localState.notifyEnabled;
  selectTheme.value = localState.theme || 'ring';

  updateActivePresetChip(inputDuration.value);
  renderUI();
}

// Setup Event Listeners
function setupEventListeners() {
  // Navigation Transitions
  btnSettings.addEventListener('click', () => {
    mainView.classList.remove('active');
    settingsView.classList.add('active');
  });

  btnBack.addEventListener('click', () => {
    settingsView.classList.remove('active');
    mainView.classList.add('active');
  });

  // Float Window Action
  if (btnFloat) {
    btnFloat.addEventListener('click', () => {
      chrome.windows.create({
        url: chrome.runtime.getURL('popup.html?mode=float'),
        type: 'popup',
        width: 356,
        height: 505,
        focused: true
      });
      window.close(); // Close the extension popup
    });
  }

  // Play/Pause Action
  btnPlayPause.addEventListener('click', () => {
    if (!localState) return;

    const state = { ...localState };
    if (state.status === 'running') {
      // Pause Timer
      const remainingMs = state.endTime - Date.now();
      state.status = 'paused';
      state.remaining = Math.max(0, Math.round(remainingMs / 1000));
      state.endTime = null;
    } else {
      // Start/Resume Timer
      // Handle completion/idle resets
      const secondsToRun = (state.status === 'completed' || state.status === 'idle') 
        ? state.duration 
        : state.remaining;

      state.status = 'running';
      state.remaining = secondsToRun;
      state.endTime = Date.now() + (secondsToRun * 1000);
      
      // If quote frequency matches, start quote timer fresh
      if (state.status !== 'running') {
        state.lastQuoteTime = Date.now();
      }
    }
    
    saveState(state);
  });

  // Reset Action
  btnReset.addEventListener('click', () => {
    if (!localState) return;
    
    const state = {
      ...localState,
      status: 'idle',
      remaining: localState.duration,
      endTime: null
    };
    saveState(state);
  });

  // Manual Quote Skip Action
  btnNextQuote.addEventListener('click', () => {
    triggerManualQuoteChange();
  });

  // Slider Duration Change
  inputDuration.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    durationVal.textContent = `${val} min`;
    updateActivePresetChip(val);
    
    // Auto-update duration in storage
    updateDurationSetting(val * 60);
  });

  // Preset Chips Clicking
  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const val = parseInt(chip.getAttribute('data-value'));
      inputDuration.value = val;
      durationVal.textContent = `${val} min`;
      updateActivePresetChip(val);
      
      updateDurationSetting(val * 60);
    });
  });

  // Visual Theme Selection change
  selectTheme.addEventListener('change', (e) => {
    if (!localState) return;
    const theme = e.target.value;
    const state = {
      ...localState,
      theme: theme
    };
    saveState(state);
  });

  // Quote Frequency Dropdown Change
  selectFrequency.addEventListener('change', (e) => {
    if (!localState) return;
    const freq = parseInt(e.target.value);
    const state = {
      ...localState,
      quoteFrequency: freq
    };
    saveState(state);
  });

  // Notification Toggle Change
  toggleNotify.addEventListener('change', (e) => {
    if (!localState) return;
    const state = {
      ...localState,
      notifyEnabled: e.target.checked
    };
    saveState(state);
  });
}

// Save state back to chrome.storage
function saveState(state) {
  localState = state;
  chrome.storage.local.set({ timerState: state });
}

// Updates Duration Settings
function updateDurationSetting(seconds) {
  if (!localState) return;
  
  const state = { ...localState };
  state.duration = seconds;
  
  // If timer is idle, reset remaining to match the new duration
  if (state.status === 'idle' || state.status === 'completed') {
    state.remaining = seconds;
    state.status = 'idle';
  } else {
    // If running or paused, reset back to idle with new duration
    state.status = 'idle';
    state.remaining = seconds;
    state.endTime = null;
  }
  
  saveState(state);
}

// Highlight the currently matching Preset Chip
function updateActivePresetChip(minutes) {
  presetChips.forEach(chip => {
    const val = parseInt(chip.getAttribute('data-value'));
    if (val === minutes) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

// Start local tick interval for screen rendering
function startTicker() {
  if (tickInterval) clearInterval(tickInterval);
  tickInterval = setInterval(tick, 200);
}

// Local Clock Ticking
function tick() {
  if (!localState) return;

  if (localState.status === 'running') {
    // Compute exact remaining seconds
    const remainingMs = localState.endTime - Date.now();
    const remainingSec = Math.max(0, Math.round(remainingMs / 1000));

    // Update digits & progress ring
    renderTimer(remainingSec, localState.duration);

    // Watch for quotes rotation
    const elapsedQuoteSec = (Date.now() - localState.lastQuoteTime) / 1000;
    if (elapsedQuoteSec >= localState.quoteFrequency) {
      triggerQuoteRotation();
    }

    // Handled in service worker too, but quick fallback for fast sync
    if (remainingSec <= 0) {
      const state = {
        ...localState,
        status: 'completed',
        remaining: 0,
        endTime: null
      };
      saveState(state);
    }
  } else {
    // Timer paused/idle/completed
    renderTimer(localState.remaining, localState.duration);
  }
}

// Force a quote rotation in storage
function triggerQuoteRotation() {
  if (!localState) return;
  
  const nextQuoteIdx = getRandomQuoteIndex(localState.currentQuoteIdx);
  const state = {
    ...localState,
    currentQuoteIdx: nextQuoteIdx,
    lastQuoteTime: Date.now()
  };
  saveState(state);
}

// Manually change quotes on user click
function triggerManualQuoteChange() {
  if (!localState) return;
  
  btnNextQuote.style.transform = 'rotate(180deg)';
  setTimeout(() => {
    btnNextQuote.style.transform = 'none';
  }, 300);

  triggerQuoteRotation();
}

// Format seconds into MM:SS string
function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// Draw timer digits and rotate progress circle ring or melt ice
function renderTimer(remaining, total) {
  timerDigits.textContent = formatTime(remaining);

  const theme = localState ? (localState.theme || 'ring') : 'ring';
  const progress = total > 0 ? remaining / total : 0;

  if (theme === 'ice') {
    // Animate melting ice glass elements
    // Water level Y goes from 135 (low) to 50 (high)
    const waterY = 135 - (1 - progress) * 85;
    if (iceWater) {
      iceWater.setAttribute('y', waterY);
    }

    // Scale ice cubes
    // Cube 1 scales from 1.0 to 0.0 between progress 1.0 and 0.6
    const scale1 = Math.max(0, Math.min(1, (progress - 0.6) / 0.4));
    // Cube 2 scales from 1.0 to 0.0 between progress 0.8 and 0.3
    const scale2 = Math.max(0, Math.min(1, (progress - 0.3) / 0.5));
    // Cube 3 scales from 1.0 to 0.0 between progress 0.5 and 0.0
    const scale3 = Math.max(0, Math.min(1, progress / 0.5));

    if (iceCube1Group) iceCube1Group.setAttribute('transform', `scale(${scale1})`);
    if (iceCube2Group) iceCube2Group.setAttribute('transform', `scale(${scale2})`);
    if (iceCube3Group) iceCube3Group.setAttribute('transform', `scale(${scale3})`);
  } else {
    // Animate progress ring SVG
    // Math for circle SVG path (Radius = 90, Perimeter = 565.48)
    const perimeter = 565.48;
    const dashoffset = (1 - progress) * perimeter;
    if (progressRingActive) {
      progressRingActive.style.strokeDashoffset = dashoffset;
    }
  }
}

// Render entire UI based on state changes
function renderUI() {
  if (!localState) return;

  // Toggle theme wrappers
  const theme = localState.theme || 'ring';
  if (theme === 'ice') {
    if (progressRingSvg) progressRingSvg.classList.add('hidden');
    if (iceGlassContainer) iceGlassContainer.classList.remove('hidden');
  } else {
    if (progressRingSvg) progressRingSvg.classList.remove('hidden');
    if (iceGlassContainer) iceGlassContainer.classList.add('hidden');
  }

  // Status text display
  switch (localState.status) {
    case 'running':
      timerStatus.textContent = 'focusing';
      playIcon.classList.add('hidden');
      pauseIcon.classList.remove('hidden');
      appContainer.className = 'app-container running';
      break;
    case 'paused':
      timerStatus.textContent = 'paused';
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
      appContainer.className = 'app-container paused';
      break;
    case 'completed':
      timerStatus.textContent = 'completed';
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
      appContainer.className = 'app-container completed';
      break;
    case 'idle':
    default:
      timerStatus.textContent = 'ready';
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
      appContainer.className = 'app-container';
      break;
  }

  // Quote rendering with fade transition
  if (displayedQuoteIdx !== localState.currentQuoteIdx) {
    const nextQuote = KAIROS_QUOTES[localState.currentQuoteIdx];
    if (nextQuote) {
      if (displayedQuoteIdx === null) {
        // Instant set on first load
        quoteText.textContent = nextQuote.text;
        quoteAuthor.textContent = `— ${nextQuote.author}`;
        displayedQuoteIdx = localState.currentQuoteIdx;
      } else {
        // Beautiful crossfade
        quoteText.classList.add('fade');
        quoteAuthor.classList.add('fade');
        
        setTimeout(() => {
          quoteText.textContent = nextQuote.text;
          quoteAuthor.textContent = `— ${nextQuote.author}`;
          quoteText.classList.remove('fade');
          quoteAuthor.classList.remove('fade');
          displayedQuoteIdx = localState.currentQuoteIdx;
        }, 300);
      }
    }
  }
}
