import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  hint?: string;
};

export function FormField({ id, label, hint, ...props }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} aria-describedby={hintId} required {...props} />
      {hint ? (
        <p id={hintId} className="text-muted-foreground text-base">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
