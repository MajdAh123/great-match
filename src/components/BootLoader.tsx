// src/components/BootLoader.tsx
import * as React from "react";
import { preloadImages } from "@/assets/preload";

type Props = {
  urls: string[];
  onReady: () => void;
};

export default function BootLoader({ urls, onReady }: Props) {
  const [progress, setProgress] = React.useState(0);
  const [status, setStatus] = React.useState("Loading assets...");

  React.useEffect(() => {
    let mounted = true;

    (async () => {
      await preloadImages(urls, (done, total) => {
        if (!mounted) return;
        setProgress(Math.round((done / total) * 100));
        setStatus(`Loading assets... ${done}/${total}`);
      });

      if (!mounted) return;
      setStatus("Ready!");
      onReady();
    })();

    return () => {
      mounted = false;
    };
  }, [urls, onReady]);

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <div style={{ width: 360 }}>
        <div style={{ fontSize: 18, marginBottom: 12 }}>{status}</div>
        <div style={{ height: 12, border: "1px solid #888", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress}%`, background: "#22c55e" }} />
        </div>
        <div style={{ marginTop: 8, opacity: 0.8 }}>{progress}%</div>
      </div>
    </div>
  );
}
