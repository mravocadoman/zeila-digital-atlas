import { initAnalytics } from "./lib/analytics.ts";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// A tab opened before a deploy asks for page chunks the deploy deleted: reload once to get the new ones.
window.addEventListener("vite:preloadError", () => {
  const last = Number(sessionStorage.getItem("rz-chunk-reload") || 0);
  if (Date.now() - last > 10000) {
    sessionStorage.setItem("rz-chunk-reload", String(Date.now()));
    location.reload();
  }
});

createRoot(document.getElementById("root")!).render(<App />);

initAnalytics();
