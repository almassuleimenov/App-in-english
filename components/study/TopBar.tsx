import { ArrowLeft, Undo2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProgressBar } from "../ProgressBar";

interface TopBarProps {
  backHref: string;
  backLabel: string;
  done: number;
  total: number;
  children?: ReactNode;
}

const ICON_BUTTON = "pressable grid size-12 shrink-0 place-items-center rounded-full";

export function TopBar({ backHref, backLabel, done, total, children }: TopBarProps) {
  return (
    <header className="flex min-h-12 items-center gap-1">
      <Link href={backHref} prefetch={false} aria-label={backLabel} className={`${ICON_BUTTON} -ml-2`}>
        <ArrowLeft aria-hidden size={26} strokeWidth={1.75} />
      </Link>
      <ProgressBar value={done} max={total} label="Прогресс" className="flex-1" />
      <span className="ml-3 text-lg tabular-nums">
        {done} / {total}
      </span>
      {children}
    </header>
  );
}

export function UndoButton({ onUndo }: { onUndo?: () => void }) {
  return (
    <button
      type="button"
      aria-label="Отменить последний ответ"
      disabled={!onUndo}
      onClick={onUndo}
      className={`${ICON_BUTTON} -mr-2 disabled:cursor-default disabled:opacity-35`}
    >
      <Undo2 aria-hidden size={26} strokeWidth={1.75} />
    </button>
  );
}
