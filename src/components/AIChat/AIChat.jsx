
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Cpu,
  ExternalLink,
  FolderOpen,
  LoaderCircle,
  Search,
  Send,
  Sparkles,
  X,
  ArrowUpRight,
} from "lucide-react";

import RobotFace from "./RobotFace.jsx";
import "./AIChat.css";

const API_URL = "";

// Project actions are matched against the RAG source IDs.
const PROJECT_LINKS = [
  {
    sourcePrefix: "alfa",
    slug: "alfa-lithium",
    title: "ALFA Lithium Batteries",
    liveUrl: "https://alfa-website-ecru.vercel.app",
  },
  {
    sourcePrefix: "nutriai",
    slug: "nutriai",
    title: "NutriAI",
    liveUrl: "https://nutriai-orcin.vercel.app/",
  },
  {
    sourcePrefix: "e-commerce",
    slug: "e-commerce",
    title: "E-Commerce",
    liveUrl: null,
  },
];

// Portfolio section navigation.
// Supports common IDs, classes, and data-section attributes.

const SECTION_ACTIONS = [
  {
    key: "skills",
    title: "Explore Skills",
    keywords:
      /\b(skills?|technologies|technology|tech stack|tools|expertise|programming languages|backend|back-end|frontend|front-end|server[- ]side|api development|rest apis?|database|databases|full[- ]stack|frameworks|libraries)\b/i,
    selectors: [
      "#skills",
      ".skills",
      ".skills-section",
      '[data-section="skills"]',
    ],
  },
  {
    key: "about",
    title: "View About Section",
    keywords:
      /\b(about|who is sufiyan|who are you|introduce|introduction|personal background|bio)\b/i,
    selectors: [
      "#about",
      ".about",
      ".about-section",
      '[data-section="about"]',
    ],
  },
  {
    key: "experience",
    title: "View Experience",
    keywords:
      /\b(experience|career|internship|professional journey|work history)\b/i,
    selectors: [
      "#experience",
      ".experience",
      ".experience-section",
      '[data-section="experience"]',
    ],
  },
  {
    key: "work",
    title: "Explore Projects",
    keywords:
      /\b(projects?|portfolio|applications|websites|built|github|source code)\b/i,
    selectors: [
      "#work",
      ".work",
      ".work-section",
      '[data-section="work"]',
    ],
  },
  {
    key: "contact",
    title: "Contact Sufiyan",
    keywords:
      /\b(contact|email|hire|hiring|reach|collaborate|available|work together)\b/i,
    selectors: [
      "#contact",
      ".contact",
      ".contact-section",
      '[data-section="contact"]',
    ],
  },
];

function getSectionAction(question) {
  return (
    SECTION_ACTIONS.find((section) =>
      section.keywords.test(question)
    ) || null
  );
}


