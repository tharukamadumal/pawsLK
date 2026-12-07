import { Compass } from "lucide-react";
import { EmptyState } from "@/components/feedback";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <EmptyState icon={<Compass className="h-6 w-6" aria-hidden="true" />} title="We can't find that page" hint="The link may be old, or the page may have moved."
        action={<Button href="/">Back to home</Button>} />
    </div>
  );
}
