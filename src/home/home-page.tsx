import { buttonVariants } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { FEATURES, HERO } from "./home.content";

export function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-6 py-16 sm:py-24">
      <section className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{HERO.title}</h1>
        <p className="text-muted-foreground max-w-xl text-lg">{HERO.tagline}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={HERO.primaryAction.href} className={cn(buttonVariants({ size: "lg" }))}>
            {HERO.primaryAction.label}
          </a>
          <a
            href={HERO.secondaryAction.href}
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            {HERO.secondaryAction.label}
          </a>
        </div>
      </section>

      <section id="features" className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>
    </main>
  );
}