function navigateToSection(section) {
  if (!section) return;

  const target = section.selectors
    .map((selector) => document.querySelector(selector))
    .find(Boolean);

  if (!target) {
    console.warn(
      `Portfolio section not found: ${section.key}`
    );
    return;
  }

  target.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

const suggestions = [
  {
    title: "Explore my work",
    description: "Discover projects and applications I've built.",
    question: "Show me Sufiyan's projects and explain his best work.",
    icon: BookOpen,
  },
  {
    title: "Technical expertise",
    description: "Explore my skills, tools, and technologies.",
    question: "What technologies and technical skills does Sufiyan have?",
    icon: Cpu,
  },
  {
    title: "My experience",
    description: "Learn about my development journey.",
    question: "Tell me about Sufiyan's development experience.",
    icon: Search,
  },
];

const STEPS = [
  {
    key: "model",
    label: "Searching portfolio and asking Gemini",
    icon: Sparkles,
  },
];

let idCounter = 0;

const nextId = (prefix) => `${prefix}-${++idCounter}`;

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(null);
  const [draft, setDraft] = useState("");

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;

    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, busy]);

  useEffect(() => {
    if (open) {
      const timer = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });

      return () => cancelAnimationFrame(timer);
    }
  }, [open]);

  async function ask(text) {
    const question = text.trim();

    if (!question || busy) return;

    const assistantId = nextId("assistant");

    setDraft("");
    setBusy(true);
    setStep("model");

    setMessages((current) => [
      ...current,
      {
        id: nextId("user"),
        role: "user",
        content: question,
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        sources: [],
        projectActions: [],
        sectionAction: null,
        streaming: true,
      },
    ]);

    const patch = (fields) =>
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, ...fields }
            : message
        )
      );

    try {
      const response = await fetch(`${API_URL}/api/test`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error(
          `Server returned an invalid response (HTTP ${response.status}). Check the API deployment.`
        );
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            `API request failed with status ${response.status}.`
        );
      }

      // Preserve the source information returned by RAG.
      const sources = (
        result.retrieval?.sources || []
      ).map((source) => ({
        title: source.title,
        source: source.id,
      }));

      // Match retrieved source IDs with known projects.
      const projectActions = PROJECT_LINKS.filter((project) =>
        sources.some((source) =>
          source.source?.startsWith(project.sourcePrefix)
        )
      );

      // Match the visitor's question with a portfolio section.
      const sectionAction = getSectionAction(question);

      // Remove URLs from the answer because project buttons
      // provide the actual clickable destinations.
      const cleanAnswer = (result.answer || "")
        .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/gi, "$1")
        .replace(/https?:\/\/[^\s)]+/gi, "")
        .replace(
          /(?:you can )?(?:view|visit|explore|check out) (?:the )?(?:live )?(?:project|website|application) (?:here|at)\s*:?\s*\.?/gi,
          ""
        )
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\s+([.,])/g, "$1")
        .trim();

      patch({
        content:
          cleanAnswer ||
          "I couldn't generate an answer. Please try again.",
        sources,
        projectActions,
        sectionAction,
        streaming: false,
        note: result.model
          ? `Powered by ${result.model}`
          : null,
      });
    } catch (error) {
      console.error("Sufiyan AI error:", error);

      patch({
        content:
          error.message ||
          "I couldn't complete that request. Please try again in a moment.",
        streaming: false,
        error: true,
      });
    } finally {
      setBusy(false);
      setStep(null);
    }
  }

  const activeIndex = STEPS.findIndex(
    (item) => item.key === step
  );

  const faceMood = busy ? "thinking" : "idle";

  return (
    <div className="ai-root">
      <AnimatePresence>
        {open && (
          <motion.section
            className="ai-window"
            role="dialog"
            aria-label="Sufiyan AI personal assistant"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div
              className="ai-background-glow"
              aria-hidden="true"
            />

            {/* Header */}
            <header className="ai-header">
              <div className="ai-brand">
                <div className="ai-brand-icon">
                  <RobotFace size={34} mood={faceMood} />
                </div>

                <div className="ai-brand-copy">
                  <div className="ai-brand-name">
                    Sufiyan AI
                    <span className="ai-version">AI</span>
                  </div>

                  <div className="ai-brand-status">
                    <i className="ai-live-dot" />
                    Personal AI Assistant
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="ai-icon-button"
                onClick={() => setOpen(false)}
                aria-label="Close Sufiyan AI chat"
                title="Close chat"
              >
                <X size={20} />
              </button>
            </header>

            {/* Processing status */}
            {busy && (
              <div className="ai-status">
                <div className="ai-status-line">
                  {STEPS.map((item, index) => {
                    const Icon = item.icon;

                    const state =
                      index === activeIndex
                        ? "is-active"
                        : index < activeIndex
                          ? "is-done"
                          : "";

                    return (
                      <span
                        key={item.key}
                        className={`ai-step ${state}`}
                      >
                        <Icon size={12} />
                        {item.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Conversation / welcome */}
            <div className="ai-conversation" ref={scrollRef}>
              {messages.length === 0 ? (
                <motion.div
                  className="ai-welcome"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="ai-welcome-orb">
                    <div className="ai-orb-glow" />
                    <RobotFace size={76} mood="idle" />
                  </div>

                  <span className="ai-eyebrow">
                    <Sparkles size={12} />
                    YOUR PERSONAL AI GUIDE
                  </span>

                  <h2>
                    Hello, I'm
                    <span> Sufiyan AI.</span>
                  </h2>

                  <p className="ai-welcome-description">
                    Ask me about my projects, technical expertise,
                    development experience, or how we can work together.
                  </p>

                  <div className="ai-explore-heading">
                    <span>EXPLORE</span>
                    <span className="ai-explore-line" />
                  </div>

                  <div className="ai-prompt-grid">
                    {suggestions.map((suggestion, index) => {
                      const Icon = suggestion.icon;

                      return (
                        <motion.button
                          key={suggestion.title}
                          type="button"
                          className="ai-prompt-card"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: 0.12 + index * 0.08,
                          }}
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => ask(suggestion.question)}
                        >
                          <span className="ai-prompt-icon">
                            <Icon size={16} />
                          </span>

                          <span className="ai-prompt-content">
                            <strong>{suggestion.title}</strong>
                            <small>{suggestion.description}</small>
                          </span>

                          <span className="ai-prompt-arrow">
                            ↗
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <div className="ai-message-list">
                  <AnimatePresence initial={false}>
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24 }}
                        className={`ai-message ai-message-${message.role}`}
                      >
                        {message.role === "assistant" && (
                          <div className="ai-message-avatar">
                            <RobotFace
                              size={25}
                              mood={
                                message.streaming
                                  ? "thinking"
                                  : "idle"
                              }
                            />
                          </div>
                        )}

                        <div
                          className={`ai-message-content ${
                            message.error ? "is-error" : ""
                          }`}
                        >
                          {message.role === "assistant" &&
                          message.streaming &&
                          !message.content ? (
                            <span
                              className="ai-dots"
                              aria-label="Thinking"
                            >
                              <i />
                              <i />
                              <i />
                            </span>
                          ) : (
                            <p>
                              {message.content}
                              {message.streaming && (
                                <span className="ai-caret" />
                              )}
                            </p>
                          )}

                          {/* Portfolio section navigation */}
                          {message.sectionAction && (
                            <div className="ai-project-actions">
                              <button
                                type="button"
                                className="ai-project-button ai-project-portfolio"
                                onClick={() => {
                                  navigateToSection(
                                    message.sectionAction
                                  );
                                  setOpen(false);
                                }}
                              >
                                <ArrowUpRight size={14} />
                                {message.sectionAction.title}
                              </button>
                            </div>
                          )}

                          {/* Project action buttons */}
                          {message.projectActions?.length > 0 && (
                            <div className="ai-project-actions">
                              {message.projectActions.map((project) => (
                                <div
                                  className="ai-project-action"
                                  key={project.slug}
                                >
                                  {project.liveUrl && (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ai-project-button ai-project-live"
                                    >
                                      <ExternalLink size={14} />
                                      VISIT LIVE PROJECT
                                    </a>
                                  )}

                                  <button
                                    type="button"
                                    className="ai-project-button ai-project-portfolio"
                                    onClick={() => {
                                      window.dispatchEvent(
                                        new CustomEvent(
                                          "portfolio:show-project",
                                          {
                                            detail: {
                                              slug: project.slug,
                                            },
                                          }
                                        )
                                      );

                                      setOpen(false);
                                    }}
                                  >
                                    <FolderOpen size={14} />
                                    VIEW PROJECT
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* RAG sources */}
                          {message.sources?.length > 0 && (
                            <div className="ai-sources">
                              <span className="ai-sources-label">
                                SOURCES
                              </span>

                              <div className="ai-source-list">
                                {message.sources.map((source) => (
                                  <span
                                    className="ai-source"
                                    key={source.source || source.title}
                                  >
                                    <BookOpen size={11} />
                                    {source.title}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {message.note && (
                            <small className="ai-note">
                              {message.note}
                            </small>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="ai-composer-area">
              <form
                className="ai-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  ask(draft);
                }}
              >
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(event) =>
                    setDraft(event.target.value)
                  }
                  placeholder="Ask anything about my work..."
                  maxLength={500}
                  aria-label="Ask Sufiyan AI a question"
                  disabled={busy}
                />

                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={busy || !draft.trim()}
                >
                  {busy ? (
                    <LoaderCircle
                      className="ai-spin"
                      size={17}
                    />
                  ) : (
                    <Send size={16} />
                  )}
                </button>
              </form>

              <div className="ai-composer-caption">
                <span>
                  <Sparkles size={10} />
                  Powered by Gemini
                </span>

                <span>AI can make mistakes</span>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating robot launcher */}
      <motion.button
        type="button"
        className="ai-launcher"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Reopen Sufiyan AI" : "Open Sufiyan AI"}
        aria-expanded={open}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
      >
        <span
          className="ai-launcher-aura"
          aria-hidden="true"
        />

        <span
          className="ai-launcher-ring"
          aria-hidden="true"
        />

        <span className="ai-launcher-robot">
          <RobotFace
            size={58}
            mood={faceMood}
            className="ai-launcher-face"
          />
        </span>
      </motion.button>
    </div>
  );
}
