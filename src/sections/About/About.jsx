
import { motion } from "framer-motion";
import {
  GraduationCap,
  Code2,
  Workflow,
  Rocket,
  Lightbulb,
  Puzzle,
  TrendingUp,
} from "lucide-react";
import "./About.css";

const journey = [
  {
    
    title: "Education",
    description: "BS Computer Science",
    detail: "Commerce University, D.I. Khan",
    icon: GraduationCap,
  },
  {
    
    title: "Development",
    description: "Building digital experiences",
    detail: "Creating useful, responsive web applications.",
    icon: Code2,
  },
  {
    
    title: "AI & Automation",
    description: "Exploring intelligent solutions",
    detail: "Building AI-powered workflows, agents and RAG systems.",
    icon: Workflow,
  },
  {
    
    title: "Future Goals",
    description: "Grow, innovate & contribute",
    detail: "Continuously learning and creating meaningful technology.",
    icon: Rocket,
  },
];

const principles = [
  {
    
    title: "Curiosity",
    description: "Always exploring how things work and what is possible.",
    icon: Lightbulb,
  },
  {
    
    title: "Innovation",
    description: "Finding new ways to use technology and automation.",
    icon: Workflow,
  },
  {
    
    title: "Problem Solving",
    description: "Turning complex challenges into practical solutions.",
    icon: Puzzle,
  },
  {
    
    title: "Growth",
    description: "Learning continuously and improving through experience.",
    icon: TrendingUp,
  },
];

function About() {
  return (
    <section className="about" id="about">
      <div className="about-background-glow about-glow-one" />
      <div className="about-background-glow about-glow-two" />

      <div className="about-container">
        <motion.div
          className="about-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="about-eyebrow">
            MY JOURNEY
          </span>

          <h2>
            Turning Ideas into <span>Impact.</span>
          </h2>

          <p>
            A little about my journey, mindset and what drives me.
          </p>
        </motion.div>

        <div className="about-layout">
          <motion.div
            className="about-timeline"
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
          >
            <div className="about-timeline-label">
              MY JOURNEY SO FAR
            </div>

            <div className="about-timeline-list">
              {journey.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    className="about-timeline-item"
                    key={item.number}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.12,
                    }}
                  >
                    <div className="about-timeline-marker">
                      <Icon size={19} />
                    </div>

                    <div className="about-timeline-content">
                      <span>{item.title}</span>
                      <h4>{item.description}</h4>
                      <p>{item.detail}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            className="about-intro"
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.12 }}
          >
            <span className="about-intro-label">
              THE STORY BEHIND THE DEVELOPER
            </span>

            <h3>
              More than a developer.
              <span> A problem solver.</span>
            </h3>

            <p className="about-intro-lead">
              A Computer Science graduate interested in creating
              meaningful digital experiences through technology.
            </p>

            <p>
              I enjoy understanding how things work, exploring
              new ideas and turning challenges into practical
              solutions. My journey has taken me from web
              development into AI and automation, where I continue
              to explore smarter ways to build.
            </p>

            <div className="about-principles">
              <div className="about-principles-heading">
                <span> MY MINDSET</span>
                <span>WHAT DRIVES ME</span>
              </div>

              <div className="about-principles-grid">
                {principles.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <motion.div
                      className="about-principle"
                      key={item.number}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.08,
                      }}
                    >
                      <div className="about-principle-top">
                        <Icon size={18} />
                        <span>{item.number}</span>
                      </div>

                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default About;
