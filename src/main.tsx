if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  });
}
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { AutoHealGuard, startAutoUpdateWatcher } from "./components/AutoHealGuard";

startAutoUpdateWatcher();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AutoHealGuard>
      <App />
    </AutoHealGuard>
  </React.StrictMode>
);
