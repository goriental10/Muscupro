import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Exercise } from "@/lib/exercise-catalog";
import styles from "./catalog.module.css";

const referenceGroups: Record<string, string> = {
  Abdominaux: "abdominaux", Biceps: "biceps", Cardio: "cardio", Dos: "dos",
  Épaules: "epaules", Fessiers: "fessiers", "Ischio-jambiers": "ischio-jambiers",
  Mobilité: "mobilite", Mollets: "mollets", Pectoraux: "pectoraux",
  Quadriceps: "quadriceps", Triceps: "triceps",
};

const captions: Record<string, string> = {
  "abdominaux-crunch-abdominal": "Le haut du dos se soulève puis redescend. Les jambes restent fléchies.",
  "dos-oiseau-a-la-machine": "Vu de dos, le mannequin écarte les bras en tenant les poignées de la machine.",
  "epaules-elevations-laterales-avec-halteres": "Les haltères montent de chaque côté du corps puis reviennent le long des cuisses.",
  "epaules-oiseau-sur-banc-incline-avec-halteres": "La poitrine en appui sur le banc incliné, le mannequin écarte les deux haltères.",
  "pectoraux-developpe-couche-avec-halteres": "Allongé sur le banc, le mannequin élève les deux haltères au-dessus de la poitrine puis les redescend.",
  "pectoraux-pompes-classiques": "Vu de profil, le mannequin plie puis tend les bras, les mains et les pieds au sol.",
};

export function ExerciseDetail({ exercise, favorite, toggleFavorite, onDismiss }: {
  exercise: Exercise; favorite: boolean; toggleFavorite: () => void; onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const group = exercise.target ?? exercise.group;
  const reference = referenceGroups[group];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="exercise-name"
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className={styles.dialogContent}>
        <div className={styles.dialogTop}>
          <span>Fiche d’exercice</span>
          <button className={styles.close} type="button" onClick={onDismiss} aria-label="Fermer la fiche">×</button>
        </div>
        <h2 id="exercise-name">{exercise.name}</h2>
        <dl className={styles.specs}>
          <div><dt>Groupe</dt><dd>{group}</dd></div>
          <div><dt>Matériel principal</dt><dd>{exercise.equipment}</dd></div>
        </dl>
        {exercise.media ? (
          <figure className={styles.figure}>
            <video key={exercise.id} controls loop playsInline preload="none" poster={exercise.poster}
              aria-label={"Animation de l’exercice " + exercise.name} aria-describedby="movement-description">
              <source src={exercise.media} type="video/mp4" />
            </video>
            <figcaption id="movement-description">{captions[exercise.id] ?? exercise.name}</figcaption>
          </figure>
        ) : exercise.poster ? (
          <figure className={styles.figure}>
            <Image src={exercise.poster} alt={"Illustration de l’exercice " + exercise.name}
              width={800} height={534} unoptimized />
            <figcaption>Illustration du mouvement</figcaption>
          </figure>
        ) : reference ? (
          <figure className={styles.figure}>
            <Image src={"/catalogue-media/groups/" + reference + ".webp"} alt={"Vue du groupe " + group}
              width={720} height={480} unoptimized />
            <figcaption>Repère du groupe · {group}</figcaption>
          </figure>
        ) : null}
        <button type="button" className={styles.favoriteAction} aria-pressed={favorite} onClick={toggleFavorite}>
          <span aria-hidden="true">{favorite ? "★" : "☆"}</span>
          {favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        </button>
      </div>
    </dialog>
  );
}
