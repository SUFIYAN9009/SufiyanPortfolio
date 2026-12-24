
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, FileText, Sun, Moon } from "lucide-react";
import "./FloatingControls.css";

const CV_PATH = "/resume/Sufiyan-Ali-Tanveer-CV.pdf";

const INTRO_LINES = [
  "Sufiyan Ali Tanveer",
  "Full-Stack Developer | AI & Automation",
  "Building modern and scalable web applications.",
  "Integrating AI solutions and intelligent automation to create smarter digital experiences.",
];

const INTRO_TEXT = INTRO_LINES.join("\n");

// Typewriter
const TYPE_SPEED = 45;
const LINE_PAUSE = 280;

// Card animation
const CARD_EXIT_DELAY = 450;
const CARD_EXIT_DURATION = 900;

// Heart and particle animation
const HEART_FORM_DURATION = 1300;
const HEART_HOLD_DURATION = 450;
const HEART_SPREAD_DURATION = 2800;
const LIGHT_FADE_DURATION = 550;

const HEART_DURATION =
  HEART_FORM_DURATION +
  HEART_HOLD_DURATION +
  HEART_SPREAD_DURATION +
  LIGHT_FADE_DURATION;

const PORTFOLIO_REVEAL_DELAY =
  HEART_FORM_DURATION + HEART_HOLD_DURATION;

const PORTFOLIO_REVEAL_DURATION = 2200;
const PARTICLE_EXIT_DURATION = 500;
const PARTICLE_COUNT = 90;

function createParticles() {
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;

  const colors = ["blue", "cyan", "violet", "white"];

  return Array.from({ length: PARTICLE_COUNT }, (_, index) => {
    const seed = (index * 9301 + 49297) % 233280;
    const variation = seed / 233280;

    const variation2 = ((seed * 17 + 7919) % 233280) / 233280;
    const variation3 = ((seed * 31 + 1543) % 233280) / 233280;

    const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
    const fill = 0.16 + Math.sqrt(variation2) * 0.84;

    const boundaryX = 16 * Math.pow(Math.sin(angle), 3);

    const boundaryY =
      13 * Math.cos(angle) -
      5 * Math.cos(2 * angle) -
      2 * Math.cos(3 * angle) -
      Math.cos(4 * angle);

    const heartX = boundaryX * fill;
    const heartY = -boundaryY * fill;

    const spreadX = (variation - 0.5) * (screenWidth + 180);
    const spreadY = (variation2 - 0.5) * (screenHeight + 180);

    return {
      id: index,
      heartX: heartX * 10,
      heartY: heartY * 9.5,
      startX: (variation2 - 0.5) * 32,
      startY: (variation3 - 0.5) * 32,
      spreadX,
      spreadY,
      size: 1.5 + variation3 * 1.8,
      delay: variation3 * 0.16,
      color: colors[index % colors.length],
    };
  });
}

