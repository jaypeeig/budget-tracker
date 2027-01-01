"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import { AccountForm } from "./account-form";

/** A button that opens the add-account form. With no accounts yet, the form is always open. */
export function AddAccount({ hasAccounts }: { hasAccounts: boolean }) {
  const [open, setOpen] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);

  // The button and the form replace each other, so move focus along with the change.
  useEffect(() => {
    if (open) {
      opened.current = true;
      document.getElementById("new-account-name")?.focus();
    } else if (opened.current) {
      opened.current = false;
      addButton.current?.focus();
    }
  }, [open]);

  if (!hasAccounts) return <AccountForm onDone={() => undefined} />;
  if (!open) {
    return (
      <Button ref={addButton} type="button" className="self-start" onClick={() => setOpen(true)}>
        Add account
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">Add an account</h2>
      <AccountForm onDone={() => setOpen(false)} onCancel={() => setOpen(false)} />
    </div>
  );
}
