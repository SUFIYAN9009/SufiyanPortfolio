
import { useEffect, useState } from "react";
import {
  PanelsTopLeft,
  FileText,
  Sun,
  Moon,
  X,
  ArrowUpRight,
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
  "REST APIs",
  "MySQL",
  "n8n",
  "Gemini AI",
  "RAG",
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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme works without localStorage.
    }
  }, [theme]);

  useEffect(() => {
    if (!introOpen) return;

    const timer = window.setTimeout(() => {
      setIntroOpen(false);
    }, INTRO_DURATION);

    return () => window.clearTimeout(timer);
  }, [introOpen]);

  useEffect(() => {
    if (!introOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [introOpen]);

  useEffect(() => {
    if (!introOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIntroOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [introOpen]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      delay,
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  });

  return (
    <>
      <aside
        className="floating-controls"
        aria-label="Portfolio controls"
      >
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
            transition={{ duration: 0.4 }}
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
              className="cinema-orbit"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 1.2 }}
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

            <div className="cinema-shell">
              <div className="cinema-topline">
                <motion.span {...reveal(0.15)}>
                  PORTFOLIO / INTRODUCTION
                </motion.span>

                <motion.span {...reveal(0.25)}>
                  DEVELOPER PROFILE <i />
                </motion.span>
              </div>

              <div className="cinema-layout">
                <div className="cinema-main">
                  <motion.p
                    className="cinema-overline"
                    {...reveal(0.35)}
                  >
                    HELLO, I'M
                  </motion.p>

                  <motion.h1
                    id="intro-title"
                    className="cinema-name"
                    initial={{
                      opacity: 0,
                      y: 35,
                      filter: "blur(12px)",
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    transition={{
                      delay: 0.5,
                      duration: 1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    Sufiyan
                    <br />
                    <span>Ali Tanveer.</span>
                  </motion.h1>

                  <motion.div
                    className="cinema-role"
                    {...reveal(1.05)}
                  >
                    <span className="cinema-role-dot" />
                    FULL-STACK DEVELOPER
                    <span className="cinema-role-separator">/</span>
                    AI AUTOMATION
                  </motion.div>

                  <motion.p
                    className="cinema-description"
                    {...reveal(1.3)}
                  >
                    I build modern web applications and
                    intelligent digital experiences, combining
                    thoughtful frontend design with powerful
                    backend systems and AI-driven automation.
                  </motion.p>

                  <motion.div
                    className="cinema-signature"
                    {...reveal(1.65)}
                  >
                    <span className="cinema-signature-line" />
                    <span>BUILDING IDEAS INTO REALITY</span>
                  </motion.div>
                </div>

                <motion.aside
                  className="cinema-side"
                  {...reveal(1.1)}
                >
                  <div className="cinema-side-heading">
                    <span>01 / EXPERTISE</span>
                    <ArrowUpRight size={17} />
                  </div>

                  <div className="cinema-expertise">
                    <div>
                      <span>01</span>
                      <p>Frontend Development</p>
                    </div>
                    <div>
                      <span>02</span>
                      <p>Backend Engineering</p>
                    </div>
                    <div>
                      <span>03</span>
                      <p>AI & Automation</p>
                    </div>
                  </div>

                  <div className="cinema-stack">
                    <span className="cinema-stack-label">
                      TECHNOLOGIES
                    </span>

                    <div className="cinema-tech-list">
                      {technologies.map((technology, index) => (
                        <motion.span
                          key={technology}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 1.7 + index * 0.07,
                            duration: 0.4,
                          }}
                        >
                          {technology}
                          {index !== technologies.length - 1 && (
                            <span className="cinema-tech-divider">
                              /
                            </span>
                          )}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </motion.aside>
              </div>

              <motion.div
                className="cinema-bottom"
                {...reveal(2.5)}
              >
                <span>DESIGNING. DEVELOPING. AUTOMATING.</span>
                <span>PAKISTAN <b>·</b> 2026</span>
              </motion.div>
            </div>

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
