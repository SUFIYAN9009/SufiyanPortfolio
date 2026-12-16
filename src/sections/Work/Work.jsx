
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import "./Work.css";


const projects = [
  {
    slug: "jobmatcherai",
    number: "01",
    category: "AI & AUTOMATION PLATFORM",
    title: "AI Job Matcher",
    titleAccent: "& Auto Apply.",
    previewName: "jobmatcherai-dashboard",
    description:
      "An AI-powered job discovery and matching platform that automates job collection, evaluates opportunities against a candidate's CV and profile, and provides a centralized dashboard for tracking applications.",
    technologies: [
      "React",
      "Supabase",
      "n8n",
      "Gemini AI",
      "REST API",
      "Google Sheets",
    ],
    type: "01",
    status: "LIVE",
liveUrl: "https://ai-job-matcher-dashboard.vercel.app",
    images: [
      { src: "/images/projects/ai1.jpg", label: "DASHBOARD" },
      { src: "/images/projects/ai2.jpg", label: "FIND JOBS" },
      { src: "/images/projects/ai3.jpg", label: "MY PROFILE" },
      { src: "/images/projects/ai4.jpg", label: "APPLY JOBS" },
      { src: "/images/projects/ai5.jpg", label: "N8N WORKFLOW" },
    ],
  },
  {
    slug: "e-commerce",
    number: "02",
    category: "FULL STACK WEB APPLICATION",
    title: "E-Commerce",
    titleAccent: "Platform.",
    previewName: "ecommerce-shop",
    description:
      "A full-stack e-commerce application for browsing products, managing carts, placing orders, and handling products through an admin system.",
    technologies: ["Python", "Django", "React", "JavaScript", "REST API"],
    type: "02",
    status: "IN DEVELOPMENT",
    images: [
      { src: "/images/projects/ecommerce.jpg", label: "HOME" },
      { src: "/images/projects/ecommerce1.jpg", label: "PRODUCTS" },
      { src: "/images/projects/ecommerce2.jpg", label: "STORY" },
      { src: "/images/projects/ecommerce3.jpg", label: "SIGN UP" },
      { src: "/images/projects/ecommerce4.jpg", label: "ADMIN PANEL" },
      { src: "/images/projects/ecommerce5.jpg", label: "PRODUCT MANAGEMENT" },
      { src: "/images/projects/ecommerce6.jpg", label: "ADD PRODUCT" },
    ],
  },
  {
    slug: "alfa-lithium",
    number: "03",
    category: "CLIENT WEBSITE",
    title: "ALFA Lithium",
    titleAccent: "Batteries.",
    previewName: "alfa-lithium-batteries",
    description:
      "A responsive business website built for ALFA Lithium Batteries to present its brand, products, and services through a clean digital experience.",
    technologies: ["React", "JavaScript", "CSS3", "Responsive UI"],
    type: "03",
    status: "LIVE",
    liveUrl: "https://alfa-website-ecru.vercel.app",
    images: [
      { src: "/images/projects/home.jpg", label: "HOME" },
      { src: "/images/projects/about.jpg", label: "ABOUT" },
      { src: "/images/projects/engneer.jpg", label: "ENGINEER" },
      { src: "/images/projects/contact.jpg", label: "CONTACT" },
    ],
  },
  {
    slug: "nutriai",
    number: "04",
    category: "AI DIET PLANNING APPLICATION",
    title: "NutriAI",
    titleAccent: "Diet Planner.",
    previewName: "nutriai-diet-planner",
    description:
      "NutriAI is a React-based diet planning application designed to make personalized diet planning simple and accessible. It features a welcoming home page, an interactive diet planner, and a results interface that helps users explore diet plans based on their needs.",
    technologies: ["React", "JavaScript", "CSS3", "AI-Powered Planning"],
    type: "04",
    status: "LIVE",
    liveUrl: "https://nutriai-orcin.vercel.app/",
    images: [
      { src: "/images/projects/di1.jpg", label: "HOME" },
      { src: "/images/projects/di2.jpg", label: "DIET PLANNER" },
      { src: "/images/projects/di3.jpg", label: "DIET PLAN" },
      { src: "/images/projects/di4.jpg", label: "DIET PLAN" },
      { src: "/images/projects/di5.jpg", label: "DIET PLAN" },
      { src: "/images/projects/di6.jpg", label: "DIET PLAN" },
      { src: "/images/projects/di7.jpg", label: "DIET PLAN" },
    ],
  },
];


