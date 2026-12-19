import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, Menu, X, CircleHelp, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/generator", label: "Generator" },
  { to: "/templates", label: "Templates" },
  { to: "/themes", label: "Themes" },
  { to: "/my-codes", label: "My QR Codes" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
  { to: "/faq", label: "FAQ" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="studio-nav sticky top-0 z-50 border-b border-primary/20 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="neon-brand-icon flex h-10 w-10 shrink-0 items-center justify-center">
            <img src="/themenstudio-mark.svg" alt="" className="h-full w-full" />
          </span>
          <span>
            <span className="neon-desktop-brand block font-display text-xl font-bold tracking-tight text-primary">
              <span className="text-foreground">Themen</span>
              <span className="text-[#a020f0]">Studio</span>
            </span>
            <span className="neon-mobile-brand">
              Themen<em>Studio</em>
            </span>
            <span className="neon-desktop-tagline block text-[10px] tracking-wider text-muted-foreground">
              Scan · Connect · Explore
            </span>
            <span className="neon-mobile-tagline">Creative QR Generator</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "relative text-sm font-medium text-muted-foreground transition hover:text-foreground",
                pathname.startsWith(link.to) && "text-primary",
              )}
            >
              {link.label}
              <span
                className={cn(
                  "absolute -bottom-[13px] left-0 right-0 h-0.5 rounded-full bg-primary transition-opacity",
                  pathname.startsWith(link.to) ? "opacity-100" : "opacity-0",
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/faq" className="neon-help" aria-label="Help and frequently asked questions">
            <CircleHelp />
          </Link>
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/generator">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <button
            type="button"
            className="neon-menu-toggle inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? (
              <X className="h-5 w-5" />
            ) : (
              <>
                <Menu className="neon-desktop-menu h-5 w-5" />
                <UserRound className="neon-mobile-user h-5 w-5" />
              </>
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-card hover:text-foreground",
                  pathname.startsWith(link.to) && "bg-card text-primary",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Button asChild className="mt-2 sm:hidden">
              <Link to="/generator" onClick={() => setOpen(false)}>
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
