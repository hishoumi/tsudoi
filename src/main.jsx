import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { bootTheme } from "./lib/themes.js";
import "./index.css";

// paint the saved palette before first render to avoid a colour flash
bootTheme();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
