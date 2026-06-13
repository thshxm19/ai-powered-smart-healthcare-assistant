const KEY = "smartcare-ai-state";

export function loadState() {
  const fallback = {
    medicines: [],
    appointments: [],
    vitals: null,
    triage: null
  };

  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return fallback;
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(KEY);
}
