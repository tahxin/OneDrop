import Link from "next/link";
import { Droplets, HeartPulse } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/80 bg-[#eef3f2]/70">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.6fr_0.6fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 text-foreground">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Droplets className="size-4" />
            </span>
            <span className="font-heading text-2xl leading-none tracking-tight">OneDrop</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            A community platform connecting voluntary blood donors with people who need support
            across Bangladesh.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/donation-requests" className="transition-colors hover:text-foreground">
                Donation requests
              </Link>
            </li>
            <li>
              <Link href="/search" className="transition-colors hover:text-foreground">
                Search donors
              </Link>
            </li>
            <li>
              <Link href="/funds" className="transition-colors hover:text-foreground">
                Funding
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition-colors hover:text-foreground">
                Contact us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Get involved</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/register" className="transition-colors hover:text-foreground">
                Become a donor
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/create-donation-request"
                className="transition-colors hover:text-foreground"
              >
                Request blood
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="transition-colors hover:text-foreground">
                Your dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Before you donate</p>
          <p className="mt-4 flex gap-3 text-sm leading-7 text-muted-foreground">
            <HeartPulse className="mt-1 size-4 shrink-0 text-primary" />
            <span>
              Always confirm eligibility and donation details with a healthcare professional or your
              blood bank.
            </span>
          </p>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="container-page flex flex-col gap-2 py-5 text-[0.8125rem] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 OneDrop. Built for voluntary blood donation.</p>
          <p className="text-muted-foreground/80">Made for communities across Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
