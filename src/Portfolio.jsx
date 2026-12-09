import React, { useEffect, useRef, useState } from "react";
import Spline from "@splinetool/react-spline";
import { motion, AnimatePresence } from "framer-motion";
import { useMediaQuery } from "react-responsive";
import "./App.css";
import { translations } from "./translations";
import LanguageToggle from "./LanguageToggle";
import AboutSphere from "./AboutSphere";
import ContactCard from "./ContactCard";
import Projects from "./Projects";

// Portfolio single-file React component (TailwindCSS required)

const SPLINE_SCENE_URL =
  "https://prod.spline.design/IpT7wVcltCteByV8/scene.splinecode";

export default function Portfolio() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [scrolled, setScrolled] = useState(false);
  const splineWrapperRef = useRef(null);
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("lang");
    if (saved === "en" || saved === "de") return saved;
    return navigator.language?.toLowerCase().startsWith("de") ? "de" : "en";
  });
  const t = translations[lang];
  // encodeURIComponent handles the spaces/umlaut in the English file name.
  const cvUrl = `${import.meta.env.BASE_URL}${encodeURIComponent(t.cv.file)}`;
  const toggleLang = () => setLang((l) => (l === "en" ? "de" : "en"));

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleScroll = () => {
      console.log("scroll:", window.scrollY);
      setScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const el = splineWrapperRef.current;
    if (!el) return;

    const stopSplineFromCapturingScroll = (e) => {
      e.stopPropagation();
    };

    el.addEventListener("wheel", stopSplineFromCapturingScroll, {
      capture: true,
      passive: true,
    });
    return () => {
      el.removeEventListener("wheel", stopSplineFromCapturingScroll, {
        capture: true,
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-white antialiased">
      {/* Global color variables */}
      <style>
        {`
                :root{
                  --accent-pink: #FF2D95; /* bright pink */
                  --anthrazit: #18181B; /* anthrazit/dark gray */
                  --muted-white: rgba(255,255,255,0.9);
                }
                .hide-scrollbar::-webkit-scrollbar{
                  display: none;
                }
                .hide-scrollbar{
                  -ms-overflow-style: none;
                  scrollbar-width: none;
                }
                 `}
      </style>
      <header
        className={`fixed w-full z-40 backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? "bg-[#18181B]/70 border-b border-pink-500/20 shadow-lg shadow-pink-500/5"
            : "bg-black/40 border-b border-transparent"
        }`}
      >
        <nav className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a
            href="#home"
            className="text-xl font-semibold tracking-wide"
            aria-label="Home"
          >
            <span style={{ color: "var(--muted-white)" }}>Dev</span>Portfolio
          </a>

          <div className="hidden md:flex gap-8 items-center">
            <a href="#about" className="hover:text-pink-400">
              {t.nav.about}
            </a>
            <a href="#projects" className="hover:text-pink-400">
              {t.nav.projects}
            </a>
            <a href="#contact" className="hover:text-pink-400">
              {t.nav.contact}
            </a>
            <motion.div
              className=" cursor-pointer rounded-[50px] "
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <a
                download={t.cv.downloadName}
                href={cvUrl}
                className="resume-btn"
              >
                {t.nav.resume}
              </a>
            </motion.div>
            <LanguageToggle
              lang={lang}
              onToggle={toggleLang}
              label={t.nav.switchLanguage}
            />
          </div>

          <div className="md:hidden flex items-center gap-3">
            <LanguageToggle
              lang={lang}
              onToggle={toggleLang}
              label={t.nav.switchLanguage}
            />
            <button
              className="p-2 rounded-md"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t.nav.toggleMenu}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {mobileOpen && (
          <div
            className={`transition-all duration-300 bg-black/100 border-b ${
              scrolled
                ? "border-pink-500/20 shadow-lg shadow-pink-500/5"
                : " border-transparent"
            } `}
          >
            <div className="flex flex-col gap-4 px-6 py-6">
              <a href="#about" onClick={() => setMobileOpen(false)}>
                {t.nav.about}
              </a>
              <a href="#projects" onClick={() => setMobileOpen(false)}>
                {t.nav.projects}
              </a>
              <a href="#contact" onClick={() => setMobileOpen(false)}>
                {t.nav.contact}
              </a>
              <a
                download={t.cv.downloadName}
                href={cvUrl}
                className="mt-2 inline-block px-4 py-2 rounded-full border"
                style={{ borderColor: "var(--accent-pink)" }}
                onClick={() => setMobileOpen(false)}
              >
                {t.nav.resume}
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="home" className="pt-10">
        {/* Hero */}
        <section className="relative overflow-hidden min-h-[760px] ml-10">
          {/* Spline 3D canvas */}
          {!isMobile && (
            <div
              ref={splineWrapperRef}
              className="
                     absolute
                     top-15
                     right-40
                     w-[62%]
                     h-[770px]
                     z-0
                     scale-[0.75]
                    origin-top-right

                 "
            >
              <Spline
                scene={SPLINE_SCENE_URL}
                style={{
                  width: "100%",
                  height: "100%",
                }}
              />
            </div>
          )}

          <div className="max-w-6xl mx-auto relative z-10 pointer-events-none">
            <div className="pt-50 pb-12 max-w-xl">
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0 }}
                className="text-4xl sm:text-5xl font-extrabold leading-tight"
              >
                {t.hero.greeting} <br></br>{" "}
                <span style={{ color: "var(--accent-pink)" }}>
                  Helena Klöckner
                </span>
                .
                <div className="text-xl font-medium mt-2 text-gray-300">
                  {t.hero.role}
                </div>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className={`${isMobile ? "text-justify mr-10" : ""} mt-6 max-w-xl text-gray-300`}
              >
                {t.hero.intro}
              </motion.p>

              <div className="mt-8 flex gap-4 pointer-events-auto">
                <a
                  href="#projects"
                  className="resume-btn inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-pink-600 to-pink-400 shadow-lg"
                  style={{
                    background:
                      "linear-gradient(90deg,#ff2d95 0%, #ff6fb5 100%)",
                  }}
                >
                  {t.hero.viewProjects}
                </a>
                <a
                  href="#contact"
                  className="resume-btn inline-flex items-center gap-2 px-5 py-3 rounded-full border"
                  style={{ borderColor: "var(--accent-pink)" }}
                >
                  {t.hero.getInTouch}
                </a>
              </div>

              <div className="mt-8 text-sm text-gray-400">
                {t.hero.available}
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className={`max-w-6xl mx-auto px-6 ${isMobile ? "py-15" : "py-45"}`}
        >
          {/* About Me Heading + Intro */}
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold">{t.about.title}</h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8 }}
              className="mt-4 text-gray-300 font-MS"
            >
              {t.about.text}
            </motion.p>
          </div>

          {/* Interactive sphere with skills + quick facts */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1, ease: [0, 0.71, 0.2, 1.01] }}
            className="mt-12"
          >
            <AboutSphere about={t.about} compact={isMobile} />
          </motion.div>
        </section>

        {/* Work / Projects */}
        <Projects t={t} />

        {/* Contact */}
        <section id="contact" className="max-w-4xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold">{t.contact.title}</h2>
          <p className="text-gray-400 mt-2">{t.contact.subtitle}</p>

          <ContactCard t={t} cvUrl={cvUrl} />
        </section>

        <footer className="border-t border-gray-900/40 py-8 mt-12">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <div>
              © {new Date().getFullYear()} Helena Klöckner -{" "}
              {t.footer.builtWith}{" "}
              <a
                href="https://www.flaticon.com/de/kostenlose-icons/code"
                title="code Icons"
              >
                {t.footer.iconCredit}
              </a>
            </div>
            <div className="flex gap-4">
              <a
                download={t.cv.downloadName}
                href={cvUrl}
                className="hover:text-pink-400"
              >
                {t.footer.resume}
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Floating accent */}
      <div
        aria-hidden
        className="fixed right-6 bottom-6 p-3 rounded-full shadow-2xl"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,45,149,0.12), rgba(255,45,149,0.04))",
        }}
      />
    </div>
  );
}
