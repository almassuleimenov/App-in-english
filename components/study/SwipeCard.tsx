"use client";

import { animate, motion, useIsPresent, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react-sync";
import { useRef, type MouseEvent } from "react";
import type { Direction } from "@/lib/session";
import type { Word } from "@/lib/types";
import { BackFace, FrontFace } from "./CardFaces";

const SWIPE_DISTANCE = 96;
const FLICK_DISTANCE = 32;
const FLICK_VELOCITY = 500;
const OFFSCREEN = 640;
const FLIP = { duration: 0.48, ease: [0.32, 0.72, 0, 1] } as const;
const SETTLE = { duration: 0.25, ease: [0.33, 1, 0.68, 1] } as const;

export interface ExitInfo {
  direction: Direction;
  /** При отмене текущая карточка остаётся на месте, а прежняя ложится сверху. */
  undo: boolean;
}

interface SwipeCardProps {
  word: Word;
  flipped: boolean;
  /** Ответ «Не знаю» дан: любой свайп означает «Дальше». */
  answered: boolean;
  enterFrom: Direction | 0;
  onFlip: () => void;
  onSwipe: (direction: Direction) => void;
}

function swipeDirection({ offset, velocity }: PanInfo): Direction | null {
  const far = Math.abs(offset.x) > SWIPE_DISTANCE;
  const flick = Math.abs(offset.x) > FLICK_DISTANCE && Math.abs(velocity.x) > FLICK_VELOCITY && offset.x * velocity.x > 0;
  return far || flick ? (offset.x > 0 ? 1 : -1) : null;
}

const HINT = "pointer-events-none absolute top-[38%] z-10 rounded-[9px] px-4 py-2.5 font-display text-2xl leading-none font-semibold";

export function SwipeCard({ word, flipped, answered, enterFrom, onFlip, onSwipe }: SwipeCardProps) {
  const present = useIsPresent();
  const still = useReducedMotion() ?? false;
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], still ? [0, 0] : [-11, 11]);
  const rightHint = useTransform(x, [16, SWIPE_DISTANCE], [0, 1]);
  const leftHint = useTransform(x, [-SWIPE_DISTANCE, -16], [1, 0]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const direction = swipeDirection(info);
    const staysOnTable = direction === null || (direction === -1 && !flipped && !answered);
    if (staysOnTable) animate(x, 0, still ? { duration: 0 } : SETTLE);
    if (direction !== null) onSwipe(direction);
  };

  // После перетаскивания браузер присылает click: он не должен перевернуть карточку.
  const onClickCapture = (event: MouseEvent) => {
    if (dragged.current) event.stopPropagation();
  };

  return (
    <motion.div
      data-testid={present ? "card" : undefined}
      aria-hidden={!present}
      className="absolute inset-0 cursor-grab select-none active:cursor-grabbing"
      style={{ x, rotate, zIndex: present ? (enterFrom === 0 ? 1 : 3) : 2, pointerEvents: present ? "auto" : "none" }}
      drag={present ? "x" : false}
      dragMomentum={false}
      onPointerDownCapture={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={onDragEnd}
      onClickCapture={onClickCapture}
      onClick={onFlip}
      variants={{
        enter: still ? { opacity: 0 } : enterFrom === 0 ? { scale: 0.985, y: 4 } : { x: enterFrom * OFFSCREEN },
        rest: { opacity: 1, scale: 1, y: 0, x: 0, transition: SETTLE },
        exit: ({ direction, undo }: ExitInfo) =>
          undo
            ? { opacity: 0, transition: { delay: still ? 0 : SETTLE.duration, duration: 0.01 } }
            : still
              ? { opacity: 0, transition: { duration: 0.12 } }
              : { x: direction * OFFSCREEN, transition: SETTLE },
      }}
      initial="enter"
      animate="rest"
      exit="exit"
    >
      <div className="@container h-full perspective-[1400px]">
        <motion.div
          className="relative h-full transform-3d"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={still ? { duration: 0 } : FLIP}
        >
          <FrontFace word={word} hidden={flipped || !present} />
          <BackFace word={word} hidden={!flipped || !present} />
        </motion.div>
      </div>
      <motion.span aria-hidden style={{ opacity: rightHint }} className={`${HINT} left-5.5 ${answered ? "bg-black text-on-spot" : "bg-known text-on-spot"}`}>
        {answered ? "Дальше" : "Знаю"}
      </motion.span>
      <motion.span aria-hidden style={{ opacity: leftHint }} className={`${HINT} right-5.5 ${answered ? "bg-black text-on-spot" : "bg-unknown text-on-spot"}`}>
        {answered ? "Дальше" : "Не знаю"}
      </motion.span>
    </motion.div>
  );
}
