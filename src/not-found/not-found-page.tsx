import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ExcuseBox } from "./excuse-box";
import { NOT_FOUND } from "./not-found.content";

function Coin() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="h-36 w-36 shrink-0 sm:h-52 sm:w-52">
      <ellipse cx="100" cy="180" rx="62" ry="9" fill="var(--brand-dark-blue)" opacity="0.18" />
      <circle cx="100" cy="94" r="76" fill="var(--brand-dark-blue)" />
      <circle
        cx="100"
        cy="94"
        r="62"
        fill="none"
        stroke="var(--brand-blue)"
        strokeWidth="4"
        strokeDasharray="3 8"
      />
      <text
        x="100"
        y="124"
        textAnchor="middle"
        fontSize="84"
        fontWeight="700"
        fill="var(--brand-blue)"
        fontFamily="var(--font-sans)"
      >
        ?
      </text>
    </svg>
  );
}

export function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
      <section className="bg-accent text-accent-foreground flex flex-col-reverse items-start gap-8 rounded-2xl px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-14">
        <div className="flex max-w-xl flex-col items-start gap-6">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{NOT_FOUND.title}</h1>
          <p className="text-lg">{NOT_FOUND.intro}</p>
          <ExcuseBox
            excuses={NOT_FOUND.excuses}
            label={NOT_FOUND.excusesLabel}
            nextLabel={NOT_FOUND.nextExcuseLabel}
          />
          <div className="flex flex-wrap gap-3">
            <a href={NOT_FOUND.home.href} className={cn(buttonVariants({ size: "lg" }))}>
              {NOT_FOUND.home.label}
            </a>
            <a
              href={NOT_FOUND.signIn.href}
              className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
            >
              {NOT_FOUND.signIn.label}
            </a>
          </div>
          <p>{NOT_FOUND.reassurance}</p>
        </div>
        <Coin />
      </section>
    </main>
  );
}
