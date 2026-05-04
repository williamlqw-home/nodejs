import { AppSidebar } from "@/components/AppSidebar";
import { requireUser, currentEntitledPlan } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const plan = currentEntitledPlan(user);

  return (
    <div className="min-h-screen bg-[#f4f7f6] text-ink lg:grid lg:grid-cols-[260px_1fr]">
      <div className="hidden lg:block">
        <AppSidebar />
      </div>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-forest">{plan.name}</p>
              <p className="text-sm font-semibold text-stone-600">{user.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/pricing"
                className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-bold hover:border-forest"
              >
                Billing
              </a>
              <form action="/api/auth/logout" method="post">
                <button className="rounded-md bg-ink px-3 py-2 text-sm font-bold text-white hover:bg-forest">
                  Logout
                </button>
              </form>
            </div>
          </div>
          <div className="mt-3 lg:hidden">
            <AppSidebar />
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
