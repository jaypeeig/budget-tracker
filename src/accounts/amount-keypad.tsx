"use client";

import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
 * Sets an amount with an on-screen calculator keypad instead of the device keyboard. The display
 * is a read-only field with `inputMode="none"`, so phones do not open their keyboard, while a
 * physical keyboard still works on it: digits, the point, Backspace, and Delete or Escape to clear.
 */
export function AmountKeypad({ id, label, value, onChange, hint }: AmountKeypadProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const shown = formatEntry(value);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = keyFromKeyboard(event.key);
    if (!key) return;
    event.preventDefault();
    onChange(pressKey(value, key));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        readOnly
        inputMode="none"
        autoComplete="off"
        value={shown}
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        className="h-14 text-2xl font-semibold md:text-2xl"
      />
      {/* Read-only fields are not announced when they change, so say the amount out loud. */}
      <output className="sr-only">{shown.slice(1)} pesos</output>
      <fieldset className="m-0 grid max-w-sm min-w-0 grid-cols-3 gap-2 border-0 p-0">
        <legend className="sr-only">{label} keypad</legend>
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
          className="col-span-3"
          aria-label="Clear amount"
          onClick={() => onChange(pressKey(value, "clear"))}
        >
          Clear
        </Button>
      </fieldset>
      {hint ? (
        <p id={hintId} className="text-muted-foreground text-base">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
