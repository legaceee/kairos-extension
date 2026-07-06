// Kairos Service Worker
importScripts('quotes.js');

// Default initial state
const DEFAULT_STATE = {
  status: 'idle',           // 'idle' | 'running' | 'paused' | 'completed'
  duration: 1500,           // 25 minutes default (in seconds)
  remaining: 1500,          // 25 minutes default (in seconds)
  endTime: null,            // Timestamp (ms) when timer completes
  quoteFrequency: 60,       // 1 minute default (in seconds)
  lastQuoteTime: 0,         // Timestamp (ms) of last quote update
  currentQuoteIdx: 0,       // Index of current quote
  soundEnabled: true,
  notifyEnabled: true,
  theme: 'ring'
};

// Initialize state if not present
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['timerState'], (result) => {
    if (!result.timerState) {
      // Pick a random initial quote
      const initialQuoteIdx = getRandomQuoteIndex(-1);
      chrome.storage.local.set({
        timerState: {
          ...DEFAULT_STATE,
          currentQuoteIdx: initialQuoteIdx,
          lastQuoteTime: Date.now()
        }
      });
    }
  });
});

// Watch for storage changes to configure/cancel alarms
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.timerState) {
    const newState = changes.timerState.newValue;
    const oldState = changes.timerState.oldValue;

    if (!newState) return;

    // Handle timer state changes
    if (newState.status === 'running') {
      // Ensure alarm is set for the correct endTime
      if (newState.endTime) {
        chrome.alarms.create('kairos-timer-alarm', { when: newState.endTime });
      }
      
      // Set up periodic quote updater (minimum alarm period is 1 minute)
      // If the frequency is >= 60 seconds, we can schedule an alarm to rotate quotes in background
      // If it's less, we let popup.js handle it dynamically when open.
      const freqSec = newState.quoteFrequency || 60;
      if (freqSec >= 60) {
        chrome.alarms.create('kairos-quote-alarm', {
          delayInMinutes: freqSec / 60,
          periodInMinutes: freqSec / 60
        });
      } else {
        chrome.alarms.clear('kairos-quote-alarm');
      }
    } else {
      // If timer is not running, clear alarms
      chrome.alarms.clear('kairos-timer-alarm');
      chrome.alarms.clear('kairos-quote-alarm');
    }
  }
});

// Alarm Listener
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'kairos-timer-alarm') {
    handleTimerCompletion();
  } else if (alarm.name === 'kairos-quote-alarm') {
    handleBackgroundQuoteRotation();
  }
});

// Handle when the timer finishes
function handleTimerCompletion() {
  chrome.storage.local.get(['timerState'], (result) => {
    const state = result.timerState;
    if (!state || state.status !== 'running') return;

    const updatedState = {
      ...state,
      status: 'completed',
      remaining: 0,
      endTime: null
    };

    chrome.storage.local.set({ timerState: updatedState }, () => {
      if (state.notifyEnabled) {
        showNotification();
      }
    });
  });
}

// Rotate quotes in background
function handleBackgroundQuoteRotation() {
  chrome.storage.local.get(['timerState'], (result) => {
    const state = result.timerState;
    if (!state || state.status !== 'running') return;

    const nextQuoteIdx = getRandomQuoteIndex(state.currentQuoteIdx);
    chrome.storage.local.set({
      timerState: {
        ...state,
        currentQuoteIdx: nextQuoteIdx,
        lastQuoteTime: Date.now()
      }
    });
  });
}

// Show local notification
function showNotification() {
  chrome.notifications.create('kairos-session-complete', {
    type: 'basic',
    iconUrl: 'icons/icon.svg',
    title: 'Kairos Focus Session Completed',
    message: 'Excellent work. Take a moment to breathe and reset.',
    priority: 2,
    requireInteraction: true
  });
}
