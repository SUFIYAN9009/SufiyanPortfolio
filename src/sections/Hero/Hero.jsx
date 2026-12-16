
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDown,
  Code2,
  Database,
  Terminal,
  Sparkles,
  Globe2,
  Orbit,
  Braces,
  Workflow,
} from "lucide-react";
import "./Hero.css";

const technologies = [
  { name: "Python", type: "Backend", badge: "Py", accent: "#3776ab" },
  { name: "Django", type: "Framework", badge: "dj", accent: "#44b78b" },
  { name: "React", type: "Frontend", icon: Orbit },
  {
    name: "JavaScript",
    type: "Language",
    badge: "JS",
    accent: "#f7df1e",
    badgeText: "#111",
  },
  { name: "REST APIs", type: "Integration", icon: Braces },
  { name: "MySQL", type: "Database", icon: Database },
  { name: "n8n", type: "Automation", badge: "n8n", accent: "#ea4b71" },
  {
    name: "Gemini AI",
    type: "AI Integration",
    badge: "AI",
    accent: "#818cf8",
  },
  {
    name: "RAG",
    type: "AI Systems",
    badge: "RAG",
    accent: "#38bdf8",
    badgeText: "#07111f",
  },
];

const capabilities = [
  { icon: Code2, title: "Frontend", detail: "Interactive interfaces" },
  { icon: Terminal, title: "Backend", detail: "Logic & APIs" },
  { icon: Database, title: "Database", detail: "Data management" },
  { icon: Workflow, title: "AI & Automation", detail: "Intelligent workflows" },
];

const floatingChips = [
  {
    text: "Python",
    badge: "Py",
    accent: "#3776ab",
    className: "chip-python",
    delay: 0,
  },
  {
    text: "React",
    badge: "Re",
    accent: "#61dafb",
    badgeText: "#0b1024",
    className: "chip-react",
    delay: 0.4,
  },
  {
    text: "JavaScript",
    badge: "JS",
    accent: "#f7df1e",
    badgeText: "#111",
    className: "chip-js",
    delay: 0.8,
  },
  {
    text: "MySQL",
    badge: "DB",
    accent: "#00758f",
    className: "chip-db",
    delay: 1.2,
  },
];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

function TechIcon({ tech }) {
  if (tech.icon) {
    const Icon = tech.icon;
    return <Icon size={19} />;
  }

  return (
    <span
      className="tech-badge"
      style={{
        background: tech.accent,
        color: tech.badgeText ?? "#fff",
      }}
    >
      {tech.badge}
    </span>
  );
}

function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="hero" id="home">
      <div className="hero-background" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="hero-glow hero-glow-three" />
      </div>

      <div className="hero-container">
        <motion.div
          className="hero-topline"
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="hero-name-wrap">
            <span className="hero-name">SUFIYAN</span>
            <span className="hero-name-dot">.</span>
          </div>
        </motion.div>

        <div className="hero-main">
          <motion.div
            className="hero-content"
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.div className="hero-status" variants={reveal}>
              <span className="hero-status-dot" />
              Full-Stack Developer & AI Automation
            </motion.div>

            <motion.p className="hero-intro" variants={reveal}>
              Building thoughtful digital experiences.
            </motion.p>

            <motion.h1 variants={reveal}>
              Turning ideas
              <br />
              into <span className="hero-gradient-text">digital</span>
              <br />
              experiences<span className="hero-period">.</span>
            </motion.h1>

            <motion.p className="hero-description" variants={reveal}>
              I build modern web applications with Python, Django, React and
              JavaScript, while creating AI-powered solutions using intelligent
              agents, RAG systems and workflow automation.
            </motion.p>

            <motion.div className="hero-actions" variants={reveal}>
              <a href="#work" className="hero-primary-btn">
                Explore My Work
                <ArrowUpRight size={19} />
              </a>

              <a href="#contact" className="hero-secondary-btn">
                Let's Talk
                <span className="hero-btn-arrow">↗</span>
              </a>
            </motion.div>

            <motion.div className="hero-trust-line" variants={reveal}>
              <span className="hero-trust-icon">
                <Sparkles size={16} />
              </span>
              Building practical solutions through code and automation.
            </motion.div>

            <motion.div className="hero-mini-stats" variants={reveal}>
              <div className="hero-mini-stat">
                <span className="hero-stat-symbol">{"<>"}</span>
                <span>
                  <strong>Clean code</strong>
                  <small>Built with purpose</small>
                </span>
              </div>

              <span className="hero-stat-divider" />

              <div className="hero-mini-stat">
                <span className="hero-stat-symbol">
                  <Globe2 size={20} />
                </span>
                <span>
                  <strong>Smart solutions</strong>
                  <small>Web, AI & automation</small>
                </span>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.92, x: 35 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
          >
            <div className="hero-stage">
              <div className="hero-stage-aura" />
              <div className="hero-ring hero-ring-one" />
              <div className="hero-ring hero-ring-two" />

              <div className="hero-portrait-frame">
                <div className="hero-portrait">
                  <img
                    src="/images/profile/profile.jpg"
                    alt="Sufiyan Ali, Full-Stack Developer"
                  />
                </div>
              </div>

              {floatingChips.map((chip) => (
                <motion.div
                  key={chip.text}
                  className={`hero-chip ${chip.className}`}
                  animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: chip.delay,
                  }}
                >
                  <span
                    className="chip-badge"
                    style={{
                      background: chip.accent,
                      color: chip.badgeText ?? "#fff",
                    }}
                  >
                    {chip.badge}
                  </span>
                  {chip.text}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* OPEN TECHNOLOGY & EXPERTISE SECTION */}
        <motion.section
          className="hero-expertise"
          aria-label="Technologies and capabilities"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.6 }}
        >
          <div className="hero-expertise-heading">
            <div>
              <span className="hero-overline">MY TECHNOLOGY STACK</span>
              <h2>Tools behind the work<span>.</span></h2>
              <p>Technologies I use to build, connect and automate.</p>
            </div>

            <span className="hero-expertise-count">TECHNOLOGIES</span>
          </div>

          <div className="hero-tech-list">
            {technologies.map((tech, index) => (
              <motion.div
                className="hero-tech-item"
                key={tech.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.07 }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
              >
                

                <span className="hero-tech-icon">
                  <TechIcon tech={tech} />
                </span>

                <span className="hero-tech-info">
                  <strong>{tech.name}</strong>
                  <small>{tech.type}</small>
                </span>
              </motion.div>
            ))}
          </div>

          <div className="hero-expertise-divider">
            <span />
            <span className="hero-overline">WHAT I BUILD</span>
            <span />
          </div>

          <div className="hero-capability-list">
            {capabilities.map(({ icon: Icon, title, detail }, index) => (
              <motion.div
                className="hero-capability"
                key={title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + index * 0.1 }}
              >  

                <span className="hero-capability-icon">
                  <Icon size={19} />
                </span>

                <span className="hero-capability-copy">
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </span>

              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>

      <motion.a
        href="#about"
        className="hero-scroll"
        aria-label="Scroll to about section"
        initial={{ opacity: 0 }}
        animate={
          reduceMotion
            ? { opacity: 1 }
            : { opacity: 1, y: [0, 6, 0] }
        }
        transition={{
          opacity: { delay: 1.2 },
          y: {
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
      </motion.a>
    </section>
  );
}

export default Hero;
