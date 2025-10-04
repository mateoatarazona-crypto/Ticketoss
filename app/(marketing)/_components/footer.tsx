import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border/60 bg-card/70 py-10">
      <div className="container mx-auto flex flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-lg font-semibold">Ticketoss</span>
          <p className="mt-1 text-sm text-muted-foreground">
            Built for seamless ticketing and unforgettable experiences.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link className="hover:text-primary" href="/legal/privacy">
            Privacy Policy
          </Link>
          <Link className="hover:text-primary" href="/legal/terms">
            Terms & Conditions
          </Link>
          <Link className="hover:text-primary" href="/apps">
            Download the apps
          </Link>
          <Link className="hover:text-primary" href="/about">
            About Ticketoss
          </Link>
        </div>
      </div>
    </footer>
  );
}
