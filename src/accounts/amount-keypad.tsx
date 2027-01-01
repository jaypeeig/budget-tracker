"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { formatEntry, keyFromKeyboard, pressKey, type EntryKey } from "./amount-entry";

type AmountKeypadProps = {
  id: string;
  label: string;
  /** The amount typed so far, as text such as "1500.5". Empty means nothing typed. */
  value: string;
  onChange: (next: string) => void;
  hint?: string;
};

type KeyDef = { key: EntryKey; text: string; name?: string };

/** A phone or calculator layout: 1 2 3 on top, the point, 0 and delete at the bottom. */
const KEYS: KeyDef[] = [
  { key: "1", text: "1" },
  { key: "2", text: "2" },
  { key: "3", text: "3" },
  { key: "4", text: "4" },
  { key: "5", text: "5" },
  { key: "6", text: "6" },
  { key: "7", text: "7" },
  { key: "8", text: "8" },
  { key: "9", text: "9" },
  { key: ".", text: ".", name: "Decimal point" },
  { key: "0", text: "0" },
  { key: "backspace", text: "Delete", name: "Delete last digit" },
];

/**
 * An amount field that sets its value on a calculator keypad in a modal. The field shows the
 * amount; tapping, clicking or pressing Enter or Space on it opens the keypad. It does not open
 * just because the field received focus, so tabbing through the form never throws a dialog at
 * anyone (WCAG 3.2.1). The amount is kept as keys are pressed, so Done, Escape and a click outside
 * all close the keypad with the amount set. Phones never open their own keyboard. A physical
 * keyboard works while the keypad is open: digits, the point or comma, Backspace, and Delete to clear.
 */
export function AmountKeypad({ id, label, value, onChange, hint }: AmountKeypadProps) {
  const [open, setOpen] = useState(false);
  const doneButton = useRef<HTMLButtonElement>(null);
  const hintId = hint ? `${id}-hint` : undefined;
  const labelId = `${id}-label`;
  const shown = formatEntry(value);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = keyFromKeyboard(event.key);
      if (!key) return;
      event.preventDefault();
      onChange(pressKey(value, key));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, value, onChange]);

  return (
    <div className="flex flex-col gap-1.5">
      <Label id={labelId} htmlFor={id}>
        {label}
      </Label>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}`}
        aria-describedby={hintId}
        onClick={() => setOpen(true)}
        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 h-14 w-full cursor-pointer rounded-lg border bg-transparent px-2.5 text-left text-2xl font-semibold outline-none focus-visible:ring-3"
      >
        {shown}
      </button>
      {hint ? (
        <p id={hintId} className="text-muted-foreground text-base">
          {hint}
        </p>
      ) : null}

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="bg-foreground/40 fixed inset-0 z-50" />
          <Dialog.Popup
            initialFocus={doneButton}
            className="bg-card text-card-foreground border-border fixed inset-x-0 bottom-0 z-50 flex max-h-dvh flex-col gap-3 overflow-y-auto rounded-t-2xl border p-4 outline-none sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-full sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
          >
            <Dialog.Title className="text-xl font-semibold">{label}</Dialog.Title>
            <Dialog.Description className="sr-only">
              Key in the amount. Press Done when you are finished. Closing this keypad also keeps
              the amount.
            </Dialog.Description>
            {/* The amount is read out as it changes. */}
            <output className="border-input block min-h-14 rounded-lg border px-2.5 py-2 text-2xl font-semibold">
              {shown}
            </output>
            <div className="grid grid-cols-3 gap-2">
              {KEYS.map(({ key, text, name }) => (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  size="lg"
                  aria-label={name}
                  className="text-xl"
                  onClick={() => onChange(pressKey(value, key))}
                >
                  {text}
                </Button>
              ))}
              <Button
                type="button"
                variant="outline"
                size="lg"
                aria-label="Clear amount"
                onClick={() => onChange(pressKey(value, "clear"))}
              >
                Clear
              </Button>
              <Button
                ref={doneButton}
                type="button"
                size="lg"
                className="col-span-2"
                onClick={() => setOpen(false)}
              >
                Done
              </Button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
