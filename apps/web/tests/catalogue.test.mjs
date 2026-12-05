import assert from "node:assert/strict";
import { access, readdir } from "node:fs/promises";
import test from "node:test";
import {
  exercises, exercisesById, filterExercises, initialFilters,
} from "../src/lib/exercise-catalog.ts";
import { isFavoriteStorageKey, readFavorites, writeFavorite } from "../src/lib/exercise-favorites.ts";

function search(filters, favorites = []) {
  return filterExercises({ ...initialFilters, ...filters }, new Set(favorites));
}

test("the original web IDs remain usable after importing the illustrated catalog", () => {
  const originalIds = [
    "squat-sans-charge", "pompes-au-mur", "pont-fessier", "bird-dog", "elevation-des-talons",
    "marche-sur-place", "mobilite-des-epaules", "rotation-thoracique", "flexion-legere-des-bras",
    "equilibre-sur-une-jambe", "mobilite-des-chevilles", "marche", "marche-laterale",
    "assis-debout-sur-chaise", "mobilite-des-poignets", "mobilite-des-hanches", "flexion-du-genou-assis",
    "extension-du-genou-assis", "retraction-des-omoplates", "ouverture-des-bras",
    "elevation-laterale-sans-charge", "flexion-des-coudes-sans-charge", "marche-talon-pointe",
    "transfert-de-poids-lateral",
  ];
  for (const id of originalIds) assert.ok(exercisesById.has(id), id);
  assert.equal(exercisesById.size, exercises.length);
  for (const entry of exercises) {
    assert.match(entry.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(entry.name && entry.group && entry.equipment);
  }
  assert.deepEqual(search({ query: "bird dog" }).filter(e => e.name === "Bird dog").map(e => e.id), ["bird-dog"]);
  assert.equal(search({ group: "Fessiers", equipment: "Tapis", query: "pont au sol" })[0]?.id, "pont-fessier");
});

test("search combines words, accents, punctuation, equipment and group filters", () => {
  const matches = search({ query: "  halteres ELEVATIONS  ", group: "Épaules", equipment: "Haltères" });
  assert.ok(matches.some(e => e.id === "epaules-elevations-laterales-avec-halteres"));
  assert.ok(matches.every(e => e.group === "Épaules" && e.equipment === "Haltères"));
  const quotes = search({ query: "d’épaules" });
  assert.ok(quotes.length > 0);
  assert.deepEqual(quotes, search({ query: "d'epaules" }));
  assert.ok(search({ group: "Bras", query: "curl marteau" }).some(e => e.group === "Biceps"));
  assert.deepEqual(search({ group: "Mollets", equipment: "Piscine", query: "bird" }), []);
  assert.equal(search({ query: "  " }).length, exercises.length);
});

test("favorite and animation views respect the other filters", () => {
  const id = "pectoraux-pompes-classiques";
  assert.deepEqual(search({ view: "favorites" }), []);
  assert.deepEqual(search({ view: "favorites", group: "Pectoraux" }, ["bird-dog", id]).map(e => e.id), [id]);
  const animated = search({ view: "animated" });
  assert.ok(animated.length >= 6);
  assert.ok(animated.every(e => e.media && e.poster));
  assert.ok(search({ view: "animated", query: "pompes", group: "Pectoraux" }).some(e => e.id === id));
});

test("every advertised movement illustration and animation has a packaged asset", async () => {
  const referenced = new Set();
  for (const { media, poster } of exercises) {
    if (media) assert.ok(poster);
    for (const [path, extension] of [[poster, ".webp"], [media, ".mp4"]]) {
      if (!path) continue;
      assert.ok(path.startsWith("/catalogue-media/") && path.endsWith(extension));
      referenced.add(path.split("/").pop());
      await access(new URL("../public" + path, import.meta.url));
    }
  }
  const packaged = await readdir(new URL("../public/catalogue-media", import.meta.url), { withFileTypes: true });
  assert.deepEqual(new Set(packaged.filter(entry => entry.isFile()).map(entry => entry.name)), referenced);
});

class MemoryStorage {
  values = new Map();
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
  removeItem(key) { this.values.delete(key); }
}

test("favorites survive a fresh read, ignore stale IDs and keep writes for different exercises independent", () => {
  const storage = new MemoryStorage();
  storage.setItem("other-app", "1");
  writeFavorite(storage, "bird-dog", true);
  writeFavorite(storage, "marche", true);
  writeFavorite(storage, "removed-exercise", true);
  storage.setItem("muscupro:exercises:favorite:pont-fessier", "corrupt");
  assert.deepEqual(readFavorites(storage, exercisesById), new Set(["bird-dog", "marche"]));
  writeFavorite(storage, "bird-dog", false);
  assert.deepEqual(readFavorites(storage, exercisesById), new Set(["marche"]));
  assert.equal(storage.getItem("other-app"), "1");
  assert.equal(isFavoriteStorageKey(null), true);
  assert.equal(isFavoriteStorageKey("other-app"), false);
});
