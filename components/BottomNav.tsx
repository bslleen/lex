"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const NAV_ITEMS = [
  { key: "home", icon: "⌂", label: "Home", href: "/" },
  { key: "library", icon: "▤", label: "Library", href: "/library" },
  { key: "tags", icon: "#", label: "Tags", href: "/library" },
  { key: "favorites", icon: "♡", label: "Favorites", href: "/library?favorites=1" },
] as const;

function BottomNavInner() {
  const pathname = usePathname();
  const favorites = useSearchParams().get("favorites") === "1";

  function isActive(key: (typeof NAV_ITEMS)[number]["key"]) {
    if (key === "home") return pathname === "/";
    if (key === "favorites") return pathname === "/library" && favorites;
    // "library" and "tags" both represent the plain (non-favorites) Library view.
    if (key === "library") return pathname === "/library" && !favorites;
    return false;
  }

  return (
    <div className="relative flex items-center justify-around border-t border-black/5 bg-cream/90 px-3 py-2.5 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] backdrop-blur">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.key);
        return (
          <Link
            key={item.key}
            href={item.href}
            className="flex flex-col items-center gap-0.5 px-2.5 py-1"
            style={{ color: active ? "#6A4E9E" : "#B3AB9E" }}
          >
            <div className="text-lg">{item.icon}</div>
            <div className="text-[10px] font-medium">{item.label}</div>
          </Link>
        );
      })}
      <Link
        href="/add"
        className="absolute left-1/2 flex h-[52px] w-[52px] -translate-x-1/2 -translate-y-[58%] items-center justify-center rounded-full border-4 border-cream bg-ink text-2xl text-cream shadow-fab"
        aria-label="Add entry"
      >
        +
      </Link>
    </div>
  );
}

/** Fixed bottom navigation with a floating add button, shown on Home + Library. */
export default function BottomNav() {
  return (
    <Suspense fallback={<div className="h-[70px] shrink-0" />}>
      <BottomNavInner />
    </Suspense>
  );
}
