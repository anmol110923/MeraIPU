"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SearchTrigger } from "@/components/search/SubjectSearch";
import { ThemeToggleButton } from "@/components/ui/ThemeToggleButton";

const NAV_LINKS = [
  { href: "https://deadlines.meraipu.in", label: "Deadline", external: true },
  { href: "https://pdfguru.meraipu.in", label: "PDF Guru", external: true },
  { href: "https://interview.meraipu.in", label: "Interview", external: true },
  { href: "/about", label: "About", external: false },
  { href: "/contact", label: "Contact Us", external: false },
  { href: "/privacy", label: "Privacy", external: false },
];

function NavLink({
  href,
  label,
  external,
  className,
  onClick,
}: (typeof NAV_LINKS)[number] & { className: string; onClick?: () => void }) {
  if (external) {
    return (
      <a href={href} className={className} onClick={onClick}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={onClick}>
      {label}
    </Link>
  );
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu after navigating, and on Escape.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight hover:text-primary transition"
        >
          meraipu
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              {...link}
              className="text-sm font-medium text-foreground/80 hover:text-primary transition"
            />
          ))}
        </nav>

        {/* Search, theme toggle and, on mobile, the menu button */}
        <div className="flex items-center gap-1 md:gap-2">
          <SearchTrigger />
          <ThemeToggleButton />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="md:hidden flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu, hidden until the menu button is tapped */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
            className="md:hidden fixed inset-x-0 bottom-0 top-14 z-40 bg-background/40 backdrop-blur-[2px]"
          />
          <nav
            id="mobile-menu"
            className="md:hidden absolute inset-x-0 top-14 z-50 border-b border-border bg-background shadow-lg"
          >
            <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-1 p-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <NavLink
                    {...link}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-primary transition"
                  />
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
