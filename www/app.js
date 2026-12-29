/* =========================================================================
   DayPulse v2.0 — Ultra User-Friendly All-Rounder Reminder & Focus App
   Features:
   - Instant White (Light) & Black (Dark) theme toggle (White default)
   - 3-Second Smart Quick-Add parser ("Walk 6:30pm 45m vibrate daily")
   - Easy 1-Tap Perform, Focus, Edit & Undoable Delete right on every card
   - Adaptive Ripple Shifter (+15m/+30m/+1h/-15m) with auto Android resync
   - 5 Alert Modes including 3-Stage Smart Escalation (Banner -> Buzz -> Alarm)
   - Active Focus Session with Offline Ambient Brown Noise, Voice Guide & 5m Micro-Win
   - Interactive Day-by-Day History Reviewer + Energy-Routine Sync Curve + Streak Shields
   ========================================================================= */

const STORAGE_KEY_V2 = 'daypulse_allrounder_v2';
const STORAGE_KEY_V1 = 'daypulse_allrounder_v1';

const CATEGORY_META = {
  Work:     { color: '#2563EB', icon: '💼' },
  Health:   { color: '#10B981', icon: '💪' },
  Study:    { color: '#06B6D4', icon: '📚' },
  Personal: { color: '#7C3AED', icon: '🌿' },
  Habit:    { color: '#F59E0B', icon: '⚡' },
  Finance:  { color: '#EC4899', icon: '💰' }
};

const ALERT_META = {
  alarm_vibrate: { short: '🔔 Alarm + Buzz', channelId: 'daypulse_alarm_vibrate' },
  alarm:         { short: '🔊 Alarm Only',   channelId: 'daypulse_alarm_only' },
  vibrate:       { short: '📳 Vibrate',      channelId: 'daypulse_vibrate_only' },
  silent:        { short: '🔕 Silent',       channelId: 'daypulse_silent' },
  escalate:      { short: '⚡ 3-Stage Smart', channelId: 'daypulse_alarm_vibrate' }
};

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_FULL  = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TEMPLATES = {
  allrounder: [
    { title: 'Wake Up, Hydrate & Sunlight', time: '07:00', duration: 30, category: 'Health',   priority: 'high',   alertMode: 'escalate',      days: [0,1,2,3,4,5,6], note: '500ml water + quick stretch' },
    { title: 'Workout / Brisk Walk',        time: '07:45', duration: 45, category: 'Health',   priority: 'high',   alertMode: 'alarm_vibrate', days: [1,2,3,4,5,6],   note: 'Move your body for energy' },
    { title: 'Deep Work Block #1',          time: '09:30', duration: 90, category: 'Work',     priority: 'high',   alertMode: 'vibrate',       days: [1,2,3,4,5],     note: 'Tackle the #1 priority first' },
    { title: 'Mindful Lunch & Rest',        time: '13:30', duration: 45, category: 'Personal', priority: 'normal', alertMode: 'silent',        days: [0,1,2,3,4,5,6], note: 'Step away from screens' },
    { title: 'Skill Learning / Reading',    time: '18:30', duration: 45, category: 'Study',    priority: 'normal', alertMode: 'vibrate',       days: [0,1,2,3,4,5,6], note: 'Read or practice a new skill' },
    { title: 'Daily Review & Expense Log',  time: '21:00', duration: 15, category: 'Finance',  priority: 'normal', alertMode: 'silent',        days: [0,1,2,3,4,5,6], note: 'Review today & plan tomorrow' },
    { title: 'Wind Down & Sleep Prep',      time: '22:30', duration: 30, category: 'Habit',    priority: 'high',   alertMode: 'alarm',         days: [0,1,2,3,4,5,6], note: 'Dim screens for deep sleep' }
  ],
  focus: [
    { title: 'Early Rise & Water',          time: '06:30', duration: 30, category: 'Habit',    priority: 'high',   alertMode: 'escalate',      days: [0,1,2,3,4,5,6], note: 'Zero snooze start' },
    { title: 'Deep Focus Sprint 1',         time: '08:00', duration: 90, category: 'Work',     priority: 'high',   alertMode: 'alarm',         days: [1,2,3,4,5,6],   note: 'Phone away — pure focus' },
    { title: 'Hydration & Eye Break',       time: '10:00', duration: 15, category: 'Health',   priority: 'normal', alertMode: 'silent',        days: [1,2,3,4,5,6],   note: 'Stretch & drink water' },
    { title: 'Deep Focus Sprint 2',         time: '11:00', duration: 90, category: 'Work',     priority: 'high',   alertMode: 'vibrate',       days: [1,2,3,4,5],     note: 'Ship key deliverables' },
    { title: 'Evening Reading Block',       time: '20:30', duration: 45, category: 'Study',    priority: 'normal', alertMode: 'vibrate',       days: [0,1,2,3,4,5,6], note: 'Read 15+ pages' },
    { title: 'Plan Tomorrow Top 3',         time: '22:00', duration: 15, category: 'Personal', priority: 'normal', alertMode: 'silent',        days: [0,1,2,3,4,5,6], note: 'Lock tomorrow schedule' }
  ],
  fitness: [
    { title: 'Wake Up & Warm Water',        time: '06:30', duration: 15, category: 'Health',   priority: 'high',   alertMode: 'alarm_vibrate', days: [0,1,2,3,4,5,6], note: 'Kickstart hydration' },
    { title: 'Workout Session',             time: '07:00', duration: 60, category: 'Health',   priority: 'high',   alertMode: 'escalate',      days: [1,2,3,4,5,6],   note: 'Strength or cardio' },
    { title: 'High-Protein Breakfast',      time: '08:30', duration: 30, category: 'Health',   priority: 'normal', alertMode: 'silent',        days: [0,1,2,3,4,5,6], note: 'Clean fuel for the day' },
    { title: 'Midday Water & Posture',      time: '14:00', duration: 15, category: 'Habit',    priority: 'normal', alertMode: 'vibrate',       days: [0,1,2,3,4,5,6], note: '2 glasses of water + stretch' },
    { title: 'Evening 5K Steps Walk',       time: '18:30', duration: 45, category: 'Health',   priority: 'high',   alertMode: 'vibrate',       days: [0,1,2,3,4,5,6], note: 'Hit daily step target' },
    { title: 'Mobility & Sleep Prep',       time: '22:15', duration: 20, category: 'Health',   priority: 'normal', alertMode: 'silent',        days: [0,1,2,3,4,5,6], note: 'Light stretching' }
  ]
};

// Persistent App State
let state = {
  tasks: [],
  completions: {},    // { 'YYYY-MM-DD': ['taskId1', ...] }
  completionHours: [], // [hour0..23] logged when user completes tasks (for Energy Curve)
  shieldDates: [],    // ['YYYY-MM-DD'] days protected by Streak Shield
  settings: {
    theme: 'light',   // Crisp White Default!
    snoozeMins: 5,
    focusNoise: false,
    voiceGuide: true,
    flipSnooze: true
  }
};

// Runtime UI State
let currentFilter = 'all';
let selectedScheduleDay = new Date().getDay(); // -1 means All Days
let selectedReviewDate = getTodayKey();
let formAlertMode = 'alarm_vibrate';
let lastDeletedBackup = null;
let lastRippleBackup = null;
let toastCallback = null;
let toastTimer = null;

// Alarm & Focus Runtime
let ringingTask = null;
let alarmSoundInterval = null;
let vibrateInterval = null;
let audioCtx = null;
let noiseNode = null;
let noiseGain = null;
const triggeredKeys = new Set();

let focusState = {
  taskId: null,
  totalSec: 1800,
  remSec: 1800,
  running: false,
  halfwaySpoken: false,
  intervalId: null
};

// =========================================================================
// CAPACITOR NATIVE BRIDGE
// =========================================================================
function isNativeAndroid() {
  return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
}
function getLN() { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications; }
function getHaptics() { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics; }
function getStatusBar() { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar; }

// =========================================================================
// UTILITIES
// =========================================================================
function getTodayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function timeToMinutes(hhmm) {
  const [h, m] = (hhmm || '08:00').split(':').map(Number);
  return h * 60 + m;
}
function minutesToHHMM(totalMins) {
  const clamped = ((totalMins % 1440) + 1440) % 1440;
  return `${String(Math.floor(clamped / 60)).padStart(2,'0')}:${String(clamped % 60).padStart(2,'0')}`;
}
function formatTime12h(hhmm) {
  const [hRaw, mRaw] = (hhmm || '08:00').split(':').map(Number);
  const ampm = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = hRaw % 12 || 12;
  return `${String(h12).padStart(2,'0')}:${String(mRaw).padStart(2,'0')} ${ampm}`;
}
function formatDuration(mins) {
  const n = Number(mins || 30);
  if (n < 60) return `${n}m`;
  const h = Math.floor(n / 60);
  const r = n % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}
function getCurrentHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
}
function generateId() {
  return 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
}
function hashToIntId(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
  return (Math.abs(h) % 2000000000) + 1000;
}
function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// =========================================================================
// STORAGE LOAD (WITH SEAMLESS V1 MIGRATION) & SAVE
// =========================================================================
function loadState() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const p = JSON.parse(rawV2);
      if (p && Array.isArray(p.tasks)) {
        state = {
          tasks: p.tasks,
          completions: p.completions || {},
          completionHours: Array.isArray(p.completionHours) ? p.completionHours : [],
          shieldDates: Array.isArray(p.shieldDates) ? p.shieldDates : [],
          settings: Object.assign({ theme: 'light', snoozeMins: 5, focusNoise: false, voiceGuide: true, flipSnooze: true }, p.settings || {})
        };
        return;
      }
    }
    // Migrate from v1 if present on user's phone
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const p1 = JSON.parse(rawV1);
      if (p1 && Array.isArray(p1.tasks)) {
        state.tasks = p1.tasks;
        state.completions = p1.completions || {};
        state.settings.theme = 'light'; // Upgrade to White theme default
        state.settings.snoozeMins = (p1.settings && p1.settings.snoozeMins) || 5;
        saveState(false);
        return;
      }
    }
  } catch (e) { console.warn(e); }

  state.tasks = TEMPLATES.allrounder.map((t, i) => ({
    id: 'seed_' + i + '_' + Date.now().toString(36),
    ...t,
    enabled: true
  }));
  saveState(false);
}

function saveState(syncNative = true) {
  try { localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state)); } catch (_) {}
  if (syncNative) syncAllAndroidNotifications();
}

// =========================================================================
// THEME ENGINE (INSTANT WHITE <-> BLACK SWITCH)
// =========================================================================
function setTheme(theme) {
  const mode = theme === 'dark' ? 'dark' : 'light';
  state.settings.theme = mode;
  document.documentElement.setAttribute('data-theme', mode);

  const iconEl = document.getElementById('themeToggleIcon');
  const lblEl = document.getElementById('themeToggleLabel');
  if (mode === 'light') {
    iconEl.textContent = '🌙';
    lblEl.textContent = 'Dark';
  } else {
    iconEl.textContent = '☀️';
    lblEl.textContent = 'White';
  }

  const sel = document.getElementById('settingTheme');
  if (sel) sel.value = mode;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#090B10' : '#F4F7FB');

  applyNativeStatusBar(mode);
  saveState(false);
}

function toggleThemeQuick() {
  const next = state.settings.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  showToast(next === 'light' ? '☀️ Switched to Crisp White Theme' : '🌙 Switched to Obsidian Black Theme');
}

async function applyNativeStatusBar(mode) {
  try {
    const SB = getStatusBar();
    if (isNativeAndroid() && SB) {
      await SB.setBackgroundColor({ color: mode === 'dark' ? '#090B10' : '#F4F7FB' });
      await SB.setStyle({ style: mode === 'dark' ? 'DARK' : 'LIGHT' });
    }
  } catch (_) {}
}

// =========================================================================
// ANDROID NATIVE CHANNELS & 3-STAGE ESCALATION SCHEDULER
// =========================================================================
async function initNativeBridge() {
  const envBadge = document.getElementById('envBadge');
  const permText = document.getElementById('permStatusText');

  if (!isNativeAndroid()) {
    if (envBadge) envBadge.textContent = 'Web Preview';
    if (permText) permText.textContent = 'Install APK on Android for background alarms';
    return;
  }

  if (envBadge) envBadge.textContent = 'Native Android';
  applyNativeStatusBar(state.settings.theme);

  const LN = getLN();
  if (!LN) return;

  try {
    let perm = await LN.checkPermissions();
    if (perm.display !== 'granted') perm = await LN.requestPermissions();
    if (permText) {
      permText.textContent = perm.display === 'granted'
        ? 'Active — Alarms, Vibration, Silent & Escalation ready'
        : 'Permission required — tap Sync to allow';
    }

    await LN.createChannel({
      id: 'daypulse_alarm_vibrate',
      name: 'DayPulse Alarms (Sound + Buzz)',
      description: 'High-priority alarms with chime and vibration',
      importance: 5, visibility: 1, sound: 'alarm_chime.wav', vibration: true, lights: true, lightColor: '#2563EB'
    });
    await LN.createChannel({
      id: 'daypulse_alarm_only',
      name: 'DayPulse Alarms (Sound Only)',
      description: 'High-priority alarms with chime, no vibration',
      importance: 5, visibility: 1, sound: 'alarm_chime.wav', vibration: false, lights: true, lightColor: '#06B6D4'
    });
    await LN.createChannel({
      id: 'daypulse_vibrate_only',
      name: 'DayPulse Vibrate Reminders',
      description: 'Silent ring with strong tactile buzz',
      importance: 4, visibility: 1, vibration: true
    });
    await LN.createChannel({
      id: 'daypulse_silent',
      name: 'DayPulse Silent Banners',
      description: 'Quiet notifications with zero sound or buzz',
      importance: 2, visibility: 1, vibration: false
    });

    LN.addListener('localNotificationReceived', (notif) => {
      const ex = notif.extra || {};
      const task = state.tasks.find(t => t.id === ex.taskId) || {
        id: ex.taskId || 'notif', title: notif.title, time: getCurrentHHMM(), note: notif.body, alertMode: ex.alertMode || 'alarm_vibrate'
      };
      // If user already completed task today, ignore escalation follow-up
      if (ex.taskId && isTaskDoneOnDate(ex.taskId, getTodayKey())) return;

      const stage = ex.stage || 3;
      if (ex.alertMode === 'escalate') {
        if (stage === 1) { showToast(`🔔 Gentle nudge: ${task.title}`); return; }
        if (stage === 2) { triggerHapticBuzz(true); showToast(`📳 Reminder buzz: ${task.title}`); return; }
      }

      if (task.alertMode === 'alarm_vibrate' || task.alertMode === 'alarm' || task.alertMode === 'escalate') {
        openRingingAlarm(task);
      } else if (task.alertMode === 'vibrate') {
        triggerHapticBuzz(true);
        showToast(`📳 ${task.title}`);
      } else {
        showToast(`🔕 ${task.title}`);
      }
    });

    await syncAllAndroidNotifications();
  } catch (err) {
    console.error('Native init error:', err);
  }
}

async function syncAllAndroidNotifications() {
  const LN = getLN();
  if (!isNativeAndroid() || !LN) return;

  try {
    const pending = await LN.getPending();
    if (pending && pending.notifications && pending.notifications.length) {
      await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    }

    const notifications = [];
    for (const task of state.tasks) {
      if (task.enabled === false) continue;
      const baseMins = timeToMinutes(task.time);
      const cat = CATEGORY_META[task.category] || { icon: '⏰' };
      const days = Array.isArray(task.days) && task.days.length ? task.days : [0,1,2,3,4,5,6];
      const bodyBase = task.note ? `${task.note} (${formatDuration(task.duration)})` : `Scheduled ${formatTime12h(task.time)} • ${formatDuration(task.duration)}`;

      const stages = task.alertMode === 'escalate'
        ? [
            { offset: 0, ch: 'daypulse_silent',        prefix: '🔔 Starting: ', stage: 1 },
            { offset: 2, ch: 'daypulse_vibrate_only',  prefix: '📳 Still pending: ', stage: 2 },
            { offset: 5, ch: 'daypulse_alarm_vibrate', prefix: '⏰ Don\'t miss: ', stage: 3 }
          ]
        : [
            { offset: 0, ch: (ALERT_META[task.alertMode] || ALERT_META.alarm_vibrate).channelId, prefix: `${cat.icon} `, stage: 3 }
          ];

      for (const st of stages) {
        const hhmm = minutesToHHMM(baseMins + st.offset);
        const [hour, minute] = hhmm.split(':').map(Number);

        if (days.length === 7) {
          notifications.push({
            id: hashToIntId(`${task.id}_daily_s${st.stage}`),
            title: `${st.prefix}${task.title}`,
            body: bodyBase,
            channelId: st.ch,
            smallIcon: 'ic_stat_daypulse',
            iconColor: '#2563EB',
            schedule: { on: { hour, minute }, allowWhileIdle: true },
            extra: { taskId: task.id, alertMode: task.alertMode, stage: st.stage }
          });
        } else {
          for (const jsDay of days) {
            const capDay = jsDay + 1;
            notifications.push({
              id: hashToIntId(`${task.id}_d${capDay}_s${st.stage}`),
              title: `${st.prefix}${task.title}`,
              body: bodyBase,
              channelId: st.ch,
              smallIcon: 'ic_stat_daypulse',
              iconColor: '#2563EB',
              schedule: { on: { weekday: capDay, hour, minute }, allowWhileIdle: true },
              extra: { taskId: task.id, alertMode: task.alertMode, stage: st.stage }
            });
          }
        }
      }
    }

    if (notifications.length) {
      await LN.schedule({ notifications });
    }
  } catch (err) {
    console.error('Sync schedule error:', err);
  }
}

