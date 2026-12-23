"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ArrowRightIcon } from "@/components/icons";
import { Input } from "@/components/ui/input";

export function DropAccessForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const msg =
          typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not join the drop list. Please try again.";
        setError(msg);
        toast.error(msg);
        return;
      }
      setJoined(true);
      setEmail("");
      toast.success("You're on the list for the next drop.");
    } catch {
      setError("Network error. Please try again.");
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (joined) {
    return (
      <div className="flex h-14 items-center gap-3 rounded-pill border border-bg/25 px-6 text-sm font-medium">
        <span className="inline-block size-2 rounded-pill bg-bg" aria-hidden="true" />
        <span>You&apos;re in — we&apos;ll send early access before the next drop.</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-[460px] flex-col gap-2"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label className="sr-only" htmlFor="drop-access-email">
          Email address
        </label>
        <Input
          id="drop-access-email"
          type="email"
          required
          value={email}
          disabled={submitting}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          placeholder="name@example.com"
          autoComplete="email"
          className="h-14 grow rounded-pill border border-bg/25 bg-bg/10 px-6 text-[15px] text-bg placeholder:text-bg/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bg disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={submitting}
          className="press inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-pill bg-bg px-7 text-[15px] font-semibold text-fg transition-transform disabled:opacity-60"
        >
          {submitting ? "Joining…" : "Notify me"}
          <ArrowRightIcon />
        </button>
      </div>
      {error ? (
        <p role="alert" className="px-2 text-xs font-medium opacity-90">
          {error}
        </p>
      ) : null}
    </form>
  );
}
