export async function requestFullscreenSafe(el?: HTMLElement | null) {
    try {
      // already fullscreen
      if (typeof document === "undefined") return;
      if (document.fullscreenElement) return;
  
      const target = (el ?? document.documentElement) as any;
  
      if (target.requestFullscreen) await target.requestFullscreen();
      // Safari fallback
      else if (target.webkitRequestFullscreen) await target.webkitRequestFullscreen();
    } catch {
      // ignore
    }
  }
  