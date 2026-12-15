// Player profile persisted in localStorage: coins, stars, stamps,
// achievements, shop levels, daily streak and best scores.

const KEY = 'mirrorlight-atelier-v1';

export function freshProfile() {
  return {
    coins: 120,
    stars: {},          // sceneId -> 0..3
    stamps: {},         // sceneId -> true
    achievements: {},   // achievementId -> true
    upgrades: {},       // upgradeId -> level
    unlocked: 1,        // highest scene number unlocked (1-based)
    attempts: {},       // sceneId -> attempts (varies the difference seed)
    kindsFound: {},     // difference kind -> lifetime count
    totalFound: 0,
    totalMisses: 0,
    scenesCleared: 0,
    bestCombo: 0,
    daily: { lastDate: '', streak: 0, bestStreak: 0, cleared: 0 },
    endlessBest: 0,
    muted: false,
  };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProfile();
    return Object.assign(freshProfile(), JSON.parse(raw));
  } catch {
    return freshProfile();
  }
}

export function saveProfile(profile) {
  try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* private mode */ }
}

export function totalStars(profile) {
  return Object.values(profile.stars).reduce((a, b) => a + b, 0);
}

export function stampCount(profile) {
  return Object.keys(profile.stamps).length;
}
