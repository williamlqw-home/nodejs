"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus } from "lucide-react";

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries()))
    });
    const data = await response.json().catch(() => ({}));

    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const Icon = mode === "login" ? LogIn : UserPlus;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {mode === "signup" ? (
        <label className="block">
          <span className="text-sm font-medium text-ink">Name</span>
          <input
            name="name"
            className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
            placeholder="Your shop name"
            autoComplete="name"
          />
        </label>
      ) : null}
      <label className="block">
        <span className="text-sm font-medium text-ink">Email</span>
        <input
          name="email"
          type="email"
          required
          className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
          placeholder="seller@example.com"
          autoComplete="email"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
          placeholder="At least 8 characters"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </label>
      {error ? (
        <div className="rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">
          {error}
        </div>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-70"
      >
        <Icon size={18} aria-hidden="true" />
        {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
      </button>
    </form>
  );
}
