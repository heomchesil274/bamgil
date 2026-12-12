import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import App from "./App";
import { GuidePage } from "./components/GuidePage";
import { PlannerProvider } from "./state/PlannerContext";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/planner.css";
import "./styles/map.css";
import "./styles/modals.css";
import "./styles/guide.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <BrowserRouter>
      <PlannerProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/guide" element={<GuidePage />} />
        </Routes>
      </PlannerProvider>
    </BrowserRouter>
  </StrictMode>,
);
