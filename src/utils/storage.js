const NS = 'arun_abs_';

export const loadState = (key, fallback) => {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error('storage load failed', key, e);
    return fallback;
  }
};

export const saveState = (key, value) => {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch (e) {
    console.error('storage save failed', key, e);
  }
};
