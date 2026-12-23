"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Step playback helper for lab traces. The interval callback advances a ref and
 * stops playback at the final step, so no state is set synchronously inside an
 * effect body (keeps React 19 lint rules happy).
 */
export function useStepPlayer(total: number, intervalMs = 300) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const indexRef = useRef(0);
  const safeTotal = Math.max(1, total);
  const safeIndex = Math.min(index, safeTotal - 1);

  useEffect(() => {
    indexRef.current = safeIndex;
  }, [safeIndex]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      if (indexRef.current >= safeTotal - 1) {
        setPlaying(false);
        return;
      }
      indexRef.current += 1;
      setIndex(indexRef.current);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, safeTotal, intervalMs]);

  const reset = useCallback((autoPlay = false) => {
    indexRef.current = 0;
    setIndex(0);
    setPlaying(autoPlay);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(safeTotal - 1, next));
      indexRef.current = clamped;
      setIndex(clamped);
    },
    [safeTotal],
  );

  const next = useCallback(() => {
    setPlaying(false);
    goTo(indexRef.current + 1);
  }, [goTo]);

  const prev = useCallback(() => {
    setPlaying(false);
    goTo(indexRef.current - 1);
  }, [goTo]);

  const toggle = useCallback(() => {
    if (indexRef.current >= safeTotal - 1) {
      indexRef.current = 0;
      setIndex(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  }, [safeTotal]);

  return { index: safeIndex, playing, setPlaying, toggle, next, prev, reset, goTo };
}
