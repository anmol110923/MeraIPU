import { ExternalLink } from "lucide-react";
import type { ExternalLinks } from "@/lib/types";

const SITES: { key: keyof ExternalLinks; name: string }[] = [
  { key: "syllabusx", name: "SyllabusX" },
  { key: "dotnotes", name: "DotNotes" },
];

export function ExternalResources({ links }: { links?: ExternalLinks }) {
  const sites = SITES.filter((site) => links?.[site.key]);
  if (sites.length === 0) return null;

  return (
    <section className="mt-10 border-t border-dashed border-border pt-6">
      <h2 className="font-display text-lg font-semibold text-foreground">
        More for this subject
      </h2>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        Free resources by other IPU sites. Full credit goes to their teams.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {sites.map(({ key, name }) => (
          <a
            key={key}
            href={links?.[key]}
            target="_blank"
            rel="noopener"
            className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>
              <span className="block text-sm font-semibold text-foreground">
                View on {name}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Resources by {name}
              </span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-primary" aria-hidden />
          </a>
        ))}
      </div>
    </section>
  );
}
