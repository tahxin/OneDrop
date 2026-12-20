import Link from "next/link";
import { Droplets, HeartPulse } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-card/60">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-heading text-lg font-bold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Droplets className="size-4" />
            </span>
            OneDrop BD
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            A community platform connecting voluntary blood donors with people who need support
            across Bangladesh.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/donation-requests" className="hover:text-foreground">
                Donation requests
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-foreground">
                Search donors
              </Link>
            </li>
            <li>
              <Link href="/funds" className="hover:text-foreground">
                Funding
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-foreground">
                Contact us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Get involved</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/register" className="hover:text-foreground">
                Become a donor
              </Link>
            </li>
            <li>
              <Link href="/dashboard/create-request" className="hover:text-foreground">
                Request blood
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-foreground">
                Your dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">A note on safety</h3>
          <p className="mt-3 flex gap-2 text-sm text-muted-foreground">
            <HeartPulse className="mt-0.5 size-4 shrink-0 text-primary" />
            Always confirm eligibility and donation details with a healthcare professional or your
            blood bank.
          </p>
        </div>
      </div>
      <div className="border-t border-border/70 py-4 text-center text-xs text-muted-foreground">
        © 2026 OneDrop. Built for voluntary blood donation.
      </div>
    </footer>
  );
}
