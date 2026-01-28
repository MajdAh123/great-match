// src/lib/clearAllAppCache.ts
export function clearAllAppCache() {
    if (typeof window === "undefined") return;
  
    // ✅ easiest: clear everything
    localStorage.clear();
  
    // If you prefer selective removal, do it here instead.
    // Example:
    // Object.keys(localStorage).forEach((k) => {
    //   if (k.startsWith("scoreboard_cache_v1_")) localStorage.removeItem(k);
    //   if (k.startsWith("gm_game")) localStorage.removeItem(k);
    // });
  }
  