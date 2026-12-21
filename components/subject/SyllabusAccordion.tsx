"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, BookOpen, Check } from "lucide-react";
import type { SyllabusUnit } from "@/lib/types";
import { parseUnitTopics } from "@/lib/syllabus";

interface SyllabusAccordionProps {
  units: SyllabusUnit[];
  /** Identifies the subject, so ticked topics are remembered per subject. */
  storageKey: string;
}

const UNIT_COLORS = [
  "bg-blue-500/10 text-blue-500 border-blue-500/20",
  "bg-purple-500/10 text-purple-500 border-purple-500/20",
  "bg-green-500/10 text-green-500 border-green-500/20",
  "bg-orange-500/10 text-orange-500 border-orange-500/20",
  "bg-pink-500/10 text-pink-500 border-pink-500/20",
];

export function SyllabusAccordion({ units, storageKey }: SyllabusAccordionProps) {
  // Several units can be open at once; the first one starts open.
  const [openUnits, setOpenUnits] = useState<Set<number>>(() => new Set([0]));
  const [ticked, setTicked] = useState<Set<string>>(() => new Set());
  const groupsByUnit = useMemo(
    () => units.map((unit) => parseUnitTopics(unit.content)),
    [units]
  );
  const allOpen = units.length > 0 && openUnits.size === units.length;
  const ticksKey = `meraipu:ticks:${storageKey}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ticksKey);
      setTicked(new Set(saved ? (JSON.parse(saved) as string[]) : []));
    } catch {
      setTicked(new Set());
    }
  }, [ticksKey]);

  const toggleUnit = (i: number) =>
    setOpenUnits((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const toggleAll = () =>
    setOpenUnits(allOpen ? new Set() : new Set(units.map((_, i) => i)));

  const toggleTopic = (id: string) =>
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(ticksKey, JSON.stringify(Array.from(next)));
      } catch {
        // Storage can be full or blocked; ticks still work for this visit.
      }
      return next;
    });

  return (
    <div>
      {units.length > 1 && (
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={toggleAll}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      )}
    <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
      {units.map((unit, i) => {
        const isOpen = openUnits.has(i);
        const groups = groupsByUnit[i];
        const topicIds = groups.flatMap((group, g) =>
          group.topics.map((_, t) => `${i}-${g}-${t}`)
        );
        const doneCount = topicIds.filter((id) => ticked.has(id)).length;
        const colorClass = UNIT_COLORS[i % UNIT_COLORS.length];
        const wordCount = unit.content?.split(" ").length ?? 0;
        const status =
          wordCount > 80 ? "Detailed" : wordCount > 40 ? "Moderate" : "Brief";
        const statusColor =
          status === "Detailed"
            ? "bg-green-500/10 text-green-600 dark:text-green-400"
            : status === "Moderate"
              ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
              : "bg-muted text-muted-foreground";

        return (
          <div
            key={i}
            className={`bg-card transition-colors duration-200 ${isOpen ? "bg-muted/30" : ""}`}
          >
            {/* Entity row — like EntityList.Item */}
            <button
              type="button"
              onClick={() => toggleUnit(i)}
              aria-expanded={isOpen}
              className="w-full flex items-center gap-4 px-4 py-3.5 text-left hover:bg-muted/40 transition-colors"
            >
              {/* Icon thumbnail */}
              <div className={`shrink-0 rounded-lg border p-2 ${colorClass}`}>
                <BookOpen className="h-4 w-4" />
              </div>

              {/* Title + meta */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-medium text-foreground truncate">
                    {unit.title}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor}`}
                  >
                    {status}
                  </span>
                  {topicIds.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {doneCount}/{topicIds.length} done
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {unit.content?.slice(0, 80)}...
                </p>
              </div>

              {/* Unit number + chevron */}
              <div className="flex items-center gap-3 shrink-0">
                {/* <span className="text-xs text-muted-foreground hidden sm:block">
                  Unit {i + 1}
                </span> */}
                <ChevronDown
                  className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>

            {/* Expanded content */}
            <div
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-4 pb-4 pt-2">
                  <div className="rounded-lg bg-muted/90 border border-border p-4 space-y-4">
                    {groups.length === 0 ? (
                      <p className="text-base text-muted-foreground whitespace-pre-line leading-relaxed">
                        {unit.content}
                      </p>
                    ) : (
                      groups.map((group, g) => (
                        <div key={g}>
                          {group.heading && (
                            <h4 className="text-sm font-semibold text-foreground mb-2">
                              {group.heading}
                            </h4>
                          )}
                          <ul className="space-y-1.5">
                            {group.topics.map((topic, t) => {
                              const id = `${i}-${g}-${t}`;
                              const isDone = ticked.has(id);
                              return (
                                <li key={id}>
                                  <label className="flex items-start gap-3 cursor-pointer group">
                                    <input
                                      type="checkbox"
                                      checked={isDone}
                                      onChange={() => toggleTopic(id)}
                                      tabIndex={isOpen ? 0 : -1}
                                      className="peer sr-only"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary ${
                                        isDone
                                          ? "bg-primary border-primary text-primary-foreground"
                                          : "border-muted-foreground/50 group-hover:border-foreground"
                                      }`}
                                    >
                                      {isDone && <Check className="h-3 w-3" />}
                                    </span>
                                    <span
                                      className={`text-base leading-snug transition-colors ${
                                        isDone
                                          ? "text-muted-foreground/70 line-through"
                                          : "text-muted-foreground"
                                      }`}
                                    >
                                      {topic}
                                    </span>
                                  </label>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
    </div>
  );
}
