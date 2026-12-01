
import { useEffect, useState } from "react";
import {
  PanelsTopLeft,
  FileText,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import "./FloatingControls.css";

const CV_PATH = "/resume/Sufiyan-Ali-Tanveer-CV.pdf";
const INTRO_DURATION = 5500;

const technologies = [
  "React.js",
  "Python",
  "Django",
  "JavaScript",
  "MySQL",
];

function FloatingControls() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") || "light";
    } catch {
      return "light";
    }
  });

  const [introOpen, setIntroOpen] = useState(false);

  // Apply and save the selected theme.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme still works without localStorage.
    }
  }, [theme]);

  // Automatically close the introduction.
  useEffect(() => {
    if (!introOpen) return;

    const timer = window.setTimeout(() => {
      setIntroOpen(false);
    }, INTRO_DURATION);

    return () => window.clearTimeout(timer);
  }, [introOpen]);

  // Prevent background scrolling while intro is open.
  useEffect(() => {
    if (!introOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [introOpen]);

  // Close introduction with Escape.
  useEffect(() => {
    if (!introOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIntroOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [introOpen]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  return (
    <>
      <aside
        className="floating-controls"
        aria-label="Portfolio controls"
      >
        {/* Intro button */}
        <button
          type="button"
          className="floating-control"
          onClick={() => setIntroOpen(true)}
          aria-label="Open introduction"
          title="Intro"
        >
          <PanelsTopLeft size={20} />
          <span className="floating-tooltip">Intro</span>
        </button>

        {/* CV button */}
        <a
          className="floating-control"
          href={CV_PATH}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open my CV"
          title="My CV"
        >
          <FileText size={20} />
          <span className="floating-tooltip">My CV</span>
        </a>

        {/* Theme button */}
        <button
          type="button"
          className="floating-control"
          onClick={toggleTheme}
          aria-label={`Switch to ${
            theme === "light" ? "dark" : "light"
          } theme`}
          title="Change theme"
        >
          {theme === "light" ? (
            <Moon size={20} />
          ) : (
            <Sun size={20} />
          )}

          <span className="floating-tooltip">
            {theme === "light" ? "Dark mode" : "Light mode"}
          </span>
        </button>
      </aside>

      {/* Cinematic introduction */}
      <AnimatePresence>
        {introOpen && (
          <motion.div
            className="intro-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="intro-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="cinema-background" />
            <div className="cinema-vignette" />
            <div className="cinema-glow cinema-glow-left" />
            <div className="cinema-glow cinema-glow-right" />

            <motion.div
              className="cinema-light-sweep"
              initial={{ x: "-120%", opacity: 0 }}
              animate={{ x: "120%", opacity: [0, 1, 0] }}
              transition={{
                duration: 2.3,
                ease: "easeInOut",
              }}
            />

            <motion.div
              className="cinema-light-line"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                delay: 0.8,
                duration: 0.9,
                ease: "easeOut",
              }}
            />

            <button
              type="button"
              className="intro-close"
              onClick={() => setIntroOpen(false)}
              aria-label="Close introduction"
              title="Close intro"
            >
              <X size={19} />
            </button>

            <div className="cinema-content">
              <motion.p
                className="cinema-overline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.25,
                  duration: 0.5,
                }}
              >
                A DIGITAL INTRODUCTION
              </motion.p>

              <motion.h1
                id="intro-title"
                className="cinema-name"
                initial={{
                  opacity: 0,
                  y: 22,
                  filter: "blur(14px)",
                  letterSpacing: "0.12em",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  letterSpacing: "-0.045em",
                }}
                transition={{
                  delay: 0.55,
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                Sufiyan Ali Tanveer<span>.</span>
              </motion.h1>

              <motion.div
                className="cinema-identity"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 1.15,
                  duration: 0.65,
                }}
              >
                <h2>Full-Stack Web Developer</h2>

                <p>
                  Focused on building modern web applications
                  and AI-powered experiences.
                </p>
              </motion.div>

              <motion.div
                className="cinema-tech-section"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 1.75,
                  duration: 0.6,
                }}
              >
                <span className="cinema-section-label">
                  TECHNOLOGIES I WORK WITH
                </span>

                <div className="cinema-tech-list">
                  {technologies.map((technology, index) => (
                    <motion.span
                      key={technology}
                      className="cinema-tech"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 1.95 + index * 0.12,
                        duration: 0.4,
                      }}
                    >
                      {technology}
                    </motion.span>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="cinema-statement"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 2.7,
                  duration: 0.65,
                }}
              >
                <span className="cinema-statement-line" />

                <p>
                  I enjoy turning complex ideas into useful,
                  elegant digital products — from frontend
                  experiences to intelligent backend systems.
                </p>
              </motion.div>
            </div>

            <motion.div
              className="cinema-footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                delay: 3.2,
                duration: 0.5,
              }}
            >
              <span>DESIGNING · DEVELOPING · BUILDING</span>
              <span>2026</span>
            </motion.div>

            <motion.div
              className="intro-progress"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: INTRO_DURATION / 1000,
                ease: "linear",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default FloatingControls;
