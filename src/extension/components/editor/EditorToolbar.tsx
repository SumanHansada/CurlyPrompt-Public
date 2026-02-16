import * as React from "react";
import { useTranslation } from "react-i18next";
import { Bold, Italic, Underline, PlusCircle, Braces } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface EditorToolbarProps {
  onBold?: () => void;
  onItalic?: () => void;
  onUnderline?: () => void;
  /** Opens variable picker or inserts variable. If onSelectVariable provided with variables, renders popover. */
  onInsertVariable?: () => void;
  /** Template-local variable keys (from template's VariableConfig). */
  variables?: string[];
  /** Global user variable keys (from settings). Shown in insert variable picker for all templates. */
  globalVariableKeys?: string[];
  onSelectVariable?: (name: string) => void;
  onInsertIfElse?: () => void;
  wordCount: number;
  charCount: number;
}

export function EditorToolbar({
  onBold,
  onItalic,
  onUnderline,
  onInsertVariable,
  variables = [],
  globalVariableKeys = [],
  onSelectVariable,
  onInsertIfElse,
  wordCount,
  charCount,
}: EditorToolbarProps) {
  const { t } = useTranslation();
  const [varPickerOpen, setVarPickerOpen] = React.useState(false);

  const hasAnyVariables = variables.length > 0 || globalVariableKeys.length > 0;

  const handleSelectVariable = (name: string) => {
    onSelectVariable?.(name);
    setVarPickerOpen(false);
  };

  const insertVariableTrigger = (
    <Button
      variant="ghost"
      size="sm"
      className="text-primary hover:text-primary h-9 gap-1.5"
      type="button"
    >
      <PlusCircle className="h-3.5 w-3.5" />
      <span className="text-xs font-medium">{t("editor.insertVariable")}</span>
    </Button>
  );

  return (
    <div className="flex h-12 items-center gap-1 border-b px-4">
      <Button variant="ghost" size="icon-sm" className="h-9 w-9" onClick={onBold} type="button">
        <Bold className="h-3.5 w-3.5" />
      </Button>
      <Button variant="ghost" size="icon-sm" className="h-9 w-9" onClick={onItalic} type="button">
        <Italic className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="h-9 w-9"
        onClick={onUnderline}
        type="button"
      >
        <Underline className="h-3.5 w-3.5" />
      </Button>

      <Separator orientation="vertical" className="mx-1 h-5" />

      {hasAnyVariables && onSelectVariable ? (
        <Popover open={varPickerOpen} onOpenChange={setVarPickerOpen}>
          <PopoverTrigger asChild>{insertVariableTrigger}</PopoverTrigger>
          <PopoverContent align="start" className="w-56 p-2">
            <div className="flex flex-col gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary hover:text-primary justify-start gap-1.5"
                onClick={() => handleSelectVariable("variable_name")}
                type="button"
              >
                <PlusCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="text-sm">{t("editor.newVariable")}</span>
              </Button>
              {variables.map((v) => (
                <Button
                  key={v}
                  variant="ghost"
                  size="sm"
                  className="justify-start font-mono text-sm"
                  onClick={() => handleSelectVariable(v)}
                  type="button"
                >
                  {`{{${v}}}`}
                </Button>
              ))}
              {globalVariableKeys.length > 0 && (
                <>
                  <Separator className="my-1" />
                  <p className="text-muted-foreground px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                    {t("editor.globalVariables")}
                  </p>
                  {globalVariableKeys.map((key) => (
                    <Button
                      key={key}
                      variant="ghost"
                      size="sm"
                      className="justify-start font-mono text-sm"
                      onClick={() => handleSelectVariable(key)}
                      type="button"
                    >
                      {`{{${key}}}`}
                    </Button>
                  ))}
                </>
              )}
            </div>
          </PopoverContent>
        </Popover>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="text-primary hover:text-primary h-9 gap-1.5"
          onClick={onInsertVariable}
          type="button"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="text-xs font-medium">{t("editor.insertVariable")}</span>
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        className="text-primary hover:text-primary h-9 gap-1.5"
        onClick={onInsertIfElse}
        type="button"
      >
        <Braces className="h-3.5 w-3.5" />
        <span className="text-xs font-medium">{t("editor.insertIfElse")}</span>
      </Button>

      <div className="text-muted-foreground ml-auto text-[11px]">
        <span className="font-mono">{t("editor.words", { count: wordCount })}</span>
        <span className="mx-2">|</span>
        <span className="font-mono">{t("editor.characters", { count: charCount })}</span>
      </div>
    </div>
  );
}
