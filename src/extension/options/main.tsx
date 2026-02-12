import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";

function OptionsApp() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-4 text-sm">
      <h1 className="text-lg font-semibold mb-2">CurlyPrompt Options</h1>
      <p className="text-xs text-slate-300">
        Global settings, Google Drive sync, and library preferences will be configured here in future iterations.
      </p>
    </div>
  );
}

const rootElement = document.getElementById("options-root");

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <OptionsApp />
    </React.StrictMode>
  );
}

