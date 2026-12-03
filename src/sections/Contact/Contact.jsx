
import { useState } from "react";
import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Mail,
  MessageCircle,
} from "lucide-react";

import { Github, Linkedin } from "lucide-brands";
import "./Contact.css";

const EMAILJS_SERVICE_ID = "service_0nzfq4q";
const EMAILJS_TEMPLATE_ID = "template_wjq0e8n";
const EMAILJS_PUBLIC_KEY = "gjrRSv4zKcL6Ru338";

const contactMethods = [
  {
    label: "EMAIL",
    value: "satkhanhello32199@gmail.com",
    href: "mailto:satkhanhello32199@gmail.com",
    icon: Mail,
  },
  {
    label: "WHATSAPP",
    value: "0315 992 6992",
    href: "https://wa.me/923159926992",
    icon: MessageCircle,
    external: true,
  },
  {
    label: "GITHUB",
    value: "SUFIYAN9009",
    href: "https://github.com/SUFIYAN9009",
    icon: Github,
    external: true,
  },
  {
    label: "LINKEDIN",
    value: "Connect with me",
    href: "https://www.linkedin.com/in/sufiyan-tanveer/",
    icon: Linkedin,
    external: true,
  },
];

const initialFormData = {
  from_name: "",
  from_email: "",
  project_type: "",
  message: "",
};

const workflowSteps = [
  "reviewed",
  "scoped",
  "matched",
  "deploy",
];

