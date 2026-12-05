"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  ["/dashboard", "Vue d’ensemble"], ["/workouts", "Séances"], ["/exercises", "Exercices"],
  ["/nutrition", "Nutrition"], ["/progress", "Progression"], ["/coach-ai", "Coach IA"],
  ["/messages", "Messagerie"], ["/community", "Communauté"], ["/marketplace", "Boutique"],
  ["/calendar", "Calendrier"], ["/devices", "Appareils"], ["/billing", "Abonnement"],
  ["/profile", "Profil"],
];

export function Sidebar() {
  const path = usePathname();
  const [expanded, setExpanded] = useState(false);
  return (
    <aside className="sidebar">
      <div className="sidebar-brand-row">
        <Link href="/dashboard" className="sidebar-identity" aria-label="MuscuPro Global, vue d’ensemble">
          <Image src="/muscupro-logo.webp" width={46} height={46} alt="" unoptimized />
          <span>MuscuPro <strong>Global</strong></span>
        </Link>
        <button type="button" className="sidebar-toggle" aria-expanded={expanded}
          aria-controls="primary-navigation" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Fermer" : "Menu"}
        </button>
      </div>
      <nav id="primary-navigation" className="nav" data-expanded={expanded} aria-label="Navigation principale">
        {links.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
            onClick={() => setExpanded(false)}>{label}</Link>
        ))}
      </nav>
    </aside>
  );
}