async function requestAndResyncAlarms() {
  if (isNativeAndroid()) {
    await initNativeBridge();
    showToast('✅ Android alarms synced cleanly!');
  } else {
    showToast('✅ Refreshed! Install APK on Android for background alarms.');
  }
}

// =========================================================================
// 3-SECOND SMART QUICK-ADD PARSER
// Example: "Walk 6:30pm 45m vibrate daily" or "Deep work 10am 1h alarm"
// =========================================================================
function handleQuickAdd(e) {
  e.preventDefault();
  const inputEl = document.getElementById('quickAddInput');
  const raw = inputEl.value.trim();
  if (!raw) return;

  let text = raw;
  // 1. Extract Time (e.g., 6:30pm, 7am, 18:45, 9:00 AM)
  let parsedTime = null;
  const timeRegex = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i;
  const tm = text.match(timeRegex);
  if (tm) {
    if (tm[3]) {
      let h = parseInt(tm[1], 10);
      const m = parseInt(tm[2] || '0', 10);
      const ap = tm[3].toLowerCase();
      if (ap === 'pm' && h < 12) h += 12;
      if (ap === 'am' && h === 12) h = 0;
      parsedTime = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
    } else {
      parsedTime = `${String(parseInt(tm[4],10)).padStart(2,'0')}:${tm[5]}`;
    }
    text = text.replace(tm[0], ' ');
  } else {
    // Default to next clean 30-min block
    const now = new Date();
    parsedTime = minutesToHHMM(Math.ceil((now.getHours() * 60 + now.getMinutes() + 15) / 15) * 15);
  }

  // 2. Extract Duration (e.g., 45m, 30min, 1h, 2hr)
  let duration = 30;
  const durRegex = /\b(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minutes)\b/i;
  const dm = text.match(durRegex);
  if (dm) {
    const val = parseFloat(dm[1]);
    duration = dm[2].toLowerCase().startsWith('h') ? Math.round(val * 60) : Math.round(val);
    duration = Math.max(5, Math.min(240, duration));
    text = text.replace(dm[0], ' ');
  }

  // 3. Extract Alert Mode
  let alertMode = 'alarm_vibrate';
  if (/\b(escalate|smart)\b/i.test(text)) { alertMode = 'escalate'; text = text.replace(/\b(escalate|smart)\b/gi, ' '); }
  else if (/\b(silent|quiet)\b/i.test(text)) { alertMode = 'silent'; text = text.replace(/\b(silent|quiet)\b/gi, ' '); }
  else if (/\b(vibrate|buzz)\b/i.test(text)) { alertMode = 'vibrate'; text = text.replace(/\b(vibrate|buzz)\b/gi, ' '); }
  else if (/\b(alarm|ring)\b/i.test(text)) { alertMode = 'alarm_vibrate'; text = text.replace(/\b(alarm|ring)\b/gi, ' '); }

  // 4. Extract Repeat Days
  let days = [0,1,2,3,4,5,6];
  if (/\bweekdays?\b/i.test(text)) { days = [1,2,3,4,5]; text = text.replace(/\bweekdays?\b/gi, ' '); }
  else if (/\bweekends?\b/i.test(text)) { days = [0,6]; text = text.replace(/\bweekends?\b/gi, ' '); }
  else if (/\b(daily|everyday)\b/i.test(text)) { days = [0,1,2,3,4,5,6]; text = text.replace(/\b(daily|everyday)\b/gi, ' '); }

  // 5. Auto-guess Category
  const title = text.replace(/\s+/g, ' ').trim() || raw;
  const lower = title.toLowerCase();
  let category = 'Personal';
  if (/gym|walk|run|water|workout|yoga|med|medicine|sleep|stretch/.test(lower)) category = 'Health';
  else if (/work|meeting|call|office|email|code|client|project/.test(lower)) category = 'Work';
  else if (/study|read|book|learn|course|practice/.test(lower)) category = 'Study';
  else if (/bill|pay|expense|trade|nifty|stock|budget/.test(lower)) category = 'Finance';
  else if (/habit|journal|meditate|clean/.test(lower)) category = 'Habit';

  const newTask = {
    id: generateId(),
    title,
    time: parsedTime,
    duration,
    category,
    priority: /\b(urgent|important|high)\b/i.test(raw) ? 'high' : 'normal',
    alertMode,
    days,
    note: '',
    enabled: true
  };

  state.tasks.push(newTask);
  saveState(true);
  inputEl.value = '';
  renderAll();
  showToast(`✅ Added "${title}" at ${formatTime12h(parsedTime)} (${ALERT_META[alertMode].short})`);
}

// =========================================================================
// ADAPTIVE RIPPLE SHIFTER (1-TAP SHIFT REMAINING TASKS + UNDO)
// =========================================================================
function shiftRemainingTasks(deltaMins) {
  const now = new Date();
  const todayKey = getTodayKey(now);
  const todayDay = now.getDay();
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const targets = state.tasks.filter(t =>
    t.enabled !== false &&
    (!t.days || t.days.includes(todayDay)) &&
    !isTaskDoneOnDate(t.id, todayKey) &&
    (timeToMinutes(t.time) + Number(t.duration || 30)) > nowMins
  );

  if (targets.length === 0) {
    showToast('No remaining pending tasks left today to shift.');
    return;
  }

  lastRippleBackup = targets.map(t => ({ id: t.id, time: t.time }));
  targets.forEach(t => {
    t.time = minutesToHHMM(timeToMinutes(t.time) + deltaMins);
  });

  saveState(true);
  renderAll();
  const sign = deltaMins > 0 ? `+${deltaMins}m` : `${deltaMins}m`;
  document.getElementById('rippleStatus').textContent = `Shifted ${targets.length} tasks by ${sign}`;
  showToast(`⏳ Shifted ${targets.length} remaining tasks by ${sign}`, 'Undo', () => {
    if (!lastRippleBackup) return;
    lastRippleBackup.forEach(b => {
      const found = state.tasks.find(x => x.id === b.id);
      if (found) found.time = b.time;
    });
    lastRippleBackup = null;
    saveState(true);
    renderAll();
    document.getElementById('rippleStatus').textContent = '1-tap auto-resync';
    showToast('↺ Schedule restored!');
  });
}

// =========================================================================
// EASY DELETE WITH INSTANT UNDO SAFETY NET
// =========================================================================
function quickDeleteTask(taskId) {
  const idx = state.tasks.findIndex(t => t.id === taskId);
  if (idx === -1) return;
  const removed = state.tasks[idx];
  lastDeletedBackup = { task: removed, index: idx };

  state.tasks.splice(idx, 1);
  saveState(true);
  renderAll();

  showToast(`🗑️ Deleted "${removed.title}"`, 'Undo', () => {
    if (!lastDeletedBackup) return;
    state.tasks.splice(lastDeletedBackup.index, 0, lastDeletedBackup.task);
    lastDeletedBackup = null;
    saveState(true);
    renderAll();
    showToast('↩️ Task restored!');
  });
}

function toggleTaskEnabled(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  t.enabled = t.enabled === false ? true : false;
  saveState(true);
  renderAll();
  showToast(t.enabled ? `🔔 "${t.title}" turned ON` : `⏸️ "${t.title}" paused`);
}

// =========================================================================
// TASK COMPLETIONS, STREAKS & STREAK SHIELDS
// =========================================================================
function getTasksForDay(dayIdx, includeDisabled = false) {
  return state.tasks
    .filter(t => (includeDisabled || t.enabled !== false) && (!t.days || t.days.includes(dayIdx)))
    .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
}

function isTaskDoneOnDate(taskId, dateKey) {
  return (state.completions[dateKey] || []).includes(taskId);
}

function markTaskCompleted(taskId, forceValue = null, dateKeyOverride = null) {
  const key = dateKeyOverride || getTodayKey();
  if (!state.completions[key]) state.completions[key] = [];
  const idx = state.completions[key].indexOf(taskId);
  const willBeDone = forceValue !== null ? forceValue : (idx === -1);

  if (willBeDone && idx === -1) {
    state.completions[key].push(taskId);
    if (!dateKeyOverride) {
      state.completionHours.push(new Date().getHours());
      if (state.completionHours.length > 120) state.completionHours.shift();
    }
    triggerHapticBuzz(false);
  } else if (!willBeDone && idx !== -1) {
    state.completions[key].splice(idx, 1);
  }

  saveState(false);
  renderAll();

  if (willBeDone && !dateKeyOverride) {
    const todayTasks = getTasksForDay(new Date().getDay());
    const done = todayTasks.filter(t => isTaskDoneOnDate(t.id, key)).length;
    if (todayTasks.length > 0 && done === todayTasks.length) {
      showToast('🏆 100% Done! All-Rounder Day unlocked!');
    }
  }
}

