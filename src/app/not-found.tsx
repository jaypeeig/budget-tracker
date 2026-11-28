import type { Metadata } from "next";

import { NotFoundPage } from "@/not-found/not-found-page";

export const metadata: Metadata = { title: "Page not found | Budget Tracker" };

export default function NotFound() {
  return <NotFoundPage />;
}
