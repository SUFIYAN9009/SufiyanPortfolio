
import { useState } from "react";
import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Code2,
  BriefcaseBusiness,
  Sparkles,
  Send,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import "./Contact.css";

const EMAILJS_SERVICE_ID = "service_0nzfq4q";
const EMAILJS_TEMPLATE_ID = "template_wjq0e8n";
const EMAILJS_PUBLIC_KEY = "gjrRSv4zKcL6Ru338";

const contactMethods = [
  {
    label: "EMAIL",
    value: "satkhanhello32199@gmail.com",
    href: "mailto:satkhanhello@gmail.com",
    icon: Mail,
    className: "email",
    external: false,
  },
  {
    label: "WHATSAPP",
    value: "0315 992 6992",
    href: "https://wa.me/923159926992",
    icon: MessageCircle,
    className: "whatsapp",
    external: true,
  },
  {
    label: "GITHUB",
    value: "SUFIYAN9009",
    href: "https://github.com/SUFIYAN9009",
    icon: Code2,
    className: "github",
    external: true,
  },
  {
    label: "LINKEDIN",
    value: "Connect with me",
    href: "https://www.linkedin.com/in/sufiyan-tanveer/",
    icon: BriefcaseBusiness,
    className: "linkedin",
    external: true,
  },
];

const initialFormData = {
  from_name: "",
  from_email: "",
  project_type: "",
  message: "",
};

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
        message:
          "Your project inquiry has been sent successfully. I'll get back to you soon!",
      });

      setFormData(initialFormData);
    } catch (error) {
      console.error("EmailJS error:", error);

      setStatus({
        type: "error",
        message:
          "Your inquiry could not be sent. Please try again or contact me directly by email.",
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
        <motion.div
          className="contact-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <div className="contact-section-title">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-line" />
              GET IN TOUCH
            </span>
            <span className="contact-index">LET'S CONNECT / 06</span>
          </div>
        </motion.div>

        <div className="contact-main contact-simple contact-project-layout">
          {/* LEFT COLUMN */}
          <motion.div
            className="contact-intro contact-simple-intro"
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
          >
            <div className="contact-kicker">
              <Sparkles size={15} />
              HAVE AN IDEA? LET'S MAKE IT HAPPEN.
            </div>

            <h2>
              Let's build
              <br />
              something
              <br />
              <span className="contact-outline-word">great.</span>
            </h2>

            <p className="contact-description">
              Have a project in mind or looking for a developer?
              Tell me about your idea. Let's discuss how we can
              turn it into something meaningful.
            </p>

            <div className="contact-simple-availability">
              <span className="contact-footer-dot" />
              OPEN TO NEW OPPORTUNITIES
            </div>

            <div className="contact-social-panel">
              <div className="contact-links-heading">
                <div>
                  <span className="contact-panel-label">FIND ME ONLINE</span>
                  <h3>Let's connect.</h3>
                </div>
                <span className="contact-panel-symbol">
                  <ArrowUpRight size={19} />
                </span>
              </div>

              <div className="contact-methods">
                {contactMethods.map((method) => {
                  const Icon = method.icon;

                  return (
                    <motion.a
                      key={method.label}
                      href={method.href}
                      target={method.external ? "_blank" : undefined}
                      rel={method.external ? "noopener noreferrer" : undefined}
                      className={`contact-method contact-method-${method.className}`}
                      aria-label={`${method.label}: ${method.value}`}
                      whileHover={{ x: 3 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="contact-method-icon">
                        <Icon size={17} strokeWidth={1.8} />
                      </span>
                      <span className="contact-method-content">
                        <span className="contact-method-label">
                          {method.label}
                        </span>
                        <strong>{method.value}</strong>
                      </span>
                      <span className="contact-method-arrow">
                        <ArrowUpRight size={15} />
                      </span>
                    </motion.a>
                  );
                })}
              </div>

              <div className="contact-panel-footer">
                <span className="contact-footer-dot" />
                <span>AVAILABLE FOR PROJECT DISCUSSIONS</span>
                <span className="contact-footer-line" />
              </div>
            </div>

            <div className="contact-note">
              <span className="contact-note-line" />
              <span>ONE GOOD CONVERSATION CAN START SOMETHING GREAT.</span>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: COMPACT PROJECT FORM */}
          <motion.div
            className="contact-panel contact-form-card contact-project-form-card"
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <div className="contact-panel-heading">
              <div>
                <span className="contact-panel-label">PROJECT INQUIRY</span>
                <h3>Start a project.</h3>
                <p className="contact-form-intro">
                  Share your idea and let's make it happen.
                </p>
              </div>
              <span className="contact-panel-symbol">
                <ArrowDownRight size={21} />
              </span>
            </div>

            <form
              className="contact-form contact-project-form"
              onSubmit={handleSubmit}
            >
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
                    Select your project type
                  </option>
                  <option value="Website Development">Website Development</option>
                  <option value="Full-Stack Web Application">
                    Full-Stack Web Application
                  </option>
                  <option value="AI / Chatbot Development">
                    AI / Chatbot Development
                  </option>
                  <option value="E-commerce Website">E-commerce Website</option>
                  <option value="Portfolio Website">Portfolio Website</option>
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
                  placeholder="Tell me about your idea, requirements, and goals..."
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
                    <LoaderCircle size={17} className="contact-spinner" />
                    Sending inquiry...
                  </>
                ) : (
                  <>
                    Send Project Inquiry
                    <Send size={16} />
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
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}
                  <span>{status.message}</span>
                </div>
              )}
            </form>
          </motion.div>
        </div>

        {/* CLOSING CTA */}
        <motion.div
          className="contact-bottom"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="contact-bottom-left">
            <span className="contact-bottom-mark">ST.</span>
            <div>
              <strong>Have a project in mind?</strong>
              <span>Let's turn your idea into a working product.</span>
            </div>
          </div>

          <a href="mailto:satkhanhello32199@gmail.com">
            START A PROJECT
            <ArrowUpRight size={16} />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default Contact;