export default function FloatingControls() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("portfolio-theme") || "dark";
  });

  const [introOpen, setIntroOpen] = useState(false);
  const [introRun, setIntroRun] = useState(0);

  const [cardVisible, setCardVisible] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [typingComplete, setTypingComplete] = useState(false);

  const [particlesVisible, setParticlesVisible] = useState(false);
  const [portfolioReveal, setPortfolioReveal] = useState(false);

  const particles = useMemo(() => createParticles(), []);

  // Theme persistence
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  // Prevent scrolling during the intro
  useEffect(() => {
    if (!introOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [introOpen]);

  // Smooth typewriter effect
  useEffect(() => {
    if (!introOpen) return;

    let cancelled = false;
    let animationFrame;
    let initialTimer;
    let startTime = null;
    let lastCharacterIndex = 0;

    setTypedText("");
    setTypingComplete(false);

    const typeCharacter = (timestamp) => {
      if (cancelled) return;

      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      let accumulatedTime = 0;
      let targetIndex = 0;

      for (let i = 0; i < INTRO_TEXT.length; i++) {
        const character = INTRO_TEXT[i];

        accumulatedTime +=
          character === "\n" ? LINE_PAUSE : TYPE_SPEED;

        if (elapsed >= accumulatedTime) {
          targetIndex = i + 1;
        } else {
          break;
        }
      }

      if (targetIndex > lastCharacterIndex) {
        lastCharacterIndex = targetIndex;
        setTypedText(INTRO_TEXT.slice(0, targetIndex));
      }

      if (targetIndex >= INTRO_TEXT.length) {
        setTypingComplete(true);
        return;
      }

      animationFrame = requestAnimationFrame(typeCharacter);
    };

    initialTimer = setTimeout(() => {
      animationFrame = requestAnimationFrame(typeCharacter);
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(initialTimer);
      cancelAnimationFrame(animationFrame);
    };
  }, [introOpen, introRun]);

  // Card exit -> heart formation -> particle spread -> portfolio reveal
  useEffect(() => {
    if (!typingComplete) return;

    let cardTimer;
    let particleTimer;
    let revealTimer;
    let overlayTimer;
    let particleHideTimer;

    cardTimer = setTimeout(() => {
      setCardVisible(false);

      particleTimer = setTimeout(() => {
        setParticlesVisible(true);

        revealTimer = setTimeout(() => {
          setPortfolioReveal(true);

          overlayTimer = setTimeout(() => {
            setIntroOpen(false);
          }, PORTFOLIO_REVEAL_DURATION);
        }, PORTFOLIO_REVEAL_DELAY);

        particleHideTimer = setTimeout(() => {
          setParticlesVisible(false);
        }, HEART_DURATION + 350);
      }, CARD_EXIT_DURATION);
    }, CARD_EXIT_DELAY);

    return () => {
      clearTimeout(cardTimer);
      clearTimeout(particleTimer);
      clearTimeout(revealTimer);
      clearTimeout(overlayTimer);
      clearTimeout(particleHideTimer);
    };
  }, [typingComplete]);

  // Escape key support
  useEffect(() => {
    if (!introOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeIntro();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [introOpen]);

  const openIntro = () => {
    setTypedText("");
    setTypingComplete(false);
    setParticlesVisible(false);
    setPortfolioReveal(false);
    setCardVisible(true);

    setIntroRun((current) => current + 1);
    setIntroOpen(true);
  };

  const closeIntro = () => {
    setIntroOpen(false);
    setCardVisible(false);
    setParticlesVisible(false);
    setPortfolioReveal(false);
    setTypedText("");
    setTypingComplete(false);
  };

  const toggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  const visibleLines = typedText.split("\n");

  return (
    <>
      {/* Original top-right controls */}
      <div className="floating-controls">
        <button
          type="button"
          className={`floating-control ${introOpen ? "active" : ""}`}
          onClick={openIntro}
          aria-label="Open introduction"
          title="Intro"
        >
          <Sparkles size={19} />
        </button>

        <a
          className="floating-control"
          href={CV_PATH}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View CV"
          title="CV"
        >
          <FileText size={19} />
        </a>

        <button
          type="button"
          className="floating-control"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>

      {/* Portfolio blur and reveal */}
      <AnimatePresence>
        {introOpen && (
          <motion.div
            className="intro-overlay"
            initial={{
              opacity: 0,
              backdropFilter: "blur(0px)",
            }}
            animate={{
              opacity: portfolioReveal ? 0 : 1,
              backdropFilter: portfolioReveal ? "blur(0px)" : "blur(10px)",
            }}
            exit={{
              opacity: 0,
              backdropFilter: "blur(0px)",
            }}
            transition={{
              duration: portfolioReveal
                ? PORTFOLIO_REVEAL_DURATION / 1000
                : 1.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* Introduction card */}
            <AnimatePresence>
              {cardVisible && (
                <motion.div
                  className="intro-glass-card"
                  initial={{
                    opacity: 0,
                    y: 35,
                    scale: 0.94,
                    filter: "blur(12px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    y: -35,
                    scale: 0.88,
                    filter: "blur(18px)",
                  }}
                  transition={{
                    duration: CARD_EXIT_DURATION / 1000,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <div className="glass-card-glow" />
                  <div className="glass-card-border-glow" />

                  <div className="intro-card-content">
                    <div className="intro-eyebrow">
                      <span className="intro-eyebrow-dot" />
                      <span>INTRODUCING MYSELF</span>
                    </div>

                    <div className="intro-typed-content">
                      {visibleLines.map((line, index) => (
                        <div
                          className={`intro-line intro-line-${index + 1}`}
                          key={`${introRun}-${index}`}
                        >
                          <span>{line}</span>

                          {!typingComplete &&
                            index === visibleLines.length - 1 && (
                              <span className="typing-cursor" />
                            )}
                        </div>
                      ))}
                    </div>

                    <motion.div
                      className="intro-bottom-line"
                      initial={{ opacity: 0, scaleX: 0 }}
                      animate={{
                        opacity: typingComplete ? 1 : 0.45,
                        scaleX: typingComplete ? 1 : 0.55,
                      }}
                      transition={{
                        duration: 0.8,
                        ease: "easeOut",
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Heart formation and full-screen light spread */}
      <AnimatePresence>
        {particlesVisible && (
          <motion.div
            className="intro-particles-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: PARTICLE_EXIT_DURATION / 1000,
              ease: "easeInOut",
            }}
          >
            {particles.map((particle) => (
              <motion.span
                key={particle.id}
                className={`intro-particle particle-${particle.color}`}
                style={{
                  left: "50%",
                  top: "50%",
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                }}
                initial={{
                  opacity: 0,
                  scale: 0.1,
                  x: particle.startX,
                  y: particle.startY,
                  filter: "blur(3px)",
                }}
                animate={{
                  opacity: [0, 1, 1, 0.9, 0],
                  scale: [0.1, 1.25, 1.5, 1, 0.15],
                  x: [
                    particle.startX,
                    particle.heartX,
                    particle.heartX,
                    particle.spreadX,
                    particle.spreadX * 1.08,
                  ],
                  y: [
                    particle.startY,
                    particle.heartY,
                    particle.heartY,
                    particle.spreadY,
                    particle.spreadY * 1.08,
                  ],
                  filter: [
                    "blur(3px)",
                    "blur(0px)",
                    "blur(0px)",
                    "blur(0.5px)",
                    "blur(4px)",
                  ],
                }}
                transition={{
                  duration: HEART_DURATION / 1000,
                  delay: particle.delay,
                  ease: [0.22, 1, 0.36, 1],
                  times: [0, 0.255, 0.343, 0.89, 1],
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
