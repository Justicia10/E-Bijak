import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/lobster/400.css";
import "./styles/landing.css";
import "./styles/adventure.css";
import "./styles/chapter1.css";
import "./styles/chapter2.css";
import "./styles/storybook.css";
import "./styles/ebijak.css";
import { App } from "./app/App";
import { SessionProvider } from "./state/SessionContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* HashRouter: halaman tetap terbuka saat di-refresh di hosting statis seperti GitHub Pages. */}
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SessionProvider>
        <App />
      </SessionProvider>
    </HashRouter>
  </StrictMode>,
);
