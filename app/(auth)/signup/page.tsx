import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7f6] px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-8 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-forest">ProfitPilot</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-stone-600">
          Start with demo data, then connect PayPal Sandbox when you are ready to subscribe.
        </p>
        <div className="mt-8">
          <AuthForm mode="signup" />
        </div>
        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-forest hover:text-ink">
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}