function computeStreaks() {
  let current = 0, best = 0, running = 0, totalDone = 0;
  Object.values(state.completions).forEach(arr => { totalDone += Array.isArray(arr) ? arr.length : 0; });

  const today = new Date();
  let broken = false;
  for (let offset = 0; offset < 60; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = getTodayKey(d);
    const dayTasks = getTasksForDay(d.getDay());
    const doneCount = (state.completions[key] || []).filter(id => dayTasks.some(t => t.id === id)).length;
    const hit = (dayTasks.length > 0 && doneCount >= Math.max(1, Math.ceil(dayTasks.length * 0.5))) || state.shieldDates.includes(key);

    if (hit) {
      running++;
      if (!broken) current++;
      if (running > best) best = running;
    } else {
      if (offset === 0) continue;
      broken = true;
      running = 0;
    }
  }
  const earnedShields = Math.max(1, Math.floor(best / 7) + 1 - state.shieldDates.length);
  return { current, best: Math.max(best, current), totalDone, shields: Math.max(0, earnedShields) };
}

// =========================================================================
// AUDIO SYNTHESIZER, FOCUS BROWN NOISE, VOICE GUIDE & VIBRATION
// =========================================================================
function ensureAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playChimeOnce() {
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.16);
      g.gain.setValueAtTime(0.001, now + i * 0.16);
      g.gain.exponentialRampToValueAtTime(0.24, now + i * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.52);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now + i * 0.16); osc.stop(now + i * 0.16 + 0.55);
    });
  } catch (_) {}
}

function startSoftFocusNoise() {
  if (!state.settings.focusNoise) return;
  stopSoftFocusNoise();
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5;
    }
    noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;
    noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.09;
    noiseNode.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseNode.start();
  } catch (_) {}
}

function stopSoftFocusNoise() {
  try { if (noiseNode) { noiseNode.stop(); noiseNode.disconnect(); } } catch (_) {}
  noiseNode = null;
}

