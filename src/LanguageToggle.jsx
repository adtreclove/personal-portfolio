import React, { useId } from "react";
import { motion } from "framer-motion";

// Flags are drawn as SVG because flag emojis don't render on Windows.

function GermanFlag() {
  return (
    <svg
      viewBox="0 0 5 3"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="5" height="1" y="0" fill="#000" />
      <rect width="5" height="1" y="1" fill="#DD0000" />
      <rect width="5" height="1" y="2" fill="#FFCE00" />
    </svg>
  );
}

function UKFlag() {
  // useId keeps clipPath ids unique when the toggle is rendered more than once.
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 60 30"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <clipPath id={`${id}-s`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`${id}-t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${id}-s)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path
          d="M0,0 L60,30 M60,0 L0,30"
          clipPath={`url(#${id}-t)`}
          stroke="#C8102E"
          strokeWidth="4"
        />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

// Shows the flag of the language you will switch TO.
export default function LanguageToggle({ lang, onToggle, label }) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className="w-9 h-6 rounded-md overflow-hidden border border-pink-500/40 shadow-md shadow-pink-500/10 cursor-pointer shrink-0"
    >
      {lang === "en" ? <GermanFlag /> : <UKFlag />}
    </motion.button>
  );
}
