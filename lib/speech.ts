"use client";

import { useSyncExternalStore } from "react";

const isBritish = (voice: SpeechSynthesisVoice) => voice.lang.replace("_", "-").toLowerCase() === "en-gb";

function britishVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
  const voices = speechSynthesis.getVoices().filter(isBritish);
  // Без интернета работают только голоса, установленные на устройстве.
  return voices.find((voice) => voice.localService) ?? voices[0];
}

function subscribe(listener: () => void): () => void {
  if (!("speechSynthesis" in window)) return () => {};
  speechSynthesis.addEventListener?.("voiceschanged", listener);
  // Старые версии Safari загружают голоса позже и не сообщают об этом.
  const timers = [250, 1000, 3000].map((delay) => setTimeout(listener, delay));
  return () => {
    speechSynthesis.removeEventListener?.("voiceschanged", listener);
    timers.forEach(clearTimeout);
  };
}

/** Есть ли на устройстве британский голос. */
export function useCanSpeak(): boolean {
  return useSyncExternalStore(subscribe, () => britishVoice() !== undefined, () => false);
}

export function speak(text: string): void {
  const voice = britishVoice();
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.voice = voice;
  utterance.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
