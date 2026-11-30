
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  Cpu,
  LoaderCircle,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { answerPortfolioQuestion } from "../../ai/model.js";
import RobotFace from "./RobotFace.jsx";
import "./AIChat.css";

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
  { key: "search", label: "Searching knowledge", icon: Search },
  { key: "model", label: "Processing", icon: Cpu },
  { key: "write", label: "Preparing answer", icon: Sparkles },
];

let idCounter = 0;

const nextId = (prefix) => `${prefix}-${++idCounter}`;

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(null);
  const [download, setDownload] = useState(null);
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
      const result = await answerPortfolioQuestion(question, {
        onStatus: setStep,
        onToken: (content) => patch({ content }),
        onProgress: setDownload,
      });

      patch({
        content: result.answer,
        sources: result.sources || [],
        streaming: false,
        note: result.fallback
          ? "This response was retrieved directly from the portfolio because the AI model was unavailable."
          : null,
      });
    } catch (error) {
      console.error("Sufiyan AI error:", error);

      patch({
        content:
          "I couldn't complete that request. Please try again in a moment.",
        streaming: false,
        error: true,
      });
    } finally {
      setBusy(false);
      setStep(null);
      setDownload(null);
    }
  }

  const activeIndex = STEPS.findIndex((item) => item.key === step);

  const isWriting = messages.some(
    (message) => message.streaming && message.content
  );

  const faceMood = busy
    ? isWriting
      ? "talking"
      : "thinking"
    : "idle";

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
            <div className="ai-background-glow" aria-hidden="true" />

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

                {download !== null && (
                  <div className="ai-download">
                    <div className="ai-progress">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${download}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <small>
                      Preparing AI model · {download}%
                    </small>
                  </div>
                )}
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

                          <span className="ai-prompt-arrow">↗</span>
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
                                  ? message.content
                                    ? "talking"
                                    : "thinking"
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

                          {message.sources?.length > 0 && (
                            <div className="ai-sources">
                              <span className="ai-sources-label">
                                SOURCES
                              </span>

                              <div className="ai-source-list">
                                {message.sources.map((source) => (
                                  <span
                                    className="ai-source"
                                    key={source.title}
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
                  onChange={(event) => setDraft(event.target.value)}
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
                    <LoaderCircle className="ai-spin" size={17} />
                  ) : (
                    <Send size={16} />
                  )}
                </button>
              </form>

              <div className="ai-composer-caption">
                <span>
                  <Sparkles size={10} />
                  Powered by Sufiyan AI
                </span>
                <span>AI can make mistakes</span>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating launcher */}
<motion.button
  type="button"
  className={`ai-launcher ${open ? "ai-launcher-open" : ""}`}
  onClick={() => setOpen((value) => !value)}
  aria-label={open ? "Close Sufiyan AI" : "Open Sufiyan AI"}
  aria-expanded={open}
  whileHover={{ scale: 1.08 }}
  whileTap={{ scale: 0.94 }}
>
  <span className="ai-launcher-aura" aria-hidden="true" />
  <span className="ai-launcher-ring" aria-hidden="true" />
  <span className="ai-launcher-robot">
    {open ? (
      <ChevronDown size={23} />
    ) : (
      <RobotFace size={58} mood={faceMood} className="ai-launcher-face" />
    )}
  </span>
</motion.button>
    </div>
  );
}
