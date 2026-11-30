
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Layers3,
  Rocket,
} from "lucide-react";
import "./About.css";

const highlights = [
  {
    icon: Code2,
    title: "Clean Development",
    text: "Building readable, maintainable web applications.",
  },
  {
    icon: Layers3,
    title: "Full-Stack Thinking",
    text: "Connecting React interfaces with Django backends and APIs.",
  },
  {
    icon: Rocket,
    title: "Continuous Growth",
    text: "Learning, experimenting, and improving with every project.",
  },
];

function About() {
  return (
    <section className="about" id="about">
      <div className="about-grid" aria-hidden="true" />
      <div className="about-glow about-glow-one" aria-hidden="true" />
      <div className="about-glow about-glow-two" aria-hidden="true" />

      <div className="about-container">
        <motion.div
          className="about-header"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <span className="about-label">ABOUT</span>
          <span className="about-header-note">
            GET TO KNOW ME
          </span>
          <div className="about-line" />
        </motion.div>

        <div className="about-main">
          <motion.div
            className="about-title"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
          >
            <p className="about-kicker">
              <span className="about-kicker-dot" />
              THE DEVELOPER BEHIND THE CODE
            </p>

            <h2>
              Building with
              <br />
              <span>purpose.</span>
            </h2>

            <p className="about-title-note">
              Curious by nature.
              <br />
              Driven by meaningful solutions.
            </p>
          </motion.div>

          <motion.div
            className="about-content"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <p className="about-lead">
              I'm Sufiyan Ali Tanveer, a Full-Stack Web Developer
              focused on turning ideas into practical digital products.
            </p>

            <p>
              I work with Python and Django on the backend, alongside
              React and JavaScript to create responsive and interactive
              user experiences.
            </p>

            <p>
              From developing frontend interfaces to connecting APIs
              and databases, I enjoy understanding how each part of
              an application works together.
            </p>

            <p>
              Through personal projects, freelance work, and internship
              experience, I'm continuously improving my development
              skills and learning to build better software.
            </p>

            <div className="about-highlights">
              {highlights.map(({ icon: Icon, title, text }, index) => (
                <motion.div
                  className="about-highlight"
                  key={title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.1,
                  }}
                >
                  <div className="about-highlight-icon">
                    <Icon size={19} strokeWidth={1.7} />
                  </div>

                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>

                  <ArrowUpRight
                    className="about-highlight-arrow"
                    size={17}
                  />
                </motion.div>
              ))}
            </div>

            <a href="#contact" className="about-link">
              LET'S BUILD SOMETHING
              <span className="about-link-icon">
                <ArrowUpRight size={17} />
              </span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default About;
