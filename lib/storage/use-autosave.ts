"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * フォーム変更時の自動一時保存(API_107相当の挙動)。
 * 呼び出し側は onChangeイベントの度に trigger(value) を呼ぶだけでよい。
 */
export function useAutosave<T>(save: (value: T) => Promise<void>, delayMs = 800) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef<T | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const trigger = useCallback(
    (value: T) => {
      latestRef.current = value;
      setStatus("saving");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        try {
          if (latestRef.current !== null) {
            await save(latestRef.current);
          }
          setStatus("saved");
        } catch {
          setStatus("error");
        }
      }, delayMs);
    },
    [save, delayMs]
  );

  const flush = useCallback(async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (latestRef.current !== null) {
      try {
        setStatus("saving");
        await save(latestRef.current);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }
  }, [save]);

  return { status, trigger, flush };
}
