import { ArrowLeft, Undo2 } from "lucide-react";
import Link from "next/link";
import { ProgressBar } from "../ProgressBar";

interface TopBarProps {
  /** Адрес плитки темы: «Назад» возвращает к ней, а не в начало списка. */
  backHref: string;
  done: number;
  total: number;
  onUndo?: () => void;
}

const ICON_BUTTON = "pressable grid size-12 shrink-0 place-items-center rounded-full";

export function TopBar({ backHref, done, total, onUndo }: TopBarProps) {
  return (
    <header className="flex items-center gap-1">
      <Link href={backHref} prefetch={false} aria-label="Назад к темам" className={`${ICON_BUTTON} -ml-2`}>
        <ArrowLeft aria-hidden size={26} strokeWidth={1.75} />
      </Link>
      <ProgressBar value={done} max={total} label="Прогресс" className="flex-1" />
      <span className="ml-3 text-lg tabular-nums">
        {done} / {total}
      </span>
      <button
        type="button"
        aria-label="Отменить последний ответ"
        disabled={!onUndo}
        onClick={onUndo}
        className={`${ICON_BUTTON} -mr-2 disabled:cursor-default disabled:opacity-35`}
      >
        <Undo2 aria-hidden size={26} strokeWidth={1.75} />
      </button>
    </header>
  );
}
