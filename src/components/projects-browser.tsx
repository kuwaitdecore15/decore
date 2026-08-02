"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import ProjectCard from "@/components/project-card";

/**
 * Projects browser — client-side category filtering with smooth layout
 * animations. Data arrives pre-localized from the server page.
 */

export interface ProjectCardView {
  slug: string;
  href: string;
  imageUrl: string;
  title: string;
  description: string;
  category: string; // machine key (RESIDENTIAL…)
  categoryLabel: string;
}

export interface FilterOption {
  key: string; // "ALL" or category machine key
  label: string;
}

export default function ProjectsBrowser({
  projects,
  filters,
  viewLabel,
  emptyLabel,
}: {
  projects: ProjectCardView[];
  filters: FilterOption[];
  viewLabel: string;
  emptyLabel: string;
}) {
  const [active, setActive] = useState("ALL");
  const visible = active === "ALL" ? projects : projects.filter((p) => p.category === active);

  return (
    <div>
      {/* Filter pills */}
      <div className="flex flex-wrap justify-center gap-3">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setActive(f.key)}
            className={`rounded-full border px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
              active === f.key
                ? "border-gold bg-gold text-charcoal shadow-gold"
                : "border-charcoal/15 bg-transparent text-charcoal/60 hover:border-gold/50 hover:text-gold-dark"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <motion.div layout className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
            >
              <ProjectCard
                href={p.href}
                imageUrl={p.imageUrl}
                title={p.title}
                description={p.description}
                categoryLabel={p.categoryLabel}
                viewLabel={viewLabel}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 ? (
        <p className="mt-16 text-center text-stone2">{emptyLabel}</p>
      ) : null}
    </div>
  );
}
