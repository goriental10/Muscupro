"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { useExerciseFavorites } from "@/components/use-exercise-favorites";
import {
  animatedCount, equipmentTypes, exercises, exercisesById, filterExercises, groups, initialFilters,
  type CatalogFilters, type CatalogView, type Exercise,
} from "@/lib/exercise-catalog";
import { ExerciseDetail } from "./exercise-detail";
import styles from "./catalog.module.css";

const pageSize = 12;
const tabs: { value: CatalogView; label: string }[] = [
  { value: "all", label: "Tous" }, { value: "animated", label: "Animations" },
  { value: "favorites", label: "Mes favoris" },
];

function ExerciseCard({ exercise, favorite, onFavorite, onOpen }: {
  exercise: Exercise; favorite: boolean; onFavorite: () => void; onOpen: () => void;
}) {
  const pictured = Boolean(exercise.poster);
  return (
    <li className={pictured ? styles.card : styles.row}>
      <a href={"?exercice=" + exercise.id} aria-label={exercise.name} className={styles.exerciseLink}
        onClick={event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onOpen();
        }}>
        {exercise.poster && <div className={styles.poster}>
          <Image src={exercise.poster} alt="" width={800} height={534} unoptimized />
          <span className={styles.mediaBadge}>
            {exercise.media && <span className={styles.playMark} aria-hidden="true" />}
            {exercise.media ? "Animation" : "Illustration"}
          </span>
        </div>}
        <div className={styles.cardBody}>
          <span className={styles.group}>{exercise.target ?? exercise.group}</span>
          <h2>{exercise.name}</h2>
          <span className={styles.equipment}>{exercise.equipment}</span>
        </div>
      </a>
      <button type="button" className={styles.star} aria-pressed={favorite} onClick={onFavorite}
        aria-label={(favorite ? "Retirer " + exercise.name + " des favoris" : "Ajouter " + exercise.name + " aux favoris")}>
        <span aria-hidden="true">{favorite ? "★" : "☆"}</span>
      </button>
    </li>
  );
}

export default function Page() {
  const [filters, setFilters] = useState<CatalogFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Exercise | null>(null);
  const resultsStart = useRef<HTMLParagraphElement>(null);
  const { favorites, toggleFavorite, sessionOnly } = useExerciseFavorites();

  useEffect(() => {
    function syncLocation() {
      const id = new URL(window.location.href).searchParams.get("exercice");
      setSelected(id ? exercisesById.get(id) ?? null : null);
    }
    syncLocation();
    window.addEventListener("popstate", syncLocation);
    return () => window.removeEventListener("popstate", syncLocation);
  }, []);

  const results = useMemo(() => filterExercises(filters, favorites), [filters, favorites]);
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * pageSize;
  const visible = results.slice(start, start + pageSize);
  const illustrated = visible.filter(e => e.poster);
  const textOnly = visible.filter(e => !e.poster);
  const hasFilters = Boolean(filters.query || filters.group || filters.equipment);
  const emptyFavorites = filters.view === "favorites" && favorites.size === 0;

  function updateFilters(values: Partial<CatalogFilters>) {
    setFilters(current => ({ ...current, ...values }));
    setPage(1);
  }

  function openDetail(exercise: Exercise) {
    const url = new URL(window.location.href);
    url.searchParams.set("exercice", exercise.id);
    window.history.pushState({ muscuproDetail: true }, "", url);
    setSelected(exercise);
  }

  function closeDetail() {
    if (window.history.state?.muscuproDetail) {
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("exercice");
    window.history.replaceState(null, "", url);
    setSelected(null);
  }

  function changePage(next: number) {
    setPage(next);
    resultsStart.current?.focus({ preventScroll: true });
    resultsStart.current?.scrollIntoView({ block: "start" });
  }

  function renderCard(exercise: Exercise) {
    return <ExerciseCard key={exercise.id} exercise={exercise} favorite={favorites.has(exercise.id)}
      onFavorite={() => toggleFavorite(exercise.id)} onOpen={() => openDetail(exercise)} />;
  }

  return (
    <div className="shell">
      <Sidebar />
      <main className={styles.main}>
        <header className={styles.header}>
          <h1>Catalogue d’exercices</h1>
          <p>{exercises.length} exercices <span aria-hidden="true">·</span> {animatedCount} animations</p>
        </header>

        <div className={styles.tabs} role="group" aria-label="Vue du catalogue">
          {tabs.map(tab => (
            <button key={tab.value} type="button" aria-pressed={filters.view === tab.value}
              onClick={() => updateFilters({ view: tab.value })}>
              {tab.label}
              {tab.value === "favorites" && <span className={styles.count}>{favorites.size}</span>}
            </button>
          ))}
        </div>

        <div className={styles.filters} role="search" aria-label="Rechercher dans le catalogue">
          <label>
            Recherche
            <input type="search" value={filters.query} placeholder="Nom, groupe ou matériel"
              onChange={event => updateFilters({ query: event.target.value })} />
          </label>
          <label>
            Groupe
            <select value={filters.group} onChange={event => updateFilters({ group: event.target.value })}>
              <option value="">Tous les groupes</option>
              {groups.map(group => <option key={group}>{group}</option>)}
            </select>
          </label>
          <label>
            Matériel
            <select value={filters.equipment} onChange={event => updateFilters({ equipment: event.target.value })}>
              <option value="">Tout le matériel</option>
              {equipmentTypes.map(equipment => <option key={equipment}>{equipment}</option>)}
            </select>
          </label>
        </div>

        <div className={styles.resultsBar}>
          <p role="status" tabIndex={-1} ref={resultsStart}>
            {results.length === 0 ? "0 résultat" : results.length === 1 ? "1 résultat" :
              "Exercices " + (start + 1) + " à " + (start + visible.length) + " sur " + results.length}
          </p>
          {hasFilters && <button type="button" onClick={() => updateFilters({ query: "", group: "", equipment: "" })}>
            Effacer les filtres
          </button>}
        </div>

        {sessionOnly && <p className={styles.notice}>Tes favoris sont disponibles pour cette visite. Le navigateur bloque leur enregistrement.</p>}

        {illustrated.length > 0 && <ul className={styles.gallery} aria-label="Exercices illustrés">{illustrated.map(renderCard)}</ul>}
        {textOnly.length > 0 && <ul className={styles.rows} aria-label="Fiches d’exercices">{textOnly.map(renderCard)}</ul>}
        {results.length === 0 && <div className={styles.empty}>
          <h2>{emptyFavorites ? "Aucun favori pour le moment" : "Aucun exercice trouvé"}</h2>
          <p>{emptyFavorites ? "Utilise l’étoile sur une fiche pour la retrouver ici." :
            "Essaie un autre mot ou modifie les filtres."}</p>
          <button type="button" onClick={() => updateFilters(initialFilters)}>Voir tous les exercices</button>
        </div>}
        {pages > 1 && <nav className={styles.pagination} aria-label="Pages du catalogue">
          <button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>← Précédent</button>
          <span>Page {currentPage} sur {pages}</span>
          <button type="button" disabled={currentPage === pages} onClick={() => changePage(currentPage + 1)}>Suivant →</button>
        </nav>}
        {selected && <ExerciseDetail key={selected.id} exercise={selected} favorite={favorites.has(selected.id)}
          toggleFavorite={() => toggleFavorite(selected.id)} onDismiss={closeDetail} />}
      </main>
    </div>
  );
}
