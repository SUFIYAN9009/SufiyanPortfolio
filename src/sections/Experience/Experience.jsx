
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  ExternalLink,
} from "lucide-react";
import "./Experience.css";

const INTERVAL = 3000;

const experiences = [
  {
    number: "01",
    period: "2026",
    type: "INTERNSHIP",
    title: "Full Stack Web Developer",
    company: "PFD Corporation",
    description:
      "Contributed to full-stack development tasks, building web application features and gaining practical experience with modern development workflows.",
    technologies: [
      "Python",
      "Django",
      "React",
      "JavaScript",
      "REST API",
    ],
    icon: Code2,
  },
  {
    number: "02",
    period: "2026",
    type: "CLIENT PROJECT",
    title: "Frontend Developer",
    company: "ALFA Lithium Batteries",
    description:
      "Developed a responsive business website with a clean interface, adaptable layouts and a professional user experience across screen sizes.",
    technologies: [
      "React",
      "JavaScript",
      "CSS3",
      "Responsive Design",
    ],
    link: "https://alfa-website-ecru.vercel.app",
    icon: BriefcaseBusiness,
  },
];

function Experience() {
  const count = experiences.length;
  const step = 360 / count;

  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const active = turn % count;
  const current = experiences[active];
  const CurrentIcon = current.icon;

  // Detect reduced-motion preference and respond to system changes.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const updateMotionPreference = () => {
      setReduceMotion(mediaQuery.matches);
    };

    updateMotionPreference();

    mediaQuery.addEventListener(
      "change",
      updateMotionPreference
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        updateMotionPreference
      );
    };
  }, []);

  // Automatically rotate through experiences.
  useEffect(() => {
    if (paused || reduceMotion) return undefined;

    const timer = setInterval(() => {
      setTurn((previous) => previous + 1);
    }, INTERVAL);

    return () => clearInterval(timer);
  }, [paused, reduceMotion, turn]);

  // Navigate to a selected experience.
  const goTo = (index) => {
    const difference = (index - active + count) % count;

    if (difference !== 0) {
      setTurn((previous) => previous + difference);
    }
  };

  return (
    <section className="experience" id="experience">
      <div
        className="experience-grid"
        aria-hidden="true"
      />

      <div
        className="experience-glow experience-glow-one"
        aria-hidden="true"
      />

      <div
        className="experience-glow experience-glow-two"
        aria-hidden="true"
      />

      <div className="experience-container">
        {/* Section Header */}
        <motion.div
          className="experience-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
        >
          <div className="experience-heading">
            <span className="experience-label">
              <span className="experience-label-dot" />
              EXPERIENCE & WORK
            </span>

            <h2>
              Building through
              <br />
              <span>real experience.</span>
            </h2>
          </div>

          <p className="experience-intro">
            A look at the opportunities, projects and
            practical work that continue to shape my
            development journey.
          </p>
        </motion.div>

        {/* Orbit and Experience Details */}
        <div
          className="exp-stage"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPaused(false);
            }
          }}
        >
          {/* Circular Orbit */}
          <div
            className="exp-orbit-wrap"
            aria-label="Experience selector"
          >
            <div
              className="exp-ring exp-ring-solid"
              aria-hidden="true"
            />

            <div
              className="exp-ring exp-ring-dashed"
              aria-hidden="true"
            />

            <div
              className="exp-orbit"
              style={{
                "--o": `${-turn * step}deg`,
              }}
            >
              {experiences.map((item, index) => {
                const Icon = item.icon;
                const isActive = index === active;

                return (
                  <div
                    key={item.number}
                    className="exp-spoke"
                    style={{
                      "--a": `${index * step}deg`,
                    }}
                  >
                    <button
                      type="button"
                      className={`exp-node ${
                        isActive ? "is-active" : ""
                      }`}
                      onClick={() => goTo(index)}
                      aria-label={`Show ${item.title} at ${item.company}`}
                      aria-pressed={isActive}
                    >
                      <span
                        className="exp-node-inner"
                        style={{
                          "--c": `${(turn - index) * step}deg`,
                        }}
                      >
                        <Icon
                          size={20}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Orbit Center */}
            <div className="exp-core">
              <svg
                className="exp-progress"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <circle
                  className="exp-progress-track"
                  cx="60"
                  cy="60"
                  r="56"
                />

                <circle
                  key={turn}
                  className="exp-progress-bar"
                  cx="60"
                  cy="60"
                  r="56"
                  style={{
                    animationDuration: `${INTERVAL}ms`,
                    animationPlayState: paused || reduceMotion
                      ? "paused"
                      : "running",
                  }}
                />
              </svg>

              <span
                className="exp-core-number"
                key={`number-${active}`}
              >
                {current.number}
              </span>

              <span
                className="exp-core-label"
                key={`period-${active}`}
              >
                {current.period}
              </span>
            </div>
          </div>

          {/* Experience Details */}
          <motion.article
            className="experience-card exp-detail"
            key={active}
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="experience-card-top">
              <div className="experience-icon">
                <CurrentIcon
                  size={21}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </div>

              <div className="experience-meta">
                <span className="experience-type">
                  {current.type}
                </span>

                <span className="experience-period">
                  {current.period}
                </span>
              </div>

              <ArrowUpRight
                className="experience-corner-arrow"
                size={20}
                aria-hidden="true"
              />
            </div>

            <h3>{current.title}</h3>

            <h4>{current.company}</h4>

            <p className="experience-description">
              {current.description}
            </p>

            <div
              className="experience-divider"
              aria-hidden="true"
            />

            <span className="experience-tech-label">
              TECHNOLOGIES & SKILLS
            </span>

            <div className="experience-tech">
              {current.technologies.map((technology) => (
                <span key={technology}>
                  {technology}
                </span>
              ))}
            </div>

            {current.link && (
              <a
                href={current.link}
                target="_blank"
                rel="noopener noreferrer"
                className="experience-link"
              >
                <span>Explore project</span>
                <ExternalLink
                  size={15}
                  aria-hidden="true"
                />
              </a>
            )}
          </motion.article>
        </div>

        {/* Navigation Controls */}
        <div className="exp-controls">
          <div
            className="exp-counter"
            aria-live="polite"
            aria-label={`Experience ${active + 1} of ${count}`}
          >
            <strong>
              {String(active + 1).padStart(2, "0")}
            </strong>

            <span>
              / {String(count).padStart(2, "0")}
            </span>
          </div>

          <div className="exp-dots">
            {experiences.map((item, index) => (
              <button
                key={item.number}
                type="button"
                className={`exp-dot ${
                  index === active ? "is-active" : ""
                }`}
                onClick={() => goTo(index)}
                aria-label={`Go to ${item.title}`}
                aria-current={index === active ? "true" : undefined}
              >
                {index === active && (
                  <span
                    key={turn}
                    className="exp-dot-fill"
                    style={{
                      animationDuration: `${INTERVAL}ms`,
                      animationPlayState: paused || reduceMotion
                        ? "paused"
                        : "running",
                    }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Section Footer */}
        <motion.div
          className="experience-footer"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <span
            className="experience-footer-line"
            aria-hidden="true"
          />

          <p>
            Every project is another opportunity to grow.
          </p>

          <a href="#contact">
            Let's connect
            <ArrowUpRight
              size={15}
              aria-hidden="true"
            />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default Experience;
