import type { ReactNode } from "react";

/** Экран занятия занимает всё видимое окно и не прокручивается. */
export function StudyLayout({ children }: { children?: ReactNode }) {
  return (
    <main className="fixed inset-0 h-dvh overflow-hidden">
      <div className="mx-auto flex h-full max-w-[480px] flex-col gap-3 px-safe-4 pt-safe-2 pb-safe-4">{children}</div>
    </main>
  );
}

export const ACTION = "pressable h-16 w-full rounded-card font-display text-[1.3125rem] font-semibold";
