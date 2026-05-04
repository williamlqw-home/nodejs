import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7f6] px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-8 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-forest">ProfitPilot</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Welcome back</h1>
        <p className="mt-2 text-sm text-stone-600">
          Log in to import orders, track SKU costs, and see your marketplace profit.
        </p>
        <div className="mt-8">
          <AuthForm mode="login" />
        </div>
        <p className="mt-6 text-center text-sm text-stone-600">
          New seller?{" "}
          <Link href="/signup" className="font-semibold text-forest hover:text-ink">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
