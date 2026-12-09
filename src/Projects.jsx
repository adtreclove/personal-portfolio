import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { projects } from "./projectData";

const PINK = "255,45,149";
const GRID_LIMIT = 6; // more than this many regular projects -> "show more"

const ICON_PATHS = {
  gameplay: ["M8 5v14l11-7z"],
  code: ["m9 8-5 4 5 4", "m15 8 5 4-5 4"],
  arrow: ["M7 17 17 7", "M9 7h8v8"],
};

const Icon = ({ name, className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {ICON_PATHS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

function Tags({ tags }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full border px-2.5 py-0.5 text-[11px] text-pink-200/90"
          style={{ borderColor: `rgba(${PINK},0.25)`, background: `rgba(${PINK},0.06)` }}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

function ProjectLinks({ links, t }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium text-pink-400 transition-colors hover:border-pink-400 hover:bg-pink-500/10"
          style={{ borderColor: `rgba(${PINK},0.35)` }}
        >
          <Icon name={link.kind} />
          {link.kind === "gameplay" ? t.projects.viewGameplay : t.projects.code}
        </a>
      ))}
    </div>
  );
}

function ProjectImage({ project, title, className }) {
  const primary = project.links[0];
  const contain = project.imageFit === "contain";
  return (
    <a
      href={primary?.href}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      aria-hidden="true"
      className={`relative block overflow-hidden bg-black ${className}`}
    >
      <img
        src={project.image}
        alt={title}
        loading="lazy"
        className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-105 ${
          contain ? "object-contain p-8" : "object-cover"
        }`}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-30"
        style={{ background: "linear-gradient(to top, #0f0f10 0%, transparent 55%)" }}
      />
    </a>
  );
}

const cardClass =
  "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-[#0f0f10] transition-all duration-300 hover:-translate-y-1 hover:border-pink-500/50 hover:shadow-[0_0_40px_rgba(255,45,149,0.15)]";
const cardStyle = { borderColor: `rgba(${PINK},0.12)` };

function FeaturedCard({ project, t, index }) {
  const { title, text } = t.projects[project.id];
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay: index * 0.15, ease: [0, 0.71, 0.2, 1.01] }}
      className={cardClass}
      style={cardStyle}
    >
      <ProjectImage project={project} title={title} className="aspect-video" />
      <span
        className="absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white"
        style={{ background: "linear-gradient(90deg,#ff2d95 0%, #ff6fb5 100%)" }}
      >
        {t.projects.featured}
      </span>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="mt-2 text-gray-400">{text}</p>
        </div>
        <Tags tags={project.tags} />
        <div className="mt-auto pt-2">
          <ProjectLinks links={project.links} t={t} />
        </div>
      </div>
    </motion.article>
  );
}

function ProjectCard({ project, t, index }) {
  const { title, text } = t.projects[project.id];
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.1 }}
      className={cardClass}
      style={cardStyle}
    >
      <ProjectImage project={project} title={title} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="mt-1.5 text-sm text-gray-400">{text}</p>
        </div>
        <Tags tags={project.tags} />
        <div className="mt-auto pt-2">
          <ProjectLinks links={project.links} t={t} />
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects({ t }) {
  const [showAll, setShowAll] = useState(false);
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  const visible = showAll ? rest : rest.slice(0, GRID_LIMIT);

  return (
    <section id="projects" className="bg-[#080808] py-40">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold">{t.projects.title}</h2>
        <p className="text-gray-400 mt-2">{t.projects.subtitle}</p>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featured.map((p, i) => (
            <FeaturedCard key={p.id} project={p} t={t} index={i} />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {visible.map((p, i) => (
              <ProjectCard key={p.id} project={p} t={t} index={i} />
            ))}
          </AnimatePresence>
        </div>

        {rest.length > GRID_LIMIT && (
          <div className="mt-10 text-center">
            <motion.button
              type="button"
              className="resume-btn"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? t.projects.showLess : t.projects.showMore}
            </motion.button>
          </div>
        )}
      </div>
    </section>
  );
}
