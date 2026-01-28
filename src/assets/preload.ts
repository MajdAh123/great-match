// src/assets/preload.ts
export async function preloadImages(
    urls: string[],
    onProgress?: (done: number, total: number, url: string) => void
  ) {
    let done = 0;
  
    const CONCURRENCY = 6;
    const queue = [...urls];
  
    async function worker() {
      while (queue.length) {
        const url = queue.shift()!;
        await new Promise<void>((resolve) => {
          const img = new Image();
  
          img.onload = async () => {
            try {
              await (img as any).decode?.();
            } catch {}
            done++;
            onProgress?.(done, urls.length, url);
            resolve();
          };
  
          img.onerror = () => {
            done++;
            onProgress?.(done, urls.length, url);
            resolve(); // don’t block the whole game
          };
  
          img.src = url;
        });
      }
    }
  
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  }
  