function speakVoiceLine(text) {
  if (!state.settings.voiceGuide || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98;
    u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

async function triggerHapticBuzz(heavy = true) {
  try {
    const H = getHaptics();
    if (isNativeAndroid() && H) { await H.vibrate({ duration: heavy ? 420 : 90 }); return; }
  } catch (_) {}
  if (navigator.vibrate) navigator.vibrate(heavy ? [240, 110, 320] : [40]);
}

// =========================================================================
// ACTIVE FOCUS SESSION ENGINE
// =========================================================================
function launchFocusForTask(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  stopFocusTimer();
  focusState.taskId = t.id;
  focusState.totalSec = Number(t.duration || 30) * 60;
  focusState.remSec = focusState.totalSec;
  focusState.halfwaySpoken = false;
  switchTab('focus');
  renderFocusTab();
  toggleFocusTimer(); // Auto-start for zero-friction UX!
}

function selectFocusTask(taskId) {
  stopFocusTimer();
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  focusState.taskId = t.id;
  focusState.totalSec = Number(t.duration || 30) * 60;
  focusState.remSec = focusState.totalSec;
  focusState.halfwaySpoken = false;
  renderFocusTab();
}

function toggleFocusTimer() {
  if (focusState.running) {
    stopFocusTimer();
    document.getElementById('focusStatusSub').textContent = 'Paused';
    return;
  }
  const t = state.tasks.find(x => x.id === focusState.taskId) || getTasksForDay(new Date().getDay())[0];
  if (t && !focusState.taskId) {
    focusState.taskId = t.id;
    focusState.totalSec = Number(t.duration || 30) * 60;
    focusState.remSec = focusState.totalSec;
  }
  focusState.running = true;
  startSoftFocusNoise();
  if (t && focusState.remSec === focusState.totalSec) {
    speakVoiceLine(`Starting ${t.title}. Stay focused.`);
  }
  focusState.intervalId = setInterval(() => {
    if (focusState.remSec > 0) {
      focusState.remSec--;
      if (!focusState.halfwaySpoken && focusState.totalSec >= 600 && focusState.remSec === Math.floor(focusState.totalSec / 2)) {
        focusState.halfwaySpoken = true;
        speakVoiceLine('Halfway through your focus block. Great job.');
      }
      updateFocusVisuals();
    } else {
      stopFocusTimer();
      playChimeOnce();
      triggerHapticBuzz(true);
      speakVoiceLine('Focus session complete! Tap complete task to log your win.');
      showToast('🎉 Focus block finished!');
    }
  }, 1000);
  renderFocusTab();
}

function stopFocusTimer() {
  focusState.running = false;
  if (focusState.intervalId) { clearInterval(focusState.intervalId); focusState.intervalId = null; }
  stopSoftFocusNoise();
  renderFocusTab();
}

function addFocusMinutes(mins) {
  focusState.totalSec += mins * 60;
  focusState.remSec += mins * 60;
  updateFocusVisuals();
  showToast(`+${mins} minutes added to focus block`);
}

function resetFocusTimer() {
  stopFocusTimer();
  const t = state.tasks.find(x => x.id === focusState.taskId);
  focusState.totalSec = Number((t && t.duration) || 30) * 60;
  focusState.remSec = focusState.totalSec;
  focusState.halfwaySpoken = false;
  renderFocusTab();
}

function startMicroWin() {
  stopFocusTimer();
  focusState.totalSec = 5 * 60;
  focusState.remSec = 5 * 60;
  focusState.halfwaySpoken = true;
  renderFocusTab();
  toggleFocusTimer();
  showToast('⚡ 5-Minute Micro-Win started — keep your chain alive!');
}

function completeFocusedTask() {
  stopFocusTimer();
  if (focusState.taskId) {
    markTaskCompleted(focusState.taskId, true);
    playChimeOnce();
    showToast('✅ Focus task marked complete!');
    switchTab('today');
  }
}

function toggleFocusAudioPreference(val) {
  state.settings.focusNoise = val;
  saveState(false);
  if (val && focusState.running) startSoftFocusNoise();
  else stopSoftFocusNoise();
}

function toggleVoicePreference(val) {
  state.settings.voiceGuide = val;
  saveState(false);
}

function updateFocusVisuals() {
  const m = Math.floor(focusState.remSec / 60);
  const s = focusState.remSec % 60;
  document.getElementById('focusTimeReadout').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  const circ = 578;
  const ratio = focusState.totalSec > 0 ? (focusState.remSec / focusState.totalSec) : 0;
  document.getElementById('focusRingFill').style.strokeDashoffset = circ * (1 - ratio);
}

function renderFocusTab() {
  const todayTasks = getTasksForDay(new Date().getDay());
  const sel = document.getElementById('focusTaskSelect');
  if (todayTasks.length === 0) {
    sel.innerHTML = `<option value="">No tasks today</option>`;
  } else {
    if (!focusState.taskId || !todayTasks.some(t => t.id === focusState.taskId)) {
      const firstPending = todayTasks.find(t => !isTaskDoneOnDate(t.id, getTodayKey())) || todayTasks[0];
      focusState.taskId = firstPending.id;
      if (!focusState.running) {
        focusState.totalSec = Number(firstPending.duration || 30) * 60;
        focusState.remSec = focusState.totalSec;
      }
    }
    sel.innerHTML = todayTasks.map(t => `<option value="${t.id}" ${t.id === focusState.taskId ? 'selected' : ''}>${formatTime12h(t.time)} — ${escapeHtml(t.title)}</option>`).join('');
  }

  const active = state.tasks.find(x => x.id === focusState.taskId);
  if (active) {
    const cat = CATEGORY_META[active.category] || { icon: '⚡' };
    document.getElementById('focusCatBadge').textContent = `${cat.icon} ${active.category}`;
    document.getElementById('focusTaskTitle').textContent = active.title;
    document.getElementById('focusTaskSub').textContent = active.note || `${formatTime12h(active.time)} • ${formatDuration(active.duration)}`;
  }

  const toggleBtn = document.getElementById('btnFocusToggle');
  toggleBtn.textContent = focusState.running ? '⏸ Pause Focus' : '▶ Start Focus';
  document.getElementById('focusStatusSub').textContent = focusState.running ? 'Focusing...' : 'Ready';
  document.getElementById('toggleFocusNoise').checked = !!state.settings.focusNoise;
  document.getElementById('toggleVoiceGuide').checked = !!state.settings.voiceGuide;
  updateFocusVisuals();
}

// =========================================================================
// FULL-SCREEN ALARM OVERLAY + FLIP-TO-SNOOZE GESTURE
// =========================================================================
function openRingingAlarm(task) {
  stopAlarmMedia();
  ringingTask = task;
  const mode = task.alertMode || 'alarm_vibrate';
  document.getElementById('alarmOverlayIcon').textContent = mode === 'vibrate' ? '📳' : '🔔';
  document.getElementById('alarmOverlayTime').textContent = formatTime12h(task.time);
  document.getElementById('alarmOverlayTitle').textContent = task.title;
  document.getElementById('alarmOverlayNote').textContent = task.note || 'Time to start your scheduled task!';
  document.getElementById('btnSnoozeAlarm').textContent = `Snooze ${state.settings.snoozeMins} mins`;
  document.getElementById('alarmOverlay').classList.add('ringing');

  if (mode === 'alarm_vibrate' || mode === 'alarm' || mode === 'escalate') {
    playChimeOnce();
    alarmSoundInterval = setInterval(playChimeOnce, 2400);
    speakVoiceLine(`Reminder: ${task.title}`);
  }
  if (mode === 'alarm_vibrate' || mode === 'vibrate' || mode === 'escalate') {
    triggerHapticBuzz(true);
    vibrateInterval = setInterval(() => triggerHapticBuzz(true), 2200);
  }
}

function stopAlarmMedia() {
  if (alarmSoundInterval) { clearInterval(alarmSoundInterval); alarmSoundInterval = null; }
  if (vibrateInterval) { clearInterval(vibrateInterval); vibrateInterval = null; }
  if (navigator.vibrate) navigator.vibrate(0);
}

function dismissAlarm() {
  stopAlarmMedia();
  ringingTask = null;
  document.getElementById('alarmOverlay').classList.remove('ringing');
}

function completeFromAlarm() {
  if (ringingTask && ringingTask.id && !String(ringingTask.id).startsWith('test_')) {
    markTaskCompleted(ringingTask.id, true);
  }
  dismissAlarm();
  showToast('🎉 Task marked done!');
}

async function snoozeFromAlarm() {
  const task = ringingTask;
  const mins = Number(state.settings.snoozeMins || 5);
  dismissAlarm();
  if (!task) return;

  const snoozeAt = new Date(Date.now() + mins * 60000);
  const LN = getLN();
  if (isNativeAndroid() && LN) {
    try {
      const ch = (ALERT_META[task.alertMode] || ALERT_META.alarm_vibrate).channelId;
      await LN.schedule({
        notifications: [{
          id: hashToIntId(`snooze_${task.id}_${Date.now()}`),
          title: `⏰ Snoozed: ${task.title}`,
          body: task.note || 'Snooze finished!',
          channelId: ch,
          smallIcon: 'ic_stat_daypulse',
          schedule: { at: snoozeAt, allowWhileIdle: true },
          extra: { taskId: task.id, alertMode: task.alertMode }
        }]
      });
    } catch (_) {}
  } else {
    setTimeout(() => openRingingAlarm(task), mins * 60000);
  }
  showToast(`💤 Snoozed for ${mins} minutes`);
}

// Flip-Phone-Face-Down to Snooze
window.addEventListener('deviceorientation', (e) => {
  if (!ringingTask || !state.settings.flipSnooze) return;
  if (typeof e.beta === 'number' && Math.abs(e.beta) > 155) {
    snoozeFromAlarm();
  }
});

async function testAlertMode(mode) {
  if (mode === 'alarm_vibrate') {
    openRingingAlarm({ id: 'test_' + Date.now(), title: 'Test Alarm + Vibrate', time: getCurrentHHMM(), note: 'Ring & vibration working smoothly!', alertMode: 'alarm_vibrate' });
  } else if (mode === 'vibrate') {
    await triggerHapticBuzz(true);
    showToast('📳 Vibration check triggered!');
  } else {
    const LN = getLN();
    if (isNativeAndroid() && LN) {
      try {
        await LN.schedule({
          notifications: [{
            id: hashToIntId('silent_test_' + Date.now()),
            title: '🔕 DayPulse Silent Check',
            body: 'Quiet reminder with zero sound or buzz.',
            channelId: 'daypulse_silent',
            smallIcon: 'ic_stat_daypulse',
            schedule: { at: new Date(Date.now() + 1000) }
          }]
        });
        showToast('🔕 Silent Android banner sent!');
        return;
      } catch (_) {}
    }
    showToast('🔕 Silent alert tested (zero sound or vibration)');
  }
}

// =========================================================================
// LIVE CLOCK & HERO SPOTLIGHT
// =========================================================================
function updateLiveClockAndHero() {
  const now = new Date();
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  const nowMins = h * 60 + m;
  const nowSecs = nowMins * 60 + s;
  const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

  document.getElementById('headerDate').textContent = `${DAY_FULL[now.getDay()].toUpperCase()}, ${months[now.getMonth()]} ${now.getDate()}`;
  document.getElementById('liveClock').textContent = formatTime12h(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);

  const todayKey = getTodayKey(now);
  const todayTasks = getTasksForDay(now.getDay());
  const hhmmNow = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;

  // Foreground Alarm Trigger
  for (const t of todayTasks) {
    if (t.time === hhmmNow && !isTaskDoneOnDate(t.id, todayKey)) {
      const k = `${todayKey}_${t.id}_${hhmmNow}`;
      if (!triggeredKeys.has(k)) {
        triggeredKeys.add(k);
        if (t.alertMode === 'alarm_vibrate' || t.alertMode === 'alarm' || t.alertMode === 'escalate') openRingingAlarm(t);
        else if (t.alertMode === 'vibrate') { triggerHapticBuzz(true); showToast(`📳 Time for: ${t.title}`); }
        else showToast(`🔕 Reminder: ${t.title}`);
      }
    }
  }

  let active = null, next = null;
  for (const t of todayTasks) {
    if (isTaskDoneOnDate(t.id, todayKey)) continue;
    const sm = timeToMinutes(t.time), em = sm + Number(t.duration || 30);
    if (nowMins >= sm && nowMins < em) { active = t; break; }
    if (sm > nowMins && !next) next = t;
  }

  const card = document.getElementById('heroCard');
  const badge = document.getElementById('heroBadge');
  const cd = document.getElementById('heroCountdown');
  const title = document.getElementById('heroTitle');
  const meta = document.getElementById('heroMeta');
  const barWrap = document.getElementById('heroBarWrap');
  const barFill = document.getElementById('heroBarFill');
  const actions = document.getElementById('heroActions');

  card.classList.remove('state-active', 'state-done');

  if (active) {
    const startSec = timeToMinutes(active.time) * 60;
    const durSec = Number(active.duration || 30) * 60;
    const remSec = Math.max(0, durSec - (nowSecs - startSec));
    const pct = Math.min(100, Math.round(((nowSecs - startSec) / durSec) * 100));
    const cat = CATEGORY_META[active.category] || { icon: '⚡' };
    const al = ALERT_META[active.alertMode] || ALERT_META.alarm_vibrate;

    card.classList.add('state-active');
    badge.textContent = '● HAPPENING NOW';
    cd.textContent = `${Math.floor(remSec/60)}m ${String(remSec%60).padStart(2,'0')}s left`;
    title.textContent = active.title;
    meta.textContent = `${cat.icon} ${active.category} • ${formatTime12h(active.time)} (${formatDuration(active.duration)}) • ${al.short}`;
    barWrap.style.display = 'block';
    barFill.style.width = `${pct}%`;
    actions.innerHTML = `
      <button class="btn-solid-emerald" onclick="markTaskCompleted('${active.id}', true)">✓ Mark Done</button>
      <button class="btn-solid-accent" onclick="launchFocusForTask('${active.id}')">▶ Focus</button>
      <button class="btn-soft" onclick="shiftSingleTask('${active.id}', 15)">+15m</button>
    `;
  } else if (next) {
    const diff = Math.max(0, timeToMinutes(next.time) * 60 - nowSecs);
    const hrs = Math.floor(diff / 3600), mins = Math.floor((diff % 3600) / 60), secs = diff % 60;
    const cat = CATEGORY_META[next.category] || { icon: '⚡' };
    const al = ALERT_META[next.alertMode] || ALERT_META.alarm_vibrate;

    badge.textContent = 'UP NEXT';
    cd.textContent = hrs > 0 ? `in ${hrs}h ${mins}m` : `in ${mins}m ${String(secs).padStart(2,'0')}s`;
    title.textContent = next.title;
    meta.textContent = `${cat.icon} ${next.category} • Starts ${formatTime12h(next.time)} (${formatDuration(next.duration)}) • ${al.short}`;
    barWrap.style.display = 'none';
    actions.innerHTML = `
      <button class="btn-solid-accent" onclick="launchFocusForTask('${next.id}')">▶ Start Early</button>
      <button class="btn-solid-emerald" onclick="markTaskCompleted('${next.id}', true)">✓ Done</button>
      <button class="btn-soft" onclick="openTaskModal('${next.id}')">✎ Edit</button>
    `;
  } else if (todayTasks.length > 0) {
    const missed = todayTasks.filter(t => !isTaskDoneOnDate(t.id, todayKey));
    if (missed.length === 0) {
      card.classList.add('state-done');
      badge.textContent = '🏆 100% COMPLETE';
      cd.textContent = 'All Done!';
      title.textContent = 'You crushed your entire day!';
      meta.textContent = 'Every task is checked off. Tap Review to admire your progress.';
      barWrap.style.display = 'none';
      actions.innerHTML = `<button class="btn-solid-emerald" onclick="switchTab('review')">📊 View Progress & Streaks</button>`;
    } else {
      badge.textContent = 'CATCH UP';
      cd.textContent = `${missed.length} pending`;
      title.textContent = missed[0].title;
      meta.textContent = `Was scheduled for ${formatTime12h(missed[0].time)} — still time to finish it!`;
      barWrap.style.display = 'none';
      actions.innerHTML = `
        <button class="btn-solid-emerald" onclick="markTaskCompleted('${missed[0].id}', true)">✓ Mark Done</button>
        <button class="btn-solid-accent" onclick="launchFocusForTask('${missed[0].id}')">▶ Focus Now</button>
      `;
    }
  } else {
    badge.textContent = 'WELCOME';
    cd.textContent = '';
    title.textContent = 'No tasks scheduled for today';
    meta.textContent = 'Type in Quick Add above or load a 1-tap starter routine.';
    barWrap.style.display = 'none';
    actions.innerHTML = `
      <button class="btn-solid-accent" onclick="openTaskModal()">+ Add Task</button>
      <button class="btn-soft" onclick="switchTab('routine')">⚡ Templates</button>
    `;
  }
}

function shiftSingleTask(taskId, mins) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  t.time = minutesToHHMM(timeToMinutes(t.time) + mins);
  saveState(true);
  renderAll();
  showToast(`⏰ Moved "${t.title}" to ${formatTime12h(t.time)}`);
}

// =========================================================================
// RENDERERS (TODAY, ROUTINE, REVIEW)
// =========================================================================
function renderTodayTab() {
  const now = new Date();
  const todayKey = getTodayKey(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const todayTasks = getTasksForDay(now.getDay());

  const doneCount = todayTasks.filter(t => isTaskDoneOnDate(t.id, todayKey)).length;
  const pct = todayTasks.length ? Math.round((doneCount / todayTasks.length) * 100) : 0;

  document.getElementById('headerRingFill').style.strokeDashoffset = 113.1 - (113.1 * pct / 100);
  document.getElementById('headerRingText').textContent = `${pct}%`;
  document.getElementById('todaySummaryTxt').textContent = `${doneCount}/${todayTasks.length} done (${pct}%)`;

  const filtered = todayTasks.filter(t => {
    const done = isTaskDoneOnDate(t.id, todayKey);
    if (currentFilter === 'pending') return !done;
    if (currentFilter === 'done') return done;
    if (currentFilter === 'high') return t.priority === 'high';
    return true;
  });

  const el = document.getElementById('todayList');
  if (filtered.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${currentFilter === 'pending' && todayTasks.length ? '🎉' : '📝'}</div>
        <div class="empty-title">${currentFilter === 'pending' && todayTasks.length ? 'All tasks done!' : 'No tasks match this view'}</div>
        <div class="empty-sub">${currentFilter === 'pending' && todayTasks.length ? 'Amazing discipline today!' : 'Use Quick Add above or tap + New Task.'}</div>
      </div>
    `;
    return;
  }

  el.innerHTML = filtered.map(t => {
    const done = isTaskDoneOnDate(t.id, todayKey);
    const sm = timeToMinutes(t.time), em = sm + Number(t.duration || 30);
    const isNow = !done && nowMins >= sm && nowMins < em;
    const cat = CATEGORY_META[t.category] || { color: '#2563EB', icon: '⚡' };
    const al = ALERT_META[t.alertMode] || ALERT_META.alarm_vibrate;

    return `
      <div class="task-card ${done ? 'is-done' : ''} ${isNow ? 'is-now' : ''}" style="--cat-color:${cat.color}">
        <div class="task-main-row">
          <button class="check-btn" onclick="markTaskCompleted('${t.id}')" aria-label="Mark Done">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </button>
          <div class="task-info">
            <div class="task-time-line tabular">
              ${isNow ? '● NOW • ' : ''}${formatTime12h(t.time)}
              <span class="task-dur">(${formatDuration(t.duration)})</span>
            </div>
            <div class="task-title">${escapeHtml(t.title)}</div>
            ${t.note ? `<div class="task-note">${escapeHtml(t.note)}</div>` : ''}
            <div class="badge-row">
              <span class="badge">${cat.icon} ${t.category}</span>
              <span class="badge mode-${t.alertMode}">${al.short}</span>
              ${t.priority === 'high' ? `<span class="badge priority-high">🔥 High</span>` : ''}
            </div>
          </div>
        </div>
        <div class="task-action-bar">
          <button class="card-act-btn ${done ? '' : 'act-done'}" onclick="markTaskCompleted('${t.id}')">${done ? '↺ Undo Done' : '✓ Done'}</button>
          <button class="card-act-btn act-focus" onclick="launchFocusForTask('${t.id}')">▶ Focus</button>
          <button class="card-act-btn" onclick="openTaskModal('${t.id}')">✎ Edit</button>
          <button class="card-act-btn act-del" onclick="quickDeleteTask('${t.id}')" aria-label="Delete">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderRoutineTab() {
  const strip = document.getElementById('weekStrip');
  strip.innerHTML = DAY_SHORT.map((name, idx) => {
    const cnt = getTasksForDay(idx, true).length;
    return `
      <div class="day-pill ${idx === selectedScheduleDay ? 'active' : ''}" onclick="selectScheduleDay(${idx})">
        <div class="day-pill-name">${name}</div>
        <div class="day-pill-cnt tabular">${cnt}</div>
      </div>
    `;
  }).join('');

  const q = (document.getElementById('routineSearch').value || '').trim().toLowerCase();
  document.getElementById('selectedDayTitle').textContent = selectedScheduleDay === -1
    ? `All Scheduled Tasks (${state.tasks.length})`
    : `${DAY_FULL[selectedScheduleDay]}'s Routine`;

  let list = selectedScheduleDay === -1
    ? [...state.tasks].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time))
    : getTasksForDay(selectedScheduleDay, true);

  if (q) {
    list = list.filter(t => t.title.toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q));
  }

  const el = document.getElementById('routineList');
  if (list.length === 0) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">📅</div><div class="empty-title">No tasks found</div><div class="empty-sub">Tap + New Task or load a template below.</div></div>`;
    return;
  }

  el.innerHTML = list.map(t => {
    const cat = CATEGORY_META[t.category] || { color: '#2563EB', icon: '⚡' };
    const al = ALERT_META[t.alertMode] || ALERT_META.alarm_vibrate;
    const isEnabled = t.enabled !== false;
    const daysTxt = t.days.length === 7 ? 'Every day'
      : (t.days.length === 5 && !t.days.includes(0) && !t.days.includes(6)) ? 'Weekdays'
      : t.days.map(d => DAY_SHORT[d]).join(', ');

    return `
      <div class="task-card ${isEnabled ? '' : 'is-done'}" style="--cat-color:${cat.color}">
        <div class="task-main-row">
          <div class="task-info">
            <div class="task-time-line tabular">${formatTime12h(t.time)} <span class="task-dur">• ${formatDuration(t.duration)} • ${isEnabled ? 'ON' : 'PAUSED'}</span></div>
            <div class="task-title">${escapeHtml(t.title)}</div>
            <div class="badge-row">
              <span class="badge">${cat.icon} ${t.category}</span>
              <span class="badge mode-${t.alertMode}">${al.short}</span>
              <span class="badge">🔁 ${daysTxt}</span>
            </div>
          </div>
          <label class="switch" title="Pause or Resume Reminder">
            <input type="checkbox" ${isEnabled ? 'checked' : ''} onchange="toggleTaskEnabled('${t.id}')" />
            <span class="slider"></span>
          </label>
        </div>
        <div class="task-action-bar">
          <button class="card-act-btn act-focus" onclick="launchFocusForTask('${t.id}')">▶ Focus</button>
          <button class="card-act-btn" onclick="openTaskModal('${t.id}')">✎ Edit</button>
          <button class="card-act-btn act-del" onclick="quickDeleteTask('${t.id}')">🗑️ Delete</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderReviewTab() {
  const st = computeStreaks();
  document.getElementById('progStreak').textContent = `${st.current} ${st.current === 1 ? 'day' : 'days'}`;
  document.getElementById('progBest').textContent = `Best: ${st.best} days`;
  document.getElementById('progTotal').textContent = `${st.totalDone} tasks done`;
  document.getElementById('shieldCount').textContent = `🛡️ ${st.shields}`;

  // 7-day average & bar chart
  const today = new Date();
  let sumPct = 0;
  const weekBars = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getTodayKey(d);
    const tasks = getTasksForDay(d.getDay());
    const done = (state.completions[key] || []).filter(id => tasks.some(t => t.id === id)).length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    sumPct += pct;
    weekBars.push({ name: DAY_SHORT[d.getDay()], pct, isToday: i === 0 });
  }
  const avg = Math.round(sumPct / 7);
  document.getElementById('progAvg').textContent = `${avg}%`;

  // Rank
  let rank = { ico: '🚀', title: 'Rising Starter', sub: 'Complete 50%+ daily tasks to grow your streak!' };
  if (st.current >= 14 || avg >= 85) rank = { ico: '👑', title: 'All-Rounder Legend', sub: 'Elite consistency! Your routine is rock solid.' };
  else if (st.current >= 7 || avg >= 65) rank = { ico: '🏆', title: 'Consistency Master', sub: 'Strong momentum — Streak Shield unlocked!' };
  else if (st.current >= 3 || avg >= 40) rank = { ico: '⚡', title: 'Habit Builder', sub: 'Nice rhythm! Keep showing up every day.' };
  document.getElementById('rankIcon').textContent = rank.ico;
  document.getElementById('rankTitle').textContent = rank.title;
  document.getElementById('rankSub').textContent = rank.sub;

  // Bar Chart
  document.getElementById('weekBarChart').innerHTML = weekBars.map(b => `
    <div class="bar-col ${b.isToday ? 'is-today' : ''}">
      <span class="bar-pct tabular">${b.pct}%</span>
      <div class="bar-track"><div class="bar-fill" style="height:${Math.max(5, b.pct)}%"></div></div>
      <span class="bar-day">${b.name}</span>
    </div>
  `).join('');

  // Energy-Routine Sync Curve (Morning 5-11, Afternoon 12-17, Evening 18-23)
  renderEnergyCurve();

  // Interactive 28-Day Heatmap
  const cells = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getTodayKey(d);
    const tasks = getTasksForDay(d.getDay());
    const done = (state.completions[key] || []).filter(id => tasks.some(t => t.id === id)).length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    let lvl = '';
    if (pct === 100) lvl = 'lvl-4';
    else if (pct >= 75) lvl = 'lvl-3';
    else if (pct >= 40) lvl = 'lvl-2';
    else if (pct > 0) lvl = 'lvl-1';
    cells.push(`<div class="heat-cell ${lvl} ${key === selectedReviewDate ? 'selected-date' : ''}" onclick="selectReviewDate('${key}')">${d.getDate()}</div>`);
  }
  document.getElementById('heatmapGrid').innerHTML = cells.join('');
  renderDayHistoryDetail(selectedReviewDate);

  // Category Breakdown
  const todayKey = getTodayKey(today);
  const todayTasks = getTasksForDay(today.getDay());
  const catMap = {};
  todayTasks.forEach(t => {
    if (!catMap[t.category]) catMap[t.category] = { total: 0, done: 0 };
    catMap[t.category].total++;
    if (isTaskDoneOnDate(t.id, todayKey)) catMap[t.category].done++;
  });
  const catEl = document.getElementById('categoryBreakdown');
  const keys = Object.keys(catMap);
  catEl.innerHTML = keys.length === 0
    ? `<div style="font-size:12.5px; color:var(--text-secondary);">Add tasks to view category mastery.</div>`
    : keys.map(k => {
        const info = CATEGORY_META[k] || { color: '#2563EB', icon: '⚡' };
        const p = Math.round((catMap[k].done / catMap[k].total) * 100);
        return `
          <div class="cat-row">
            <div class="cat-row-top"><span>${info.icon} ${k}</span><span class="tabular">${catMap[k].done}/${catMap[k].total} (${p}%)</span></div>
            <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${p}%; background:${info.color};"></div></div>
          </div>`;
      }).join('');
}

function renderEnergyCurve() {
  // Compute Morning (5-11), Afternoon (12-17), Evening (18-23) scores from logged completion hours + scheduled tasks
  let mCnt = 0, aCnt = 0, eCnt = 0;
  state.completionHours.forEach(hr => {
    if (hr >= 5 && hr <= 11) mCnt++;
    else if (hr >= 12 && hr <= 17) aCnt++;
    else eCnt++;
  });
  const total = mCnt + aCnt + eCnt;
  // Smooth baseline + user data
  const mY = total ? Math.max(16, 62 - Math.round((mCnt / total) * 52)) : 22;
  const aY = total ? Math.max(16, 62 - Math.round((aCnt / total) * 52)) : 48;
  const eY = total ? Math.max(16, 62 - Math.round((eCnt / total) * 52)) : 28;

  const peakName = (mY <= aY && mY <= eY) ? 'Morning Peak' : (eY <= aY ? 'Evening Peak' : 'Afternoon Peak');
  document.getElementById('energyAlignPct').textContent = total >= 3 ? `Best: ${peakName}` : 'Learning your rhythm';
  document.getElementById('energyTipText').textContent = total >= 3
    ? `You complete most tasks during your ${peakName}. Schedule high-priority work there!`
    : 'Check off tasks throughout the day — DayPulse automatically maps your highest-energy hours.';

  document.getElementById('energyCurveWrap').innerHTML = `
    <svg viewBox="0 0 320 92" width="100%" height="92">
      <defs>
        <linearGradient id="eFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#2563EB" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <path d="M 10 74 Q 55 ${mY}, 85 ${mY} T 160 ${aY} T 235 ${eY} Q 285 ${eY+10}, 310 74 L 310 82 L 10 82 Z" fill="url(#eFill)"/>
      <path d="M 10 74 Q 55 ${mY}, 85 ${mY} T 160 ${aY} T 235 ${eY} Q 285 ${eY+10}, 310 74" fill="none" stroke="url(#ringGrad)" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="85" cy="${mY}" r="5" fill="#10B981"/>
      <circle cx="160" cy="${aY}" r="5" fill="#06B6D4"/>
      <circle cx="235" cy="${eY}" r="5" fill="#2563EB"/>
      <text x="85" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.65">Morning</text>
      <text x="160" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.65">Afternoon</text>
      <text x="235" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity="0.65">Evening</text>
    </svg>
  `;
}

function selectReviewDate(dateKey) {
  selectedReviewDate = dateKey;
  renderReviewTab();
}

function renderDayHistoryDetail(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const isToday = dateKey === getTodayKey();
  document.getElementById('reviewDateLabel').textContent = isToday ? 'Today' : `${DAY_SHORT[dt.getDay()]}, ${d}/${m}`;

  const dayTasks = getTasksForDay(dt.getDay());
  const detailEl = document.getElementById('dayHistoryDetail');
  if (dayTasks.length === 0) {
    detailEl.innerHTML = `<div style="font-size:12.5px; color:var(--text-secondary);">No tasks were scheduled for ${dateKey}.</div>`;
    return;
  }

  const doneCount = dayTasks.filter(t => isTaskDoneOnDate(t.id, dateKey)).length;
  detailEl.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <span style="font-size:13px; font-weight:900;">${isToday ? 'Today' : dateKey}: ${doneCount}/${dayTasks.length} Done</span>
      <span style="font-size:11px; color:var(--text-secondary);">Tap any item to toggle</span>
    </div>
    ${dayTasks.map(t => {
      const done = isTaskDoneOnDate(t.id, dateKey);
      return `
        <div onclick="markTaskCompleted('${t.id}', null, '${dateKey}')"
             style="display:flex; align-items:center; justify-content:space-between; padding:8px 10px; margin-bottom:6px; border-radius:11px; background:var(--bg-subtle); cursor:pointer;">
          <span style="font-size:13px; font-weight:700; ${done ? 'text-decoration:line-through; opacity:0.7;' : ''}">
            ${done ? '✅' : '⬜'} ${escapeHtml(t.title)}
          </span>
          <span class="tabular" style="font-size:11.5px; font-weight:800; color:var(--text-secondary);">${formatTime12h(t.time)}</span>
        </div>
      `;
    }).join('')}
  `;
}

function renderAll() {
  renderTodayTab();
  renderFocusTab();
  renderRoutineTab();
  renderReviewTab();
  updateLiveClockAndHero();
}

// =========================================================================
// NAVIGATION, MODALS & FORM LOGIC
// =========================================================================
function switchTab(tabName) {
  document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const view = document.getElementById(`tab-${tabName}`);
  if (view) view.classList.add('active');
  const btn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
  if (btn) btn.classList.add('active');

  document.getElementById('fabAdd').style.display = (tabName === 'today' || tabName === 'routine') ? 'inline-flex' : 'none';
  if (tabName === 'focus') renderFocusTab();
  if (tabName === 'routine') renderRoutineTab();
  if (tabName === 'review') renderReviewTab();
}

function selectScheduleDay(dayIdx) {
  selectedScheduleDay = dayIdx;
  renderRoutineTab();
}

function selectAlertMode(mode) {
  formAlertMode = mode;
  document.querySelectorAll('.alert-opt').forEach(b => b.classList.toggle('selected', b.dataset.mode === mode));
}

function setQuickTime(hhmm) {
  document.getElementById('taskTime').value = hhmm;
}

function setWeekdayPicker(days) {
  document.querySelectorAll('#weekdayPicker .wk-btn').forEach(b => {
    b.classList.toggle('active', days.includes(Number(b.dataset.day)));
  });
}

function getSelectedWeekdays() {
  const arr = [];
  document.querySelectorAll('#weekdayPicker .wk-btn.active').forEach(b => arr.push(Number(b.dataset.day)));
  return arr.length ? arr : [0,1,2,3,4,5,6];
}

function openTaskModal(editId = null) {
  document.getElementById('taskForm').reset();
  const delBtn = document.getElementById('btnDeleteModal');
  const dupBtn = document.getElementById('btnDuplicateModal');

  if (editId) {
    const t = state.tasks.find(x => x.id === editId);
    if (!t) return;
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskId').value = t.id;
    document.getElementById('taskTitle').value = t.title;
    document.getElementById('taskTime').value = t.time;
    document.getElementById('taskDuration').value = String(t.duration || 30);
    document.getElementById('taskCategory').value = t.category || 'Personal';
    document.getElementById('taskPriority').value = t.priority || 'normal';
    document.getElementById('taskNote').value = t.note || '';
    selectAlertMode(t.alertMode || 'alarm_vibrate');
    setWeekdayPicker(t.days || [0,1,2,3,4,5,6]);
    delBtn.style.display = 'inline-block';
    dupBtn.style.display = 'inline-block';
  } else {
    document.getElementById('modalTitle').textContent = 'Add New Task';
    document.getElementById('taskId').value = '';
    const now = new Date();
    document.getElementById('taskTime').value = `${String((now.getHours()+1)%24).padStart(2,'0')}:00`;
    selectAlertMode('alarm_vibrate');
    setWeekdayPicker([0,1,2,3,4,5,6]);
    delBtn.style.display = 'none';
    dupBtn.style.display = 'none';
  }
  document.getElementById('taskModalBackdrop').classList.add('open');
}

function closeTaskModal() { document.getElementById('taskModalBackdrop').classList.remove('open'); }
function openSettingsModal() {
  document.getElementById('settingTheme').value = state.settings.theme || 'light';
  document.getElementById('settingSnooze').value = String(state.settings.snoozeMins || 5);
  document.getElementById('settingFlipSnooze').checked = state.settings.flipSnooze !== false;
  document.getElementById('settingsModalBackdrop').classList.add('open');
}
function closeSettingsModal() { document.getElementById('settingsModalBackdrop').classList.remove('open'); }
function closeModalOnBackdrop(e, id) { if (e.target.id === id) document.getElementById(id).classList.remove('open'); }

function saveTaskForm(e) {
  e.preventDefault();
  const id = document.getElementById('taskId').value;
  const title = document.getElementById('taskTitle').value.trim();
  const time = document.getElementById('taskTime').value;
  const duration = Number(document.getElementById('taskDuration').value || 30);
  const category = document.getElementById('taskCategory').value;
  const priority = document.getElementById('taskPriority').value;
  const note = document.getElementById('taskNote').value.trim();
  const days = getSelectedWeekdays();

  if (!title || !time) return;

  if (id) {
    const i = state.tasks.findIndex(x => x.id === id);
    if (i !== -1) state.tasks[i] = { ...state.tasks[i], title, time, duration, category, priority, note, alertMode: formAlertMode, days };
    showToast('✅ Task updated!');
  } else {
    state.tasks.push({ id: generateId(), title, time, duration, category, priority, note, alertMode: formAlertMode, days, enabled: true });
    showToast('🔔 New task added & scheduled!');
  }

  saveState(true);
  closeTaskModal();
  renderAll();
}

function deleteTaskFromModal() {
  const id = document.getElementById('taskId').value;
  closeTaskModal();
  if (id) quickDeleteTask(id);
}

function duplicateTaskFromModal() {
  const id = document.getElementById('taskId').value;
  const orig = state.tasks.find(x => x.id === id);
  if (!orig) return;
  const copy = { ...orig, id: generateId(), title: `${orig.title} (Copy)`, time: minutesToHHMM(timeToMinutes(orig.time) + 30) };
  state.tasks.push(copy);
  saveState(true);
  closeTaskModal();
  renderAll();
  showToast(`📋 Duplicated "${orig.title}"`);
}

function applyTemplate(key) {
  const tpl = TEMPLATES[key];
  if (!tpl) return;
  if (!confirm('Load this starter routine? Your past streak history stays safe.')) return;
  state.tasks = tpl.map((t, i) => ({ id: `tpl_${key}_${i}_${Date.now().toString(36)}`, ...t, enabled: true }));
  saveState(true);
  renderAll();
  switchTab('today');
  showToast('⚡ Starter routine loaded!');
}

// =========================================================================
// SETTINGS & BACKUP
// =========================================================================
function updateSettings() {
  state.settings.snoozeMins = Number(document.getElementById('settingSnooze').value || 5);
  state.settings.flipSnooze = document.getElementById('settingFlipSnooze').checked;
  saveState(false);
  showToast('✅ Settings saved');
}

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daypulse-v2-backup-${getTodayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📦 Backup downloaded!');
}

function importBackup(e) {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const p = JSON.parse(r.result);
      if (!p || !Array.isArray(p.tasks)) throw new Error();
      state = {
        tasks: p.tasks,
        completions: p.completions || {},
        completionHours: p.completionHours || [],
        shieldDates: p.shieldDates || [],
        settings: Object.assign({ theme: 'light', snoozeMins: 5, focusNoise: false, voiceGuide: true, flipSnooze: true }, p.settings || {})
      };
      setTheme(state.settings.theme);
      saveState(true);
      renderAll();
      showToast('✅ Backup restored!');
    } catch (_) {
      showToast('❌ Invalid JSON backup file');
    }
  };
  r.readAsText(f);
  e.target.value = '';
}

