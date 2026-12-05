"use client";

import { useEffect, useState } from "react";
import { exercisesById } from "@/lib/exercise-catalog";
import { isFavoriteStorageKey, readFavorites, writeFavorite } from "@/lib/exercise-favorites";

export function useExerciseFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [sessionOnly, setSessionOnly] = useState(false);

  useEffect(() => {
    function sync(event?: StorageEvent) {
      if (event && !isFavoriteStorageKey(event.key)) return;
      try {
        if (event && event.storageArea !== window.localStorage) return;
        setFavorites(readFavorites(window.localStorage, exercisesById));
      } catch {
        setSessionOnly(true);
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function toggleFavorite(id: string) {
    const active = !favorites.has(id);
    try {
      writeFavorite(window.localStorage, id, active);
    } catch {
      setSessionOnly(true);
    }
    setFavorites(current => {
      const next = new Set(current);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return { favorites, toggleFavorite, sessionOnly };
}
