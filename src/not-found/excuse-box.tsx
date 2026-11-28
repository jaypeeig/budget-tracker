"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type ExcuseBoxProps = {
  excuses: readonly string[];
  label: string;
  nextLabel: string;
};

export function ExcuseBox({ excuses, label, nextLabel }: ExcuseBoxProps) {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="font-semibold">{label}</p>
      {/* <output> is a polite live region: the new excuse is announced when the button is pressed */}
      <output className="block min-h-14 text-lg">{excuses[index]}</output>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIndex((current) => (current + 1) % excuses.length)}
      >
        {nextLabel}
      </Button>
    </div>
  );
}
