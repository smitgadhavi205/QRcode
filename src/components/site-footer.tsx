import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-border/70 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 text-center">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center">
            <img src="/themenstudio-mark.svg" alt="" className="h-full w-full" />
          </span>
          <span className="font-display font-bold tracking-tight">
            Themen<span className="text-[#a020f0]">Studio</span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/generator" className="hover:text-foreground">
            Generator
          </Link>
          <Link to="/templates" className="hover:text-foreground">
            Templates
          </Link>
          <Link to="/themes" className="hover:text-foreground">
            Themes
          </Link>
          <Link to="/my-codes" className="hover:text-foreground">
            My QR Codes
          </Link>
          <Link to="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link to="/about" className="hover:text-foreground">
            About
          </Link>
          <Link to="/faq" className="hover:text-foreground">
            FAQ
          </Link>
        </nav>
        <p className="text-xs text-muted-foreground">
          Every code is generated right in your browser — nothing you type ever leaves your device.
        </p>
      </div>
    </footer>
  );
}
