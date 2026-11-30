import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Code2,
  BriefcaseBusiness,
  Sparkles,
} from "lucide-react";
import "./Contact.css";

const contactMethods = [
  {
    label: "EMAIL",
    value: "satkhanhello32199@gmail.com",
    href: "mailto:satkhanhello32199@gmail.com",
    icon: Mail,
    description: "For projects, collaborations and opportunities",
    className: "email",
    external: false,
  },
  {
    label: "WHATSAPP",
    value: "0315 992 6992",
    href: "https://wa.me/923159926992",
    icon: MessageCircle,
    description: "Let's discuss your idea directly",
    className: "whatsapp",
    external: true,
  },
  {
    label: "GITHUB",
    value: "SUFIYAN9009",
    href: "https://github.com/SUFIYAN9009",
    icon: Code2,
    description: "Explore my code and development work",
    className: "github",
    external: true,
  },
  {
    label: "LINKEDIN",
    value: "Connect with me",
    href: "https://www.linkedin.com/in/sufiyan-tanveer/",
    // LinkedIn
icon: BriefcaseBusiness,
    description: "Let's grow our professional network",
    className: "linkedin",
    external: true,
  },
];

function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="contact-grid" aria-hidden="true" />
      <div className="contact-glow contact-glow-one" aria-hidden="true" />
      <div className="contact-glow contact-glow-two" aria-hidden="true" />

      <div className="contact-container">
        {/* Section heading */}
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

        {/* Main content */}
        <div className="contact-main">
          {/* Introduction */}
          <motion.div
            className="contact-intro"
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
              Let's create
              <br />
              something
              <br />
              <span className="contact-outline-word">meaningful.</span>
            </h2>

            <p className="contact-description">
              I'm always interested in meaningful projects, creative
              challenges, and opportunities to build something useful.
              Have an idea or need a developer? Let's start a conversation.
            </p>

            <a
              href="mailto:satkhanhello32199@gmail.com"
              className="contact-primary-button"
            >
              <span>Let's work together</span>
              <span className="contact-button-icon">
                <ArrowUpRight size={19} />
              </span>
            </a>

            <div className="contact-note">
              <span className="contact-note-line" />
              <span>ONE GOOD CONVERSATION CAN START SOMETHING GREAT.</span>
            </div>
          </motion.div>

          {/* Contact details */}
          <motion.div
            className="contact-panel"
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <div className="contact-panel-heading">
              <div>
                <span className="contact-panel-label">
                  WAYS TO REACH ME
                </span>
                <h3>Let's connect.</h3>
              </div>

              <span className="contact-panel-symbol" aria-hidden="true">
                <ArrowDownRight size={21} />
              </span>
            </div>

            <div className="contact-methods">
              {contactMethods.map((method, index) => {
                const Icon = method.icon;

                return (
                  <motion.a
                    key={method.label}
                    href={method.href}
                    target={method.external ? "_blank" : undefined}
                    rel={method.external ? "noopener noreferrer" : undefined}
                    className={`contact-method contact-method-${method.className}`}
                    aria-label={`${method.label}: ${method.value}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 5 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.1 + index * 0.08,
                    }}
                  >
                    <span className="contact-method-icon">
                      <Icon size={19} strokeWidth={1.8} />
                    </span>

                    <span className="contact-method-content">
                      <span className="contact-method-label">
                        {method.label}
                      </span>

                      <strong>{method.value}</strong>

                      <span className="contact-method-description">
                        {method.description}
                      </span>
                    </span>

                    <span className="contact-method-arrow">
                      <ArrowUpRight size={17} />
                    </span>
                  </motion.a>
                );
              })}
            </div>

            <div className="contact-panel-footer">
              <span className="contact-footer-dot" />
              <span>OPEN TO NEW OPPORTUNITIES</span>
              <span className="contact-footer-line" />
            </div>
          </motion.div>
        </div>

        {/* Closing CTA */}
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