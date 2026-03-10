"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarDays,
  FileText,
  Stethoscope,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Contacts", href: "/contacts", icon: Users },
  { label: "Leads", href: "/leads", icon: UserPlus },
  { label: "Appointments", href: "/appointments", icon: CalendarDays },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Doctors", href: "/doctors", icon: Stethoscope },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between bg-[#1a1a1a] px-4 md:hidden">
        <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
          <Image
            src="/logo.png"
            alt="Fluid Medical"
            width={110}
            height={40}
            className="object-contain brightness-0 invert"
            priority
          />
        </Link>
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-md p-2 text-[#a8a8a8] transition-colors hover:bg-[#2a2a2a] hover:text-white"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-[#1a1a1a] transition-transform duration-300 ease-in-out",
          "md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo — desktop only */}
        <div className="hidden h-16 shrink-0 items-center justify-center border-b border-[#2a2a2a] px-4 md:flex">
          <Link href="/dashboard">
            <Image
              src="/logo.png"
              alt="Fluid Medical"
              width={140}
              height={50}
              className="object-contain brightness-0 invert"
              priority
            />
          </Link>
        </div>

        {/* Spacer on mobile to clear the top bar */}
        <div className="h-14 shrink-0 md:hidden" />

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive =
              href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#5c6340] text-white"
                    : "text-[#a8a8a8] hover:bg-[#2a2a2a] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="flex shrink-0 items-center gap-3 border-t border-[#2a2a2a] px-4 py-4">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "h-8 w-8",
              },
            }}
          />
          <span className="text-xs text-[#a8a8a8]">Account</span>
        </div>
      </aside>
    </>
  );
}
