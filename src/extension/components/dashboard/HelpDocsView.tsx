import React from "react";
import { useTranslation } from "react-i18next";
import {
  BookOpen,
  Braces,
  PenLine,
  PanelRight,
  Library,
  Zap,
  ArrowDownUp,
  Settings2,
  Keyboard,
  type LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "../shared/ThemeToggle";

function DocSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-input bg-card rounded-lg border p-6">
      <header className="mb-4 flex items-center gap-3">
        <Icon className="text-primary h-5 w-5 shrink-0" />
        <h2 className="text-foreground text-base font-semibold">{title}</h2>
      </header>
      <div className="text-muted-foreground space-y-3 pl-8 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

const SYSTEM_VARIABLES = [
  "current_date",
  "current_day",
  "current_month",
  "current_year",
  "timezone",
  "device",
  "platform",
];

export function HelpDocsView() {
  const { t } = useTranslation();

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="bg-background flex h-16 shrink-0 items-center justify-between border-b px-6">
        <h1 className="text-foreground text-lg font-semibold">{t("dashboard.helpDocs")}</h1>
        <ThemeToggle size="sm" />
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="scrollbar-theme flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Getting Started */}
            <DocSection icon={BookOpen} title="Getting Started">
              <p>
                CurlyPrompt is a Chrome extension that lets you build reusable prompt templates with{" "}
                <code className="bg-muted rounded px-1.5 py-0.5">{"{{variable}}"}</code>{" "}
                placeholders and inject them directly into AI tools like ChatGPT, Claude, and
                Gemini.
              </p>
              <p>
                Use the <strong className="text-foreground">popup side panel</strong> for quick
                template selection and injection, or open the full{" "}
                <strong className="text-foreground">dashboard</strong> to manage your template
                library, collections, and settings.
              </p>
              <p className="text-foreground font-medium">Basic workflow:</p>
              <ol className="list-inside list-decimal space-y-1 pl-1">
                <li>Create a template with variable placeholders</li>
                <li>Fill in the variables when you need to use it</li>
                <li>Inject the generated prompt into your AI tool or copy to clipboard</li>
              </ol>
            </DocSection>

            {/* Templates & Variables */}
            <DocSection icon={Braces} title="Templates & Variables">
              <p>
                Wrap any word in double curly braces to create a variable:{" "}
                <code className="bg-muted rounded px-1.5 py-0.5">{"{{variable_name}}"}</code>.
                Variables are auto-detected and can be configured with types, labels, and default
                values.
              </p>

              <p className="text-foreground font-medium">Variable types:</p>
              <ul className="list-inside list-disc space-y-1 pl-1">
                <li>
                  <strong className="text-foreground">Text</strong> — single-line text input
                </li>
                <li>
                  <strong className="text-foreground">Text Area</strong> — multi-line text input
                </li>
                <li>
                  <strong className="text-foreground">Dropdown Select</strong> — choose from
                  predefined options
                </li>
                <li>
                  <strong className="text-foreground">Number</strong> — numeric slider (100–2,000)
                </li>
                <li>
                  <strong className="text-foreground">Boolean</strong> — yes / no toggle
                </li>
              </ul>

              <p className="text-foreground font-medium">System variables (auto-resolved):</p>
              <div className="flex flex-wrap gap-1.5">
                {SYSTEM_VARIABLES.map((v) => (
                  <code key={v} className="bg-muted rounded px-1.5 py-0.5 text-xs">
                    {`{{${v}}}`}
                  </code>
                ))}
              </div>

              <p className="text-foreground font-medium">Global user variables:</p>
              <p>
                Define variables once in{" "}
                <strong className="text-foreground">Settings → Global User Variables</strong> and
                they are auto-filled across all templates. Useful for values like{" "}
                <code className="bg-muted rounded px-1.5 py-0.5">{"{{company_name}}"}</code>,{" "}
                <code className="bg-muted rounded px-1.5 py-0.5">{"{{brand_voice}}"}</code>, or{" "}
                <code className="bg-muted rounded px-1.5 py-0.5">{"{{default_tone}}"}</code>.
              </p>

              <p className="text-foreground font-medium">Conditionals:</p>
              <p>Use conditional blocks to include or exclude sections based on variable values:</p>
              <code className="bg-muted block rounded p-3 text-xs leading-relaxed">
                {"{{#if variable}}"}
                <br />
                {"  Content shown when variable has a value"}
                <br />
                {"{{else}}"}
                <br />
                {"  Fallback content"}
                <br />
                {"{{/if}}"}
              </code>

              <p className="text-foreground font-medium">Resolution order:</p>
              <p>
                When a template is rendered, values are resolved in this order: user input → default
                values → global user variables → system variables.
              </p>
            </DocSection>

            {/* Template Editor */}
            <DocSection icon={PenLine} title="Template Editor">
              <p>
                The full-featured editor lets you create and configure prompt templates with a live
                preview.
              </p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <strong className="text-foreground">Variable auto-detection</strong> — variables
                  are detected as you type using the{" "}
                  <code className="bg-muted rounded px-1.5 py-0.5">{"{{var}}"}</code> syntax
                </li>
                <li>
                  <strong className="text-foreground">Variable configuration</strong> — set the
                  type, display label, default value, and options for each detected variable
                </li>
                <li>
                  <strong className="text-foreground">Toolbar</strong> — insert variables, add
                  if/else conditional blocks, apply bold/italic/underline formatting, and view word
                  and character counts
                </li>
                <li>
                  <strong className="text-foreground">Tags</strong> — assign tags to organize and
                  categorize templates across your workspace
                </li>
                <li>
                  <strong className="text-foreground">Live preview</strong> — see the rendered
                  prompt update in real time as you edit variables and template text
                </li>
                <li>
                  <strong className="text-foreground">Multi-prompt generation</strong> — for
                  select-type variables with multiple options, generate one prompt variant per
                  option and preview or copy each variant individually
                </li>
                <li>
                  <strong className="text-foreground">Version history</strong> — browse and restore
                  up to 20 previous versions of each template
                </li>
                <li>
                  <strong className="text-foreground">Editor layout</strong> — toggle between
                  vertical (stacked) and horizontal (side-by-side) layouts
                </li>
              </ul>
            </DocSection>

            {/* Popup (Side Panel) */}
            <DocSection icon={PanelRight} title="Popup (Side Panel)">
              <p>
                Click the CurlyPrompt extension icon to open the side panel for quick access to your
                templates.
              </p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <strong className="text-foreground">Template selector</strong> — search and select
                  from your full template library
                </li>
                <li>
                  <strong className="text-foreground">Variable form</strong> — fill in values for
                  all detected variables with type-aware inputs (text, textarea, select, number,
                  boolean)
                </li>
                <li>
                  <strong className="text-foreground">Live preview</strong> — see the generated
                  prompt in a resizable preview panel
                </li>
                <li>
                  <strong className="text-foreground">Inject</strong> — send the prompt directly
                  into the active ChatGPT, Claude, or Gemini tab with one click
                </li>
                <li>
                  <strong className="text-foreground">Copy</strong> — copy the prompt to your
                  clipboard when no supported AI tool is open
                </li>
              </ul>
            </DocSection>

            {/* Library & Collections */}
            <DocSection icon={Library} title="Library & Collections">
              <p>
                The dashboard provides a full template library with powerful organization tools.
              </p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <strong className="text-foreground">Grid & List views</strong> — toggle between
                  visual grid cards and a compact list layout
                </li>
                <li>
                  <strong className="text-foreground">Search</strong> — find templates by name,
                  description, tags, or content (
                  <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ K</kbd>)
                </li>
                <li>
                  <strong className="text-foreground">Favorites</strong> — star templates for quick
                  access from the sidebar
                </li>
                <li>
                  <strong className="text-foreground">Recent</strong> — view templates sorted by
                  most recently updated
                </li>
                <li>
                  <strong className="text-foreground">Collections</strong> — group templates into
                  custom collections for better organization
                </li>
                <li>
                  <strong className="text-foreground">Tags</strong> — categorize templates and
                  filter by tag across your workspace
                </li>
                <li>
                  <strong className="text-foreground">Drag & drop</strong> — drag template cards
                  onto collections in the sidebar to add them
                </li>
              </ul>
            </DocSection>

            {/* AI Tool Injection */}
            <DocSection icon={Zap} title="AI Tool Injection">
              <p>
                CurlyPrompt can inject prompts directly into the text input of supported AI tools.
              </p>
              <p className="text-foreground font-medium">Supported tools:</p>
              <ul className="list-inside list-disc space-y-1 pl-1">
                <li>
                  <strong className="text-foreground">ChatGPT</strong> — chatgpt.com and
                  chat.openai.com
                </li>
                <li>
                  <strong className="text-foreground">Claude</strong> — claude.ai
                </li>
                <li>
                  <strong className="text-foreground">Gemini</strong> — gemini.google.com
                </li>
              </ul>
              <p>
                The extension automatically detects which AI tool is in the active tab and shows the
                appropriate inject button. When no supported tool is detected, the primary action
                switches to copy to clipboard.
              </p>
            </DocSection>

            {/* Import & Export */}
            <DocSection icon={ArrowDownUp} title="Import & Export">
              <p>Move templates between browsers or share them with others using JSON files.</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <strong className="text-foreground">Export all</strong> — download your entire
                  library (templates, tags, and global variables) as a single JSON file
                </li>
                <li>
                  <strong className="text-foreground">Export single</strong> — export an individual
                  template from the editor or from a library card
                </li>
                <li>
                  <strong className="text-foreground">Import</strong> — import templates from a JSON
                  file with automatic tag merging and duplicate handling
                </li>
              </ul>
            </DocSection>

            {/* Settings Overview */}
            <DocSection icon={Settings2} title="Settings Overview">
              <p>Access settings from the sidebar to configure your workspace.</p>
              <ul className="list-inside list-disc space-y-1.5 pl-1">
                <li>
                  <strong className="text-foreground">Theme</strong> — Dark, Light, or System
                  (follows your device preference)
                </li>
                <li>
                  <strong className="text-foreground">Library View</strong> — set the default layout
                  to Grid or List
                </li>
                <li>
                  <strong className="text-foreground">Localization</strong> — choose from 10+
                  supported languages
                </li>
                <li>
                  <strong className="text-foreground">Global User Variables</strong> — define
                  key-value pairs available across all templates
                </li>
                <li>
                  <strong className="text-foreground">Google Drive Sync</strong> — connect Google
                  Drive to auto-backup your templates to the cloud
                </li>
                <li>
                  <strong className="text-foreground">Browser Local Storage</strong> — toggle
                  offline storage for your templates
                </li>
                <li>
                  <strong className="text-foreground">Export & Clear</strong> — export all templates
                  as JSON or clear all local data
                </li>
              </ul>
            </DocSection>

            {/* Keyboard Shortcuts */}
            <DocSection icon={Keyboard} title="Keyboard Shortcuts">
              <div className="border-input overflow-hidden rounded-lg border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-input bg-muted/30 border-b">
                      <th className="text-foreground px-4 py-2.5 text-left font-medium">
                        Shortcut
                      </th>
                      <th className="text-foreground px-4 py-2.5 text-left font-medium">Context</th>
                      <th className="text-foreground px-4 py-2.5 text-left font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-input divide-y">
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ / Ctrl + K</kbd>
                      </td>
                      <td className="px-4 py-2.5">Dashboard</td>
                      <td className="px-4 py-2.5">Focus search bar</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ / Ctrl + E</kbd>
                      </td>
                      <td className="px-4 py-2.5">Dashboard</td>
                      <td className="px-4 py-2.5">Create new template</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">⌘ / Ctrl + S</kbd>
                      </td>
                      <td className="px-4 py-2.5">Editor</td>
                      <td className="px-4 py-2.5">Save template</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5">
                        <kbd className="bg-muted rounded px-1.5 py-0.5 text-xs">Escape</kbd>
                      </td>
                      <td className="px-4 py-2.5">Editor</td>
                      <td className="px-4 py-2.5">Cancel and return to dashboard</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </DocSection>
          </div>
        </div>
      </div>
    </div>
  );
}
