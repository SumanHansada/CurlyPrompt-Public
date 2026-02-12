import React from "react";
import ReactDOM from "react-dom/client";
import "../../index.css";
import { parseVariables } from "../../lib/templateParser";
import { generatePrompt } from "../../lib/promptGenerator";

function App() {
  const [template, setTemplate] = React.useState("Write a {{platform}} post about {{topic}}.");
  const variables = React.useMemo(() => parseVariables(template), [template]);
  const [values, setValues] = React.useState<Record<string, string>>({});

  const prompt = React.useMemo(
    () => generatePrompt(template, variables.map((key) => ({
      key,
      label: key,
      type: "text",
      required: false
    } as const)), values),
    [template, variables, values]
  );

  return (
    <div className="min-w-[320px] max-w-[480px] bg-slate-950 text-slate-50 p-3 text-sm">
      <h1 className="text-base font-semibold mb-2">CurlyPrompt</h1>

      <label className="block text-xs font-medium mb-1">
        Template
      </label>
      <textarea
        className="w-full h-24 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs mb-2 focus:outline-none focus:ring-1 focus:ring-sky-500"
        value={template}
        onChange={(e) => setTemplate(e.target.value)}
      />

      <div className="mb-2">
        <div className="text-xs font-medium mb-1">Variables</div>
        {variables.length === 0 && (
          <div className="text-xs text-slate-400">
            No <code>{"{{...}}"}</code> placeholders detected.
          </div>
        )}
        {variables.map((key) => (
          <div className="mb-1" key={key}>
            <label className="block text-[11px] mb-0.5">
              {`{{${key}}}`}
            </label>
            <input
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
              value={values[key] ?? ""}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [key]: e.target.value
                }))
              }
            />
          </div>
        ))}
      </div>

      <div>
        <div className="text-xs font-medium mb-1">Preview</div>
        <pre className="whitespace-pre-wrap rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs">
          {prompt}
        </pre>
      </div>
    </div>
  );
}

const rootElement = document.getElementById("root");

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

