import type { ReactNode } from "react";

interface CardProps {
  step: number;
  title: string;
  done?: boolean;
  children: ReactNode;
}

export function Card({ step, title, done = false, children }: CardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm transition-colors dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-4 flex items-center gap-3">
        <span
          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
            done
              ? "bg-emerald-500 text-white"
              : "bg-indigo-600 text-white"
          }`}
        >
          {done ? "✓" : step}
        </span>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
