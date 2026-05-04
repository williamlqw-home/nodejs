"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Boxes, FileUp, ReceiptText, Settings, WalletCards } from "lucide-react";
import clsx from "clsx";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/upload", label: "CSV Upload", icon: FileUp },
  { href: "/products", label: "Product Costs", icon: Boxes },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/reports", label: "Reports", icon: WalletCards },
  { href: "/account", label: "Account", icon: Settings }
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-full flex-col border-r border-stone-200 bg-white">
      <div className="border-b border-stone-200 px-5 py-5">
        <Link href="/dashboard" className="text-xl font-black tracking-tight text-ink">
          ProfitPilot
        </Link>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-forest">
          Seller workspace
        </p>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition",
                active ? "bg-mint text-forest" : "text-stone-600 hover:bg-stone-50 hover:text-ink"
              )}
            >
              <Icon size={18} aria-hidden="true" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-stone-200 p-3">
        <Link
          href="/pricing"
          className="flex items-center justify-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-bold text-white hover:bg-forest"
        >
          <WalletCards size={17} aria-hidden="true" />
          Upgrade
        </Link>
      </div>
    </aside>
  );
}
