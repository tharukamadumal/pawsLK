"use client";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <EmptyState icon={<TriangleAlert className="h-6 w-6" aria-hidden="true" />} title="Something went wrong" hint="Please try again. If it keeps happening, come back in a few minutes."
        action={<Button onClick={reset}>Try again</Button>} />
    </div>
  );
}