function resetAllData() {
  if (!confirm('Clear all tasks and history?')) return;
  localStorage.removeItem(STORAGE_KEY_V2);
  state = { tasks: [], completions: {}, completionHours: [], shieldDates: [], settings: { theme: 'light', snoozeMins: 5, focusNoise: false, voiceGuide: true, flipSnooze: true } };
  saveState(true);
  renderAll();
  closeSettingsModal();
  showToast('🔄 App reset cleanly');
}

// =========================================================================
// TOAST WITH OPTIONAL UNDO BUTTON
// =========================================================================
function showToast(msg, actionLabel = null, onAction = null) {
  const el = document.getElementById('toastEl');
  const msgEl = document.getElementById('toastMsg');
  const btnEl = document.getElementById('toastActionBtn');

  msgEl.textContent = msg;
  if (actionLabel && typeof onAction === 'function') {
    toastCallback = onAction;
    btnEl.textContent = actionLabel;
    btnEl.style.display = 'inline-block';
  } else {
    toastCallback = null;
    btnEl.style.display = 'none';
  }

  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    toastCallback = null;
  }, actionLabel ? 5000 : 2800);
}

function runToastAction() {
  if (typeof toastCallback === 'function') {
    const fn = toastCallback;
    toastCallback = null;
    document.getElementById('toastEl').classList.remove('show');
    fn();
  }
}

// =========================================================================
// BOOTSTRAP
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setTheme(state.settings.theme || 'light');

  document.querySelectorAll('#todayFilterBar .chip').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#todayFilterBar .chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      currentFilter = c.dataset.filter;
      renderTodayTab();
    });
  });

  document.querySelectorAll('#weekdayPicker .wk-btn').forEach(b => {
    b.addEventListener('click', () => b.classList.toggle('active'));
  });

  renderAll();
  initNativeBridge();
  setInterval(updateLiveClockAndHero, 1000);
});
