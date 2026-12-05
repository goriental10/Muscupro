import data from "./exercise-data.json" with { type: "json" };

export type Exercise = {
  id: string;
  name: string;
  group: string;
  equipment: string;
  target?: string;
  aliases?: string[];
  poster?: string;
  media: string | null;
};

export type CatalogView = "all" | "animated" | "favorites";

export type CatalogFilters = {
  query: string;
  group: string;
  equipment: string;
  view: CatalogView;
};

export const initialFilters: CatalogFilters = { query: "", group: "", equipment: "", view: "all" };
const collator = new Intl.Collator("fr-CA", { sensitivity: "base" });
const bodyRegions: Record<string, string> = {
  Biceps: "Bras", Triceps: "Bras", Quadriceps: "Jambes", "Ischio-jambiers": "Jambes",
  Mollets: "Jambes", Fessiers: "Hanches", Abdominaux: "Tronc",
};

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
}

function groupsFor(exercise: Exercise) {
  const exact = exercise.target ? [exercise.group, exercise.target] : [exercise.group];
  return [...new Set(exact.flatMap(group => [group, bodyRegions[group]].filter(Boolean)))];
}

const mediaRank = (exercise: Exercise) => exercise.media ? 0 : exercise.poster ? 1 : 2;

export const exercises: Exercise[] = data.map(row => ({ ...row, media: row.media ?? null }));
exercises.sort((a, b) => mediaRank(a) - mediaRank(b) || collator.compare(a.name, b.name));

export const exercisesById = new Map(exercises.map(exercise => [exercise.id, exercise]));
export const groups = [...new Set(exercises.flatMap(groupsFor))].sort(collator.compare);
export const equipmentTypes = [...new Set(exercises.map(e => e.equipment))].sort(collator.compare);
export const animatedCount = exercises.filter(e => e.media).length;

const index = exercises.map(exercise => {
  const groups = groupsFor(exercise);
  const words = [exercise.name, ...groups, exercise.equipment, ...(exercise.aliases ?? [])];
  return { exercise, groups, text: normalize(words.join(" ")) };
});

export function filterExercises(filters: CatalogFilters, favorites: ReadonlySet<string>) {
  const terms = normalize(filters.query).split(" ").filter(Boolean);
  return index.filter(({ exercise, groups, text }) =>
    (!filters.group || groups.includes(filters.group)) &&
    (!filters.equipment || exercise.equipment === filters.equipment) &&
    (filters.view !== "animated" || Boolean(exercise.media)) &&
    (filters.view !== "favorites" || favorites.has(exercise.id)) &&
    terms.every(term => text.includes(term))
  ).map(entry => entry.exercise);
}
