"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  indexEntry,
  searchSubjects,
  type IndexedEntry,
  type SearchEntry,
} from "@/lib/search";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 50;

const OpenSearchContext = createContext<() => void>(() => {});

/** Provides the site-wide subject search dialog, opened by any SearchTrigger. */
export function SubjectSearchProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  // /year/<year>/<branch>/...
  const currentBranch = usePathname().split("/")[3];
  const [entries, setEntries] = useState<IndexedEntry[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle"
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const matches = useMemo(
    () => searchSubjects(entries, query, currentBranch),
    [entries, query, currentBranch]
  );
  const results = useMemo(() => matches.slice(0, MAX_RESULTS), [matches]);

  const load = useCallback(async () => {
    if (status === "loading" || status === "ready") return;
    setStatus("loading");
    try {
      const response = await fetch("/search-index.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: SearchEntry[] = await response.json();
      setEntries(data.map(indexEntry));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [status]);

  let message = "Search all years and branches.";
  if (query.trim()) {
    if (status === "error") {
      message = "Search could not load. Close it and try again.";
    } else if (status !== "ready") {
      message = "Loading subjects…";
    } else if (matches.length === 0) {
      message = `No subjects found for “${query.trim()}”.`;
    } else if (matches.length > MAX_RESULTS) {
      message = `Showing ${MAX_RESULTS} of ${matches.length}. Add a branch or year to narrow it down.`;
    } else {
      message = `${matches.length} ${matches.length === 1 ? "subject" : "subjects"} found`;
    }
  }

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setQuery("");
    setActiveIndex(0);
    void load();
    dialog.showModal();
    inputRef.current?.focus();
  }, [load]);

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (dialogRef.current?.open) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, results]);

  const select = (entry: IndexedEntry) => {
    close();
    router.push(entry.href);
  };

  const onInputKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing || results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(results[activeIndex].entry);
    }
  };

  return (
    <OpenSearchContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        aria-label="Search subjects"
        onClick={(event) => {
          // Only the backdrop targets the dialog element itself.
          if (event.target === event.currentTarget) close();
        }}
        className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-xl border border-border bg-background p-0 text-foreground shadow-lg backdrop:bg-black/50"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search subjects"
            aria-expanded={results.length > 0}
            aria-controls="subject-search-results"
            aria-activedescendant={
              results.length > 0 ? `subject-search-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            autoComplete="off"
            placeholder="Search by subject, code, branch or topic"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Close search"
            className="-mr-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <ul
          ref={listRef}
          id="subject-search-results"
          role="listbox"
          aria-label="Subjects"
          className={cn(
            "max-h-[55vh] overflow-y-auto p-2",
            results.length === 0 && "hidden"
          )}
        >
          {results.map(({ entry, matchedTopic }, index) => (
            <li
              key={entry.href}
              id={`subject-search-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => select(entry)}
              className={cn(
                "cursor-pointer rounded-lg px-3 py-3",
                index === activeIndex && "bg-muted"
              )}
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{entry.title}</span>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {entry.code}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Year {entry.year}, {entry.branchName}
              </p>
              {matchedTopic && (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Topic: {matchedTopic}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p
          role="status"
          className={cn(
            "break-words px-4 text-center text-muted-foreground",
            results.length === 0
              ? "py-10"
              : "border-t border-border py-2 text-sm"
          )}
        >
          {message}
        </p>
      </dialog>
    </OpenSearchContext.Provider>
  );
}

export function SearchTrigger({
  variant = "compact",
}: {
  variant?: "compact" | "bar";
}) {
  const open = useContext(OpenSearchContext);
  const isBar = variant === "bar";

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Search subjects"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      className={cn(
        "flex cursor-pointer items-center gap-3 text-muted-foreground transition-colors",
        isBar
          ? "mx-auto h-14 w-full max-w-xl rounded-xl border border-border bg-card px-4 shadow-sm hover:border-primary/30"
          : "size-10 justify-center rounded-lg hover:bg-muted hover:text-foreground lg:w-auto lg:border lg:border-border lg:px-3"
      )}
    >
      <Search className="size-5 shrink-0" />
      <span className={isBar ? "flex-1 text-left" : "hidden text-sm lg:inline"}>
        Search subjects
      </span>
      {isBar && (
        <kbd className="hidden rounded border border-border px-1.5 py-0.5 font-sans text-xs sm:inline">
          Ctrl K
        </kbd>
      )}
    </button>
  );
}
