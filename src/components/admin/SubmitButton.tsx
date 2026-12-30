"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ children, busy, danger }: { children: React.ReactNode; busy: string; danger?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`rounded-lg px-4 py-2 text-sm font-bold disabled:opacity-60 ${
        danger ? "border border-red-400 text-red-400 hover:bg-red-400/10" : "bg-brand text-black hover:bg-brand-dark"
      }`}
    >
      {pending ? busy : children}
    </button>
  );
}