function Contact() {
  const [formData, setFormData] = useState(initialFormData);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSending, setIsSending] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (status.message) {
      setStatus({ type: "", message: "" });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSending) return;

    setIsSending(true);
    setStatus({ type: "", message: "" });

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: formData.from_name.trim(),
          from_email: formData.from_email.trim(),
          reply_to: formData.from_email.trim(),
          subject: `Project inquiry: ${formData.project_type}`,
          project_type: formData.project_type,
          message: formData.message.trim(),
        },
        EMAILJS_PUBLIC_KEY
      );

      setStatus({
        type: "success",
        message: "Inquiry received successfully. I'll get back to you soon.",
      });

      setFormData(initialFormData);
    } catch (error) {
      console.error("EmailJS error:", error);

      setStatus({
        type: "error",
        message:
          "Message could not be sent. Please try again or contact me directly.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="contact-grid" aria-hidden="true" />
      <div className="contact-glow contact-glow-one" aria-hidden="true" />
      <div className="contact-glow contact-glow-two" aria-hidden="true" />

      <div className="contact-container">
        {/* SECTION INTRO */}
        <motion.header
          className="contact-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <span className="contact-overline">
            <span className="contact-overline-dot" />
            AVAILABLE FOR OPPORTUNITIES
          </span>

          <h2>
            Deploy <span>me.</span>
          </h2>

          <p>one engineer, full ownership, zero handoffs</p>
        </motion.header>

        {/* DEPLOYMENT DASHBOARD */}
        <motion.div
          className="contact-dashboard"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.7 }}
        >
          {/* TOP BAR */}
          <div className="dashboard-topbar">
            <div className="dashboard-project">
              <span className="dashboard-project-icon">
                <CodeIcon />
              </span>

              <span className="dashboard-project-path">
                <span>your-company</span>
                <span className="dashboard-slash">/</span>
                <strong>sufiyan</strong>
              </span>
            </div>

            <span className="dashboard-environment">
              <span />
              available
            </span>
          </div>

          {/* WORKFLOW */}
          <div className="dashboard-workflow">
            <div className="workflow-track">
              {workflowSteps.map((step, index) => (
                <div className="workflow-step" key={step}>
                  <span
                    className={`workflow-indicator ${
                      index === workflowSteps.length - 1
                        ? "workflow-indicator-final"
                        : ""
                    }`}
                  >
                    {index === workflowSteps.length - 1 ? (
                      <ArrowUpRight size={13} />
                    ) : (
                      <CheckCircle2 size={13} />
                    )}
                  </span>

                  <span className="workflow-label">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* PROFILE DETAILS */}
          <div className="dashboard-details">
            <div className="dashboard-detail-row">
              <span className="detail-key">engineer</span>
              <strong>Sufiyan Ali Tanveer</strong>
            </div>

            <div className="dashboard-detail-row">
              <span className="detail-key">status</span>
              <strong className="detail-status">
                <span />
                available for projects
              </strong>
            </div>

            <div className="dashboard-detail-row">
              <span className="detail-key">region</span>
              <strong>D.I. Khan / Pakistan</strong>
            </div>

            <div className="dashboard-detail-row">
              <span className="detail-key">stack</span>
              <strong>React / JavaScript / Python / Django</strong>
            </div>

            <div className="dashboard-detail-row">
              <span className="detail-key">mode</span>
              <strong>project-based | full-time opportunities</strong>
            </div>
          </div>

          {/* CONTACT FORM */}
          <div className="dashboard-form-section">
            <div className="dashboard-form-heading">
              <div>
                <span className="dashboard-form-eyebrow">
                  INITIALIZE CONNECTION
                </span>
                <h3>Tell me what you're building.</h3>
              </div>

              <span className="dashboard-form-number">01 — 04</span>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-name">
                    YOUR NAME <span>*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="from_name"
                    placeholder="Enter your name"
                    value={formData.from_name}
                    onChange={handleChange}
                    maxLength={100}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-email">
                    EMAIL ADDRESS <span>*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="from_email"
                    placeholder="you@example.com"
                    value={formData.from_email}
                    onChange={handleChange}
                    maxLength={150}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-project-type">
                  PROJECT TYPE <span>*</span>
                </label>

                <select
                  id="contact-project-type"
                  name="project_type"
                  value={formData.project_type}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>
                    Select a project type
                  </option>
                  <option value="Website Development">
                    Website Development
                  </option>
                  <option value="Full-Stack Web Application">
                    Full-Stack Web Application
                  </option>
                  <option value="AI / Chatbot Development">
                    AI / Chatbot Development
                  </option>
                  <option value="E-commerce Website">
                    E-commerce Website
                  </option>
                  <option value="Portfolio Website">
                    Portfolio Website
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">
                  PROJECT DETAILS <span>*</span>
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Describe your idea, requirements, and goals..."
                  value={formData.message}
                  onChange={handleChange}
                  rows={3}
                  maxLength={3000}
                  required
                />

                <span className="contact-character-count">
                  {formData.message.length}/3000
                </span>
              </div>

              <button
                className="contact-submit-button"
                type="submit"
                disabled={isSending}
              >
                {isSending ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="contact-spinner"
                    />
                    Sending inquiry...
                  </>
                ) : (
                  <>
                    <CalendarDays size={16} />
                    Deploy to your team
                    <ArrowUpRight size={16} />
                  </>
                )}
              </button>

              {status.message && (
                <div
                  className={`contact-form-status contact-form-status-${status.type}`}
                  role="status"
                  aria-live="polite"
                >
                  {status.type === "success" ? (
                    <CheckCircle2 size={17} />
                  ) : (
                    <AlertCircle size={17} />
                  )}

                  <span>{status.message}</span>
                </div>
              )}
            </form>
          </div>

          {/* DASHBOARD FOOTER */}
          <div className="dashboard-footer">
            <div className="dashboard-footer-status">
              <span className="dashboard-live-dot" />
              <span>CONNECTION READY</span>
            </div>

            <div className="dashboard-footer-links">
              {contactMethods.map((method) => {
                const Icon = method.icon;

                return (
                  <a
                    key={method.label}
                    href={method.href}
                    target={method.external ? "_blank" : undefined}
                    rel={
                      method.external ? "noopener noreferrer" : undefined
                    }
                    aria-label={method.label}
                    title={method.label}
                  >
                    <Icon size={14} />
                    <span>{method.label.toLowerCase()}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* BOTTOM NOTE */}
        <motion.div
          className="contact-bottom"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span>BUILT WITH OWNERSHIP. DELIVERED WITH PURPOSE.</span>
          <span>SUFIYAN © 2026</span>
        </motion.div>
      </div>
    </section>
  );
}

function CodeIcon() {
  return <span className="dashboard-code-symbol">S.</span>;
}

export default Contact;
