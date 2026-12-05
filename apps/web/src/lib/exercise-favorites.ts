const prefix = "muscupro:exercises:favorite:";

type FavoriteStorage = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;

export function isFavoriteStorageKey(key: string | null) {
  return key === null || key.startsWith(prefix);
}

export function readFavorites(storage: FavoriteStorage, catalog: ReadonlyMap<string, unknown>) {
  const ids = new Set<string>();
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key?.startsWith(prefix)) continue;
    const id = key.slice(prefix.length);
    if (catalog.has(id) && storage.getItem(key) === "1") ids.add(id);
  }
  return ids;
}

export function writeFavorite(storage: FavoriteStorage, id: string, active: boolean) {
  if (active) storage.setItem(prefix + id, "1");
  else storage.removeItem(prefix + id);
}
