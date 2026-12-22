"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  FilePlus2,
  HandHeart,
  LayoutDashboard,
  Mail,
  PenLine,
  UserRound,
  UsersRound,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: [] as Role[] },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound, roles: [] as Role[] },
  {
    href: "/dashboard/create-donation-request",
    label: "Create Donation Request",
    icon: FilePlus2,
    roles: [] as Role[],
  },
  {
    href: "/dashboard/my-donation-requests",
    label: "My Donation Requests",
    icon: ClipboardList,
    roles: [] as Role[],
  },
  {
    href: "/dashboard/donations",
    label: "My Donations",
    icon: HandHeart,
    roles: [] as Role[],
  },
  {
    href: "/dashboard/all-blood-donation-request",
    label: "All Blood Donation Request",
    icon: ClipboardList,
    roles: ["admin", "volunteer"] as Role[],
  },
  {
    href: "/dashboard/all-users",
    label: "All Users",
    icon: UsersRound,
    roles: ["admin"] as Role[],
  },
  { href: "/dashboard/content", label: "Site Content", icon: PenLine, roles: ["admin"] as Role[] },
  { href: "/dashboard/contacts", label: "Messages", icon: Mail, roles: ["admin"] as Role[] },
];

export function DashboardNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const visibleLinks = links.filter(
    (link) => link.roles.length === 0 || (user && link.roles.includes(user.role)),
  );

  return (
    <nav className="flex flex-wrap gap-1.5 lg:flex-col" aria-label="Dashboard navigation">
      {visibleLinks.map((link) => {
        const active =
          link.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary/[0.1] text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <link.icon className="size-4 shrink-0" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
