"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, User, LogOut, ShieldCheck } from "lucide-react";
import { isStaffRole } from "@/lib/roles";
import { MAIN_NAV, isNavActive } from "@/lib/nav";


export function HeaderClient({ siteName }: { siteName?: string }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so going anywhere closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (on: boolean) => setOpenOn(on ? pathname : null);
  const isStaff = isStaffRole(session?.user?.role);

  return (
    <>
      <div className="flex items-center gap-3">
        {status === "authenticated" && session.user ? (
          <div className="hidden items-center gap-3 sm:flex">
            {isStaff && (
              <Link href="/admin" className="tag flex items-center gap-1 text-brand">
                <ShieldCheck size={13} /> Admin
              </Link>
            )}
            <Link
              href={`/profile/${session.user.username ?? session.user.id}`}
              className="flex items-center gap-2 text-sm font-medium"
            >
              {session.user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.image} alt="" className="h-7 w-7 rounded-full" />
              ) : (
                <User size={18} />
              )}
              {session.user.name}
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-muted hover:text-foreground"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <Link href="/login" className="hidden rounded-lg border border-border-strong px-4 py-1.5 text-sm font-bold hover:bg-surface sm:inline-flex">
            Log in
          </Link>
        )}

        <button
          className="-mr-2.5 flex h-11 w-11 items-center justify-center lg:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={siteName ? `Toggle ${siteName} menu` : "Toggle menu"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-background p-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label={siteName ? `${siteName} navigation` : "Site navigation"}>
            {MAIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isNavActive(pathname, item) ? "page" : undefined}
                className={`rounded-md px-3 py-3 text-sm font-semibold hover:bg-surface ${isNavActive(pathname, item) ? "bg-surface text-brand" : "text-foreground"}`}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-border" />
            <a
              href="https://stake.com/?c=bo4ixMU7"
              target="_blank"
              rel="noopener sponsored"
              onClick={() => setOpen(false)}
              className="btn-angled-outline btn-stake my-1 w-full"
            >
              BET ON STAKE ↗
            </a>
            {status === "authenticated" && session.user ? (
              <>
                {isStaff && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-2.5 text-sm font-semibold text-brand hover:bg-surface"
                  >
                    Admin panel
                  </Link>
                )}
                <Link
                  href={`/profile/${session.user.username ?? session.user.id}`}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-semibold hover:bg-surface"
                >
                  My profile
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="rounded-md px-3 py-2.5 text-left text-sm font-semibold text-red-400 hover:bg-surface"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="btn-angled-outline mt-1 w-full"
              >
                Log in with Telegram
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
