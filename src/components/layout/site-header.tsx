"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Droplets, LayoutDashboard, LogOut, Menu, UserRound } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LinkButton } from "@/components/ui/link-button";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const navItems = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Find a request" },
  { href: "/search", label: "Search donors" },
  { href: "/funds", label: "Funding" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    // Full navigation avoids ProtectedRoute racing to /login while the
    // dashboard unmounts after the user is cleared.
    window.location.replace("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/92 backdrop-blur-md">
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2.5 text-foreground">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Droplets className="size-[1.1rem]" />
          </span>
          <span className="font-heading text-[1.7rem] leading-none tracking-tight">OneDrop</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              className="text-[0.92rem] text-muted-foreground transition-colors hover:text-foreground"
              href={item.href}
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link
                className="text-[0.92rem] font-medium text-foreground transition-colors hover:text-primary"
                href="/dashboard"
              >
                Dashboard
              </Link>
              <Link
                className="text-[0.92rem] text-muted-foreground transition-colors hover:text-foreground"
                href="/dashboard/profile"
              >
                Profile
              </Link>
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="group/button inline-flex h-9 items-center justify-center gap-2 rounded-full px-1.5 pr-2.5 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Open account menu"
              >
                <Avatar className="size-7">
                  {user.avatar ? <AvatarImage src={user.avatar} alt={user.name} /> : null}
                  <AvatarFallback>{initials(user.name) || "U"}</AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 truncate text-[0.88rem] sm:inline">{user.name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className="truncate">{user.name}</div>
                    <div className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/dashboard/profile")}>
                  <UserRound className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void handleSignOut()}>
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <LinkButton variant="ghost" size="sm" href="/login" className="hidden sm:inline-flex">
                Log in
              </LinkButton>
              <LinkButton size="sm" href="/register">
                Join as a donor
              </LinkButton>
            </>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {navItems.map((item) => (
                <DropdownMenuItem key={item.href} onClick={() => router.push(item.href)}>
                  {item.label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              {user ? (
                <>
                  <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/dashboard/profile")}>
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void handleSignOut()}>
                    Sign out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => router.push("/login")}>Log in</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/register")}>
                    Join as a donor
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
