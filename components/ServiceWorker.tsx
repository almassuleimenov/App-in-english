"use client";

import { useEffect } from "react";

/** Кэширует приложение целиком, чтобы оно открывалось без интернета. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.warn("Офлайн-режим недоступен:", error);
    });
  }, []);
  return null;
}
