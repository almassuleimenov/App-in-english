import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center gap-6 px-safe-5">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Такой страницы нет</h1>
      <Link href="/" className="pressable flex h-16 items-center justify-center rounded-card bg-card font-display text-xl font-semibold text-card-ink">
        К темам
      </Link>
    </main>
  );
}