const AUTO_SLIDE_DELAY = 3000;

function ProjectVisual({ project }) {
  const [currentImage, setCurrentImage] = useState(0);
  const [failedImages, setFailedImages] = useState([]);

  const images = project.images || [];
  const activeImage = images[currentImage];
  const imageError = activeImage
    ? failedImages.includes(activeImage.src)
    : false;

  useEffect(() => {
    setCurrentImage(0);
    setFailedImages([]);
  }, [project.slug]);

  const nextImage = () => {
    if (!images.length) return;
    setCurrentImage((current) => (current + 1) % images.length);
  };

  const previousImage = () => {
    if (!images.length) return;
    setCurrentImage(
      (current) => (current - 1 + images.length) % images.length
    );
  };

  const handleImageError = (src) => {
    setFailedImages((current) =>
      current.includes(src) ? current : [...current, src]
    );
  };

 if (!images.length) {
  const isJobMatcher = project.slug === "jobmatcherai";

  return (
    <div className="ecommerce-preview">
      <div className="ecommerce-grid" />

      <div className="ecommerce-top">
        <span>{isJobMatcher ? "AI AUTOMATION" : "FULL STACK"}</span>
        <span>
          {project.number} / {String(projects.length).padStart(2, "0")}
        </span>
      </div>

      <div className="ecommerce-center">
        <span className="ecommerce-outline">
          {isJobMatcher ? "AI" : "SHOP"}
        </span>
        <span className="ecommerce-solid">
          {isJobMatcher ? "JOBMATCHERAI" : "E-COMMERCE"}
        </span>
      </div>

      <div className="ecommerce-bottom">
        <span>
          {isJobMatcher
            ? "REACT / SUPABASE / N8N / GEMINI"
            : "PYTHON / DJANGO / REACT"}
        </span>
        <span>
          {isJobMatcher ? "JOB MATCHING PLATFORM" : "WEB APPLICATION"}
        </span>
      </div>
    </div>
  );
}

  return (
    <div className="browser-preview">
      <div className="browser-bar">
        <div className="browser-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="browser-address">
          <span className="browser-lock" aria-hidden="true">
            ●
          </span>
          {project.previewName || project.slug}
        </div>

        <div className="browser-status">
          {project.status === "LIVE" ? "LIVE" : "PREVIEW"}
        </div>
      </div>

      <div className="browser-screen">
        {activeImage && !imageError ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={activeImage.src}
              className="project-screenshot"
              src={activeImage.src}
              alt={`${project.title} ${activeImage.label} screenshot`}
              initial={{ opacity: 0, x: 22, scale: 1.02 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -22 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              onError={() => handleImageError(activeImage.src)}
            />
          </AnimatePresence>
        ) : (
          <div className="preview-image-fallback">
            <span>
              {project.title} {project.titleAccent}
            </span>
            <span>
              {activeImage?.label || "SCREENSHOT"} PREVIEW UNAVAILABLE
            </span>
            <span className="preview-fallback-hint">
              Check the image filename and public folder path.
            </span>
          </div>
        )}

        {activeImage && (
          <div className="preview-info">
            <div>
              <span className="preview-project">
                {project.title} {project.titleAccent}
              </span>
              <span className="preview-page">{activeImage.label}</span>
            </div>

            <span className="preview-count">
              {String(currentImage + 1).padStart(2, "0")}
              {" / "}
              {String(images.length).padStart(2, "0")}
            </span>
          </div>
        )}

        <button
          type="button"
          className="preview-arrow preview-arrow-left"
          onClick={previousImage}
          aria-label={`Previous ${project.title} screenshot`}
          disabled={images.length < 2}
        >
          <ArrowLeft size={15} />
        </button>

        <button
          type="button"
          className="preview-arrow preview-arrow-right"
          onClick={nextImage}
          aria-label={`Next ${project.title} screenshot`}
          disabled={images.length < 2}
        >
          <ArrowRight size={15} />
        </button>
      </div>

      <div className="preview-thumbnails">
        <div className="preview-thumbnail-list">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              className={
                index === currentImage
                  ? "preview-thumbnail active"
                  : "preview-thumbnail"
              }
              onClick={() => setCurrentImage(index)}
              aria-label={`View ${image.label} screenshot`}
              aria-pressed={index === currentImage}
            >
              <img
                src={image.src}
                alt=""
                loading="lazy"
                onError={() => handleImageError(image.src)}
              />
              <span>{image.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Work() {
  const total = projects.length;

  const [activeProject, setActiveProject] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isProjectLocked, setIsProjectLocked] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  const projectCardRef = useRef(null);
  const pendingScrollRef = useRef(false);

  const project = projects[activeProject];
  const nextProject = projects[(activeProject + 1) % total];

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const updateMotionPreference = () => {
      setReducedMotion(mediaQuery.matches);
    };

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => {
      mediaQuery.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  const showProject = (index) => {
    const nextIndex = (index + total) % total;

    if (nextIndex === activeProject) return;

    setDirection(nextIndex > activeProject ? 1 : -1);
    setActiveProject(nextIndex);
  };

  // Receive project navigation requests from the AI chatbot.
  useEffect(() => {
    const handleShowProject = (event) => {
      const { slug } = event.detail || {};

      const projectIndex = projects.findIndex(
        (item) => item.slug === slug
      );

      if (projectIndex === -1) return;

      setDirection(projectIndex > activeProject ? 1 : -1);

      // Stop automatic carousel switching.
      setIsPaused(true);
      setIsProjectLocked(true);

      pendingScrollRef.current = true;

      setActiveProject(projectIndex);

      // If this project is already visible, scroll directly to it.
      if (projectIndex === activeProject) {
        pendingScrollRef.current = false;

        projectCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    };

    window.addEventListener(
      "portfolio:show-project",
      handleShowProject
    );

    return () => {
      window.removeEventListener(
        "portfolio:show-project",
        handleShowProject
      );
    };
  }, [activeProject]);

  // Scroll to the newly selected project after React renders it.
  useEffect(() => {
    if (!pendingScrollRef.current) return;

    pendingScrollRef.current = false;

    const timer = window.setTimeout(() => {
      projectCardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 150);

    return () => window.clearTimeout(timer);
  }, [activeProject]);

  const showPrevious = () => {
    setDirection(-1);
    setActiveProject(
      (current) => (current - 1 + total) % total
    );
  };

  const showNext = () => {
    setDirection(1);
    setActiveProject(
      (current) => (current + 1) % total
    );
  };

  // Automatic carousel runs only until a chatbot project is selected.
  useEffect(() => {
    if (
      isPaused ||
      isProjectLocked ||
      reducedMotion ||
      total < 2
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setDirection(1);
      setActiveProject(
        (current) => (current + 1) % total
      );
    }, AUTO_SLIDE_DELAY);

    return () => window.clearTimeout(timer);
  }, [
    isPaused,
    isProjectLocked,
    reducedMotion,
    activeProject,
    total,
  ]);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") showNext();
    if (event.key === "ArrowLeft") showPrevious();
  };

  const handleTouchStart = (event) => {
    setTouchStartX(event.touches[0].clientX);
  };

  const handleTouchEnd = (event) => {
    if (touchStartX === null) return;

    const delta =
      event.changedTouches[0].clientX - touchStartX;

    if (Math.abs(delta) > 50) {
      if (delta < 0) showNext();
      else showPrevious();
    }

    setTouchStartX(null);
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsPaused(false);
    }
  };

  return (
    <section
      className="work"
      id="work"
      onKeyDown={handleKeyDown}
    >
      <div className="work-grid" aria-hidden="true" />
      <div className="work-glow-one" aria-hidden="true" />
      <div className="work-glow-two" aria-hidden="true" />

      <div className="work-container">
        <motion.div
          className="work-header"
          initial={
            reducedMotion ? false : { opacity: 0, y: 25 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
          }}
        >
          <div>
            <span className="work-label">
              SELECTED PROJECTS
            </span>

            <h2>
              WHAT I'VE
              <br />
              <span>BUILT.</span>
            </h2>
          </div>

          <p>
            A selection of real projects built with modern
            technologies and practical solutions.
          </p>
        </motion.div>

        <div
          className="projects"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={handleBlur}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.article
              ref={projectCardRef}
              className="project"
              key={project.number}
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 0,
                      x: direction * 90,
                      scale: 0.98,
                    }
              }
              animate={{
                opacity: 1,
                x: 0,
                scale: 1,
              }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction * -90,
                      scale: 0.98,
                    }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="project-number">
                {project.number}
              </div>

              <div
                className={`project-visual project-visual-${project.type}`}
              >
                <ProjectVisual project={project} />
              </div>

              <div className="project-info">
                <div className="project-meta">
                  <span className="project-category">
                    {project.category}
                  </span>

                  <span
                    className={`project-status project-status-${project.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    <span className="project-status-dot" />
                    {project.status}
                  </span>
                </div>

                <h3>
                  {project.title}
                  <br />
                  <span>{project.titleAccent}</span>
                </h3>

                <p>{project.description}</p>

                <div className="project-tech">
                  {project.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-live-link"
                    aria-label={`Open ${project.title} ${project.titleAccent} live website`}
                  >
                    VIEW LIVE SITE
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        <div className="project-carousel-controls">
          {!reducedMotion && (
            <span
              className="work-progress"
              aria-hidden="true"
            >
              <span
                key={`${activeProject}-${isPaused}`}
                className="work-progress-fill"
                style={{
                  animationDuration: `${AUTO_SLIDE_DELAY}ms`,
                  animationPlayState:
                    isPaused || isProjectLocked
                      ? "paused"
                      : "running",
                }}
              />
            </span>
          )}

          <div
            className="project-carousel-count"
            aria-live="polite"
          >
            <span>
              {String(activeProject + 1).padStart(2, "0")}
            </span>

            <span className="project-carousel-divider" />

            <span>
              {String(total).padStart(2, "0")}
            </span>

            <span className="work-next">
              Up next: <strong>{nextProject.title}</strong>
            </span>
          </div>

          <div
            className="project-carousel-dots"
            role="group"
            aria-label="Choose a project"
          >
            {projects.map((item, index) => (
              <button
                key={item.number}
                type="button"
                className={
                  index === activeProject
                    ? "project-carousel-dot active"
                    : "project-carousel-dot"
                }
                onClick={() => showProject(index)}
                aria-label={`Show project ${index + 1}: ${item.title} ${item.titleAccent}`}
                aria-pressed={index === activeProject}
              />
            ))}
          </div>

          <div className="project-carousel-arrows">
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous project"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              type="button"
              onClick={showNext}
              aria-label="Next project"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <motion.div
          className="work-bottom"
          initial={reducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
          }}
        >
          <span>MORE PROJECTS COMING SOON</span>

          <a href="#contact">
            START A PROJECT
            <span aria-hidden="true">↗</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default Work;
