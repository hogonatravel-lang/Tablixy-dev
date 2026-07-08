import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App";
import { initDataStore } from "./data/store";
import { useFirebase } from "./config/env";
import "./styles/index.css";

function Bootstrap() {
  const [ready, setReady] = useState(!useFirebase());

  useEffect(() => {
    initDataStore()
      .then(() => setReady(true))
      .catch((err) => {
        console.error("Data store init failed:", err);
        setReady(true);
      });
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05100a] text-[#00ff66]">
        Loading Tablixy…
      </div>
    );
  }

  return <App />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Bootstrap />
    </BrowserRouter>
  </React.StrictMode>
);
