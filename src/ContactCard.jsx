import React, { useState } from "react";
import { motion } from "framer-motion";

// Contact card with a portrait slot, contact details and socials.
// To use a real photo: put it in src/assets, import it here and set
// PROFILE_IMAGE to the import, e.g.
//   import profilePhoto from "./assets/profile.jpg";
//   const PROFILE_IMAGE = profilePhoto;
const PROFILE_IMAGE = "dist/assets/IMG_9513.jpg";

const EMAIL = "helenakloeckner1@gmail.com";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/adtreclove" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/helena-klöckner" },
  { label: "Itch.io", href: "https://adtreclove.itch.io/" },
];

const PINK = "255,45,149";

const Icon = ({ d, className = "h-4 w-4" }) => (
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
    {d.map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);

const ICONS = {
  mail: ["M4 6h16v12H4z", "m4 7 8 6 8-6"],
  pin: [
    "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z",
    "M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  ],
  briefcase: ["M4 8h16v11H4z", "M9 8V5h6v3", "M4 13h16"],
  copy: ["M9 9h11v11H9z", "M5 15H4V4h11v1"],
  check: ["m5 12 5 5 9-10"],
  download: ["M12 4v11", "m7 10 5 5 5-5", "M5 20h14"],
  arrow: ["M7 17 17 7", "M9 7h8v8"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
};

function Portrait({ alt, placeholder }) {
  return (
    <div className="relative mx-auto w-48 sm:w-56 md:w-full max-w-[260px]">
      {/* Glow + gradient frame */}
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[2rem] blur-2xl"
        style={{
          background: `radial-gradient(circle, rgba(${PINK},0.35), transparent 70%)`,
        }}
      />
      <div
        className="relative aspect-[4/5] rounded-[1.75rem] p-[2px]"
        style={{
          background: `linear-gradient(140deg, #ff2d95, rgba(${PINK},0.1) 45%, #ff6fb5)`,
        }}
      >
        <div className="h-full w-full overflow-hidden rounded-[1.65rem] bg-[#0f0f10]">
          {PROFILE_IMAGE ? (
            <img
              src={PROFILE_IMAGE}
              alt={alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center gap-3 text-pink-300/70"
              style={{
                backgroundImage: `radial-gradient(rgba(${PINK},0.18) 1px, transparent 1px)`,
                backgroundSize: "14px 14px",
              }}
            >
              <div
                className="flex h-20 w-20 items-center justify-center rounded-full border"
                style={{
                  borderColor: `rgba(${PINK},0.35)`,
                  background: `rgba(${PINK},0.06)`,
                }}
              >
                <Icon d={ICONS.user} className="h-10 w-10" />
              </div>
              <span className="text-xs uppercase tracking-widest">
                {placeholder}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, children }) {
  return (
    <div className="flex items-center gap-4">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-pink-400"
        style={{
          borderColor: `rgba(${PINK},0.2)`,
          background: `rgba(${PINK},0.06)`,
        }}
      >
        <Icon d={icon} />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-widest text-gray-500">
          {label}
        </div>
        <div className="truncate text-gray-200">{children}</div>
      </div>
    </div>
  );
}

export default function ContactCard({ t, cvUrl }) {
  const c = t.contact;
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: [0, 0.71, 0.2, 1.01] }}
      className="relative mt-10 overflow-hidden rounded-3xl border bg-[#0b0b0c] p-6 sm:p-10"
      style={{
        borderColor: `rgba(${PINK},0.15)`,
        boxShadow: `0 0 60px rgba(${PINK},0.06)`,
      }}
    >
      {/* Ambient accent in the corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full blur-3xl"
        style={{ background: `rgba(${PINK},0.12)` }}
      />

      <div className="relative grid grid-cols-1 items-center gap-10 md:grid-cols-[260px_1fr]">
        <Portrait alt={c.photoAlt} placeholder={c.photoPlaceholder} />

        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-pink-400">
            {c.cardTitle}
          </div>
          <h3 className="mt-2 text-3xl font-bold">Helena Klöckner</h3>
          <p className="mt-1 text-gray-400">{t.hero.role}</p>

          <div className="mt-8 grid gap-5">
            <InfoRow icon={ICONS.mail} label={c.emailLabel}>
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${EMAIL}`}
                  className="truncate hover:text-pink-400"
                >
                  {EMAIL}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={copied ? c.copied : c.copyEmail}
                  title={copied ? c.copied : c.copyEmail}
                  className="shrink-0 rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-pink-400"
                >
                  <Icon d={copied ? ICONS.check : ICONS.copy} />
                </button>
                <span
                  aria-live="polite"
                  className="sr-only text-xs text-pink-400 sm:not-sr-only"
                >
                  {copied ? c.copied : ""}
                </span>
              </div>
            </InfoRow>
            <InfoRow icon={ICONS.pin} label={c.locationLabel}>
              {c.location}
            </InfoRow>
            <InfoRow icon={ICONS.briefcase} label={c.statusLabel}>
              <span className="inline-flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {t.hero.available}
              </span>
            </InfoRow>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(90deg,#ff2d95 0%, #ff6fb5 100%)",
              }}
            >
              <Icon d={ICONS.mail} />
              {c.writeEmail}
            </a>
            <a
              href={cvUrl}
              download={t.cv.downloadName}
              className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium text-gray-200 transition-colors hover:border-pink-400 hover:text-pink-400"
              style={{ borderColor: `rgba(${PINK},0.35)` }}
            >
              <Icon d={ICONS.download} />
              {c.downloadCv}
            </a>
          </div>

          <div
            className="mt-8 border-t pt-6"
            style={{ borderColor: `rgba(${PINK},0.1)` }}
          >
            <div className="text-[11px] uppercase tracking-widest text-gray-500">
              {c.socialsTitle}
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="socials-btn"
                >
                  <span className="inline-flex items-center gap-1.5">
                    {s.label}
                    <Icon d={ICONS.arrow} className="h-3.5 w-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
