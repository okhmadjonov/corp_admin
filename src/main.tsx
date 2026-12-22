import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { detectMode } from "@/api/mode";
import "@/styles/global.scss";
import App from "./App";

// backend javob bersa — live, bo'lmasa demo ma'lumotlar bilan ishlaydi
detectMode().finally(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
