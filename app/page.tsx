import Link from "next/link";
import { ArrowRight, BarChart3, FileSpreadsheet, ShieldCheck, WalletCards } from "lucide-react";
import { PLAN_DEFINITIONS } from "@/lib/plans";
import { formatRM } from "@/lib/money";
import { getCurrentUser } from "@/lib/auth";

const faqs = [
  {
    question: "Do I need marketplace API access?",
    answer: "No. ProfitPilot imports CSV files from Shopee, Lazada, TikTok Shop, or a manual CSV."
  },
  {
    question: "Does ProfitPilot file tax or e-invoices?",
    answer: "No. It is a profit analytics workspace only, not tax filing or financial advice software."
  },
  {
    question: "Can I test PayPal before going live?",
    answer: "Yes. The app is built for PayPal Sandbox first and uses environment variables for plan IDs."
  },
  {
    question: "What if a SKU cost is missing?",
    answer: "The order still imports, and the dashboard warns that profit is incomplete until costs are added."
  }
];

export default async function LandingPage() {
  const user = await getCurrentUser();
  const appHref = user ? "/dashboard" : "/signup";

  return (
    <main className="bg-[#f4f7f6] text-ink">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-black tracking-tight">
          ProfitPilot
        </Link>
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <Link href="/pricing" className="rounded-md px-3 py-2 text-stone-700 hover:bg-white">
            Pricing
          </Link>
          {user ? (
            <Link href="/dashboard" className="rounded-md bg-forest px-4 py-2 text-white hover:bg-ink">
              App
            </Link>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-3 py-2 text-stone-700 hover:bg-white">
                Login
              </Link>
              <Link href="/signup" className="rounded-md bg-forest px-4 py-2 text-white hover:bg-ink">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-10 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-forest">
            Marketplace profit clarity for Malaysian sellers
          </p>
          <h1 className="mt-4 max-w-3xl text-5xl font-black leading-tight sm:text-6xl">
            ProfitPilot
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-700">
            Upload order CSV files from Shopee, Lazada, and TikTok Shop, add your SKU costs, and
            see revenue, fees, refunds, ads, and net profit in Ringgit.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-md bg-forest px-5 py-3 font-bold text-white shadow-soft hover:bg-ink"
            >
              Start with PayPal <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href={appHref}
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-5 py-3 font-bold text-ink hover:border-forest"
            >
              View demo dashboard <BarChart3 size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-forest">April 2026</p>
              <p className="text-lg font-black">Profit command center</p>
            </div>
            <span className="rounded-md bg-mint px-3 py-1 text-xs font-bold text-forest">
              Cost warning: 3 SKUs
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Revenue", "RM 42,880"],
              ["Net profit", "RM 12,406"],
              ["Margin", "28.9%"],
              ["Refunds", "RM 1,240"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-md border border-stone-100 bg-[#f8faf9] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
                <p className="mt-2 text-2xl font-black">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 h-44 rounded-md border border-stone-100 bg-[#f8faf9] p-4">
            <div className="flex h-full items-end gap-2">
              {[42, 58, 35, 70, 62, 84, 66, 92, 74, 88, 96, 80].map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t bg-forest"
                  style={{ height: `${height}%`, opacity: 0.45 + index / 30 }}
                />
              ))}
            </div>
          </div>
          <div className="mt-4 overflow-hidden rounded-md border border-stone-100">
            {[
              ["SKIN-GLW-30", "Glow Serum 30ml", "RM 4,820"],
              ["BAG-ORG-SET", "Travel Organizer Set", "RM 3,144"],
              ["PET-BOWL-S", "Stainless Pet Bowl", "RM 1,926"]
            ].map(([sku, name, profit]) => (
              <div key={sku} className="grid grid-cols-[1fr_1.2fr_auto] gap-3 border-b border-stone-100 px-3 py-2 text-sm last:border-0">
                <span className="font-bold">{sku}</span>
                <span className="text-stone-600">{name}</span>
                <span className="font-bold text-forest">{profit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <h2 className="text-3xl font-black">The messy seller math, finally in one place.</h2>
          </div>
          <p className="text-stone-700">
            Marketplace exports spread profit across order totals, platform fees, vouchers, ads,
            refunds, shipping subsidies, and SKU costs. ProfitPilot normalizes CSV data and makes
            weak-margin products visible before they drain cash.
          </p>
          <p className="text-stone-700">
            Keep your source of truth simple: upload CSVs, maintain SKU costs, and review reports
            before deciding what to restock, discount, or stop selling.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: FileSpreadsheet,
              title: "CSV-first workflow",
              copy: "Upload marketplace exports, preview rows, map columns, and skip duplicates."
            },
            {
              icon: WalletCards,
              title: "Real profit formula",
              copy: "Revenue minus discounts, fees, ads, refunds, product costs, and packaging costs."
            },
            {
              icon: ShieldCheck,
              title: "Subscription gated",
              copy: "PayPal verification happens server-side before paid limits are activated."
            }
          ].map((feature) => (
            <div key={feature.title} className="rounded-lg border border-stone-200 bg-white p-6 shadow-soft">
              <feature.icon className="text-forest" size={26} aria-hidden="true" />
              <h3 className="mt-4 text-xl font-black">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{feature.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black">How it works</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {["Create account", "Subscribe with PayPal", "Upload CSV", "Track profit"].map(
              (step, index) => (
                <div key={step} className="rounded-lg border border-white/10 bg-white/5 p-5">
                  <span className="text-sm font-bold text-lime">0{index + 1}</span>
                  <p className="mt-3 text-lg font-black">{step}</p>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black">Pricing</h2>
            <p className="mt-2 text-stone-600">Sandbox PayPal subscriptions, production-ready flow.</p>
          </div>
          <Link href="/pricing" className="hidden rounded-md border border-stone-300 bg-white px-4 py-2 font-bold hover:border-forest sm:inline-flex">
            Compare plans
          </Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {(["STARTER", "PRO", "BUSINESS"] as const).map((code) => {
            const plan = PLAN_DEFINITIONS[code];
            return (
              <div key={plan.code} className="rounded-lg border border-stone-200 bg-white p-6 shadow-soft">
                <h3 className="text-xl font-black">{plan.name}</h3>
                <p className="mt-3 text-3xl font-black">
                  {formatRM(plan.priceMonthly)}
                  <span className="text-sm font-semibold text-stone-500">/month</span>
                </p>
                <ul className="mt-5 space-y-2 text-sm text-stone-700">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-black">FAQ</h2>
        <div className="mt-6 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {faqs.map((item) => (
            <details key={item.question} className="group p-5">
              <summary className="cursor-pointer font-bold">{item.question}</summary>
              <p className="mt-3 text-sm leading-6 text-stone-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
